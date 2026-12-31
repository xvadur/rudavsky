import React,{useEffect,useRef,useState} from 'react'
import {Pause,Play,RotateCcw,ArrowRight} from 'lucide-react'
import {anchor,period,start,end,clockText,dateText,position,frameOffset,replayEvent,halfSquare} from './samuel'
import './clock.css'
const tau=2*Math.PI
const pad=v=>String(v).padStart(2,'0')
const offsets=k=> ((k-1)%4)*100/3+'% '+Math.floor((k-1)/4)*100/3+'%'
function dial(c,p,clock,ms){
 const scale=c.canvas.width/640
 c.setTransform(scale,0,0,scale,320*scale,320*scale)
 c.clearRect(-320,-320,640,640)
 const ring=(x,y,r,ink,w=1,fill='')=>{c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(ink){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}}
 const ray=(from,to,a,w,ink)=>{
  c.beginPath();c.strokeStyle=ink;c.lineWidth=w
  c.moveTo(from*Math.sin(a),-from*Math.cos(a));c.lineTo(to*Math.sin(a),-to*Math.cos(a));c.stroke()
 }
 const gold='#ffdc96',water='#86efec',r=252,b=halfSquare(r)
 c.save()
 c.lineWidth=.85;c.strokeStyle='#7ed6fa49';c.strokeRect(-b,-b,b*2,b*2)
 for(let i=0;i<4;i++)ray(0,Math.SQRT2*b,(i+.5)*tau/4,.75,'#c9ac8838')
 c.rotate(p.phase*tau/4);c.fillStyle='#ffdc9814';c.beginPath();c.moveTo(0,0);c.lineTo(-b,-b);c.lineTo(b,-b);c.closePath();c.fill()
 c.restore()
 ring(0,0,r,'#e5bf76',1.25)
 ring(0,0,r+16,'#ffe8aa99',1)
 ring(0,0,r+54,'#98734d',1)
 for(let i=0;i<152;i++)ray(i%38===0?241:252,i%8?260:267,i*tau/152,i%8?.86:1.9,i%8?'#d8c29e9a':gold)
 c.font='500 23px Georgia, serif';c.textAlign='center';c.textBaseline='middle'
 for(let i=0;i<12;i++){
  const a=i/12*tau
  c.fillStyle=i%3?'#ece2c8':gold
  c.fillText(i||12,287*Math.sin(a),-287*Math.cos(a)+1)
 }
 c.beginPath()
 for(let i=0;i<=200;i++){const a=i*tau/200;c.lineTo(.46*r*Math.sin(a),-.24*r*Math.sin(2*a))}
 c.strokeStyle='#ffdf9985';c.lineWidth=1.6;c.stroke()
 const [h,m,s]=clock.split(':').map(Number),seconds=s+ms/1000
 c.save();c.lineCap='round'
 for(const [angle,len,w,ink] of [[(h+m/60+seconds/3600)*tau/12,132,7,gold],[(m+seconds/60)*tau/60,204,4.6,'#fff6e3'],[seconds*tau/60,264,1.9,'#ff746d']]){
  ray(-18,len,angle,w+3,'#050813bf');ray(-18,len,angle,w,ink)
 }
 c.restore()
 ring(0,0,10,gold,2,'#791f1d');ring(0,0,4,null,0,'#ffb4a1')
 c.save();c.shadowBlur=15*scale;c.shadowColor=water
 const a=p.theta
 c.beginPath();c.arc(0,0,r,a-Math.PI/2-.55,a-Math.PI/2);c.strokeStyle=water;c.lineWidth=3.3;c.stroke()
 for(const [x,y] of [[r*Math.sin(a),-r*Math.cos(a)],[.46*r*Math.sin(a),-.24*r*Math.sin(2*a)]]){
  ring(x,y,10,'#86efec99',2,'#073a49');ring(x,y,5,null,0,'#e4fffe')
 }
 c.restore()
}
const pieces=Array.from({length:16},(_,i)=>i+1)
export default function SamuelClock(){
 const bg=useRef(),hands=useRef(),moment=useRef(Date.now())
 const [mirror,change]=useState(true),[mode,choose]=useState('live'),[pause,hold]=useState(false)
 const [t,set]=useState(moment.current)
 const p=position(t,mirror),live=mode==='live',replay=mode==='replay',event=replayEvent(t)
 function moveTo(value,nextMode=mode,stop=true){
  moment.current=value;set(value);choose(nextMode);hold(stop)
 }
 function toggle(){
  if(!pause){moveTo(moment.current,live?'cycle':mode,true);return}
  if(replay&&moment.current>=end)moveTo(start,'replay',false)
  else hold(false)
 }
 function pick(k){
  const base=replay?start+2000:moment.current-position(moment.current).ms
  moveTo(base+frameOffset(k,mirror,p.back),replay?'replay':'cycle')
 }
 useEffect(()=>{
  let dead=false,art,observer
  import('./mandala.js').then(({mandala})=>{
   if(dead)return
   art=mandala(bg.current)
   function fit(){art.resize();art.paint({turning:0,depth:0,yaw:0,pitch:0})}
   fit();observer=new ResizeObserver(fit);observer.observe(bg.current)
  })
  return ()=>{dead=true;observer?.disconnect();art?.close()}
 },[])
 useEffect(()=>{
  const canvas=hands.current,ctx=canvas.getContext('2d')
  let raf,prev=-100,last=-100,wall=moment.current,offset=performance.now()
  function draw(){
   const value=moment.current
   dial(ctx,position(value,mirror),clockText(value),Math.floor(value%1000))
  }
  function fit(){canvas.width=canvas.height=Math.round(Math.max(canvas.clientWidth,360)*Math.min(3,devicePixelRatio||1));draw()}
  const ro=new ResizeObserver(fit);ro.observe(canvas);fit()
  function frame(now){
   if(now-prev>=31||pause){
    prev=now
    const n=pause?moment.current:live?Date.now():Math.floor(wall+Math.max(0,now-offset))
    moment.current=replay?Math.min(n,end):n
    draw()
    if(now-last>62||pause||n>=end&&replay){last=now;set(moment.current)}
    if(replay&&n>=end){hold(true);return}
   }
   if(!pause)raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
  return ()=>{ro.disconnect();cancelAnimationFrame(raf)}
 },[mode,pause,mirror,pause?t:0])
 return <>
 <section className="sc-stage">
  <div className="sc-orbit">
   <div className="sc-face">
    <canvas className="sc-art" ref={bg} aria-hidden="true"/>
    <canvas className="sc-ticks" ref={hands} role="img" aria-label="Bratislavský ciferník s ručičkami a dvoma bodmi, ktoré prejdú kruh a ležatú osmičku za devätnásť sekúnd."/>
   </div>
  </div>
  <div className="sc-data">
   <small>Levicorpus  /  Samuel · DOBROAE</small>
   <h1>Hodiny</h1>
   <div className="sc-live"><span className={!pause&&live?'on':''}/>{pause?'Pauza':live?'Naživo':replay?'Záznam':'Posunuté'} · Bratislava · {dateText(t)}</div>
   <time className="sc-time">{clockText(t)}</time>
   <div className="sc-read">
    <div><small>Obeh · 19 s</small><b>{(Math.floor(p.ms/10)/100).toFixed(2).replace('.',',')} s</b></div>
    <div><small>Fáza</small><b>{p.phase+1} / 4</b></div>
    <div><small>Obraz</small><b>{!p.frame?'Stred':pad(p.frame)+(p.back?' ←':' →')}</b></div>
   </div>
   <div className="sc-modes"><button aria-pressed={mirror} onClick={()=>change(true)}>Samuel · 1 ↔ 16</button><button aria-pressed={!mirror} onClick={()=>change(false)}>3 + 16</button></div>
   <div className="sc-film">{pieces.map(k=><button key={k} aria-label={'Poloha '+k} title={'Poloha '+k} aria-pressed={p.frame===k} style={{backgroundPosition:offsets(k)}} onClick={()=>pick(k)}/>)}</div>
   <input type="range" min="0" max={replay?21000:18999} step="1" value={replay?t-start:p.ms} aria-label={replay?'Poloha záznamu':'Čas v obehu'} onChange={e=>moveTo((replay?start:t-p.ms)+Number(e.target.value),replay?'replay':'cycle')}/>
   <div className="sc-buttons">
    <button className="primary" onClick={toggle}>{pause?<Play/>:<Pause/>}{pause?'Prehrať':'Zastaviť'}</button>
    <button onClick={()=>moveTo(Date.now(),'live',false)} aria-pressed={live&&!pause}>Naživo</button>
    <button onClick={()=>moveTo(start,'replay',false)} aria-pressed={replay}><RotateCcw size={15}/>23:23</button>
   </div>
   <div className="sc-note">{replay?<><strong>{event[1]}</strong> {event[2]} · {clockText(start+event[0]*1000)}</>:<>Ručne vyber kameň a zastav čas. Tlačidlom Naživo sa vrátiš k hodinám.</>}</div>
  </div>
 </section>
 <div className="lv-inner">
  <section className="lv-grid"><div><small>28. december 2026 · 23:00 SEČ</small><h2>Čo sa vráti po devätnástich sekundách?</h2>
  <p>Hodinová a minútová ručička ukazujú čas v Bratislave. Červená ráta sekundy. Dva svetlé body sa riadia Samuelovým časom: jeden obieha kružnicu, druhý kreslí ∞. Vyrazili v rovnakej chvíli. Kým jeden prejde štvrť kruhu, druhý je na konci pravej slučky.</p></div>
  <div><p>Štvorec a kruh majú rovnaký obsah. Pri polomere r má strana štvorca dĺžku r√π. Ciferník má 152 dielikov, jedna fáza zaberá 38 dielikov a trvá 4,75 sekundy.</p>
  <p>V režime Samuel prejdeš mozaiku od prvého po šestnásty kameň a späť v 32 krokoch. V režime 3 + 16 patria tri sekundy stredu a ďalších šestnásť jednotlivým kameňom. Mení sa poradie, nie čas.</p></div></section>
  <section className="lv-grid"><div><small>Dve bodky a jeden návrat</small><h2>· 23:23 ·</h2><p>V pôvodnom zázname prišla prvá bodka o 23:23:05. O päť sekúnd neskôr prišlo 23:23, o ďalšie dve druhá bodka. O 23:23:18 sa zopakoval text. O 23:23:26 sa uzavrel 74. obeh od jedenástej večer.</p></div><div className="sc-mural"><div className="sc-fragment" style={p.frame?{backgroundPosition:offsets(p.frame)}:{backgroundSize:'contain'}}/><p className="minor">{p.frame?'Mozaika · kameň '+p.frame:'Tri sekundy pre celý obraz'}</p></div></section>
  <div className="lv-end"><a href="#/levicorpus" className="under">Rozložiť mandalu <ArrowRight/></a></div>
 </div>
 </>
}
