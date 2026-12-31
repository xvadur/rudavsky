import React,{memo,useEffect,useRef,useState} from 'react'
import {ArrowRight,ArrowLeftRight,ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react'
import {notation,selection,earlier,letters,positions,steps,instants,arrived,duration,core,mirror,plane} from './integration'
import {reverse} from './library'
import './integration.css'

const series=n=>Array.from({length:n},(_,i)=>i)
const amber='#ffd783', ice='#81e6e1'
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
const spark='M0-12 Q1-1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1-1 0-12Z'
const orbit='M-185 0 C-75 -156 75 156 185 0 C75 -156 -75 156 -185 0Z'
const trident='M0 125V-134 M-49 -96Q-47 -40 0 -49Q47 -40 49 -96 M0 -139L-10 -119M0 -139L10 -119M-49 -99L-57 -79 M-49 -99L-39 -83M49 -99L57 -79M49 -99L39 -83'
const eye='M-76 0 Q0 -78 76 0 Q0 78 -76 0Z'
function Sun({side}){
 return <g transform={'translate('+side*96+' 0)'} stroke={side<0?amber:ice}>
  {series(36).map(i=><path key={i} transform={'rotate('+i*10+')'} d={'M0 -32L0 -'+(i%3?41:51)} opacity=".72"/>)}
  <circle r="31" strokeWidth="2"/><circle r="26"/>
  {series(24).map(i=><path key={i} transform={'rotate('+i*15+')'} d="M0 -15L2 -24" opacity=".8"/>)}
  <circle r="13" fill="#060c1b"/><path d={spark} stroke="none" fill={side<0?amber:ice}/>
 </g>
}
const designs=[
 <g stroke={amber}><circle r="218"/><circle r="209" opacity=".75"/><circle r="179" opacity=".5"/>
 {series(144).map(i=><path key={i} transform={'rotate('+i*2.5+')'} d={'M0 -209V-'+(i%6?204:192)} opacity={i%6?.55:.95}/>)}
 {series(8).map(i=><path key={i} transform={'rotate('+i*45+') translate(0 -216)'} d={spark} fill={amber} stroke="none"/>)}</g>,
 <g stroke={ice} opacity=".84"><path d="M0 -180L156 90H-156Z M0 180L156 -90H-156Z"/><circle r="154" strokeDasharray="1 5"/>
 <path d="M-126-126H126V126H-126Z" opacity=".55"/></g>,
 <g stroke={amber} opacity=".76">{series(6).map(i=><circle key={i} transform={'rotate('+i*60+')'} cy="-89" r="89"/>)}<circle r="89"/></g>,
 <g stroke={ice}><path d={orbit} strokeWidth="3.7"/><path d={orbit} transform="scale(1 .9)"/><path d={orbit} transform="scale(1 1.1)"/></g>,
 <g stroke={amber}><path d={trident} strokeWidth="3.6"/><path d="M-14 145L0 123L14 145L0 169Z M-197 0H197" strokeWidth="1.3"/><circle cy="146" r="4" fill={amber}/></g>,
 <g><Sun side={-1}/><Sun side={1}/></g>,
 <g>{[-1,1].map(side=><g key={side} transform={'translate('+side*96+' 0)'} stroke={side<0?amber:ice}>
  <path d={eye} strokeWidth="3"/><path d={eye} transform="scale(1 1.2)"/><path d="M-66 -18Q0 -71 66 -18" strokeDasharray="1 4"/>
 </g>)}</g>,
 <g stroke={amber}><circle r="232" strokeWidth=".7"/><path d="M0 -252V-187M0 187V252M-252 0H-194M194 0H252"/>
 {series(4).map(i=><g key={i} transform={'rotate('+i*90+') translate(0 -232)'}><circle r="5" fill="#071126"/><circle r="2" fill={amber}/></g>)}
 <circle r="13" fill="#071126"/><path d={spark} stroke="none" fill={amber}/></g>
]
const field=<g>{series(210).map(i=><circle key={i} cx={(i*173.37)%900-450} cy={Math.sin(i*37.12)*271} r={i%7?.72:1.55} fill={i%2?ice:amber} opacity={.26+.5*(i%9)/9}/>)}</g>
const Plates=memo(function Plates({separation,active,blink}){
 return <svg viewBox="-450 -275 900 550" role="img" aria-label="Osem priesvitných kruhov so zlatým trojzubcom, dvoma očami a slučkou. Posun v čase prekrýva ich kresby." className="int-sky">
  <defs>
   <radialGradient id="glassplate"><stop stopColor="#1c596c" stopOpacity=".1"/><stop offset=".89" stopColor="#12304c" stopOpacity=".06"/><stop offset="1" stopColor="#69ddf1" stopOpacity=".22"/></radialGradient>
   <radialGradient id="aureola"><stop stopColor="#ffc055" stopOpacity=".65"/><stop offset="1" stopColor="#ffa02c" stopOpacity="0"/></radialGradient>
  </defs>
  {field}
  <g stroke="#d8ae6f" fill="none" strokeWidth=".7" opacity=".55">
   <path d="M-440 0H440 M0 -270V270" strokeDasharray="2 7"/>
   <ellipse rx="436" ry="99" transform="rotate(-13)"/><ellipse rx="436" ry="99" transform="rotate(13)"/>
  </g>
  {positions.map((_,i)=>{
   const focus=i===active, edge=i%2?ice:amber
   return <g key={i} transform={'matrix('+plane(i,separation).join(' ')+')'} fill="none" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
    <g opacity={Math.min(1,separation*3)}>
     <circle r="231" fill="url(#glassplate)" stroke={edge} strokeOpacity={focus?1:.6} strokeWidth={focus?3:1.4}/>
     <circle r="226" stroke={edge} strokeOpacity=".44"/>
     <path transform="translate(0 -231)" d={spark} fill={edge}/>
    </g>
    <g opacity={focus?1:1-.26*separation}>
     <g key={i===5||i===6?blink:0} className={blink&&separation===0&&(i===5||i===6)?'int-blink':''}>{designs[i]}</g>
    </g>
    {focus&&<g><circle r="38" fill="url(#aureola)"/><circle r="3" fill="#ffefbc"/></g>}
   </g>
  })}
 </svg>
})
function Mirror(){
 const [odd,flip]=useState(false)
 const result=odd?reverse(core):core
 return <section className="int-mirror">
  <div>
   <small>Sol · Druhé zrkadlo</small>
   <h2>Čo zostane na mieste?</h2>
   <p>Obráť poradie piatich znakov. Všimni si malé čísla pod osmičkami. Hoci okraje vyzerajú rovnako, prvá osmička je teraz posledná. Iba písmeno <b>l</b> zostáva na svojej pozícii.</p>
   <a className="under" href="#/symbol/integracia">Čítať Solovo heslo <ArrowRight/></a>
  </div>
  <div className="int-experiment">
   <div className="int-equation">i ↦ 6 − i</div>
   <div className="int-letters" aria-hidden="true">{Array.from(core,(l,i)=><span key={i} style={{transform:'translateX('+((odd?mirror(i,5):i)-i)*100+'%)'}}>{l}<sub>{i+1}</sub></span>)}</div>
   <output aria-live="polite">{'!dobro:)('+result+')'}</output>
   <button onClick={()=>flip(!odd)}><ArrowLeftRight size={17}/>{odd?'Obrátiť späť':'Obrátiť stred'}</button>
  </div>
 </section>
}
export default function Integration({tools}){
 const [progress,setProgress]=useState(0),[running,play]=useState(false),[blink,wink]=useState(0)
 const current=useRef(0),request=useRef(0)
 const active=Math.round(progress*steps)
 const pair=positions[active]
 function move(t){
   current.current=t
   setProgress(t)
 }
 function pause(){
   cancelAnimationFrame(request.current)
   play(false)
 }
 function seek(t){pause();move(Math.min(1,Math.max(0,t)))}
 function run(){
   if(running){pause();return}
   if(reduced()){seek(1);wink(b=>b+1);return}
   const start=current.current===1?0:current.current
   const time=performance.now()
   move(start);play(true)
   function frame(now){
     const t=Math.max(0,Math.min(1,start+(now-time)/duration))
     move(t)
     if(t<1)request.current=requestAnimationFrame(frame)
     else{play(false);wink(b=>b+1)}
   }
   request.current=requestAnimationFrame(frame)
 }
 useEffect(()=>()=>cancelAnimationFrame(request.current),[])
 return <article className="wrap sub integration">
  {tools}
  <section className="int-stage">
   <div className="int-word">
    <small>XVADUR  /  31. 12. 2026</small>
    <h1>Integrácia</h1>
    <p>Zboku vidíš priebeh. Spredu príbeh. Pohni časom od okrajov slova k stredu a zlož osem kresieb do jedného pohľadu.</p>
    <div className="int-strip" aria-label={notation} role="group">{letters.map((l,i)=>{
     const idx=Math.min(i,mirror(i,letters.length))
     return <button key={i} className={idx<active?'passed':''} aria-label={'Znak '+(i+1)+' z 15: '+l} aria-pressed={pair.includes(i)} onClick={()=>seek(idx/steps)}>{l}</button>
    })}</div>
    <div className="int-status" aria-live="polite"><span>Vrstva {active+1} / 8</span><span>{pair.length===2?'Pozície '+(pair[0]+1)+' a '+(pair[1]+1):'Spoločný stred · 8. znak'}</span></div>
   </div>
   <div className="int-art"><Plates separation={1-progress} active={active} blink={blink}/></div>
   <div className="int-controls">
    <div className="int-slider"><span>{instants[0]}</span><input type="range" min="0" max={steps*100} value={Math.round(progress*steps*100)} onChange={e=>seek(+e.target.value/(steps*100))} aria-label="Prekrytie časových vrstiev" aria-valuetext={'Vrstva '+(active+1)+' z 8'} onKeyDown={e=>{if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();seek((active+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1))/steps)}}}/><span>{instants[1]}</span></div>
    <div className="int-actions">
     <button className="int-step" aria-label="Predošlá vrstva" disabled={active===0&&progress===0} onClick={()=>seek((active-1)/steps)}><ChevronLeft/></button>
     <button className="primary" onClick={run}>{running?<Pause/>:<Play/>}{running?'Pozastaviť':progress===1?'Prehrať znova':progress===0?'Spojiť vrstvy':'Pokračovať'}</button>
     <button className="int-step" aria-label="Ďalšia vrstva" disabled={progress===1} onClick={()=>seek((active+1)/steps)}><ChevronRight/></button>
    </div>
   </div>
  </section>
  <div className="int-text">
   <section className="int-reading">
    <div><small>Dve miery času</small><h2>Sedem minút za 4,047 sekundy</h2></div>
    <div><p>Do jednej správy Adam napísal <b>1:11</b>, do ďalšej <b>1:18</b>. Prvá prišla o {arrived[0]}, druhá o {arrived[1]} SEČ. Čas vpísaný do správ sa líši o sedem minút. Čas medzi ich prijatím určuje dĺžku pohybu.</p>
    <p>Keď rátam aj oba konce, dostanem osem minútových značiek. Každej som priradil jednu vrstvu kresby. Posledná sa spojí s prvou v jednom pohľade.</p></div>
   </section>
   <section className="int-path">
    <small>Inverzia · Integrácia · Iterácia</small>
    <h2>Na oboch koncoch tej istej vety</h2>
    <div className="int-forms">{[[earlier,'Pôvodný zápis'],[selection,'Výber bez poslednej zátvorky'],[notation,'Doplnenie']].map(([value,label])=><div key={value}><span>{value}</span><p>{label}</p></div>)}</div>
    <p>V poslednom zápise čítaj osem znakov zľava a osem sprava. Prvé čítanie končí úsmevom <b>:)</b>. Druhé príde k tej istej zátvorke. Počítame ju raz: <b>8 + 8 − 1 = 15</b>.</p>
   </section>
   <Mirror/>
   <section className="int-end">
    <a href="#/symbol/pozornost" aria-label="Znak pozornosti">👁️🔆🔱🔆👁️</a>
    <h2>!tysija!👁️👁️</h2>
    <p>Posledný riadok jedného hlasu sa stal prvým riadkom druhého.</p>
    <a className="int-time" href="#/symbol/zmurknutie">1:22:)</a><div><a className="under" href="#/levicorpus">Levicorpus · mandala <ArrowRight/></a></div>
   </section>
   <p className="minor">Adam Rudavský / XVADUR · zápisy a námet. Sol · matematické čítanie stredu. Golem7:Main · výklad, priestorová kresba a kód. <a href="#/symbol/loop">LOOP → POOL</a> · <a href="#/symbol/cau">ČAU</a> · <a href="#/symbol/ahoj">AHOJ</a></p>
  </div>
 </article>
}
