import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {options} from '../skills/anti-ai-design/scripts/audit.mjs'
import {compare,esc,html} from '../skills/anti-ai-design/scripts/report.mjs'
import {withBrowser} from '../skills/anti-ai-design/scripts/browser.mjs'
import {locales} from '../docs/locales.js'
import {serve} from './serve.mjs'

test('only accepts loopback HTTP targets and bounded widths',()=>{
  for (const u of ['https://example.org','file:///tmp','http://user@localhost','http://localhost.example.org']) {
    assert.throws(()=>options([u]))
  }
  for (const w of ['','0','3000','390,390','390,no']) assert.throws(()=>options(['http://localhost','--widths',w]))
  assert.deepEqual(options(['http://[::1]:3000']).widths,[390,1440])
})
test('comparison preserves new signals and rejects mismatched viewport widths',()=>{
  const baseline = {version:1,pages:[{width:390,evidence:[{id:'copy'}]}]}
  const result = {pages:[{width:390,evidence:[{id:'small'}]}]}
  const [data] = compare(result,baseline)
  assert.deepEqual(data.find(s=>s.id==='small'),{id:'small',before:0,after:1})
  assert.deepEqual(data.find(s=>s.id==='copy'),{id:'copy',before:1,after:0})
  result.pages[0].width=1440
  assert.throws(()=>compare(result,baseline))
})
test('report escapes page-derived text',()=>{
  assert.equal(esc('<b>'),'&lt;b&gt;')
  const inventory={fontSizes:[],families:['<script>'],radii:[],gradients:0,shadows:0}
  const report = html({pages:[{width:390,inventory,evidence:[{id:'copy',selector:'<img onerror=x>',value:'&'}]}]})
  assert.ok(!report.includes('<script>') && !report.includes('<img onerror'))
})
test('all ten languages have complete UI labels',async()=>{
  const markup = await readFile('docs/index.html','utf8')
  assert.equal(Object.keys(locales).length,10)
  for(const lang of Object.values(locales)){
    for(const [,key] of markup.matchAll(/data-i="(\w+)"/g)) assert.ok(lang[key]?.trim())
    assert.deepEqual(Object.keys(lang),Object.keys(locales.en))
  }
})
test('bundled references and scripts resolve',async()=>{
  const base='skills/anti-ai-design/'
  const skill=(await readFile(base+'SKILL.md','utf8')).replaceAll('\r','')
  assert.ok(skill.startsWith('---\nname: anti-ai-design\n'))
  assert.ok(!skill.includes('TODO'))
  for(const [,ref] of skill.matchAll(/\]\((references\/[^)]+)\)/g)) assert.ok((await readFile(base+ref)).length>0)
})
test('mobile demos preserve state across modes and locales',{skip:!process.env.DESIGN_E2E},async t=>{
  const site=await serve()
  t.after(site.close)
  await withBrowser(page=>page(async ({call,evaluate})=>{
    await call('Emulation.setDeviceMetricsOverride',{width:375,height:812,deviceScaleFactor:1,mobile:false})
    await call('Page.navigate',{url:site.url+'/?lang=en'})
    for(let i=0;i<50;i++) {
      if(await evaluate(()=>document.querySelector('h1')?.innerText==='Forma 01')) break
      await new Promise(resolve=>setTimeout(resolve,100))
    }
    const states=await evaluate(async()=>{
      const $=selector=>document.querySelector(selector)
      await $('#chair').decode()
      $('#action').click()
      const result=[]
      for(const option of $('#language').options) {
        $('#language').value=option.value
        $('#language').dispatchEvent(new Event('change'))
        for(const same of document.querySelectorAll('[data-mode]')){
          same.click()
          const root=document.documentElement
          result.push({code:root.lang,dir:root.dir,mode:same.dataset.mode,overflow:root.scrollWidth-root.clientWidth,
            pressed:$('#action').getAttribute('aria-pressed'),heading:$('h1').innerText})
        }
      }
      return result
    })
    assert.equal(states.length,20)
    for (const state of states) {
      assert.equal(state.dir,state.code==='ar'?'rtl':'ltr')
      assert.equal(state.heading,state.mode==='before'?locales[state.code].headline:'Forma 01')
      assert.equal(state.pressed,'true')
      assert.equal(state.overflow,0,JSON.stringify(state))
    }
  }))
})
