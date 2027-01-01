import React,{useState,useEffect,useRef,useContext,createContext,Fragment} from 'react'
import {createRoot} from 'react-dom/client'
import {Search,Bookmark,Menu,X,ChevronLeft,ChevronRight,ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,Play,Check,Link2,ArrowLeftRight,Maximize2} from 'lucide-react'
import '@fontsource-variable/eb-garamond'
import '@fontsource-variable/eb-garamond/wght-italic.css'
import '@fontsource-variable/dm-sans'
import Hand from './Hand'
import {Orrery} from './Orrery'
import {solids,number,coord} from './solids'
import {symbols} from './symbols'
import studies,{bible,paths} from './readings'
import {find,books,lookup,clean,isop,reverse,liber,roman,routes} from './library'
import {chapters,video,stamp,at} from './video'
import './tokens.css'
import './style.css'

const Store=createContext({})
const Levi=React.lazy(()=>import('./Levi.jsx'))
const Ultimatum=React.lazy(()=>import('./Ultimatum.jsx'))
const Showcase=React.lazy(()=>import('./Showcase.jsx'))
const editions={autogrimoar:'Autogrimoár · 231 brán',showcase:'Chrám XVADUR',hodiny:'Samuelove hodiny',levicorpus:'Levicorpus','222':'Sieť 2:22',vyhrazky:'Desať vyhrážok AI',integracia:'Integrácia'}
const Integration=React.lazy(()=>import('./Integration.jsx'))
const nav=[['','Atlas'],['symboly','Symboly'],['kniznica','Knižnica'],['suvislosti','Súvislosti'],['diela','3D diela']]
const link=t=>'#/'+t
function ArrowLink({to,label}){return <a className="under" href={link(to)}>{label}<ArrowUpRight size={20}/></a>}
function Outer({to,children,cls='ext'}){return <a className={cls} href={to} target="_blank" rel="noopener">{children} <ArrowUpRight size={17}/></a>}
function Save({url,small=false}){
 const {saved,toggle}=useContext(Store),active=saved.includes(url)
 const title=active?'Odstrániť zo záložiek':'Uložiť do záložiek'
 return <button aria-pressed={active} className={small?'small-save':'save'} onClick={()=>toggle(url)} title={title} aria-label={title}><Bookmark fill={active?'currentColor':'none'}/>{!small&&(active?'Uložené':'Uložiť')}</button>
}
function Share(){
 const [state,set]=useState(false)
 return <button className="share" aria-label="Kopírovať odkaz" title="Kopírovať odkaz" onClick={async()=>{try{await navigator.clipboard.writeText(location.href);set(true);setTimeout(()=>set(false),1650)}catch{prompt('Odkaz na toto miesto',location.href)}}}>{state?<><Check size={17}/>Skopírované</>:<Link2 size={20}/>}</button>
}
function Top({route}){
 const {saved}=useContext(Store)
 const [mobile,open]=useState(false),[search,term]=useState('')
 const dialog=useRef(),box=useRef()
 const active=Object.hasOwn(editions,route)?'diela':({text:'kniznica',kniha:'kniznica',liber:'kniznica',video:'kniznica',model:'diela',ruka:'diela',integracia:'diela',symbol:'symboly'})[route]||route
 const show=()=>{open(false);term('');dialog.current.showModal();box.current.focus()}
 useEffect(()=>{
  function keys(e){if(e.key==='Escape')open(false);if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();show()}}
  window.addEventListener('keydown',keys)
  return ()=>window.removeEventListener('keydown',keys)
 },[])
 const hits=find(search)
 function close(){open(false);dialog.current?.close()}
 return <><header className="top"><div className="wrap">
 <a href="#/" className="wordmark" onClick={close}><img src="/znak.svg" alt="" width="62" height="49"/>XVADUR</a>
 <nav id="nav" className={mobile?'shown':''}>{nav.map(([r,t])=><a key={r} className={r===active?'active':''} aria-current={r===active?'page':undefined} href={link(r)} onClick={close}>{t}</a>)}</nav>
 <div className="icons"><button onClick={show} aria-label="Hľadať v atlase" title="Vyhľadať · ⌘ K"><Search/></button><a aria-label={'Záložky: '+saved.length} title="Záložky" className={route==='zalozky'?'active':''} href="#/zalozky" onClick={close}><Bookmark fill={saved.length?'currentColor':'none'}/></a><button type="button" className="hamb" aria-label="Navigácia" aria-expanded={mobile} aria-controls="nav" onClick={()=>open(!mobile)}>{mobile?<X/>:<Menu/>}</button></div>
 </div></header>
 <dialog aria-label="Vyhľadávanie" className="searchbox" ref={dialog} onClick={e=>{if(e.target===dialog.current)close()}}>
  <section><div className="searchbar"><Search/><input placeholder="Symbol, kniha, Gn 1, číslo alebo téma…" aria-label="Hľadať" ref={box} onChange={e=>term(e.target.value)} value={search} onKeyDown={e=>{if(e.key==='Enter'&&hits.length){close();location.hash=link(hits[0].url)}}}/><button aria-label="Zavrieť" onClick={close}><X/></button></div>
  <div className="scroll"><div className="minor">{search?'Výsledky · '+hits.length:'Z kresleného listu'}</div>{hits.length?<ResultList rows={hits} onClick={close}/>:<p>Bez zhody. Skús kratšie slovo alebo názov knihy.</p>}</div></section>
 </dialog></>
}
function ResultList({rows,onClick}){
 return <ul className="results">{rows.map(e=><li key={e.url}><a href={link(e.url)} onClick={onClick}><span><small>{e.type}</small>{e.title}</span><ArrowRight size={18}/></a></li>)}</ul>
}
function Saved(){
 const {saved}=useContext(Store)
 return <div className="reading"><h1>Záložky</h1>{saved.length?<><p>Uložené v tomto prehliadači.</p>{saved.map(url=>{let r=lookup(url);return <div key={url} className="favorite"><a href={link(url)}><small>{r?.type}</small>{r?.title||url}</a><Save url={url}/></div>})}</>:<><p>Pri znaku, výklade či videu stlač záložku. Sem sa budeš môcť vrátiť aj po zatvorení okna.</p><ArrowLink label="Otvoriť symboly" to="symboly"/></>}</div>
}
function Carousel({index,set,dual=false,large=false}){
 let key=solids[index].name
 const nudge=step=>set((index+5+step)%5)
 return <div className={'sphere'+(large?' large':'')}>
 <Orrery index={index} dual={dual} large={large}/>
 <div className="rotate"><button onClick={()=>nudge(-1)} aria-label="Predošlé teleso"><ChevronLeft/></button>
 {large?<em aria-live="polite">{key}</em>:<a href={link('model/'+index)} aria-live="polite" title="Otvoriť model">{key}</a>}
 <button aria-label="Ďalšie teleso" onClick={()=>nudge(1)}><ChevronRight/></button></div></div>
}
function Plate({s}){return <div className="plate"><a href={link('text/'+s.id)}><div className="illustration"><img src={'/art/'+s.art+'.webp'} width="720" height="480" alt="" decoding="async"/></div><small>{s.category}</small><h3>{s.title}</h3></a><Save small url={'text/'+s.id}/></div>}
function Shelf({head,to,label,children}){return <section className="wrap shelf"><div className="section-title"><h2>{head}</h2><ArrowLink to={to} label={label}/></div>{children}</section>}
function Home(){
 const [index,set]=useState(4)
 return <><section className="hero"><div className="wrap">
 <div className="intro"><h1>Geometria času</h1><p>Päť platónskych telies. Jeden veľký rok.<br/>Čo spája uhly v priestore s plynutím času?</p>
 <div className="actions"><a href="#/text/geometria" className="primary"><BookOpen/>Čítať výklad</a>
 <a href="#/video/8" className="playvideo"><span><Play fill="currentColor"/></span>Prehrať video</a></div>
 </div><Carousel index={index} set={set}/>
 </div></section>
 <div className="wrap"><div className="edition-row"><a href="#/showcase"><span>31. 12. 2026</span><strong>Chrám XVADUR</strong><ArrowRight size={19}/></a><a href="#/hodiny">Hodiny</a><a href="#/levicorpus">Levicorpus</a><a href="#/222">Sieť 2:22</a><a href="#/integracia">Integrácia</a></div></div>
 <Shelf head="Knižnica" to="kniznica" label="Celá knižnica"><div className="plates">{studies.slice(0,4).map(s=><Plate key={s.id} s={s}/>)}</div></Shelf>
 <Shelf head="Symboly XVADUR" to="symboly" label="Celý inventár"><div className="sigils">{symbols.slice(0,4).map(s=><SymbolCard key={s.id} s={s}/>)}</div></Shelf>
 <section className="wrap feature"><a href="#/diela"><img src="/art/dielo.webp" alt="Dve slučky svetla okolo rubínu"/><div><small>3D diela</small><h2>3M0710N:3N48L3!</h2><p>Dvadsaťosem vláken sa prepletá v ôsmich častiach jedného priestorového diela.</p><span className="under">Vstúpiť do diela <ArrowUpRight size={19}/></span></div></a></section></>
}
const diagram=(n=4,second=false)=><svg className="stone" viewBox="0 0 160 160" aria-label="Štyri vrstvy emblému" role="img" fill="none" stroke="currentColor" strokeWidth="2.1">{n>3&&<circle cx="80" cy="80" r="73"/>}{n>2&&<path d="M80 7L16.78 116.5H143.22Z"/>}{n>1&&<rect x="50.66" y="57.82" width="58.68" height="58.68"/>}{n>0&&<circle cx="80" cy="87.16" r="29.34"/>}
 {second&&<g strokeWidth="1.8" strokeLinecap="round"><circle cx="80" cy="51" r="3" /><path d="M80 44V8M75 48 63 36M85 48 97 36M75 52 53 53M85 52 107 53M80 114V69M74 76l6-8 6 8M60 86q2 17 20 17t20-17M55 91l5-8 6 6M94 89l6-6 5 8M66 70l28 39M94 70l-28 39"/></g>}</svg>
