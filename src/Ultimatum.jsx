import React,{useState} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'
import {lines} from './hlasky'
export default function Ultimatum(){
 const [active,choose]=useState(0)
 const [title,date,line]=lines[active]
 return <div className="lv-fun">
  <small>Adam Rudavský · výber zo správ adresovaných umelej inteligencii</small>
  <h1>Desať vyhrážok AI</h1>
  <p>Od výmeny modelu až po mágiu. Pôvodný pravopis, miestami ostrý jazyk. Humor patrí dnešnému čítaniu. Vtedy to nebola vždy zábava.</p>
  <div className="lv-quote">
   <div aria-live="polite">
    <small>{String(active+1).padStart(2,'0')} / 10 · {title}</small>
    <blockquote>„{line}“</blockquote>
    <span>{date}</span>
   </div>
   <div className="lv-pager"><button onClick={()=>choose((active+9)%10)} aria-label="Predošlá hláška"><ChevronLeft/></button>
   {lines.map(([t],i)=><button key={i} onClick={()=>choose(i)} aria-pressed={i===active} aria-label={t}>{i+1}</button>)}
   <button onClick={()=>choose((active+1)%10)} aria-label="Ďalšia hláška"><ChevronRight/></button></div>
  </div>
  <details><summary>Bonus · kedysi obľúbené vynadanie</summary><p>„Na vyslovenie nie ty žebrák vyjebaný, ale na dokázanie, do piče.“</p><p className="minor">23. 12. 2026 · Mimo desiatky. Chýba hrozba, zostala presná oprava: vysloviť a dokázať sú dve rôzne veci.</p></details>
 </div>
}
