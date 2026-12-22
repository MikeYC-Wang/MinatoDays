import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import { effects, masks, scenes } from './motion.mjs'
import { local, printing } from './render.mjs'

function cycle(type, values, duration, begin, times, linear = false) {
  const tag = type==='opacity' ? 'animate' : 'animateTransform'
  const attr = type==='opacity' ? 'opacity' : 'transform'
  const easing = linear ? '' : `calcMode="spline" keySplines="${values.slice(1).map(()=>'.42 0 .58 1').join(';')}"`
  return `<${tag} attributeName="${attr}" ${type==='opacity'?'':`type="${type}"`} values="${values.join(';')}" dur="${duration}s" begin="${begin}s" ${times?`keyTimes="${times}"`:''} ${easing} repeatCount="indefinite"/>`
}

function group(id, content, still = '') {
  const c = effects[id]
  if (!c.enabled) return still
  return `<g id="${id}" transform="translate(${c.x} ${c.y})" opacity="${id==='steam'?1:c.opacity}">${content}</g>`
}

function pivot([x,y], motion, layer) {
  return `<g transform="translate(${x} ${y})"><g>${motion}<g transform="translate(${-x} ${-y})">${layer}</g></g></g>`
}

function dog(parts, use) {
  const {body,ears} = effects
  const stretch = `1.016 ${1+body.amplitude/224}`
  const breathe = cycle('scale',['1 1',stretch,stretch,'1 1','1 1'],body.duration,body.delay,'0;.38;.48;.88;1')
  const torso = group('body',pivot(parts.body.pivot,breathe,use('body')),use('body'))
  function twitch(name, direction, duration, delay) {
    const angle = direction*ears.amplitude
    const turn = cycle('rotate',[0,angle,-angle*.38,angle*.28,0,0],duration,delay,
      [0,...[.16,.28,.4,.54].map(t=>t/duration),1].join(';'))
    return pivot(parts[name].pivot,turn,use(name))
  }
  return torso + group('ears',twitch('left',-1,ears.duration,ears.delay)+
    twitch('right',1,ears.rightDuration,ears.rightDelay),use('left')+use('right'))
}

function harbor(scene, night, parts, use) {
  const [,,,,sky,sea,cx,cy] = scene
  const {water,clouds,ship} = effects
  const clip = `<defs><clipPath id="sky"><path d="${sky}"/></clipPath><clipPath id="sea"><path d="${sea}"/></clipPath></defs>`
  const wisp = `<path d="M0 1q9-4 17-3q8-8 15-4q7-13 19-5l5 6q8-2 13 3l24 2-36 2-9-2-14 3Z M21 6l30-2 18 2-32 2Z" fill="${night?'#EAD7A5':'#FFF1D6'}"/>`
  const skyLayer = group('clouds',`<g clip-path="url(#sky)"><g transform="translate(${cx} ${cy})"><g opacity="${night?.58:1}">
    ${cycle('translate',['0 0',`${clouds.amplitude} -2`,'0 0'],clouds.duration,clouds.delay)}${wisp}</g></g></g>`)
  const colors = night ? ['#EAD7A5','#E8AB59','#F4D391'] : ['#FFF1D6','#F4D391','#BAE2EC']
  const ripples = Array.from({length:water.count},(_,i)=>{
    const x=1571+(i*71)% (sea.includes('1890')?279:193), y=285+(i*31)%54
    const w=12+i*13%24, dx=water.amplitude*(.5+i%6/10)
    const duration=water.duration*(.7+(i*7%16)/20), start=water.delay-i*.83
    return `<path d="M${x} ${y}q${w*.4} -1 ${w} 0l${-w*.35} 2.6-4-.5Z" fill="${colors[i%3]}">
      ${cycle('translate',['0 0',`${dx} 1`,'0 0'],duration,start)}
      ${cycle('opacity',[.14,1,.14],duration,start)}</path>`
  }).join('')
  const seaLayer = group('water',`<g clip-path="url(#sea)">${ripples}</g>`)
  const bob = cycle('translate',['0 0',`0 ${ship.bob}`,'0 0'],5.8,ship.delay)
  const roll = cycle('rotate',[0,.18,0,-.15,0],8.2,ship.delay)
  const drift = cycle('translate',['0 0',`${ship.amplitude} 0`,'0 0'],ship.duration,ship.delay)
  const pier = ['summer','winter'].includes(scene[8]) ? use('pier') : ''
  return clip+skyLayer+seaLayer+group('ship',`<g>${drift}<g>${bob}${pivot(parts.ship.pivot,roll,use('ship'))}</g></g>`,use('ship'))+pier
}

