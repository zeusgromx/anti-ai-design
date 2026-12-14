#!/usr/bin/env node
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { resolve,join,dirname } from 'node:path'
import { mkdir,readFile,writeFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { withBrowser } from './browser.mjs'
import { inspect } from './inspect.mjs'
import { compare,html } from './report.mjs'

export function options(args) {
  const {values,positionals} = parseArgs({args,allowPositionals:true,options:{
    out:{type:'string'},baseline:{type:'string'},widths:{type:'string',default:'390,1440'},help:{type:'boolean'}
  }})
  if (values.help) return null
  if (positionals.length !== 1) throw Error('Provide a single local page URL. See --help.')
  const url = new URL(positionals[0])
  if (!['http:','https:'].includes(url.protocol) || url.username || url.password ||
      !['localhost','127.0.0.1','[::1]'].includes(url.hostname)) throw Error('Use a loopback HTTP URL without credentials.')
  const widths = values.widths.split(',').map(Number)
  if (widths.length>6 || new Set(widths).size !== widths.length ||
      widths.some(w=>!Number.isInteger(w)||w<320||w>2560)) throw Error('Choose 1–6 distinct widths between 320 and 2560.')
  return {url,widths,out:resolve(values.out || '.design-review/run-'+Date.now()),baseline:values.baseline}
}

async function capture({call,on,evaluate},url,width) {
  const {frameTree} = await call('Page.getFrameTree')
  let status
  const off = on((method,p) => {
    if (method==='Network.responseReceived' && p.type==='Document' && p.frameId===frameTree.frame.id) {
      status = p.response.status
    }
  })
  try {
    await call('Network.enable')
    await call('Emulation.setDeviceMetricsOverride',{width,height:width<600 ? 844 : 960,deviceScaleFactor:1,mobile:false})
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
    const nav = await call('Page.navigate',{url:url.href})
    if (nav.errorText) throw Error(nav.errorText)
    let ready = false
    for (let i=0;i<120;i++) {
      await wait(100)
      if (await evaluate(origin => location.origin === origin && document.readyState==='complete',url.origin)) {
        ready = true
        break
      }
    }
    if (!ready || !status || status >= 400) throw Error('Page did not load on the same origin. HTTP '+(status || 'unknown'))
    await evaluate(async () => {await document.fonts.ready})
    await wait(450)
    const page = await evaluate(inspect)
    const {data} = await call('Page.captureScreenshot',{format:'jpeg',quality:88})
    return {page,data}
  } finally { off() }
}

export async function run({url,widths,out,baseline}) {
  const prior = baseline ? JSON.parse(await readFile(baseline,'utf8')) : null
  const result = {version:1,pages:[]}
  const shots = []
  await withBrowser(async open => {
    for (const width of widths) {
      const {page,data} = await open(browser=>capture(browser,url,width))
      result.pages.push(page)
      shots.push([width+'.jpg',Buffer.from(data,'base64')])
    }
  })
  result.deltas = compare(result,prior)
  // Only read predictable sibling files for the requested widths.
  if (prior) for (const page of result.pages) {
    const file = await readFile(join(dirname(baseline),page.width+'.jpg')).catch(error=>{
      if (error.code !== 'ENOENT') throw error
    })
    if (file?.[0] === 0xff && file[1] === 0xd8 && file[2] === 0xff) {
      page.baselineImage = 'before-'+page.width+'.jpg'
      shots.push([page.baselineImage,file])
    }
  }
  await mkdir(dirname(out),{recursive:true})
  await mkdir(out)
  await Promise.all([...shots,['report.json',JSON.stringify(result,null,2)+'\n'],['index.html',html(result)]]
    .map(([name,content])=>writeFile(join(out,name),content,{flag:'wx'})))
  return result
}

async function main() {
  const config = options(process.argv.slice(2))
  if (!config) return console.log('node audit.mjs http://localhost:3000 [--widths 390,1440] [--out .design-review/first] [--baseline .design-review/before/report.json]')
  const result = await run(config)
  for (const page of result.pages) console.log(page.width+'px · '+page.evidence.length+' signals')
  console.log(join(config.out,'index.html'))
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(e=>{ console.error(e.message); process.exitCode=1 })
}
