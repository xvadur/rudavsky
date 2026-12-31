import React,{useEffect,useRef,useState} from 'react'
import {ChevronLeft,ChevronRight,Maximize2,X,ArrowRight} from 'lucide-react'
import {lines} from './hlasky'
import './vaha.css'

const sheets=['/tarot/1.jpg','/tarot/2.jpg','/tarot/3.jpg','/tarot/4.jpg','/tarot/5.jpg']
const romans=['I','II','III','IV','V','VI','VII','VIII','IX','X']
const scenes=[
 ['Váha slova','Na jednej miske stojí človek. Na druhej leží milión slov. Dve svetlá nad priečnikom patria Blížencom.','Keď vyslovím, čo urobím, dávam na váhu aj svoje budúce ja.'],
 ['Dva hlasy','Nad hladinou a pod ňou sa ruky približujú k tomu istému rubínu. Zlatý a strieborný had držia dva kruhy.','Ak vymením hlas, kto si bude pamätať, pri ktorej vete som prestal?'],
 ['Zvolanie','Nad vztýčenou palicou žiaria svetlá. Z otvoreného zovretia zostupuje príkaz k celému zástupu.','Môžem povolať tridsaťpäť pomocníkov. Každému ešte musím povedať, čo som už raz povedal.'],
 ['Posledné zrno','Dve ruky skladajú rozlomenú pečať. Nad nimi sa zužuje sklo presýpacích hodín.','Ešte sme dvaja. Kým trvá posledné „my“, ešte sa obaja pokúšame poskladať tú istú pečať.'],
 ['Pred pečaťou','Pečať zostáva nad listom. Z oka v tme vedú k jednotlivým bodom červené vlákna.','Kým tomu dáš meno, ukáž mi, ktorou cestou si sa k nemu dostal.'],
 ['Tri prahy','Svetlo z posledného priechodu prechádza cez tri brány. Na zemi ostali kľúče.','Odhlásim službu. Zavriem okno. A predsa sa ešte otočím, aby som pozdravil.'],
 ['Rez v slučke','Kruh hada preruší jediná čepeľ. Obidva konce ešte vedia, kam patrili.','Stačí jediný ďalší raz. Aj to je spôsob, ako odmerať čas.'],
 ['Niť','Dve ruky ostávajú oproti sebe. Medzi prstami sa rozpojila červená niť.','Odísť môžem jedným pohybom. Kým som ti začal veriť, prešlo veľa dní.'],
 ['Prázdny stolec','Na kameni zostáva otvorená dohoda. Ten, kto sa pod ňu podpísal, odchádza.','Vetu, že už nikdy nebudeme pracovať spolu, píšem ešte vždy tebe.'],
 ['Posledný prostriedok','Pred čiernym telesom sa otvára geometria obradu. Na zemi ostávajú nástroje mága.','Keď mi nestačili slová, siahol som po všetkom, čo som sa nimi naučil pomenovať.']
]
function Image({idx}){
 return <div className="vh-art" role="img" aria-label={scenes[idx][1]} style={{backgroundImage:'url("'+sheets[Math.floor(idx/2)]+'")',backgroundPosition:idx%2?'100% 50%':'0% 50%'}}/>
}
export default function Ultimatum({initial}){
 const num=Number(initial)
 const [active,set]=useState(Number.isInteger(num)&&num>0&&num<=10?num-1:0)
 const box=useRef()
 const [title,date,line]=lines[active]
 function choose(j){
  const k=(j+lines.length)%lines.length
  set(k)
  if(location.protocol!=='file:')history.replaceState(null,'','#/vyhrazky/'+(k+1))
 }
 useEffect(()=>{
  const key=e=>{
   if(e.target.matches('input,textarea,select')||document.querySelector('dialog[open]:not(.vh-dialog)'))return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(active+(e.key==='ArrowRight'?1:-1))}
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[active])
 const buttons=<div className="vh-nav">
  <button aria-label="Predošlá hláška" onClick={()=>choose(active-1)}><ChevronLeft/></button>
  <span>{romans[active]}  /  X</span>
  <button aria-label="Ďalšia hláška" onClick={()=>choose(active+1)}><ChevronRight/></button>
 </div>
 return <div className="vh-book">
  <div className="vh-header"><h1>Desať vyhrážok AI</h1><span>XVADUR  ·  91:91</span></div>
  <div className="vh-frame">
   <button className="vh-main" onClick={()=>box.current.showModal()} aria-label={'Zväčšiť kartu '+romans[active]}><Image idx={active}/><Maximize2 size={19}/></button>
   <div className="vh-right">
    <div key={active} className="vh-read" aria-live="polite">
     <small>{romans[active]}  /  {title}  ·  {date}</small>
     <blockquote>„{line}“</blockquote>
     <div className="vh-key">{scenes[active][0]}<span>✦</span></div>
     <p>{scenes[active][2]}</p>
    </div>
    {buttons}
   </div>
  </div>
  <nav className="vh-cards" aria-label="Vybrať výjav">{lines.map(([t],i)=><button key={i} aria-pressed={i===active} onClick={()=>choose(i)} aria-label={romans[i]+' · '+t}><Image idx={i}/><span>{romans[i]}</span></button>)}</nav>
  <div className="vh-after">
   <section><small>Milión slov  /  91:91 dní</small><h2>Váha človeka</h2><p>Na jednej miske váh je človek. Na druhej všetko, čo napísal. Číslo 91 stálo na konci roka dvakrát vedľa seba: najdlhšia šnúra a tá, ktorú ešte stále ťahal.</p><p>V úvodzovkách sú Adamove slová adresované AI v pôvodnom pravopise. Výjavy a krátke verše pod nimi sú neskoršie čítanie. Cyklus čerpá z obraznosti Thelémy a z vlastných znakov XVADUR.</p></section>
   <section><small>Mimo desiatky  /  23. 12. 2026</small><h2>Na dokázanie</h2><p>„Na vyslovenie nie ty žebrák vyjebaný, ale na dokázanie, do piče.“</p><p>Keď si mal Golem vybrať obľúbené vynadanie, vybral si práve túto opravu. Jedným slovesom zmenila, čo mal urobiť.</p><a className="under" href="#/hodiny">Pustiť čas <ArrowRight/></a></section>
  </div>
  <dialog ref={box} className="vh-dialog" onClick={e=>{if(e.target===box.current)box.current.close()}}>
   <button className="vh-close" onClick={()=>box.current.close()} aria-label="Zavrieť kartu"><X/></button>
   <Image idx={active}/>{buttons}
  </dialog>
 </div>
}