function Mark({s}){
 if(s.id==='trojzubec')return <img src="/znak.svg" alt={s.title}/>
 if(s.id==='kamen'||s.id==='kamen-druhy')return diagram(4,s.id==='kamen-druhy')
 if(s.id==='oko')return <svg viewBox="0 0 160 110" role="img" aria-label="Oko" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 55Q79 -22 151 55Q79 132 9 55Z"/><circle cx="80" cy="55" r="32"/><circle cx="80" cy="55" r="14"/><circle fill="currentColor" cx="80" cy="55" r="4"/></svg>
 const n=[...s.mark].length
 return <span lang="sk" className={'glyph '+(n>16?'long':n>5?'mid':n>2?'short':'')} dir="auto">{s.mark}</span>
}
function SymbolCard({s}){
 return <div className="sigil"><a href={link('symbol/'+s.id)}><div className="symbol-icon"><Mark s={s}/></div><div><small>{s.category}</small><h3>{s.title}</h3></div></a><Save small url={'symbol/'+s.id}/></div>
}
function Filter({values,cat,set}){
 return <div className="filters">{values.map(q=><button key={q} aria-pressed={cat===q} onClick={()=>set(q)}>{q}</button>)}</div>
}
function LocalSearch({value,change,label}){return <div className="local-search"><Search size={20}/><input aria-label={label} placeholder={label} value={value} onChange={e=>change(e.target.value)}/>{value&&<button aria-label="Vyčistiť" onClick={()=>change('')}><X size={17}/></button>}</div>}
function Symbols(){
 const [cat,set]=useState('Všetky'),[query,term]=useState('')
 const show=symbols.filter(s=>(cat==='Všetky'||s.category===cat)&&clean([s.title,s.mark,s.meaning,s.reading,s.use,...s.tags].join(' ')).includes(clean(query)))
 return <section className="wrap sub"><h1>Symboly XVADUR</h1><p className="lead">Osobný slovník znakov, gest a predmetov. Pri každom je jeho miesto v príbehu, čítanie a spôsob použitia.</p>
 <LocalSearch value={query} change={term} label="Hľadať znak, meno alebo význam…"/>
 <Filter values={['Všetky',...new Set(symbols.map(s=>s.category))]} cat={cat} set={set}/>
 <div className="section-title"><h2>Inventár</h2><span className="minor" aria-live="polite">{show.length} / {symbols.length}</span></div>
 {show.length?<div className="sigils">{show.map(s=><SymbolCard s={s} key={s.id}/>)}</div>:<button className="under" onClick={()=>{term('');set('Všetky')}}>Bez zhody · zobraziť všetky znaky</button>}</section>
}
function Tools({url,back='kniznica',text='Knižnica'}){
 return <div className="tools"><a className="return" href={link(back)}><ArrowLeft size={17}/>{text}</a><div className="tools-right"><Share/><Save url={url}/></div></div>
}
function SymbolDetail({s}){
 return <div className="wrap sub"><Tools url={'symbol/'+s.id} back="symboly" text="Všetky symboly"/>
 <div className="detail"><div className="relief"><Mark s={s}/></div>
 <div className="interpret"><small>{s.category}</small><h1>{s.title}</h1>
 <p className="lead">{s.meaning}</p><small>Čítanie · Sol</small><p>{s.reading.replace(/^Sol: /,'')}</p>
 <small>Vyskúšaj</small><p>{s.use}</p>
 <div className="minor">Stopa · {s.source}</div><div className="refs"><ArrowLink to={'222/s-'+s.id} label="Otvoriť tento znak v sieti"/></div>
 {['integracia','cau','ahoj','zmurknutie','pozornost','loop'].includes(s.id)&&<div className="refs"><ArrowLink to="integracia" label="Integrácia · spojiť osem vrstiev"/></div>}
 {['mos','integracia','cau','ahoj','adam','oko'].includes(s.id)&&<div className="refs"><ArrowLink to="levicorpus" label="Levicorpus · obrátiť mandalu"/></div>}
 {['rubin','kronos','cas1900','teseract','loop'].includes(s.id)&&<div className="refs"><ArrowLink to="222" label="Preskúmať sieť 2:22"/></div>}
 {s.id==='kamen'&&<ArrowLink to="text/kamen" label="Postup podľa Maierovho emblému XXI"/>}
 {['ahoj','xvadur','loop','mos','bodka'].includes(s.id)&&<Backwards initial={s.id==='ahoj'?'AHOJ:():'+'JOHA':s.id==='xvadur'?'RUDAVXVADUR':s.mark}/>}
 {s.id==='kamen'&&<Construction/>}
 {['lava-ruka','abeceda','kamen-druhy','trojzubec','ahoj','kamen','ruka'].includes(s.id)&&<div className="refs"><ArrowLink to="ruka" label="Rozhýbať kresbu · Ľavá ruka"/></div>}
 {['komory','magus8','dvadsatosem','rubin','nekonecno','teseract','vrstvy'].includes(s.id)&&<div className="refs"><ArrowLink to="diela" label="Otvoriť Emócie I"/></div>}
 </div></div>
 <h2>Príbuzné znaky</h2><div className="sigils">{s.related.map(r=>symbols.find(a=>a.id===r)).filter(Boolean).map(r=><SymbolCard s={r} key={r.id}/>)}</div>
 </div>
}
function Backwards({initial='RUDAVXVADUR'}){
 const [value,set]=useState(initial)
 return <div className="experiment"><small>Čítanie odzadu</small><div className="entry"><input aria-label="Text na obrátenie" maxLength="96" value={value} onChange={e=>set(e.target.value)}/><button aria-label="Vymeniť smery" onClick={()=>set(reverse(value))}><ArrowLeftRight/></button></div><output>{reverse(value)||'…'}</output><div className="filters">{['XVADUR','AHOJ:)','RUDAVXVADUR','LOOP','SOM'].map(a=><button key={a} onClick={()=>set(a)}>{a}</button>)}</div></div>
}
function Construction(){
 const [step,set]=useState(4)
 return <div className="experiment"><div className="construction">{diagram(step)}<div><small>Vrstva {step} / 4</small><h3>{['','Kruh','Štvorec','Trojuholník','Vonkajší kruh'][step]}</h3><div className="filters"><button disabled={step===1} onClick={()=>set(step-1)}>Odobrať</button><button disabled={step===4} onClick={()=>set(step+1)}>Pridať</button></div></div></div></div>
}
function WordLab(){
 const [value,set]=useState('ἡ ἀλήθεια')
 const {rows,sum}=isop(value)
 return <div className="experiment"><small>Grécke písmená · izopsefia</small><div className="entry"><input value={value} maxLength="80" onChange={e=>set(e.target.value)} aria-label="Grécke slovo"/></div><output>{sum===null?'Použi grécke písmená.':rows.length?rows.map(r=>r[1]).join(' + ')+' = '+sum:'…'}</output><div className="filters">{['ἀλήθεια','ἡ ἀλήθεια','Ἰησοῦς'].map(a=><button key={a} onClick={()=>set(a)}>{a}</button>)}</div><div className="minor">Bežné grécke písmená bez diakritiky, ς ako σ. Medzery sa nerátajú.</div></div>
}
function Bench({start=4,full=false}){
 const [index,show]=useState(start),[dual,toggle]=useState(false),[years,set]=useState(25920)
 const s=solids[index],info=coord(index,years)
 return <div className={'bench'+(full?' full':'')}>
 <div className="labspace"><Carousel index={index} set={show} large dual={dual}/></div>
 <div className="controls">
 <div className="filters">{solids.map((o,i)=><button onClick={()=>show(i)} aria-pressed={i===index} key={o.name}>{o.name}</button>)}</div>
 <p className="minor">{s.f.length} stien · {s.e.length} hrán · {s.v.length} vrcholov</p>
 <label className="dual"><input type="checkbox" checked={dual} onChange={()=>toggle(!dual)}/> Spojiť stredy stien · {solids[s.dual].name.toLowerCase()}</label>
 <div className="counts"><div><small>Súčet uhlov stien</small><strong>{number(s.sum)}°</strong><span>{s.f.length} × {s.sides-2} × 180°</span></div>
 <div><small>Čas · {number(s.sum/72)}° cyklu</small><strong>{number(info.year,3)} r.</strong><span>{number(years,1)} × {number(s.sum/72)} / 360</span></div></div>
 <label className="slider">Veľký rok · {number(years,1)} rokov<input type="range" min="24000" max="27000" step=".5" value={years} onChange={e=>set(+e.target.value)}/></label>
 <div className="filters"><button onClick={()=>set(25920)} aria-pressed={years===25920}>Carlson · 25 920</button><button onClick={()=>set(25771.5)} aria-pressed={years===25771.5}>NASA · ≈ 25 771,5</button></div>
 <p className="minor">Porovnávame čísla v rôznych jednotkách. {years===25920?'V zvolenom modeli sa zhodujú.':'Číselný rozdiel: '+number(Math.abs(info.year-s.sum),3)+'.'} Súčet uhlových nedostatkov zostáva {info.deficit}°.</p>
 {full&&<ArrowLink to="text/geometria" label="Prečo sa čísla stretli"/>}
 </div></div>
}
function Study({data:s}){
 const id=routes[s.id]
 return <div className="reading"><Tools url={'text/'+s.id}/>
 <small>{s.category}</small><h1>{s.title}</h1><p className="lead">{s.lead}</p>
 {s.time!==null&&<a href={link('video/'+s.time)} className="watch"><Play fill="currentColor" size={15}/> Carlson · {stamp(s.time)} <ArrowRight size={17}/></a>}
 {s.lab==='geometry'?<Bench start={s.id==='dualita'?1:4}/>:<img className="chapter-image" src={'/art/'+s.art+'.webp'} alt=""/>}
 {s.parts.map(([title,text],i)=><Fragment key={title}><h2>{title}</h2><p>{text}</p>
 {i===0&&s.lab==='greek'&&<WordLab/>}{i===0&&s.lab==='back'&&(s.id==='kamen'?<Construction/>:<Backwards/>)}</Fragment>)}
 {s.lab==='liber'&&<div className="refs">{liber.map(([n,total],i)=><ArrowLink key={n} to={'liber/'+(i+1)} label={roman[i]+' · '+n+' · '+total+' veršov'}/>)}</div>}
 <div className="refs"><small>Pramene a vydania</small>{s.sources.map(([n,u])=><Outer key={u} to={u}>{n}</Outer>)}</div>
 <div className="refs"><small>Čítať ďalej</small><ArrowLink to={'222/t-'+s.id} label="Vidieť spojenia v 3D"/>
 {id&&symbols.some(k=>k.id===id)&&<ArrowLink to={'symbol/'+id} label={'Znak · '+symbols.find(k=>k.id===id).title}/>}
 {s.more.map(key=><ArrowLink key={key} to={'text/'+key} label={studies.find(q=>q.id===key)?.title}/>)}
 </div></div>
}
function IndexBooks(){
 const [q,set]=useState('')
 const show=books.filter(b=>clean(b.title+' '+b.slug+' '+b.abbr).includes(clean(q)))
 return <><h2>Biblické knihy</h2><p className="lead">Navigácia do Slovenského ekumenického prekladu na Biblia.sk. Kapitoly otvoríš v pôvodnom vydaní.</p><LocalSearch label="Názov knihy alebo skratka" value={q} change={set}/>
 {['old','new'].map(t=><Fragment key={t}><h3>{t==='old'?'Stará zmluva':'Nová zmluva'}</h3><div className="booklist">{show.filter(b=>b.section===t).map(b=><a href={link('kniha/'+b.slug+'/1')} key={b.slug}><span>{b.title}</span><small>{b.abbr}</small></a>)}</div></Fragment>)}
 {!show.length&&<p>Žiadna kniha so zadaným názvom.</p>}</>
}
function Book({id,part}){
 const b=books.find(t=>t.slug===id)
 if(!b||!b.chapters.includes(part))return <NotFound/>
 const c=b.chapters, uri=n=>'kniha/'+id+'/'+n
 const mentions=studies.filter(r=>r.sources.some(s=>s[1]===bible(id,part)))
 return <div className="reading"><Tools url={uri(part)} back="kniznica/biblia" text="Biblické knihy"/>
 <h1>{b.title}</h1><p className="lead">Kapitola {part} · Ekumenický preklad</p>
 <Outer cls="primary" to={bible(id,part)}>Čítať na Biblia.sk</Outer>
 {mentions.length>0&&<div className="refs"><small>V atlase k tejto kapitole</small>{mentions.map(a=><ArrowLink key={a.id} label={a.title} to={'text/'+a.id}/>)}</div>}
 <h2>Kapitoly</h2><div className="numbers">{c.map(n=><a key={n} aria-current={part===n?'page':undefined} href={link(uri(n))}>{n}</a>)}</div></div>
}
function Liber({part}){
 const [name,n,content]=liber[part-1]||[]
 if(!name)return <NotFound/>
 return <div className="reading"><Tools back="text/liber-al" text="Výklad" url={'liber/'+part}/>
 <small>Aleister Crowley · Liber AL vel Legis</small><h1>{roman[part-1]} · {name}</h1>
 <div className="filters">{liber.map(([title],i)=><a key={i} href={link('liber/'+(i+1))} aria-current={i===part-1?'page':undefined}>{title}</a>)}</div>
 <p>{content}</p><p className="minor">Kapitola obsahuje {n} veršov. Otvorí sa v angličtine v knižnici Hermetic Cloud.</p><Outer cls="primary" to={'https://hermeticcloud.com/library/liber-al/#s'+(part+2)}>Otvoriť kapitolu {roman[part-1]}</Outer></div>
}
function Collection({tab}){
 const [q,term]=useState(''),[cat,set]=useState('Všetky')
 const ok=s=>clean([s.title,s.lead,s.category,...s.parts.flat()].join(' ')).includes(clean(q))&&(cat==='Všetky'||s.category===cat)
 return <div className="wrap sub"><h1>Knižnica</h1>
 <div className="tags">{[['','Výklady'],['biblia','Biblia'],['liber','Liber AL'],['prednaska','Carlson · video']].map(([key,title])=><a href={link('kniznica'+(key?'/'+key:''))} key={key} aria-current={key===tab?'page':undefined}>{title}</a>)}</div>
 {tab==='biblia'?<IndexBooks/>:tab==='liber'?<><h2>Liber AL vel Legis</h2><p className="lead">Tri kapitoly, samostatný slovenský výklad a odkazy na anglické znenie.</p><ArrowLink to="text/liber-al" label="Otvoriť výklad"/><div className="booklist">{liber.map(([t,total],i)=><a href={link('liber/'+(i+1))} key={i}>{roman[i]} · {t}<small>{total} veršov</small></a>)}</div></>:tab==='prednaska'?<><h2>Hidden Mathematics</h2><p className="lead">Randall Carlson · After Skool · 2:02:29</p><Videos/></>:<>
 <LocalSearch value={q} change={term} label="Hľadať vo výkladoch…"/>
 <Filter values={['Všetky',...new Set(studies.map(s=>s.category))]} cat={cat} set={set}/>
 <div className="essays">{studies.filter(ok).map(s=><div key={s.id} className="essay"><a href={link('text/'+s.id)}><small>{s.category}</small><h3>{s.title}</h3><p>{s.lead}</p></a><Save small url={'text/'+s.id}/></div>)}</div>
 {!studies.some(ok)&&<button className="under" onClick={()=>{term('');set('Všetky')}}>Bez zhody · zobraziť všetky výklady</button>}
 </>}</div>
}
function Videos({selected=null}){
 return <div className="vidlist">{chapters.map(([at,n])=><a href={link('video/'+at)} key={at} aria-current={selected===at?'page':undefined}><time>{stamp(at)}</time><span>{n}</span><Play size={16}/></a>)}</div>
}
function Watch({start}){
 const active=chapters.find(q=>q[0]===start)||chapters[0]
 const [t,title,text,slug]=active
 const refS=useRef()
 useEffect(()=>{const e=refS.current;if(e&&innerWidth>840)e.scrollTop=Math.max(0,e.querySelector('[aria-current]')?.offsetTop-80)},[t])
 return <div className="wrap sub"><Tools url={'video/'+t} back="kniznica/prednaska" text="Celá prednáška"/>
 <div className="watcharea"><section><small>After Skool · Randall Carlson</small><h1>Hidden Mathematics</h1>
 <iframe title="Prednáška After Skool s Randallom Carlsonom" className="youtube" key={t} src={'https://www.youtube-nocookie.com/embed/'+video+'?start='+t+'&rel=0&autoplay=1'} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"></iframe>
 <Outer to={at(t)}>Otvoriť na YouTube v čase {stamp(t)}</Outer>
 <h2>{title}</h2><p>{text}</p><ArrowLink to={'text/'+slug} label={'Čítať · '+studies.find(q=>q.id===slug)?.title}/></section>
 <div className="track"><h3>Kapitoly <span className="minor" style={{display:"inline"}}>/ {chapters.length}</span></h3><div className="chapters" ref={refS}><Videos selected={t}/></div></div></div>
 </div>
}
function Cross({num}){
 const [title,a,b,lead]=paths[num]||paths[0],parts=[a,b].map(key=>studies.find(v=>v.id===key))
 return <div className="wrap sub"><h1>Súvislosti</h1><p className="lead">Jedna otázka v dvoch textoch. Vyber dvojicu a porovnaj oba smery čítania.</p>
 <div className="compare"><aside>{paths.map(([name],i)=><a href={link('suvislosti/'+i)} key={name} aria-current={title===name?'page':undefined}><small>0{i+1}</small>{name}</a>)}</aside>
 <article><h2>{title}</h2><p>{lead}</p>
 <div className="pair">{parts.map(s=><div key={s.id}><img alt="" src={'/art/'+s.art+'.webp'}/><h3>{s.title}</h3><p>{s.parts[0][1]}</p><ArrowLink to={'text/'+s.id} label="Celý výklad"/></div>)}</div>
 </article></div></div>
}
function StudioNav({active}){
 return <div className="tags">{[['diela','Emócie I'],['ruka','Emócie II · Ľavá ruka'],['model/4','Platónske telesá'],['integracia','Integrácia'],['levicorpus','Levicorpus'],['hodiny','Hodiny'],['222','Sieť 2:22'],['showcase','Chrám'],['vyhrazky','Desať vyhrážok AI'],['autogrimoar','Autogrimoár']].map(([to,label],i)=><a key={to} href={link(to)} aria-current={active===i?'page':undefined}>{label}</a>)}</div>
}
function Ink(){
 return <div className="wrap sub"><h1>3D diela</h1><StudioNav active={1}/><Hand/>
 <div className="tools"><a className="under" href="#/symbol/kamen-druhy">Kruh a trojzubec <ArrowUpRight size={17}/></a><div className="tools-right"><Share/><Save url="ruka"/></div></div>
 <p className="lead">Ľavá ruka · Dve stopy tej istej kresby. Najprv sa prekrývajú, potom sa od seba vzdialia a napokon sa opäť stretnú. Skús to s jedným vlastným ťahom.</p>
 <p className="minor">Adam Rudavský / XVADUR · námet, rukopis a symboly. Golem7:Main · matematická interpretácia a kód. Pôvodný znak je prekreslený pomocou parametrických kriviek v Pythone. Vlastné ťahy sa zrkadlia a otáčajú priamo v prehliadači.</p></div>
}
function Works(){
 const screen=useRef()
 return <div className="wrap sub"><h1>3D diela</h1>
 <StudioNav active={0}/>
 <div className="viewer" ref={screen}><iframe src="/emotion.html" title="3M0710N:3N48L3! · Kinetická plastika" allowFullScreen/></div>
 <div className="tools"><a className="under" href="/emotion.html" target="_blank" rel="noopener">Otvoriť samostatne <Maximize2 size={16}/></a><div className="tools-right"><Share/><Save url="diela"/></div></div>
 <p className="lead">Štyri mená, dve skupiny po štrnásť písmen. Každé písmeno dostalo vlastnú dráhu. V šiestej časti zvoľ pohľad Z oka. Ocitneš sa v strede, kde bol rubín.</p><p className="minor">Adam Rudavský / XVADUR · príbeh, kresby a symboly. Golem7:Main · matematická interpretácia a kód.</p>
 </div>
}
function Model({index}){
 return <div className="wrap sub"><h1>3D diela</h1><StudioNav active={2}/><Bench start={solids[index]?index:4} full/><p className="minor">Otáčaj ťahom alebo šípkami. Medzerníkom na telese zastavíš pohyb. Prepočet: <a href={at(846)} target="_blank" rel="noopener">Carlson</a> a <a href={studies.find(q=>q.id==='rok').sources[0][1]} target="_blank" rel="noopener">NASA</a>.</p></div>
}
function Credits(){
 return <div className="reading"><a href="#/" className="return"><ArrowLeft size={17}/>Atlas</a><h1 style={{marginTop:32}}>Autorstvo</h1>
 <h2>Adam Rudavský · XVADUR</h2><p>Autorská koncepcia, pôvodné kresby, pomenovania znakov, umelecké zadania a výber tém. Východiskom inventára je vlastná symbolika XVADUR. Názvy známych tradičných motívov sa v nej môžu používať aj v iných významoch.</p>
 <h2>Spolupráca s AI</h2><p>Sol spracoval heslá inventára. Pri hesle je osobitne uvedené, ako znak číta Sol. Main pripravil sprievodné texty, matematické vizualizácie, programovanie a web. Ilustrácie vznikli generatívne pre túto edíciu. Nie sú reprodukciami historických prameňov.</p>
 <h2>Pôvodiny</h2><p>Kapitoly k prednáške sú sprievodné čítanie, nie doslovný prepis. Video sa prehráva z YouTube. Rozcestník Biblie používa názvy a členenie kníh vydania na Biblia.sk. Pri ostatných textoch nájdeš pramene na konci výkladu.</p>
 <div className="refs"><Outer to={at(8)}>After Skool · Randall Carlson</Outer><Outer to={bible('gn',1)}>Biblia.sk · Slovenský ekumenický preklad</Outer><Outer to="https://hermeticcloud.com/library/liber-al/">Hermetic Cloud · Liber AL</Outer><Outer to="https://archangelraziel.com/">Hall of Raziel · knižnica tradícií</Outer></div>
 <h2>Čo zostáva u čitateľa</h2><p>Záložky uchováva tvoj prehliadač. Ťahy v ateliéri sa neodosielajú na server a po opustení stránky sa stratia. Hotový obraz si môžeš stiahnuť ako PNG. Prehrávač YouTube sa načíta až po otvorení videa.</p></div>
}
function NotFound(){return <div className="reading"><h1>Miesto sa nenašlo</h1><ArrowLink to="" label="Otvoriť atlas"/></div>}
function section([r,i,c]){
 switch(r){
  case '':return <Home/>
  case 'kniznica':return <Collection tab={i||''}/>
  case 'symboly':return <Symbols/>
  case 'text':{let data=studies.find(q=>q.id===i);return data?<Study data={data}/>:<NotFound/>}
  case 'symbol':{let data=symbols.find(q=>q.id===i);return data?<SymbolDetail s={data}/>:<NotFound/>}
  case 'video':return <Watch start={+i}/>
  case 'kniha':return <Book id={i} part={+c}/>
  case 'liber':return <Liber part={+i}/>
  case 'showcase':return <React.Suspense fallback={<div className="wrap sub" role="status">Otváram chrám…</div>}><Showcase/></React.Suspense>
  case 'hodiny':
  case 'levicorpus':
  case '222':
  case 'vyhrazky':return <React.Suspense fallback={<div className="wrap sub" role="status">Načítavam dielo…</div>}><Levi route={r} initial={i} tools={<Tools back="diela" text="3D diela" url={r}/>} quotes={r==='vyhrazky'?<Ultimatum initial={i}/>:null}/></React.Suspense>
  case 'autogrimoar':return <div className="wrap sub"><h1>Autogrimoár</h1>
   <div className="tools"><a className="under" href="/autogrimoar/index.html" target="_blank" rel="noopener">Otvoriť samostatne <Maximize2 size={16}/></a><div className="tools-right"><Share/><Save url="autogrimoar"/></div></div>
   <iframe style={{width:'100%',height:'90dvh',border:0,display:'block'}} src="/autogrimoar/index.html" title="Autogrimoár · 231 brán" allow="clipboard-write" allowFullScreen/>
  </div>
  case 'diela':return <Works/>
  case 'integracia':return <React.Suspense fallback={<div className="wrap sub" role="status">Načítavam vrstvy…</div>}><Integration tools={<Tools back="diela" text="3D diela" url="integracia"/>}/></React.Suspense>
  case 'ruka':return <Ink/>
  case 'model':return <Model index={Number(i)}/>
  case 'suvislosti':return <Cross num={Number(i)||0}/>
  case 'autorstvo':return <Credits/>
  case 'zalozky':return <Saved/>
  default:return <NotFound/>
 }
}
const here=()=>location.hash.replace(/^#\/?/,'')
function App(){
 const [path,to]=useState(here)
 const [saved,put]=useState(()=>{try{let l=JSON.parse(localStorage.getItem('xvadur-1'));return Array.isArray(l)?l.filter(x=>typeof x==='string'&&lookup(x)):[]}catch{return []}})
 useEffect(()=>{function change(){to(here());window.scrollTo(0,0)}window.addEventListener('hashchange',change);return ()=>window.removeEventListener('hashchange',change)},[])
 useEffect(()=>{document.title=(Object.hasOwn(editions,path.split('/')[0])?editions[path.split('/')[0]]:document.querySelector('main h1')?.textContent||'Atlas')+' · XVADUR';if(document.activeElement?.tagName==='A')document.activeElement.blur()},[path])
 const toggle=url=>{const next=saved.includes(url)?saved.filter(v=>v!==url):[url,...saved];put(next);try{localStorage.setItem('xvadur-1',JSON.stringify(next))}catch{}}
 const args=path.split('/')
 return <Store.Provider value={{saved,toggle}}><Top route={args[0]}/><main key={path}>{section(args)}</main><footer className="wrap end"><a className="wordmark" href="#/"><img src="/znak.svg" alt="" width="44" height="38"/>XVADUR</a><a href="#/symboly">Inventár symbolov</a><a href="#/kniznica">Knižnica</a><a href="#/diela">3D diela</a><a href="#/ruka">Ľavá ruka</a><a href="#/autorstvo">Autorstvo</a></footer></Store.Provider>
}
createRoot(document.getElementById('root')).render(<App/>)

