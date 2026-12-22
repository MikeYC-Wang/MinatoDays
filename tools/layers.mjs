import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { local } from '../src/render.mjs'
import { scenes, masks } from '../src/motion.mjs'

// Fill narrow exposed strips from adjacent texture. The middle of each
// moving object remains occluded; only its perimeter needs new scenery.
function repair(rgb, alpha, name, [x,y,w,h]) {
  const index = (i,j) => ((y+j)*2172+x+i)*3
  const source = Buffer.from(rgb)
  const inside = (i,j) => i>=0 && j>=0 && i<w && j<h && alpha[j*w+i]>50
  for (let j=0; j<h; j++) for (let i=0; i<w; i++) {
    if (!inside(i,j)) continue
    if (name==='body' && (j>145 || (i>285 && j>29))) continue
    if (name==='ship') {
      const row=y+j
      // Reuse the neighbouring warehouse, quay and horizontal water bands.
      const sx = row>=249 ? 1829+i%25 : 1832+i%44
      const sy = row>265 ? 280+row%6 : row
      const from=(sy*2172+sx)*3
      source.copy(rgb,index(i,j),from,from+3)
      continue
    }
    const reach = 6
    let best = Infinity, from
    for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      let n=1
      while (n<=reach && inside(i+dx*n,j+dy*n)) n++
      if (n>reach) continue
      const cost = n
      if (cost>=best) continue
      best=cost
      const distance=n+1+Math.min(n,5)
      from=index(i+dx*distance,j+dy*distance)
    }
    if (from!==undefined) source.copy(rgb,index(i,j),from,from+3)
  }
}

for (const [key,[cup]] of Object.entries(scenes)) {
  const folder=local(`layers/${key}`)
  await mkdir(folder,{recursive:true})
  const file=local(`backgrounds/${key}.png`)
  const rgb=await sharp(file).removeAlpha().raw().toBuffer()
  for (const [name,{box,d,feather}] of Object.entries(masks(key))) {
    const [left,top,width,height]=box
    const stencil=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box.join(' ')}"><path d="${d}"/></svg>`)
    const mask=sharp(stencil).extractChannel('alpha')
    if (feather) mask.blur(feather)
    const alpha=await mask.raw().toBuffer()
    const pier=name==='ship' && (key.startsWith('summer') || key==='winter-day')
    if(pier) {
      // Extend the hull behind the stationary foreground pier before moving it.
      const hull=await sharp(file).extract({left,top,width,height}).raw().toBuffer()
      for(let j=262-top;j<272-top;j++) for(let i=6;i<=29;i++) {
        const p=j*width+i
        const src=(j*width+34+i)*3
        hull.copy(hull,p*3,src,src+3)
        alpha[p]=255
      }
      await sharp(hull,{raw:{width,height,channels:3}})
        .joinChannel(alpha,{raw:{width,height,channels:1}}).png().toFile(`${folder}/${name}.png`)
      const pierMask=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="35" height="17"><path d="M0 1L33 2L34 14L0 16Z"/></svg>')
      const dock=await sharp(file).extract({left:1590,top:261,width:35,height:17}).png().toBuffer()
      await sharp(dock).composite([{input:pierMask,blend:'dest-in'}]).png().toFile(`${folder}/pier.png`)
      repair(rgb,alpha,name,box)
      continue
    }
    if (name==='body') {
      for (let i=0;i<alpha.length;i++) {
        const v=Math.floor(i/width)
        alpha[i]*=Math.min(1,Math.max(0,(199-v)/55),(width-i%width)/36)
      }
    }
    repair(rgb,alpha,name,box)
    await sharp(file).extract({left,top,width,height})
      .joinChannel(alpha,{raw:{width,height,channels:1}}).png().toFile(`${folder}/${name}.png`)
  }
  if (!key.startsWith('summer')) {
    // Decompose the printed plume into a moving translucent ink plate and
    // the underlying texture. Keep window rails and cup edges stationary.
    const width=121,height=153
    const steam=Buffer.alloc(width*height*4)
    for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
      const idx=((y+253)*2172+cup-50+x)*3
      const center=69-23*Math.sin((y+2)/15)-Math.max(0,y-76)*.36
      const falloff=Math.max(0,1-((x-center)/36)**2)*Math.min(1,y/12,(height-y)/9)
      const intensity=Math.min(...rgb.subarray(idx,idx+3))
      const a=falloff*Math.min(.64,Math.max(0,(intensity-55)/220))
      const p=(y*width+x)*4
      steam[p+3]=Math.round(255*a)
      for (const [i,c] of [255,243,223].entries()) {
        steam[p+i]=c
        rgb[idx+i]=Math.max(0,Math.min(255,Math.round((rgb[idx+i]-a*c)/(1-a))))
      }
    }
    await sharp(steam,{raw:{width,height,channels:4}}).png().toFile(`${folder}/plume.png`)
  }
  await sharp(rgb,{raw:{width:2172,height:724,channels:3}})
    .jpeg({quality:97,chromaSubsampling:'4:4:4'}).toFile(`${folder}/base.jpg`)
  console.log(key)
}
