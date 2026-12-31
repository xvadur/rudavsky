import React,{useEffect,useRef} from 'react'
import {solids} from './solids'
const {cos,sin,PI}=Math,T=2*PI
function globe(c,x,y,r,sun=false){
 let g=c.createRadialGradient(x-.35*r,y-.5*r,.07*r,x-.08*r,y-.1*r,1.14*r)
 for(let [a,t]of [[0,'#fffbe6'],[.24,'#fee59e'],[.47,sun?'#ecaf4d':'#bb8335'],[.8,'#5d350e'],[1,'#e1a245']])g.addColorStop(a,t)
 c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=g;c.fill()
}
function glint(c,x,y,r,rgb='255,180,60'){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+',.77)');g.addColorStop(.21,'rgba('+rgb+',.28)');g.addColorStop(1,'rgba('+rgb+',0)')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function star(c,x,y,r){
 c.save();c.translate(x,y);glint(c,0,0,r*1.6);c.fillStyle='#ffecc5'
 for(let j=0;j<8;j++){c.beginPath();c.moveTo(-.8,0);c.lineTo(0,j%2?r*.62:r);c.lineTo(.9,0);c.fill();c.rotate(PI/4)}
 c.restore()
}
function seg(c,p,q,style,w=1){
 c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineWidth=w;c.strokeStyle=style;c.stroke()
}
function astro(c){
 const pt=(a,r)=>[cos(a)*r,sin(a)*r]
 const circle=(r,w=.8,a=.53)=>{c.beginPath();c.arc(0,0,r,0,T);c.lineWidth=w;c.strokeStyle='rgba(225,164,74,'+a+')';c.stroke()}
 circle(283,.9,.6);circle(277);circle(241);circle(188,.8,.64);circle(178,.75,.68);circle(170,.8,.38)
 c.setLineDash([1,4]);circle(221,.68);circle(175);circle(252);c.setLineDash([])
 for(let i=0;i<180;i++){
  const a=T*i/180;
  seg(c,pt(a,189),pt(a,189+(i%15===0?18:i%5===0?12:5)),'rgba(239,177,71,'+(i%5===0?.85:.57)+')',.65)
  if(i%2===0)seg(c,pt(a,277),pt(a,281),'#c79557',.55)
  if(i%15===0)seg(c,pt(a,216),pt(a,269),'#dfab65a6',.72)
 }
 for(let a of [-.24,2.95])seg(c,pt(a,146),pt(a,316),'#c49350',.65)
 for(let [a,r,z] of [[-2.65,244,10],[.55,227,8],[-.07,242,5],[-.43,228,4],[-3.13,236,4]]){
  let [x,y]=pt(a,r)
  c.save();c.translate(x,y);if(z>7){circle(z*2.35,.8);circle(z*3.4,.6)}
  globe(c,0,0,z)
  if(z==5){c.beginPath();c.ellipse(0,0,17,3,-.25,0,T);c.strokeStyle='#ffcb70';c.stroke()}
  c.restore()
 }
 for(let [a,r,z] of [[-1.57,174,16],[0,179,11],[PI,180,10],[3.64,218,6],[-.23,282,9],[2.67,228,6]])star(c,...pt(a,r),z)
}
function rotate([x,y,z],a,b,d){
 let u=x*cos(a)+z*sin(a),v=z*cos(a)-x*sin(a)
 let Y=y*cos(b)-v*sin(b),Z=y*sin(b)+v*cos(b)
 return [u*cos(d)-Y*sin(d),Y*cos(d)+u*sin(d),Z]
}
function rod(c,a,b,front){
 const dx=b[0]-a[0],dy=b[1]-a[1],f=Math.hypot(dx,dy)||1
 const w=front?4.25:1.55,nx=-dy*w/f/2,ny=dx*w/f/2
 const fill=c.createLinearGradient(a[0]-nx,a[1]-ny,a[0]+nx,a[1]+ny)
 for(let [t,col] of [[0,'#925013'],[.21,'#ffd57b'],[.33,'#fff3cf'],[.6,'#dfa047'],[.85,'#ad6822'],[1,'#ffec93']])fill.addColorStop(t,col)
 if(front){seg(c,a,b,'#f49b3722',10);seg(c,a,b,'#f49b3724',7)}
 seg(c,a,b,fill,w)
}
function paint(c,model,rot,dual,stars){
 let [a,b,d]=rot
 const tr=p=>rotate(p,a,b,d)
 const proj=p=>{const [x,y,z]=tr(p),s=138*5.7/(5.7-z);return [x*s,y*s,z]}
 let points=model.v.map(proj)
 const faces=model.f.map(({face,n,mid})=>({face,normal:tr(n),z:tr(mid)[2],mid:proj(mid)})).sort((p,q)=>p.z-q.z)
 let fronts=new Set(),corners=new Set()
 c.lineCap='round'
 let field=c.createRadialGradient(0,-16,13,0,0,192)
 field.addColorStop(0,'#bf853527');field.addColorStop(.69,'#eda3451d');field.addColorStop(1,'#c1822f00')
 c.fillStyle=field;c.fillRect(-205,-205,410,410)
 for(let e of model.e){
  c.globalAlpha=.54;rod(c,points[e[0]],points[e[1]],false)
 }
 c.globalAlpha=1
 for(let {face,normal:n,mid} of faces){
  if(n[2]<Math.hypot(...model.f[0].mid)/5.7)continue
  c.save();c.beginPath()
  face.forEach((v,j)=>{const p=points[v];if(!j)c.moveTo(...p.slice(0,2));else c.lineTo(...p.slice(0,2))
    let q=face[(j+1)%face.length];fronts.add([q,v].sort().join(','));corners.add(v)})
  c.closePath();c.clip()
  let l=Math.min(1,Math.max(0,.27-n[1]*.6-.42*n[0]))
  const grad=c.createLinearGradient(mid[0]-60,mid[1]-60,mid[0]+63,mid[1]+65)
  grad.addColorStop(0,'rgba(255,215,143,'+(.065+l*.39)+')')
  grad.addColorStop(.65,'rgba(74,54,38,'+(.30+l*.32)+')')
  grad.addColorStop(1,'rgba(235,163,86,'+(.08+l*.24)+')')
  c.fillStyle=grad;c.fillRect(-180,-180,360,360)
  c.globalAlpha=.46;c.drawImage(stars,-175,-175,350,350)
  c.globalAlpha=.25
  for(let j=0;j<face.length;j++){
    seg(c,points[face[j]],points[face[(j+2)%face.length]],'#fbc978',.44)
    seg(c,points[face[j]],mid,'#ffd290',.46)
  }
  c.restore()
 }
 if(dual){
  for(let i=0;i<faces.length;i++){
   for(let j=0;j<i;j++)if(faces[i].face.filter(v=>faces[j].face.includes(v)).length===2){
    seg(c,faces[i].mid,faces[j].mid,'#56e7d933',6);seg(c,faces[i].mid,faces[j].mid,'#7bf4db',1.55)
   }
   let [x,y]=faces[i].mid;glint(c,x,y,10,'89,250,231'); c.fillStyle='#d3ffff';c.beginPath();c.arc(x,y,2.3,0,T);c.fill()
  }
 }
 for(let e of model.e)if(fronts.has(e.slice().sort().join(',')))rod(c,points[e[0]],points[e[1]],true)
 for(let j=0;j<points.length;j++){
  const [x,y,z]=points[j],front=corners.has(j);c.globalAlpha=front?1:.48
  if(front)glint(c,x,y,18)
  globe(c,x,y,front?5.3+z*2:2.6,true)
  if(front&&j%4===0)star(c,x-1,y-2,7)
 }
 c.globalAlpha=1
}
export function Orrery({index,dual=false,large=false}){
 const ref=useRef(null)
 useEffect(()=>{
  let cv=ref.current,ct=cv.getContext('2d'),running=false,job,active=true
  let mx=0,my=0,zoom=1,spin=0,prev=0,drag=null
  const stop=matchMedia('(prefers-reduced-motion: reduce)').matches
  let cache=document.createElement('canvas'),s=cache.getContext('2d')
  cache.width=cache.height=620;let seed=54
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let j=0;j<3000;j++){s.fillStyle='rgba(255,219,143,'+r()*.89+')';let z=r()*1.7;s.fillRect(620*r(),620*r(),z,z)}
  const repaint=()=>{
   let w=cv.clientWidth,h=cv.clientHeight,sc=Math.min(2,window.devicePixelRatio||1)
   if(w<2||h<2)return
   if(cv.width!==Math.floor(w*sc)||cv.height!==Math.floor(h*sc)){cv.width=Math.floor(w*sc);cv.height=Math.floor(h*sc)}
   ct.setTransform(1,0,0,1,0,0);ct.clearRect(0,0,cv.width,cv.height);ct.translate(cv.width/2,cv.height*(large?.5:.463))
   let scale=Math.min(cv.height/(large?476:382),cv.width/(large?606:561))
   ct.scale(scale,scale);ct.save();ct.rotate(.052*Math.sin(spin));astro(ct);ct.restore()
   ct.scale(zoom,zoom)
   let a=(index==4?.41:.54)+mx+spin,b=(index==4?-.24:-.32)+.23*Math.sin(spin*.76)+my
   paint(ct,solids[index],[a,b,.054],dual,cache)
  }
  const tick=t=>{job=0;if(!running||!active)return
   if(!drag)spin+=Math.min(.055,prev?(t-prev)*.001:0)*.127
   prev=t;repaint();job=requestAnimationFrame(tick)}
  const resize=new ResizeObserver(repaint);resize.observe(cv)
  const watch=new IntersectionObserver(([q])=>{running=q.isIntersecting&&!stop;prev=0;if(running&&!job)job=requestAnimationFrame(tick);else repaint()})
  watch.observe(cv)
  cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)}
  cv.onpointermove=e=>{if(!drag)return;mx+=(e.clientX-drag[0])*.009;my+=(e.clientY-drag[1])*.009;drag=[e.clientX,e.clientY];repaint()}
  cv.onpointerup=cv.onlostpointercapture=cv.onpointercancel=()=>drag=null
  cv.ondblclick=()=>{mx=my=spin=0;zoom=1;repaint()}
  cv.onkeydown=e=>{
    if(e.key.startsWith('Arrow')){e.preventDefault();mx+=e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0;my+=e.key==='ArrowUp'?-.2:e.key==='ArrowDown'?.2:0;repaint()}
    if(e.key===' '){e.preventDefault();running=!running;if(running&&!job)job=requestAnimationFrame(tick)}
  }
  repaint()
  return()=>{active=false;resize.disconnect();watch.disconnect();cancelAnimationFrame(job)}
 },[index,dual,large])
 return <canvas tabIndex={0} role="img" aria-label={solids[index].name+'. Ťahaním alebo šípkami otáčaj. Medzerníkom zastav pohyb.'} ref={ref}/>
}

