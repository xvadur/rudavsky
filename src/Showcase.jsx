import React, {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowRight, Eye, EyeOff, Maximize, Minimize, Minus, Moon, Pause, Play, Plus, Scan, Sun} from 'lucide-react'
import {createShowcase} from './showcaseScene.js'
import {artFiles} from './showcaseArtwork.js'
import './showcase.css'

const stops = [
  ['Veľká lóža XVADUR', 'Z lustra v protiľahlej lodi vidíš, kde sa na päťdesiatmetrovej mozaike stretáva ruka so svojím odrazom.', 'mozaika'],
  ['Os chrámu', 'Na jednej priamke ležia rysovacia doska, Slnko v srdci planetária a oko nad oltárom.', 'apsida'],
  ['Rysovacia doska', '„Skúmam svet. Staviam s AI.“ Dve vety na malej oranžovej vizitke. Vedľa nich znak z kresby Ľavá ruka.', 'chram'],
  ['Deň v súkolí', 'Najdlhšia úloha trvala 23 h 26 min. Do celého dňa jej chýbalo iba 34 minút.', 'apsida'],
  ['Oko nad oltárom', 'Počítadlo zaznamenalo za celý čas 57,3 miliardy tokenov. Ktorá z viet obrátila pohľad späť na autora?', 'obloha'],
  ['Homér', 'Keby o tej bytosti spieval grécky básnik, kde by začal? Pri krídlach či pri ruke, ktorá sa zdvihla z vody?', 'obloha'],
  ['Trinásť týždňov', 'Každý kamienok je jeden deň. Snímka zachytila 91 dní za sebou. Adam číta október až december ako 92 kalendárnych dní.', 'mozaika'],
  ['Medzi prstami', 'Nad vodou ruka klesá. Pod hladinou sa dvíha. Len ten, kto sa pozerá z lustra, vidí obe.', 'mozaika']
]
const last=stops.length-1

