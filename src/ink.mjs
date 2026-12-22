import { effects, signature } from './motion.mjs'
import { theme } from './theme.mjs'

export function imprint(font, night) {
  const { x,y,text,size,spacing } = signature
  const path = font.getPath(text,0,0,size,{letterSpacing:spacing/size})
  const {x1,x2,y1,y2} = path.getBoundingBox()
  const shadow = night ? '#271B13' : '#482A19'
  const accent = night ? '#C69A56' : '#D9AE69'
  return `<g id="signature" aria-label="${text}" transform="translate(${x} ${y})">
    <defs>
      <filter id="soft" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="1.2"/></filter>
      <path id="credit" transform="translate(${-(x1+x2)/2} ${-(y1+y2)/2})" d="${path.toPathData(3)}"/>
      <path id="ornament" d="M142 -4L146 0 142 4 138 0Z M154 0H254" fill="${accent}" stroke="${accent}" stroke-width="1.5"/>
    </defs>
    <use href="#credit" y="1.5" fill="${shadow}" opacity=".6" filter="url(#soft)"/>
    <use href="#credit" fill="${night?'#F2D29A':'#F3D8A4'}" stroke="${shadow}" stroke-width="1.1" paint-order="stroke" opacity=".97"/>
    <g opacity=".82"><use href="#ornament"/><use href="#ornament" transform="scale(-1 1)"/></g>
  </g>`
}

export function brush(box, animated) {
  const c = effects.circle
  const x = Math.min(theme.ringRadius,box.width/2-7), y = box.height/2-5
  function stroke(second) {
    const delay = c.delay + (second ? c.overlap : 0)
    const total = delay + (second ? c.secondDuration : c.duration)
    const draw = animated && c.enabled
      ? `<animate attributeName="stroke-dashoffset" values="1;1;0" dur="${total}s" keyTimes="0;${delay/total};1" fill="freeze"/>` : ''
    const d = second
      ? `M6 ${-y} C${-1.29*x} ${-y-1} ${-1.32*x} ${y-1} -2 ${y} S${1.35*x} ${-y+1} 2 ${-y}`
      : `M4 ${-y} C${-1.26*x} ${-y-1} ${-1.4*x} ${y} -1 ${y} S${1.36*x} ${-y-1} 0 ${-y}`
    return `<path d="${d}" transform="${second?'translate(1.3 -.6) rotate(4)':'rotate(-2)'}" stroke="${second?theme.weekend:theme.red}" stroke-width="${second?2.3:theme.ringWidth}" ${draw?'pathLength="1" stroke-dasharray="1 1"':''}>${draw}</path>`
  }
  return `<g id="circle" transform="translate(${c.x} ${c.y}) scale(${c.amplitude})" fill="none" stroke-linecap="round" opacity="${c.opacity}">${stroke(false)}${stroke(true)}</g>`
}
