import {readFileSync, writeFileSync} from 'node:fs'
const local = path => new URL(path, import.meta.url)
const layout = JSON.parse(readFileSync(local('layout.json')))
const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date())
const [date=today, mode='day'] = process.argv.slice(2)
const instant = new Date(date+'T00:00:00Z')
if (!Number.isFinite(+instant) || instant.toISOString().slice(0,10)!==date || !['day','night'].includes(mode)) throw Error('Use YYYY-MM-DD day|night')
const [year,m,d] = date.split('-').map(Number)
const season = ['winter','spring','summer','autumn'][Math.floor(m%12/3)]
const key = season+'-'+mode
const {calendarQuad:c,gridQuad:g} = layout.assets[key]
const paper = readFileSync(local('backgrounds/'+key+'.png')).toString('base64')
const start = new Date(Date.UTC(year,m-1,1)).getUTCDay()
const count = new Date(Date.UTC(year,m,0)).getUTCDate()
const rows = 1+Math.ceil((start+count)/7)
const ink='#132F3A',red='#AE3821'
const svg=['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2172" height="724" viewBox="0 0 2172 724">',
 '<image width="2172" height="724" xlink:href="data:image/png;base64,'+paper+'"/>',
 '<g font-family="Georgia,Times New Roman,serif" font-weight="bold" text-anchor="middle">']
function xy(u,v,[a,b,e,f]=g){
 return a.map((x,i)=> (1-v)*((1-u)*x+u*b[i])+v*((1-u)*f[i]+u*e[i]))
}
function line(a,b){
 svg.push('<path d="M'+a+' L'+b+'" stroke="'+ink+'" stroke-width="1.6" opacity=".81"/>')
}
function label([x,y],value,size,color,angle){
 svg.push('<text transform="translate('+x+' '+y+') rotate('+angle+')" y="'+size*.33+'" font-size="'+size+'" fill="'+color+'">'+value+'</text>')
}
const month=instant.toLocaleString('en-US',{month:'long',timeZone:'UTC'}).toUpperCase()
label(xy(.5,.5,[c[0],c[1],g[1],g[0]]),month+' '+year,54,ink,-2.4)
for(let i=0;i<=7;i++) line(xy(i/7,0),xy(i/7,1))
for(let j=0;j<=rows;j++) line(xy(0,j/rows),xy(1,j/rows))
for(let i=-7;i<count;i++){
 const col=i<0?i+7:(start+i)%7
 const row=i<0?0:1+Math.floor((start+i)/7)
 const v=(row+.5)/rows
 const p=xy((col+.5)/7,v)
 if(i+1===d) {
  for(const [dx,dy,w] of [[0,0,6],[2,-1,2]])svg.push('<ellipse cx="'+(p[0]+dx)+'" cy="'+(p[1]+dy)+'" rx="35" ry="'+(154/rows+3)+'" fill="none" stroke="#C44323" stroke-width="'+w+'" opacity=".88"/>')
 }
 label(p,i<0?'SMTWTFS'[col]:i+1,(i<0?35:40)*Math.min(1,6/rows),col===0||col===6?red:ink,-2.4-v)
}
svg.push('</g></svg>')
writeFileSync(local('calendar-'+mode+'.svg'),svg.join('\n'))
