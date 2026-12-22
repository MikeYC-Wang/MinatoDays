import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import opentype from 'opentype.js'
import { point, cell, validateQuad } from './geometry.mjs'
import { theme as t } from './theme.mjs'
import { brush, imprint } from './ink.mjs'

export const local = path => fileURLToPath(new URL(`../${path}`, import.meta.url))
export const modes = ['day', 'night']
const layout = JSON.parse(readFileSync(local('layout.json')))
const { width, height, assets } = layout
if (width !== 2172 || height !== 724) throw Error('layout.json 尺寸須為 2172 × 724')
const loadFont = name => opentype.parse(Uint8Array.from(readFileSync(local(`fonts/${name}.ttf`))).buffer)
const font = loadFont('LiberationSerif-Bold')
const cinzel = loadFont('Cinzel-SemiBold')

export function paper(key) {
  const asset = assets[key]
  for (const name of ['calendarQuad','gridQuad']) {
    validateQuad(asset?.[name], `${key}.${name}`, width, height)
  }
  return asset
}

export async function verify(input, name) {
  const image = sharp(input, { failOn: 'warning' })
  const meta = await image.metadata()
  if (meta.format !== 'png' || meta.width !== width || meta.height !== height) {
    throw Error(`${name} 須為 2172 × 724 PNG`)
  }
  await image.raw().toBuffer()
}

function label(box, value, size, color, title = false) {
  const path = font.getPath(String(value), 0, 0, size, { letterSpacing: title ? t.titleSpacing : 0 })
  const { x1,x2,y1,y2 } = path.getBoundingBox()
  const stretch = title ? t.titleStretch : t.numberStretch
  const scale = Math.min(1, box.width * (title ? .89 : .65) / ((x2-x1)*stretch),
    box.height * (title ? .73 : .55) / (y2-y1))
  return `<path transform="scale(${scale*stretch} ${scale}) translate(${-(x1+x2)/2} ${-(y1+y2)/2})" fill="${color}" d="${path.toPathData(3)}"/>`
}

export function printing(data, key, animated) {
  const { calendarQuad: c, gridQuad: g } = paper(key)
  const rows = data.weeks + 1
  const title = cell([c[0],c[1],g[1],g[0]],0,0,1,1)
  const svg = [`<g id="calendar" aria-label="${data.date}"><g transform="${title.transform} translate(0 -${t.titleLift})">${label(title,data.title,t.month,t.ink,true)}</g>`]
  const line = (a,b) => svg.push(`<path d="M${a} L${b}" stroke="${t.ink}" stroke-width="${t.line}" opacity="${t.opacity}"/>`)
  for (let i = 0; i <= 7; i++) line(point(g,i/7,0),point(g,i/7,1))
  for (let i = 0; i <= rows; i++) line(point(g,0,i/rows),point(g,1,i/rows))
  const headings = Array.from('SMTWTFS', (value,col) => ({ value,col,row:0 }))
  for (const { value,col,row,selected } of [...headings,...data.days]) {
    const box = cell(g,col,row,7,rows)
    const color = col === 0 || col === 6 ? t.weekend : t.ink
    svg.push(`<g transform="${box.transform}">`, label(box,value,row ? t.date : t.weekday,color),
      selected ? brush(box,animated) : '', '</g>')
  }
  return svg.join('') + '</g>' + imprint(cinzel,key.endsWith('night'))
}

export function overlay(data, key) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${printing(data,key,false)}</svg>`)
}

export async function render(data, mode) {
  const key = `${data.season}-${mode}`
  const file = local(`backgrounds/${key}.png`)
  await verify(file, file)
  return sharp(file).composite([{ input: overlay(data,key) }]).png().toBuffer()
}
