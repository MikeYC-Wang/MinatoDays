import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { calendar } from './calendar.mjs'
import { local, modes, render, verify } from './render.mjs'
import { animated, verifySvg } from './animation.mjs'

const out = name => local(`preview/${name}.png`)
await mkdir(local('preview'), { recursive: true })
const banners = [], papers = []
const crop = { left: 780, top: 155, width: 760, height: 460 }
for (const month of ['04','07','10','12']) {
  const data = calendar(`2026-${month}-22`)
  for (const mode of modes) {
    const key = `${data.season}-${mode}`
    const image = await render(data,mode)
    await verify(image,key)
    await writeFile(out(key),image)
    const svg = animated(data,mode)
    await verifySvg(svg)
    await writeFile(local(`preview/${key}.svg`),svg)
    banners.push(await sharp(image).resize(849).png().toBuffer())
    for (const source of [local(`references/${key}.png`),image]) {
      papers.push(await sharp(source).extract(crop).png().toBuffer())
    }
  }
}

async function compare(name, inputs, width, height) {
  const create = { width: width*2, height: height*inputs.length/2, channels: 3, background: 'white' }
  const layers = inputs.map((input,i) => ({ input, left: i%2*width, top: Math.floor(i/2)*height }))
  await sharp({ create }).composite(layers).png().toFile(out(name))
}
await compare('seasons',banners,849,283)
await compare('paper-comparison',papers,crop.width,crop.height)
for (const file of ['index.html','styles.css','app.js']) {
  await copyFile(local(`viewer/${file}`),local(`preview/${file}`))
}
console.log(local('preview'))
