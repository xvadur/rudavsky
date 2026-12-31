import React,{useEffect,useMemo,useRef,useState} from 'react'
import {ArrowUpRight,ArrowLeft,ChevronRight,Pause,Orbit,Maximize2,Minimize2,Minus,Plus,Scan,Search,X} from 'lucide-react'
import {makeNetwork,groups} from './atlasGraph.js'
import {graphLens} from './graphLens.js'
import {clean} from './library'
import './network.css'
const net=makeNetwork()
const root='222'
const keys=net.nodes.map(n=>clean([n.title,n.copy,n.sub,n.tag].join(' ')))
const hues=v=>({'--ink-key':groups[v.type].color})
function indices(id,radius,hide){
 const select=net.byId.get(id)
 let a=new Set([id])
 if(radius)for(let k=0;k<radius;k++){
  const more=[...a].flatMap(s=>net.byId.get(s).links.map(l=>l.id))
  for(const key of more)a.add(key)
 }
 else a=new Set(net.byId.keys())
 return new Set([...a].map(k=>net.byId.get(k)).filter(v=>v===select||!hide.includes(v.type)).map(v=>v.index))
}
export default function AtlasGraph({initial}){
 const initialId=net.byId.has(initial)?initial:root
 const [id,change]=useState(initialId),[history,track]=useState([])
 const [radius,distance]=useState(0),[hide,filter]=useState([]),[query,setQuery]=useState('')
 const [spin,rotate]=useState(false),[large,expand]=useState(false),[error,fail]=useState(false)
 const visible=useMemo(()=>indices(id,radius,hide),[id,radius,hide])
 const canvas=useRef(),overlay=useRef(),camera=useRef(),pick=useRef(),box=useRef()
 const selected=net.byId.get(id)
 const note=useRef()
 const open=(key,remember=true)=>{
  if(note.current)note.current.scrollTop=0
  if(remember&&key!==id)track(h=>[...h.slice(-49),id])
  setQuery('');change(key);filter(f=>f.filter(j=>net.byId.get(key).type!==j))
  if(location.protocol!=='file:')window.history.replaceState(null,'','#/222'+(key===root?'':'/'+key))
 }
 pick.current=open
 useEffect(()=>{
  let engine
  try{engine=graphLens(canvas.current,overlay.current,net,k=>pick.current(k));camera.current=engine}
  catch{fail(true)}
  return ()=>engine?.close()
 },[])
 useEffect(()=>{camera.current?.focus(id,visible,spin)},[id,visible,spin])
 useEffect(()=>{
  if(!large)return
  const exit=e=>{if(e.key==='Escape')expand(false)}
  window.addEventListener('keydown',exit)
  return ()=>window.removeEventListener('keydown',exit)
 },[large])
 const matches=query.trim()?net.nodes.filter(n=>keys[n.index].includes(clean(query))).sort((a,b)=>Number(clean(b.title).startsWith(clean(query)))-Number(clean(a.title).startsWith(clean(query)))):[]
 const route=selected.url&&(location.protocol==='file:'&&['model/4','ruka','diela'].includes(selected.url)?'https://rudavsky.xvadur.com/':'')+'#/'+selected.url
 return <>
 <div className="km-title"><h1>Sieť 2:22</h1><p>{net.nodes.length} uzlov · {net.edges.length} väzieb</p></div>
 <div className={'km-room'+(large?' km-full':'')}>
  <div className="km-map">
   <canvas ref={canvas} aria-hidden="true"/>
   <canvas ref={overlay} className="km-hit" tabIndex={0} role="img" aria-label="Priestorová sieť Atlasu. Otáčaj ťahom alebo šípkami. Plus a mínus približujú, Home obnoví pohľad. Uzly nájdeš aj cez vyhľadávanie."/>
   {error&&<div className="km-warn">3D pohľad je nedostupný. Použi zoznam prepojení.</div>}
   <div className="km-ranges">
    {['Celá sieť','1 krok','2 kroky'].map((t,i)=><button key={i} aria-pressed={i===radius} onClick={()=>distance(i)}>{t}</button>)}
   </div>
   <div className="km-lens">
    <button aria-label={large?'Zmenšiť pohľad':'Rozbaliť sieť'} onClick={()=>expand(!large)}>{large?<Minimize2/>:<Maximize2/>}</button>
    <button aria-label="Priblížiť" onClick={()=>camera.current?.zoom(.77)}><Plus/></button>
    <button aria-label="Oddialiť" onClick={()=>camera.current?.zoom(1.3)}><Minus/></button>
    <button aria-label="Obnoviť pohľad" onClick={()=>{rotate(false);camera.current?.reset()}}><Scan/></button>
    <button aria-label={spin?'Zastaviť otáčanie':'Otáčať sieť'} aria-pressed={spin} onClick={()=>rotate(!spin)}>{spin?<Pause/>:<Orbit/>}</button>
   </div>
   <span className="km-count">{visible.size} / {net.nodes.length}</span>
   <div className="km-legend">{groups.map((g,i)=><button key={g.name} style={{'--ink-key':g.color}} aria-pressed={!hide.includes(i)} onClick={()=>filter(h=>h.includes(i)?h.filter(v=>v!==i):[...h,i])}><i/>{g.name}</button>)}</div>
  </div>
  <div ref={note} className="km-note">
   <div className="km-search">
    <Search size={17}/><input ref={box} aria-label="Hľadať uzol" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Moc, Alef, Tampa, Tolima…" onKeyDown={e=>{if(e.key==='Enter'&&matches.length)open(matches[0].id);if(e.key==='Escape')setQuery('')}}/>
    {query&&<button aria-label="Vyčistiť" onClick={()=>setQuery('')}><X size={15}/></button>}
   </div>
   {query.trim()?<div className="km-matches"><small>{matches.length?'Nájdené · '+matches.length:'Bez zhody'}</small>
    {matches.map(n=><button key={n.id} style={hues(n)} onClick={()=>open(n.id)}><i/>{n.title}<ChevronRight size={15}/></button>)}</div>:<>
    <div className="km-nav"><button disabled={!history.length} onClick={()=>{open(history.at(-1),false);track(h=>h.slice(0,-1))}}><ArrowLeft size={15}/>Späť</button><button onClick={()=>{open(root);distance(0);filter([]);rotate(false)}}>Stred · 2:22</button></div>
    <div className="km-content" key={id} style={hues(selected)}>
     <div aria-live="polite">
      <small><i/>{selected.sub}</small>
      <h2>{selected.title}</h2><p>{selected.copy}</p>
     </div>
     {(route||selected.href)&&<a className="under" target={selected.href||route.startsWith('http')?'_blank':undefined} href={selected.href||route} rel="noreferrer">{selected.href?'Otvoriť prameň':selected.type===4?'Vstúpiť do diela':'Otvoriť v atlase'}<ArrowUpRight size={16}/></a>}
     <h3>Spojenia · {selected.links.length}</h3>
     <div className="km-matches">{selected.links.map(l=>{
      const n=net.byId.get(l.id);return <button key={l.id} style={hues(n)} onClick={()=>open(l.id)} title={l.how}><i/>{n.title}<ChevronRight size={15}/></button>
     })}</div>
    </div>
   </>}
  </div>
 </div>
 <p className="minor km-help">Ťahom otáčaj, kolieskom alebo dvoma prstami približuj. Pravým tlačidlom posúvaj. Farba určuje druh uzla. Čiara označuje redakčnú väzbu, nie príčinu. Poloha je výsledkom priestorovej simulácie.</p>
 <div className="lv-inner"><section className="lv-grid"><div><small>Tri vstupy do siete</small><h2>Kam sa chceš pozrieť?</h2></div>
 <div className="lv-sources">{[['moc','Páka · 11:11 · MOC'],['t-tampa','Slovan · Tampa · Orlando'],['t-palenque','Palenque · pilot alebo strom?'],['d-hodiny','Samuel · 19 sekúnd']].map(([key,title])=><button key={key} onClick={()=>{open(key);distance(2);filter([]);camera.current?.reset();canvas.current.scrollIntoView({block:'center'})}}>{title}<ArrowUpRight size={17}/></button>)}</div></section>
 <section className="lv-grid"><h2>Keď zápis predbehne hodiny</h2><div><p>29. decembra o 02:19:44 prišlo číslo. O 02:21:04 bolo na fotografii. Až o 56 sekúnd sa čas na papieri stretol s hodinami. Keď to prečítaš odzadu, všimni si, kto čakal.</p><p className="minor">Základom bolo 161 textových zhôd a 107 časových značiek, vrátane kópií. V sieti sú vybrané situácie, všetky heslá, kapitoly a ich pramene. Súkromné výpisy v nej nie sú.</p></div></section></div>
 </>
}
