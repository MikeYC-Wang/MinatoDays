import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { calendar } from './calendar.mjs'
import { local, modes, render } from './render.mjs'
import { animated } from './animation.mjs'
import { effects, masks, scenes } from './motion.mjs'

const pages = new Map([['/','index.html'],['/index.html','index.html'],['/styles.css','styles.css'],['/app.js','app.js']])
const mime = {html:'text/html',css:'text/css',js:'text/javascript',png:'image/png',svg:'image/svg+xml',json:'application/json'}

export function server() {
  return createServer(async (req,res)=>{
    const {pathname,searchParams} = new URL(req.url,'http://localhost')
    const send = (type,body) => {
      res.writeHead(200,{'Content-Type':mime[type], 'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(body)
    }
    try {
      if (pages.has(pathname)) {
        const file=pages.get(pathname)
        return send(file.split('.')[1],await readFile(local(`viewer/${file}`)))
      }
      if (pathname==='/render' || pathname==='/guides') {
        const date=searchParams.get('date'), mode=searchParams.get('mode')
        if (!modes.includes(mode) || !date) throw Error('請選擇日期與日夜')
        const data=calendar(date), key=`${data.season}-${mode}`
        if (pathname==='/guides') {
          return send('json',JSON.stringify({key,parts:masks(key),scene:scenes[key],effects:Object.keys(effects)}))
        }
        switch (searchParams.get('type')) {
          case 'original': return send('png',await readFile(local(`backgrounds/${key}.png`)))
          case 'png': return send('png',await render(data,mode))
          case 'svg': return send('svg',animated(data,mode))
          default: throw Error('未知輸出格式')
        }
      }
      if (/^\/(spring|summer|autumn|winter)-(day|night)\.(svg|png)$/.test(pathname)) {
        return send(pathname.split('.')[1],await readFile(local(`preview${pathname}`)))
      }
      res.writeHead(404).end()
    } catch(error) {
      console.error(error.message)
      res.writeHead(400,{'Content-Type':'text/plain; charset=utf-8'}).end(error.message)
    }
  })
}

if (process.argv[1]===local('src/dev.mjs')) {
  server().listen(4173,'127.0.0.1',()=>console.log('MinatoDays · http://localhost:4173'))
}
