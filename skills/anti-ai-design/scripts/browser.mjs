import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

function executable() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH
  const candidates = [
    ...[process.env.PROGRAMFILES, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]
      .filter(Boolean).flatMap(dir => ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe'].map(p => join(dir,p))),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'
  ]
  const path = candidates.find(p => existsSync(p))
  if (!path) throw Error('Install Chrome or Edge, or set CHROME_PATH.')
  return path
}

// Launch a disposable profile. Never attach to the user's own browser.
export async function withBrowser(run) {
  const chrome = executable()
  const dir = await mkdtemp(join(tmpdir(), 'byoa-'))
  const child = spawn(chrome, [
    '--headless=new', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-extensions', '--disable-sync',
    '--remote-debugging-port=0', '--user-data-dir=' + dir, 'about:blank'
  ], { stdio:'ignore', windowsHide:true })
  let failure, ws
  child.on('error', e => { failure = e })
  const stopped = new Promise(resolve => child.once('close', resolve))
  const pending = new Map()
  const listeners = new Set()
  let seq = 0
  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = ++seq
      const timeout = setTimeout(() => {
        pending.delete(id)
        reject(Error(method + ' timed out'))
      }, 15000)
      pending.set(id, msg => {
        clearTimeout(timeout)
        pending.delete(id)
        if (msg.error) reject(Error(method + ': ' + msg.error.message))
        else resolve(msg.result)
      })
      ws.send(JSON.stringify({ id, method, params, sessionId }))
    })
  }
  try {
    for (let i=0; i<150; i++) {
      if (failure) throw failure
      if (child.exitCode !== null) throw Error('Browser exited during startup (' + child.exitCode + ')')
      const info = await readFile(join(dir,'DevToolsActivePort'),'utf8').catch(() => '')
      const [port,path] = info.trim().split(/\r?\n/)
      if (port && path) {
        ws = new WebSocket('ws://127.0.0.1:' + port + path)
        break
      }
      await sleep(100)
    }
    if (!ws) throw Error('Browser startup timed out')
    await new Promise((resolve,reject) => {
      ws.onopen = resolve
      ws.onerror = () => reject(Error('Cannot connect to local test browser'))
    })
    ws.onmessage = ({data}) => {
      const msg = JSON.parse(data)
      if (msg.id) pending.get(msg.id)?.(msg)
      else for (const listener of listeners) listener(msg)
    }
    ws.onclose = () => {
      for (const cb of pending.values()) cb({error:{message:'Browser closed'}})
    }
    return await run(async task => {
      const {browserContextId} = await send('Target.createBrowserContext')
      try {
        const {targetId} = await send('Target.createTarget',{browserContextId,url:'about:blank'})
        const {sessionId} = await send('Target.attachToTarget',{targetId,flatten:true})
        const call = (method, params) => send(method,params,sessionId)
        const on = handler => {
          const listener = msg => { if (msg.sessionId === sessionId) handler(msg.method,msg.params) }
          listeners.add(listener)
          return () => listeners.delete(listener)
        }
        const evaluate = async (fn, arg) => {
          const { result, exceptionDetails } = await call('Runtime.evaluate',{
            expression:'(' + fn.toString() + ')(' + JSON.stringify(arg) + ')',
            awaitPromise:true, returnByValue:true
          })
          if (exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text)
          return result.value
        }
        await call('Page.enable')
        return await task({call,on,evaluate})
      } finally {
        listeners.clear()
        await send('Target.disposeBrowserContext',{browserContextId})
      }
    })
  } finally {
    if (ws?.readyState === 1) await send('Browser.close').catch(() => {})
    ws?.close()
    const timer = setTimeout(() => child.kill(), 2000)
    await stopped
    clearTimeout(timer)
    await rm(dir,{recursive:true,force:true,maxRetries:6,retryDelay:120})
  }
}
