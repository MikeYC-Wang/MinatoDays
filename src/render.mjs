import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import opentype from 'opentype.js'
import { point, cell, validateQuad } from './geometry.mjs'
import { theme as t } from './theme.mjs'

export const local = path => fileURLToPath(new URL(`../${path}`, import.meta.url))
export const modes = ['day', 'night']
const layout = JSON.parse(readFileSync(local('layout.json')))
const { width, height, assets } = layout
if (width !== 2172 || height !== 724) throw Error('layout.json 尺寸須為 2172 × 724')
const bytes = readFileSync(local('fonts/LiberationSerif-Bold.ttf'))
const font = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length))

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

function ring({ width, height }) {
  const x = Math.min(t.ringRadius, width/2-7), y = height/2-t.ringWidth/2-2
  return `<g fill="none" stroke="${t.red}" opacity=".94">
    <ellipse rx="${x}" ry="${y}" stroke-width="${t.ringWidth}"/>
    <ellipse cx="1.7" cy="-.9" rx="${x+.6}" ry="${y-.6}" stroke-width="2.2" transform="rotate(5)"/>
  </g>`
}

export function overlay(data, key) {
  const { calendarQuad: c, gridQuad: g } = paper(key)
  const rows = data.weeks + 1
  const title = cell([c[0],c[1],g[1],g[0]],0,0,1,1)
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <g transform="${title.transform} translate(0 -${t.titleLift})">${label(title,data.title,t.month,t.ink,true)}</g>`]
  const line = (a,b) => svg.push(`<path d="M${a} L${b}" stroke="${t.ink}" stroke-width="${t.line}" opacity="${t.opacity}"/>`)
  for (let i = 0; i <= 7; i++) line(point(g,i/7,0),point(g,i/7,1))
  for (let i = 0; i <= rows; i++) line(point(g,0,i/rows),point(g,1,i/rows))
  const headings = Array.from('SMTWTFS', (value,col) => ({ value,col,row:0 }))
  for (const { value,col,row,selected } of [...headings,...data.days]) {
    const box = cell(g,col,row,7,rows)
    const color = col === 0 || col === 6 ? t.weekend : t.ink
    svg.push(`<g transform="${box.transform}">`, selected ? ring(box) : '',
      label(box,value,row ? t.date : t.weekday,color), '</g>')
  }
  return Buffer.from(svg.join('') + '</svg>')
}

export async function render(data, mode) {
  const key = `${data.season}-${mode}`
  const file = local(`backgrounds/${key}.png`)
  await verify(file, file)
  return sharp(file).composite([{ input: overlay(data,key) }]).png().toBuffer()
}
