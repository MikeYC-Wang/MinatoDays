import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { server } from '../src/dev.mjs'
import { local } from '../src/render.mjs'
import { scenes } from '../src/motion.mjs'

const app=server().listen(0,'127.0.0.1')
await once(app,'listening')
const root=`http://127.0.0.1:${app.address().port}`
const output=local('preview/checks')
await mkdir(output,{recursive:true})
const frames=[0,1,3,5,10,15,30,60,1.9,2.26,5.46,11,3.69]
const areas={
  body:[107,331,190,115],left:[447,355,69,80],right:[612,342,70,80],
  lamp:[543,164,108,21],water:[1580,284,160,54],ship:[1630,211,190,66],
  steam:[1782,321,75,67],corner:[2112,545,45,42],circle:[827,320,664,245],
  book:[535,626,155,40],keelung:[1885,117,101,20],signature:[830,650,512,44]
}

function differences(a,b,[x,y,w,h]) {
  let total=0
  for(let j=y;j<y+h;j++) {
    const start=(2172*j+x)*3
    for(let i=start;i<start+w*3;i++) if(Math.abs(a[i]-b[i])>2) total++
  }
  return total
}

async function inspect(page,key) {
  await page.goto(`${root}/${key}.svg`)
  await page.evaluate(()=>document.documentElement.pauseAnimations())
  await page.waitForTimeout(200)
  const seek=async t=>page.evaluate(async t=>{
    document.documentElement.setCurrentTime(t)
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  },t)
  const [,,,,,,cx,cy]=scenes[key]
  const regions={...areas,clouds:[cx,cy-18,95,30]}
  const counts=Object.fromEntries(Object.keys(regions).map(k=>[k,0]))
  let first,complete
  const sheet=[]
  for(const t of frames) {
    await seek(t)
    const shot=await page.screenshot()
    const pixels=await sharp(shot).removeAlpha().raw().toBuffer()
    if(!first) first=pixels
    if(t===3) complete=pixels
    if(t>=3 && complete) assert.equal(differences(complete,pixels,areas.circle),0,`${key}: circle ${t}`)
    for(const [name,rect] of Object.entries(regions)) {
      counts[name]=Math.max(counts[name],differences(first,pixels,rect))
    }
    const input=await sharp(shot).resize(540).png().toBuffer()
    sheet.push({input,left:sheet.length%2*540,top:Math.floor(sheet.length/2)*180})
    if([11,1.9,2.26,5.46,3.69].includes(t)) {
      const [left,top,width,height]=t===11?[1570,160,300,130]:t===1.9?[0,310,365,230]:t===3.69?[2080,515,92,106]:[421,330,270,142]
      await sharp(shot).extract({left,top,width,height}).toFile(`${output}/${key}-${t}.png`)
    }
  }
  await sharp({create:{width:1080,height:Math.ceil(sheet.length/2)*180,channels:3,background:'white'}}).composite(sheet).toFile(`${output}/${key}.png`)
  console.log(key,JSON.stringify(counts))
  for(const [name,count] of Object.entries(counts)) {
    if(['book','keelung','signature'].includes(name)) assert.equal(count,0,`${key} ${name}`)
    else assert.ok(count>0,`${key} ${name} did not move`)
  }
  // Compare the two sides of every SMIL loop, including staggered ripple phases.
  const jumps=await page.evaluate(()=>{
    const root=document.documentElement
    const problems=[]
    for(const a of root.querySelectorAll('[repeatCount="indefinite"]')) {
      const duration=a.getSimpleDuration()
      let end=parseFloat(a.getAttribute('begin'))+duration
      while(end<.1) end+=duration
      const read=t=>{
        root.setCurrentTime(t)
        const node=a.parentNode
        const opacity=Number(getComputedStyle(node).opacity)
        if(a.localName==='animate') return [opacity]
        // Steam returns to the cup only at zero opacity.
        if(opacity<1/255) return [0,0,0,0,0,0]
        const m=node.transform.animVal.getItem(0).matrix
        return [m.a,m.b,m.c,m.d,m.e,m.f]
      }
      const before=read(end-.001),after=read(end+.001)
      if(before.some((v,i)=>Math.abs(v-after[i])>.08)) problems.push(a.outerHTML)
    }
    return problems
  })
  assert.deepEqual(jumps,[])
}

let browser
try {
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'})
  const page=await browser.newPage({viewport:{width:2172,height:724}})
  for(const key of Object.keys(scenes)) await inspect(page,key)
  await page.goto(root)
  await page.waitForSelector('#art svg')
  await page.click('#pause')
  assert.ok(await page.$eval('#art svg',s=>s.animationsPaused()))
  await page.click('#replay')
  await page.locator('#switches input').first().uncheck()
  assert.equal(await page.locator('#body animateTransform').count(),0)
  await page.fill('#date','2028-02-29')
  await page.waitForSelector('#calendar[aria-label="2028-02-29"]')
  await page.waitForTimeout(1900)
  for(const width of [850,390]) {
    await page.selectOption('#width',`${width}px`)
    await page.locator('#frame').screenshot({path:`${output}/viewer-${width}.png`})
  }
  for(const mode of ['img','picture']) {
    await page.emulateMedia({colorScheme:'dark'})
    const img=`<img width="1080" src="${root}/winter-day.svg">`
    await page.setContent(mode==='img'?img:`<picture><source media="(prefers-color-scheme: dark)" srcset="${root}/winter-night.svg">${img}</picture>`)
    const selected=await page.$eval('img',img=>img.currentSrc)
    assert.ok(selected.endsWith(mode==='img'?'day.svg':'night.svg'))
    const start=await page.locator('img').screenshot()
    await page.waitForTimeout(2000)
    const end=await page.locator('img').screenshot({path:`${output}/${mode}.png`})
    assert.ok(!start.equals(end),`${mode} animation`)
  }
  console.log('SVG / img / picture / viewer OK')
} finally {
  await browser?.close()
  app.close()
}
