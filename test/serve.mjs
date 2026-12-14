import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { once } from 'node:events'
import { pathToFileURL } from 'node:url'

const types = {html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',jpg:'image/jpeg',json:'application/json'}
export async function serve(port=0) {
  const server = createServer(async (req,res)=>{
    const path = req.url.split('?')[0].slice(1) || 'index.html'
    const type = types[path.split('.').at(-1)]
    if (req.method !== 'GET' || !type || !/^(?:[a-z0-9-]+\/)*[a-z0-9-]+\.[a-z]+$/.test(path)) {
      return res.writeHead(404).end('Unknown path')
    }
    try {
      const body = await readFile(new URL('../docs/'+path,import.meta.url))
      res.writeHead(200,{'Content-Type':type}).end(body)
    } catch {res.writeHead(404).end('Not found')}
  })
  server.listen(port,'127.0.0.1')
  await once(server,'listening')
  return {url:'http://127.0.0.1:'+server.address().port, close:()=>server.close()}
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log((await serve(4173)).url)
}