function interior(scene, night, parts, use) {
  const [x,y] = scene
  const {steam,lamp,corner} = effects
  const plume = scene[8]==='summer' ? '' : use('plume')
  const curls = Array.from({ length: steam.count }, (_,i)=>{
    const start=steam.delay-i*.91, duration=steam.duration+.38*(i-1)
    const bend=(i%2?1:-1)*(12+i)
    return `<path d="M${x-34+i*17} ${y}q${bend} -14 0 -28t${bend*.3} -28" stroke="#FFF1D6" stroke-width="${3+i*.25}" stroke-linecap="round" fill="none" opacity="0">
      ${cycle('translate',['0 0',`${bend} ${-steam.amplitude}`],duration,start,null,true)}
      ${cycle('opacity',[0,steam.opacity*(1-i*.05),steam.opacity*.7,0],duration,start,'0;.22;.64;1')}</path>`
  }).join('')
  const vapor = group('steam',pivot([x,y],cycle('rotate',[-3,4,-3],steam.duration*1.25,steam.delay),
    `<g>${cycle('translate',['0 0','3 -8','0 0'],steam.duration,steam.delay)}${plume}</g>`)+curls,plume)
  const light = group('lamp',`<defs>
    <radialGradient id="glow"><stop stop-color="#FFE6AC"/><stop offset=".55" stop-color="#FFD58A"/><stop offset="1" stop-color="#EBA64F" stop-opacity="0"/></radialGradient>
    <mask id="shade" maskUnits="userSpaceOnUse" x="290" y="130" width="465" height="280"><path fill="white" d="M499 190Q530 150 749 140Q730 193 500 199Z M330 354Q400 313 565 328L570 382H330Z"/></mask></defs>
    <g mask="url(#shade)" opacity="0">${cycle('opacity',[0,lamp.amplitude*(night?1:.45),0],lamp.duration,lamp.delay)}
    <ellipse cx="626" cy="166" rx="134" ry="38" fill="url(#glow)"/><ellipse cx="468" cy="342" rx="130" ry="45" fill="url(#glow)"/></g>`)
  const times='0;.045;.105;1'
  const lift = cycle('translate',['0 0',`0 ${-corner.amplitude}`,'0 0','0 0'],corner.duration,corner.delay,times)
  const turn = cycle('rotate',[0,-1.2,0,0],corner.duration,corner.delay,times)
  const tip = group('corner',`<path d="${parts.corner.d}" fill="#482A19" opacity="0">${cycle('opacity',[0,.42,0,0],corner.duration,corner.delay,times)}</path>
    <g>${lift}${pivot(parts.corner.pivot,turn,use('corner'))}</g>`,use('corner'))
  return light+vapor+tip
}

export function animated(data,mode) {
  const key = `${data.season}-${mode}`, scene = scenes[key], parts = masks(key)
  const defs = []
  function image(id,[x,y,w,h],ext='png') {
    const bytes = readFileSync(local(`layers/${key}/${id}.${ext}`))
    defs.push(`<image id="plate-${id}" x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/${ext==='jpg'?'jpeg':ext};base64,${bytes.toString('base64')}"/>`)
  }
  image('base',[0,0,2172,724],'jpg')
  for (const [id,{box}] of Object.entries(parts)) image(id,box)
  if (['summer','winter'].includes(scene[8])) image('pier',[1590,261,35,17])
  if(data.season!=='summer') image('plume',[scene[0]-50,253,121,153])
  const use = id => `<use href="#plate-${id}"/>`
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2172" height="724" viewBox="0 0 2172 724">
    <title>${data.date} · MinatoDays</title><defs>${defs.join('')}</defs>${use('base')}
    ${harbor(scene,mode==='night',parts,use)}${dog(parts,use)}${interior(scene,mode==='night',parts,use)}
    ${printing(data,key,true)}</svg>`)
}

export async function verifySvg(bytes) {
  const {info,data} = await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  if(info.width!==2172 || info.height!==724 || data[3]!==255 || data.at(-1)!==255) {
    throw Error('SVG 底圖或尺寸錯誤')
  }
}
