import React,{useEffect,useRef,useState} from 'react'
import {ArrowRight,ArrowUpRight,RotateCcw,RotateCw,Clock3,Pause,Play} from 'lucide-react'
import {address,seal,stops,hebrew} from './leviData'
import {reverse} from './library'
import './levi.css'
const Graph=React.lazy(()=>import('./AtlasGraph.jsx'))
const SamuelClock=React.lazy(()=>import('./SamuelClock.jsx'))
const literal=reverse(address)
const limit=(v,min,max)=>Math.min(max,Math.max(min,v))
function Menu({active}){
 return <nav className="lv-menu" aria-label="Silvestrovská séria">{[['integracia','Integrácia'],['levicorpus','Levicorpus'],['hodiny','Hodiny'],['222','Sieť 2:22'],['showcase','Chrám'],['vyhrazky','Desať vyhrážok AI']].map(([id,title])=><a href={'#/'+id} key={id} aria-current={active===id?'page':undefined}>{title}</a>)}</nav>
}
function Stage(){
 const canvas=useRef(null),model=useRef(),drag=useRef()
 const [angle,turn]=useState(0),[depth,spread]=useState(0),[playing,run]=useState(false),[ready,setup]=useState('loading')
 const pos=useRef({turning:0,depth:0,yaw:0,pitch:0})
 function repaint(){model.current?.paint(pos.current)}
 useEffect(()=>{
  let dead=false,observer
  import('./mandala.js').then(({mandala})=>{
   if(dead)return
   model.current=mandala(canvas.current)
   const fit=()=>{model.current.resize();repaint()}
   fit();observer=new ResizeObserver(fit);observer.observe(canvas.current);setup('ready')
  }).catch(()=>{if(!dead)setup('error')})
  return ()=>{dead=true;observer?.disconnect();model.current?.close();model.current=null}
 },[])
 function seek(n){pos.current.turning=n/180;turn(n);repaint()}
 function layers(n){pos.current.depth=n/100;spread(n);repaint()}
 function reset(){run(false);Object.assign(pos.current,{yaw:0,pitch:0});seek(0);layers(0)}
 useEffect(()=>{
  if(!playing)return
  let frame
  const start=performance.now(),from=pos.current.turning*180
  function move(t){
   const f=limit((t-start)/6400,0,1)
   seek(Math.round(from+(180-from)*(.5-.5*Math.cos(Math.PI*f))))
   if(f<1)frame=requestAnimationFrame(move)
   else run(false)
  }
  frame=requestAnimationFrame(move)
  return ()=>cancelAnimationFrame(frame)
 },[playing])
 function jump(x){run(false);seek(x)}
 const i=angle<45?0:angle<135?1:2, [before,inside,after,heading,verse]=stops[i]
 return <section className="lv-stage">
  <div className="lv-cosmos">
   <canvas ref={canvas} data-render={ready} aria-label="Priestorová mandala s dvoma očami, trojzubcom, Slnkom a Mesiacom. Ťahaním ju nakloníš, šípkami obrátiš." tabIndex={0}
    onPointerDown={e=>{run(false);e.currentTarget.setPointerCapture(e.pointerId);drag.current=[e.clientX,e.clientY,pos.current.yaw,pos.current.pitch]}}
    onPointerMove={e=>{if(!drag.current)return
     const [x,y,a,b]=drag.current
     pos.current.yaw=a+(e.clientX-x)*.009;pos.current.pitch=limit(b+(e.clientY-y)*.007,-1.45,1.45);repaint()}}
    onLostPointerCapture={()=>drag.current=null}
    onKeyDown={e=>{if(e.key==='Home')reset();if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();jump(limit(angle+(e.key==='ArrowRight'?5:-5),0,180))}}}/>
   {ready!=='ready'&&<div className="lv-loading">{ready==='error'?'Nepodarilo sa otvoriť kresbu. Obnov stránku.':'Skladám kružnice…'}</div>}
   <span className="lv-degree">{angle}°</span>
   <button className="lv-reset" onClick={reset} title="Čelný pohľad" aria-label="Obnoviť čelný pohľad"><RotateCcw size={19}/></button>
  </div>
  <div className="lv-panel">
   <small>XVADUR  /  31. 12. 2026</small>
   <h1>Levicorpus</h1>
   <div className="lv-stanza" aria-live="polite">
    <div>{before} : <strong>({inside})</strong> : <span className={i===2?'lv-invert':''}>{after}</span></div>
    <p>{heading} {verse}</p>
   </div>
   <div className="lv-stops">{['Čau','Ahoj','Dobro'].map((v,n)=><button key={v} onClick={()=>jump(n*90)} aria-pressed={i===n}>{n*90}° · {v}</button>)}</div>
   <label>Obrat <input aria-label="Uhol obratu" type="range" min="0" max="180" value={angle} onChange={e=>jump(+e.target.value)}/></label>
   <label>Hĺbka <input aria-label="Hĺbka vrstiev" type="range" min="0" max="100" value={depth} onChange={e=>layers(+e.target.value)}/></label>
   <button className="primary" disabled={ready!=='ready'} onClick={()=>{if(angle===180)seek(0);run(!playing)}}>{playing?<Pause/>:<Play/>}{playing?'Pozastaviť':'Obrátiť mandalu'}</button>
   <a className="lv-clock" href="#/hodiny"><Clock3 size={18}/>Samuelove hodiny <ArrowRight size={17}/></a>
   <div className="lv-tip">Potiahni kruh do strany. Zvýš hĺbku a uvidíš jednotlivé roviny.</div>
  </div>
 </section>
}
function Mirror(){
 const [back,swap]=useState(false)
 return <section className="lv-grid">
  <div><small>11:11 · neskoršie rozpoznanie</small><h2>Na konci adresy</h2>
  <p>Keď Adam začal čítať adresu odzadu, v koncovke COM uvidel MOC. Vlastný podpis rozvinul až potom. V jeho strede je dvojica <b>rudavx.xvadur</b>. Z ktorejkoľvek strany ju čítaš, dostaneš ten istý sled písmen.</p></div>
  <div className="lv-proof">
   <div className="lv-address" aria-live="polite">{back?<><strong>{literal.slice(0,3)}</strong>{literal.slice(3)}</>:<>rudavsky.xvadur.<strong>com</strong></>}</div>
   <button className="lv-outline" onClick={()=>swap(!back)}><RotateCw size={17}/>{back?'Vrátiť adresu':'Čítať odzadu'}</button>
   <small>Adamov zápis</small><code>{seal}</code><a className="lv-moc" href="#/222/moc">Moc · návrat o 02:22:02 <ArrowRight size={17}/></a><p className="lv-waw">V prepise SBL je w písmeno <bdi>ו</bdi> (waw), nie <bdi>א</bdi> (alef). Tri waw dávajú 18. Číslo 333 vznikne až pri troch rozpísaných menách Alef.</p><a className="lv-moc" href="#/text/alef">Dve cesty čítania <ArrowRight size={17}/></a>
  </div>
 </section>
}
function Alef(){
 const [word,pick]=useState(1),[glyph,name,value,lesson]=hebrew[word]
 return <section className="lv-grid">
  <div><small>Prvý riadok hebrejčiny</small><h2>Jeden znak, celé meno</h2>
   <p>Čítaj sprava doľava. Pri písaní ľavou rukou môžeš začať tým istým znakom ako pravou. Nedávaj ho do zrkadla. Porovnaj najprv písmeno א a jeho rozpísané meno אלף.</p>
   <p>Vonkajší prstenec mandaly má 22 lupienkov, tri vlákna nesú po 111 bodoch. Ďalší kruh má 47 bodov podľa slov <b lang="he" dir="rtl">כי טוב</b>. Je to výtvarná voľba po prečítaní časovej stopy 4,047 sekundy.</p>
  </div>
  <div className="lv-proof lv-teach">
   <div className="lv-glyphs">{hebrew.map(([g,n],j)=><button key={g} aria-pressed={word===j} aria-label={g+' · '+n} onClick={()=>pick(j)}><bdi lang="he" dir="rtl">{g}</bdi></button>)}</div>
   <div aria-live="polite" className="lv-lesson"><div lang="he" dir="rtl">{glyph}</div><em>{name}{value?' · '+value:''}</em><p>{lesson}</p></div>
  </div>
 </section>
}
function Sources(){
 return <section className="lv-grid"><div><small>Dve polohy · jeden list</small><h2>0 · Alef<br/>XII · Mem</h2>
 <p>V tabuľke Liber LXXVIII patrí Bláznovi Alef a vzduch, Obesencovi Mem a voda. Nultá karta je v balíčku XVADUR Adam pri hladine. V mandale sa otáča jeho pohľad. Slnko a Mesiac si vymenia miesto, bod dotyku zostáva v strede.</p></div>
 <div className="lv-sources">{[
  ['Hermetic Cloud · 0 · The Fool','https://hermeticcloud.com/tarot/#card=M0'],
  ['Liber LXXVIII · 22 kľúčov','https://hermeticcloud.com/library/liber-lxxviii/'],
  ['Sefer Jecira 1,2 · desať a dvadsaťdva','https://www.sefaria.org/Sefer_Yetzirah.1.2'],
  ['Genezis 1,4 · svetlo','https://www.sefaria.org/Genesis.1.4'],
  ['Hodnoty písmen a milui','https://www.chabad.org/library/article_cdo/aid/5541252/jewish/What-Is-Gematria.htm']
 ].map(([t,u])=><a href={u} key={u} target="_blank" rel="noopener noreferrer">{t}<ArrowUpRight size={17}/></a>)}</div></section>
}
function Mandala(){
 return <><Stage/><div className="lv-inner">
 <section className="lv-intro"><small>Návrat k listu · 00:44</small>
 <h2>Najprv slovo v mysli. Potom ťah na papieri.</h2>
 <p>Adam opisuje, že pri slove ZLO si vybaví všetko, čo ním myslí. Hneď potom píše DOBRO. Papier mu umožní vrátiť sa k zápisu z iného času. Pri návrate je ten istý človek starším čitateľom svojho mladšieho rukopisu.</p>
 <blockquote>Nech si Slnko s Mesiacom vymenia miesto.<br/> Nech sa prsty na hladine nepustia.<br/> Svet nech ostane na stole.</blockquote>
 <p className="minor">Z básnickej odpovede na Adamov list · Golem7:Main</p></section>
 <Mirror/><Alef/><Sources/>
 <div className="lv-end"><a href="#/symbol/mos">👁️ TU MOS</a><p>Dve žmurknutia aj verš už boli na jednej strane. Znak rovnosti dal Adam na začiatok svojej odpovede.</p><a className="under" href="#/222">Otvoriť sieť 2:22 <ArrowRight/></a></div>
 </div></>
}
export default function Levi({route,tools,quotes,initial}){
 return <article className="wrap sub levi">{tools}<Menu active={route}/>
 {route==='levicorpus'?<Mandala/>:route==='hodiny'?<SamuelClock/>:route==='222'?<Graph initial={initial}/>:quotes}
 </article>
}
