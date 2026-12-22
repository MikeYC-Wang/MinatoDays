const $ = id => document.getElementById(id)
const names = {body:'柴犬呼吸',ears:'耳朵',steam:'蒸氣',water:'波光',ship:'港船',clouds:'雲層',lamp:'檯燈',circle:'朱圈',corner:'紙角'}
let original, guides, svg, request, imageURL
const disabled = new Set()

for(const [id,name] of Object.entries(names)) {
  const label=document.createElement('label')
  const box=document.createElement('input')
  box.type='checkbox'
  box.checked=true
  box.onchange=()=>{
    if(box.checked) disabled.delete(id)
    else disabled.add(id)
    show(svg.getCurrentTime(),svg.animationsPaused())
  }
  label.append(box,name)
  $('switches').append(label)
}

function show(time=0,paused=false) {
  const copy=original.cloneNode(true)
  for(const id of disabled) {
    const group=copy.querySelector(`#${id}`)
    if(!group) continue
    if(['water','clouds','lamp'].includes(id)) group.remove()
    else group.querySelectorAll('animate,animateTransform').forEach(el=>el.remove())
  }
  $('art').replaceChildren(copy)
  svg=copy
  svg.setCurrentTime(time)
  if(paused) svg.pauseAnimations()
  $('pause').textContent=paused?'播放':'暫停'
}

function drawGuides() {
  if(!guides) return
  const {parts,scene:[x,y,,,sky,sea]}=guides
  const outlines=[...Object.values(parts).map(p=>p.d),sky,sea,'M499 190Q530 150 749 140Q730 193 500 199Z']
  const points=[...Object.values(parts).map(p=>p.pivot),[x,y],[626,166]]
  const paths=$('masks').checked?outlines.map(d=>`<path d="${d}" fill="#38eac744" stroke="#38eac7" stroke-width="2"/>`).join(''):''
  const markers=$('anchors').checked?points.map(([a,b])=>`<path d="M${a-11} ${b}h22m-11 -11v22" stroke="#ff5298" stroke-width="5"/>`).join(''):''
  $('guides').innerHTML=`<svg viewBox="0 0 2172 724">${paths}${markers}</svg>`
}

async function load() {
  request?.abort()
  request=new AbortController()
  const {signal}=request
  const type=$('type').value
  const params=new URLSearchParams({date:$('date').value,mode:$('mode').value,type})
  $('error').textContent=''
  try {
    const [image,config]=await Promise.all(['render','guides'].map(path=>fetch(`/${path}?${params}`,{signal})))
    if(!image.ok) throw Error(await image.text())
    if(!config.ok) throw Error(await config.text())
    const blob=await image.blob()
    const settings=await config.json()
    const text=type==='svg'?await blob.text():null
    if(signal.aborted) return
    guides=settings
    $('season').value={spring:'04',summer:'07',autumn:'10',winter:'12'}[guides.key.split('-')[0]]
    $('info').textContent=`${guides.key} · 2172 × 724 · ${(blob.size/1e6).toFixed(2)} MB`
    $('switches').disabled=$('pause').disabled=$('replay').disabled=type!=='svg'
    if(imageURL) URL.revokeObjectURL(imageURL)
    if(type==='svg') {
      original=new DOMParser().parseFromString(text,'image/svg+xml').documentElement
      show()
    } else {
      const img=new Image()
      imageURL=URL.createObjectURL(blob)
      img.src=imageURL
      $('art').replaceChildren(img)
    }
    drawGuides()
  } catch(error) {
    if(error.name!=='AbortError') $('error').textContent=error.message
  }
}

$('season').onchange=()=>{ $('date').value=`2026-${$('season').value}-22`; load() }
for(const id of ['mode','date','type']) $(id).onchange=load
for(const id of ['masks','anchors']) $(id).onchange=drawGuides
$('width').onchange=()=>{ $('frame').style.width=$('width').value }
$('pause').onclick=()=>{
  if(svg.animationsPaused()) svg.unpauseAnimations()
  else svg.pauseAnimations()
  $('pause').textContent=svg.animationsPaused()?'播放':'暫停'
}
$('replay').onclick=()=>show()
if(location.protocol==='file:') location.replace('http://localhost:4173/')
else load()
