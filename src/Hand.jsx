import React,{useEffect,useRef,useState} from 'react'
import {Pause,Play,RotateCcw,Undo2,PenTool,Download,ArrowRight,ArrowLeft} from 'lucide-react'
import data from './ink.json'
const {cos,sin,PI}=Math,T=2*PI
const clip=t=>Math.max(0,Math.min(1,t))
function ease(a,b,t){let f=clip((t-a)/(b-a));return f*f*(3-2*f)}
const names=['Zvedavosť','Neistota','Odvaha','Radosť']
function atmosphere(){
 const c=document.createElement('canvas'),s=c.getContext('2d')
 c.width=1350;c.height=850
 let a=s.createRadialGradient(702,422,0,700,460,714)
 a.addColorStop(0,'#18303e');a.addColorStop(.33,'#0e202e');a.addColorStop(.76,'#050d1b');a.addColorStop(1,'#030612')
 s.fillStyle=a;s.fillRect(0,0,c.width,c.height)
 let seed=8
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<2450;i++){
   let x=rng()*1350,y=rng()*850,k=rng(),sz=.24+1.6*k**8
   s.globalAlpha=.15+.73*rng();s.fillStyle=rng()>.3?'#eec779':'#e0f9ff';s.fillRect(x,y,sz,sz)
 }
 return c
}
function after(points){
 const steps=Math.max(2,Math.ceil(points.length/600))
 const v=[]
 for(let i=0;i<points.length;i++){
   const p=points[i],q=points[i+1]||p
   if(i%steps===0||i===points.length-1)v.push(p)
   const n=Math.min(20,Math.floor(Math.hypot(p[0]-q[0],p[1]-q[1])*58))
   if(steps<=2)for(let k=1;k<n;k++)v.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n])
 }
 return v
}
const studio=['Kresli ťahom na plochu. Pridaj aj ďalšie čiary.','Obíď tvar ťahaním. Pohyb môžeš kedykoľvek zastaviť.']
function coordinates(cv,e){const a=cv.getBoundingClientRect(),r=Math.min(a.width*.315,a.height*.355);return [(e.clientX-a.left-a.width/2)/r,(a.height/2-e.clientY+a.top)/r]}
export default function Hand(){
 const canvas=useRef(), track=useRef(),stamp=useRef(),dot=useRef(),ref=useRef({t:0,x:0,y:0,zoom:1,lines:[],draft:[],last:null,angle:null})
 const [drawing,draw]=useState(false),[playing,play]=useState(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [phase,setPhase]=useState(0),[work,load]=useState('figure'),[rev,step]=useState(0),[guide,show]=useState(false)
 const bump=()=>step(s=>s+1)
 const st=ref.current
 function begin(){st.x=st.y=0;draw(true);play(false)}
 function apply(){
  if(!st.draft.length)return
  const pts=st.draft.flat(),mx=Math.max(1,...pts.map(p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))))
  st.lines=st.draft.map((path,i)=>[st.draft.length===1?.37:i*2/(st.draft.length-1)-1,after(path).map(([x,y])=>[x/mx,y/mx])])
  st.t=st.x=st.y=0;load('own');draw(false);play(true)
 }
 function change(t){st.t=t;st.x=st.y=0;setPhase(Math.floor(t/7));bump()}
 function photo(){const a=document.createElement('a');a.download='xvadur-ink-'+Math.floor(st.t*1000)+'.png';a.href=canvas.current.toDataURL();a.click()}
 useEffect(()=>{
  let cv=canvas.current,c=cv.getContext('2d'),bg=atmosphere(),id=0,live=true,old=0,previous=-1
  const lines=work==='own'?st.lines:data.mark
  function render(now=0){
   if(!live)return
   if(playing&&!drawing&&!st.angle&&old&&now)st.t=(st.t+Math.min(.08,(now-old)/1000))%28
   old=now
   const w=cv.width,h=cv.height,U=Math.min(w*.315,h*.355),t=st.t,a=T*t/28,part=Math.min(3,Math.floor(t/7))
   if(!drawing&&part!==previous){setPhase(part);previous=part}
   if(track.current){track.current.value=t;stamp.current.textContent='00:'+String(Math.floor(t)).padStart(2,'0')}
   c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0,w,h)
   c.translate(w/2,h/2);c.lineJoin='round';c.lineCap='round'
   if(drawing){
    c.strokeStyle='#c2bdad55';c.lineWidth=1;c.beginPath();c.moveTo(0,-h/2);c.lineTo(0,h/2);c.moveTo(-w/2,0);c.lineTo(w/2,0);c.stroke()
    if(guide){c.font=U*1.7+'px serif';c.textAlign='center';c.direction='rtl';c.textBaseline='middle';c.fillStyle='#dbc18555';c.fillText('יד',0,0)}
    c.strokeStyle='#ffe2a6';c.lineWidth=Math.max(2,U*.014)
    for(let points of st.draft){
     c.beginPath();points.forEach(([x,y])=>c.lineTo(x*U,-y*U));c.stroke()
    }
    return
   }
   const opens=ease(.85,6.6,t)*(1-ease(21,27.8,t))
   const reveal=ease(4,8.5,t)*(1-ease(21,27,t))
   const beat=ease(12,17,t)*(1-ease(20,26,t))
   const yaw=st.x+.27*sin(2*a)*opens, pitch=st.y+.22*sin(3*a)*opens
   const tremor=ease(7,11,t)*(1-ease(12,15,t))
   const compact=clip((1.7-w/h)*.57)
   const aperture=(1-.12*opens-.115*beat-.24*compact*opens)
   const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch)
   function point(x,y,z){
    let xx=ca*x+sa*z,zz=ca*z-sa*x,Y=y*cb-zz*sb,Z=y*sb+zz*cb,k=aperture*4.8*U/Math.max(2.1,5.05-Z)
    return [k*xx,-k*Y]
   }
   function ink(p,col,width,alpha){
    c.strokeStyle=col;c.lineWidth=width;c.globalAlpha=alpha;c.stroke(p)
   }
   c.globalCompositeOperation='lighter'
   const scale=Math.max(.56,U/220),copies=work==='own'?Math.max(2,Math.min(14,Math.floor(9500/(st.lines.reduce((a,l)=>a+l[1].length,0)||1)))):14
   for(let mirror of [-1,1]){
    const f=mirror===1
    for(let i=0;i<copies;i++){
     const off=i/(copies-1)-.5
     const phi=T*i/copies, path=new Path2D()
     const col=f?(i%4?'#64e5ed':'#e5e6b7'):(i%4?'#ff785a':'#ffe094')
     for(let [j,[z,q]]of lines.entries()){
      for(let k=0;k<q.length;k++){
       const [x,y]=q[k],g=k/(q.length-1),b=phi+.8*j+g*2*T+3*a*mirror
       const rad=(.006+opens*.024+tremor*.056+.021*beat)*(1+.35*sin(phi+3*a))
       const X=mirror*x*(1-.27*opens)+rad*cos(b)
       const Y=y*(1-.31*opens)+rad*sin(b)+beat*.14*cos(x*5+4*a)
       const Z=z*(.51*opens+.35*beat)+opens*.15*sin(a*2+mirror*1.2+phi+x*2.)+off*.16*opens
       const spin=mirror*(beat*(.39*sin(a*2)+z*.59)+.12*sin(4*a)*reveal)
       const p=point(X*cos(spin)-Y*sin(spin)+mirror*1.01*reveal,X*sin(spin)+Y*cos(spin),Z)
       if(!k)path.moveTo(...p);else path.lineTo(...p)
      }
     }
     ink(path,col,9*scale,.015+.015*opens)
     ink(path,col,1.18*scale,.063+.11*opens)
     if(i===copies-1)ink(path,f?'#b4fff3':'#ffe3a2',1.53*scale,.47)
    }
   }
   for(let k=0;k<1280;k++){
    const [z,line]=lines[k%lines.length]
    const b=k*2.39996323+a*(1+k%4),j=Math.floor(((k*.16903+t/28*(1+k%4))%1)*line.length)
    const [x,y]=line[j],side=k%2?-1:1,cloud=(.01+.15*opens)*(1+.69*cos(k*.613))
    const [u,v]=point(side*(x*(1-.27*opens)+reveal*1.01)+cloud*cos(b),y*(1-.12*opens)+cloud*sin(b),z*opens+cloud*cos(a+5*k))
    c.globalAlpha=.14+.46*(.5+.5*cos(b))
    c.fillStyle=k%2?'#ffbb7d':'#65efed'
    let r=(.55+(k%17===0?2.3:.89))*scale
    c.fillRect(u-r/2,v-r/2,r,r)
   }
   const light=c.createRadialGradient(0,0,0,0,0,U*1.36)
   light.addColorStop(0,'rgba(250,176,94,.12)');light.addColorStop(.44,'rgba(193,153,95,.04)');light.addColorStop(1,'transparent')
   c.fillStyle=light;c.globalAlpha=1;c.fillRect(-w/2,-h/2,w,h)
   c.globalCompositeOperation='source-over'
   if(playing)id=requestAnimationFrame(render)
  }
  function refresh(){cancelAnimationFrame(id);old=0;render()}
  function size(){const dpr=Math.min(devicePixelRatio,2);cv.width=Math.max(1,Math.floor(dpr*cv.clientWidth));cv.height=Math.max(1,Math.floor(dpr*cv.clientHeight));refresh()}
  const ro=new ResizeObserver(size);ro.observe(cv);size()
  cv.onpointerdown=e=>{
    cv.setPointerCapture(e.pointerId)
    if(drawing){if(st.draft.length>=32)return;let p=coordinates(cv,e);st.draft.push([p,[p[0]+.001,p[1]]]);st.last=e.pointerId}
    else st.angle=[e.clientX,e.clientY]
    refresh()
  }
  cv.onpointermove=e=>{
   if(drawing&&st.last===e.pointerId){
    const p=coordinates(cv,e);let line=st.draft.at(-1),v=line.at(-1)
    if(line.length<2048&&Math.hypot(v[0]-p[0],v[1]-p[1])>.005)line.push(p)
   }else if(!drawing&&st.angle){
    st.x+=(e.clientX-st.angle[0])*.009;st.y+=(e.clientY-st.angle[1])*.009;st.angle=[e.clientX,e.clientY]
   }else return
   refresh()
  }
  cv.onpointerup=cv.onlostpointercapture=cv.onpointercancel=()=>{st.angle=st.last=null;if(drawing)bump()}
  return()=>{live=false;cancelAnimationFrame(id);ro.disconnect();cv.onpointermove=cv.onpointerdown=cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=null}
 },[drawing,playing,work,guide,rev])
 return <div className="studio"><div className="studio-content"><canvas ref={canvas} aria-label="Ľavá ruka. Tvar z dvoch zrkadlených súborov ťahov."/>
 <div className="ink-title"><small>XVADUR  ·  EMÓCIE II</small><h2>{drawing?'Môj ťah':names[phase]}</h2></div>
 {!drawing&&<div className="p-clock"><button aria-label={playing?'Zastaviť':'Pokračovať'} onClick={()=>play(!playing)}>{playing?<Pause/>:<Play/>}</button><span ref={stamp}/><input aria-label="Čas v kresbe" type="range" min="0" max="27.99" step=".01" ref={track} onInput={e=>{st.t=Number(e.target.value);play(false);bump()}}/><span>00:28</span><button aria-label="Vynulovať pohľad" onClick={()=>change(0)}><RotateCcw/></button><button aria-label="Uložiť obraz PNG" onClick={photo}><Download/></button></div>}</div>
 <div className="ink-actions">{!drawing?<><button className="primary" onClick={begin}><PenTool/>Kresliť vlastný znak</button>{work==='own'&&<button className="under" onClick={()=>{load('figure');change(0)}}>Adamova kresba</button>}<span>{studio[1]}</span></>:<>
 <button className="primary" disabled={!st.draft.length} onClick={apply}><Play/>Rozhýbať</button>
 <button disabled={!st.draft.length} onClick={()=>{st.draft.pop();bump()}}><Undo2/> Späť</button><button aria-pressed={guide} onClick={()=>show(!guide)}>{guide?'Skryť vzor':'Vzor יד · ruka'}</button>
 <button onClick={()=>{draw(false);play(true)}}>Zavrieť</button><span>{studio[0]} Kresba ostáva len v tejto karte.</span></>}</div></div>
}