export default function Showcase(){
  const root=useRef(null), surface=useRef(null), world=useRef(null)
  const [chapter,choose]=useState(0), [day,mark]=useState(1)
  const [playing,play]=useState(false), [night,darken]=useState(false)
  const [immersive,expand]=useState(false), [hidden,hide]=useState(false)
  const [status,setStatus]=useState('loading')
  const [title,caption,art]=stops[chapter]

  function go(index){
    play(false)
    const next=(index+stops.length)%stops.length
    if(next===chapter)world.current?.go(next)
    choose(next)
  }
  useEffect(()=>{
    let live=true
    const ready=()=>{if(live)setStatus('ready')}
    const fail=()=>{if(live)setStatus('fallback')}
    try{
      world.current=createShowcase(surface.current,{ready,fail,select(index,cell){
        if(!live)return
        play(false)
        if(cell)mark(cell)
        choose(index)
        hide(false)
      }})
    }catch(error){
      console.warn('3D scénu sa nepodarilo zobraziť.',error)
      fail()
    }
    const change=()=>expand(document.fullscreenElement===root.current)
    document.addEventListener('fullscreenchange',change)
    return ()=>{
      live=false
      document.removeEventListener('fullscreenchange',change)
      world.current?.dispose()
      world.current=null
    }
  },[])
  useEffect(()=>{world.current?.go(chapter)},[chapter])
  useEffect(()=>{world.current?.light(night)},[night])
  useEffect(()=>{world.current?.highlight(chapter===6?day:null)},[day,chapter])
  useEffect(()=>{
    if(!playing||status==='loading')return
    const timer=window.setTimeout(()=>{
      if(chapter===last)play(false)
      else choose(chapter+1)
    },chapter===0?5500:8400)
    return ()=>window.clearTimeout(timer)
  },[chapter,playing,status])

  function togglePlay(){
    if(!playing&&chapter===last)choose(0)
    play(!playing)
  }
  async function fullscreen(){
    if(document.fullscreenElement)return document.exitFullscreen()
    if(immersive)return expand(false)
    if(root.current.requestFullscreen){
      try{await root.current.requestFullscreen();return}catch{/* iOS: use the viewport. */}
    }
    expand(true)
  }
  function key(e){
    if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return
    switch(e.key){
      case 'ArrowRight':go(chapter+1);break
      case 'ArrowLeft':go(chapter-1);break
      case 'Home':go(0);break
      case 'End':go(last);break
      case 'Escape':hide(false);if(!document.fullscreenElement)expand(false);break
      case '-':world.current?.zoom(.8);break
      case '+':case '=':world.current?.zoom(1.25);break
      case ' ':if(e.target!==surface.current)return;togglePlay();break
      default:return
    }
    e.preventDefault()
  }
  const action=(label,icon,fn,pressed)=>(
    <button type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={fn}>{icon}</button>
  )
  return <section ref={root} className={'xv-showcase'+(immersive?' is-full':'')+(hidden?' is-clear':'')} onKeyDown={key} aria-label="Showcase · Veľká lóža XVADUR">
    <canvas ref={surface} data-render={status} aria-label="Priestor Veľkej lóže. Ťahaním sa rozhliadaj, šípkami prepínaj pohľady. Tlačidlami plus a mínus meníš priblíženie." tabIndex={0} onPointerDown={()=>play(false)} />
    {status==='fallback'&&<img className="xv-fallback" src={artFiles[art]} alt="Výtvarná predloha k tejto časti príbehu"/>}
    {status==='loading'&&<div className="xv-loading" role="status"><img src="/znak.svg" alt=""/>Otváram lóžu…</div>}
    <div className="xv-display">
      {status==='ready'&&!hidden&&<>
        {action('Oddialiť',<Minus/>,()=>world.current.zoom(.8))}
        {action('Priblížiť',<Plus/>,()=>world.current.zoom(1.25))}
        {action('Obnoviť pohľad',<Scan/>,()=>world.current.go(chapter))}
        {action(night?'Rozvidnieť':'Zotmieť',night?<Sun/>:<Moon/>,()=>darken(!night),night)}
      </>}
      {action(hidden?'Ukázať príbeh':'Skryť príbeh',hidden?<Eye/>:<EyeOff/>,()=>hide(!hidden),hidden)}
      {action(immersive?'Ukončiť celú obrazovku':'Celá obrazovka',immersive?<Minimize/>:<Maximize/>,fullscreen)}
    </div>
    {!hidden&&<div className="xv-score">
      <div className="xv-verse" aria-live="polite" aria-atomic="true">
        <h1 key={chapter}>{title}</h1>
        <p>{caption}</p>
        {chapter===5&&status==='ready'&&<small className="xv-credit">3D sken · SMK – Statens Museum for Kunst · KAS210 · CC0</small>}
        {chapter===6&&status==='ready'&&<label className="xv-day">
          <span>{day}. deň · {Math.ceil(day/7)}. týždeň</span>
          <input type="range" min="1" max="91" value={day} aria-label="Kamienok v sérii 91 dní"
            onChange={e=>{play(false);mark(+e.target.value)}}/>
        </label>}
      </div>
      <div className="xv-transport">
        <button type="button" className="xv-play" onClick={togglePlay} aria-pressed={playing}>
          {playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}
          {playing?'Pozastaviť':chapter===last?'Od začiatku':status==='fallback'?'Prehrať príbeh':'Spustiť prelet'}
        </button>
        <nav className="xv-steps" aria-label="Pohľady">
          {action('Predchádzajúci pohľad',<ArrowLeft/>,()=>go(chapter-1))}
          {stops.map(([name],i)=><button type="button" key={name}
            aria-label={name} title={name} aria-current={chapter===i?'step':undefined}
            onClick={()=>go(i)}><span/></button>)}
          {action('Ďalší pohľad',<ArrowRight/>,()=>go(chapter+1))}
        </nav>
      </div>
    </div>}
  </section>
}
