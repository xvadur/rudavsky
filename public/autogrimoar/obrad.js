/* One local session, no analytics or network calls. XVADUR interpretation / v1. */
const HC='https://hermeticcloud.com/',RA='https://archangelraziel.com/',EA='https://www.esotericarchives.com/'
const sources={
 def:'https://hermetic.com/crowley/book-4/defs',link:'https://hermetic.com/crowley/book-4/chap14',
 o:HC+'library/liber-o/',e:HC+'library/liber-e/',al:HC+'library/liber-al/',
 go:RA+'library/goetia/spirits/',th:EA+'solomon/theurgia.htm',pa:EA+'solomon/paulina.htm',
 not:EA+'notoria/notoria.htm',alm:EA+'solomon/almadel.htm',lem:EA+'solomon/lemegeton.htm',
 table:'https://github.com/adamblvck/open_777/tree/cfc4c853f08c439cb8ca4c6559f43ecd62f1f24b',
 art:HC+'tarot/#card=',lib:HC+'library/',tree:HC+'tree-of-life/',sig:HC+'sigils/'
}
const readingGuide=[
 ['01   Vôľa','Čo sa má oproti terajšiemu stavu zmeniť? Crowley ako príklad používa vlastné písanie a vydanie knihy. Veta je súčasťou úkonu, nie jeho náhradou.','Magick · úvod a teorémy',sources.def],
 ['02   Voľba symbolov','Liber O, II ukazuje postup od zvolenej korešpondencie cez tabuľky 777 k menám, farbám a pomôckam. Tu sa dá prepnúť každý riadok aj bez zmeny vety. Výber zámeru podľa slovenských slov je náš, nie Crowleyho.','Liber O · II',sources.o],
 ['03   Väzba','Predmet a postup musia mať cestu k tomu, čo chceme zmeniť. Preto výklad obsahuje konkrétny skutok a oddelene výsledok, podľa ktorého ho možno skúšať.','Magick · XIV',sources.link],
 ['04   Zápis','Zachovaj pôvodné podmienky a pozorovanie oddelene od následného vysvetlenia. Denník možno znovu otvoriť z uloženého JSON.','Liber E · I',sources.e],
 ['05   Kniha zákona','V Liber AL čítame vôľu a spôsob konania ako dve odlišné otázky. Tento nástroj nevie z jednej vety určiť tvoju „pravú vôľu“.','Liber AL · I:40–44',sources.al],
 ['06   Goetia','Číslo je spoj medzi dvoma tradíciami zápisu mena. Vedľa čísla uvádzame výtvarný alebo dejový motív v slovenčine. Našu pečať kreslí veta. Historickú uvidíš až cez odkaz pri mene.','Raziel · 72 mien',sources.go],
 ['07   Theurgia-Goetia','Štyria vládcovia svetových strán. Náš presun od znamienka na kompas vychádza z polohy latinskej tabuľky Almadelu. Spojenie oboch kníh je autorská montáž.','Theurgia-Goetia',sources.th],
 ['08   Ars Paulina','Dvanásť denných a dvanásť nočných hodín. Poradové číslo volíš sám. Nie je to predpoveď, výpočet východu Slnka ani miestny čas. Barim je doplnenie editora podľa iného prameňa.','Ars Paulina · I',sources.pa],
 ['09   Ars Almadel','Pracujeme s dvanástimi výškami latinskej vetvy z porovnávacej tabuľky. Anglická vetva má štyri. Nezamieňame ich.','Almadel · porovnávacia tabuľka',sources.alm],
 ['10   Ars Notoria','Odtiaľ pochádza záujem o učenie a pamäť. Úloha vysvetliť vetu po zakrytí jej znenia je nové cvičenie XVADUR, nie preklad modlitby.','Ars Notoria',sources.not],
 ['11   Tarot','Na poradie odkazov používame identifikátory Hermetic Cloud, nie rímske číslo na obrázku. Napríklad ID M8 vedie aj k Lust XI. Pri veľkých arkánach ponechávame starší stĺpec XIV vedľa názvu Thoth, nie jednu zdanlivo večnú verziu.','Hermetic Cloud · M0',sources.art+'M0'],
 ['12   Pramene a licencie','Dáta 777: Open 777, Adam Blvck, 262 polí vrátane prepisov a farieb, 35 pozícií na pole, vrátane prázdnych. Katalógy sú ukazovatele, nie celý text Crowleyho tvorby. Ani zhoda mena nedokazuje účinnosť obradu.','Open 777 · MIT',sources.table]
]
function el(tag,txt='',cl=''){
 const e=document.createElement(tag);e.className=cl;e.textContent=txt;return e
}
function ref(t,href){const a=el('a',t+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
function actBtn(t,f){const b=el('button',t);b.type='button';b.onclick=f;return b}
function option(id,v,txt){$(id).add(new Option(txt,v))}
function pad2(n){return String(n).padStart(2,'0')}
const autoIds=['aim','spirit','card','row']
const persist=['will','aim','tone','spirit','card','row','hour','focusWord','addressed','imageWord','act','check','customLine','observed']
let lexicon=PRAVIDLA.map(()=>''),night=false,reading=null,openedFile=null,signature=[],tint='#e7c583',libLimit=30
function installMenus(){
 for(const id of autoIds)option(id,'','Automaticky')
 PRAVIDLA.forEach(([s],i)=>{option('aim',i,s);option('topicRules',i,s)})
 for(const [k,n] of CARDS)option('card',k,AG.card(k).sk+' / '+n)
 GOETIA.forEach(([n,r],i)=>option('spirit',i+1,pad2(i+1)+' · '+n))
 option('hour',0,'Bez hodiny')
 for(let i=1;i<=12;i++)option('hour',i,i+'. hodina')
 for(let i=0;i<35;i++)for(const id of ['row','tableRow'])option(id,i,pad2(i)+' · '+(AG.cell(1,i)||AG.cell(2,i)||'doplnok'))
 for(const key of ['ciel','autorita','veta','jadro','meno','karta','obraz','cin','skuska','puto','koniec']){
  $('slots').append(actBtn('{'+key+'}',()=>{const t=$('customLine');t.setRangeText('{'+key+'}',t.selectionStart,t.selectionEnd,'end');t.focus();compose()}))
 }
}
function settingsRite(){
 const value=k=>$(k).value
 return {topic:value('aim')===''?null:+value('aim'),tone:value('tone'),card:value('card'),spirit:value('spirit'),row:value('row')===''?null:+value('row'),
  hour:+value('hour'),focus:value('focusWord'),invoke:value('addressed'),image:value('imageWord'),action:value('act'),test:value('check'),lexicon,night}
}
function manualRite(entry){
 const keys={ciel:entry.pact?.target||'',autorita:entry.pact?.authority||'',puto:entry.pact?.sanction||'',koniec:entry.pact?.until||'',veta:entry.original,jadro:entry.word,meno:entry.invoked,karta:entry.symbol.sk,obraz:entry.image,cin:entry.act,skuska:entry.check}
 if($('customLine').value.trim()){
  entry.formula=$('customLine').value.replace(/\{([^{}]+)\}/gu,(token,key)=>Object.hasOwn(keys,key)?keys[key]:token)
  entry.trace.find(x=>x[0]==='Veta')[2]=entry.formula
 }
}
function sigilData(r){
 // The seal reads the actual letters of the utterance and the chosen name, not a random seed.
 const str=AG.fold((r.pact?r.pact.target+' ':'')+r.original+' '+r.invoked).toUpperCase()
 const roman='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
 const map=[0,1,2,3,4,5,2,7,9,9,10,11,12,13,15,16,18,19,14,21,5,5,5,17,9,6]
 const keys=[]
 for(const c of str){
  const k=roman.indexOf(c),i=heIndex(c)
  let v=i>=0?i:k>=0?map[k]:/\p{N}/u.test(c)?c.codePointAt(0)%22:/\p{L}/u.test(c)?c.codePointAt(0)%22:null
  if(v!=null&&!keys.includes(v))keys.push(v)
 }
 if(r.pact){
  // The number of the chosen spirit closes the otherwise text-driven path.
  const n=((r.witness?.id||r.line.id)+r.pact.chain.length)%22
  if(keys.at(-1)!==n)keys.push(n)
 }
 if(keys.length<2){const n=r.line.id%22;keys.push(keys[0]===n?(n+1)%22:n)}
 if(keys.length<2)keys.push((keys[0]+1)%22)
 return keys
}
function riteSvg(){
 const point=i=>[300+235*Math.sin(i*Math.PI/11),300-235*Math.cos(i*Math.PI/11)]
 const path=signature.map((i,k)=>(k?'L':'M')+point(i).map(x=>x.toFixed(3)).join(' ')).join(' ')
 let circles=''
 for(let i=0;i<22;i++){let [x,y]=point(i);circles+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="#192426"/>'}
 const a=point(signature[0]),b=point(signature.at(-1))
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 600 600"><title>XVADUR 231</title><g fill="none" stroke="#192426"><circle cx="300" cy="300" r="258"/><circle cx="300" cy="300" r="235"/>'+circles+'<path stroke-width="4" stroke-linejoin="round" d="'+path+'"/><circle cx="'+a[0]+'" cy="'+a[1]+'" r="11" stroke-width="4"/><circle cx="'+b[0]+'" cy="'+b[1]+'" r="10" fill="#a93e20"/></g></svg>'
}
function resetChoice(){for(const id of autoIds)$(id).value='';night=false}
function report(n,title,paragraphs,links=[],extra){
 const d=el('details','','leaf'),head=el('summary',pad2(n)+'   /   '+title)
 d.append(head)
 d.open=(n===1||n===2||n===6||n===7)
 for(let t of paragraphs)if(t)d.append(el('p',t))
 if(extra)d.append(extra)
 for(let pair of links)d.append(ref(...pair))
 $('allRead').append(d)
}
function chips(pairs){const b=el('div','','chips');for(let [n,f] of pairs)b.append(actBtn(n,f));return b}
function useGuide(layer,q=''){
 $('libType').value=layer;$('query').value=q;libLimit=30;go('lib')
}
function interpret(r){
 const {symbol:s,line:l,witness:w,other:o,selected:d,alt,trace}=r
 $('allRead').replaceChildren()
 const changeAim=id=>()=>{$('aim').value=id;$('card').value='';$('spirit').value='';$('row').value='';compose()}
 const candidates=r.matches.filter(m=>m.id!==r.current.id&&m.score).slice(0,4)
 const hit=r.current.hits.map(h=>'„'+h.s+'“ → '+h.rule).join(' · ')
 report(1,'Čo v tebe veta otvára',[
  (r.manual?'Ručná voľba: ':'Pracovné čítanie: ')+r.topic+'. '+(hit?'Slová a ich zachytené korene: '+hit+'.':'Tento zámer si vybral bez slovnej zhody.'),
  alt?'Druhá možnosť: '+alt.topic+' podľa „'+alt.hits[0].s+'“. '+(alt.score===r.current.score?'Pri rovnosti rozhoduje prvé slovo a potom poradie pravidiel.':'Rozhoduje počet odlišných zhodných koreňov.'):'',
  r.exclusions.length?'Pri možnom zápore som odložila: '+[...new Set(r.exclusions)].join(', ')+'. Skontroluj úmysel.':'',
  'Jadro: „'+r.word+'“. '+r.question
 ],[['Crowley · vôľa',sources.def]],chips(candidates.map(x=>[x.topic,changeAim(x.id)])))
 report(2,'Karta a jej protipól',[
  s.sk+' / '+s.name+' · '+s.family+'. '+($('card').value?'Kartu si určil ty.':'Je to naša zvolená karta pre zámer „'+r.topic+'“, nie náhodný výber ani predpoveď.'),
  'Pri slove „'+r.word+'“ skús toto: '+s.lesson+'. '+s.basis,
  d?((r.link&&r.link.key===d.key)?'Jej dekan: ':'Samostatný dekan ručne zvoleného mena: ')+d.sign+' · '+(d.d-1)*10+'° až '+d.d*10+'° · '+d.planet+'.':'Tejto karte nepatrí jediná dvojica denných a nočných mien. Ak chceš ďalšiu vrstvu, zvoľ meno samostatne.',
  ['M4','M17'].includes(s.key)?'Pri Cisárovi a Hviezde rozlišuj staršiu korešpondenciu He/Cade a neskoršiu zámenu v Thothovi. Údaj 777 nemeníme potichu.':''
 ],[['Karta · Hermetic Cloud',sources.art+s.key]],chips([['Zmeniť kartu',()=>useGuide('t')]]))
 const sw=el('div','','chips')
 for(const q of [19,21,23,25]){
  const value=AG.cell(q,l.id),nm=AG.cell(q-1,l.id)
  if(!nm)continue
  const p=el('span'),tile=el('i','','swatch');if(/^#[0-9a-f]{6}$/i.test(value))tile.style.background=value
  p.append(tile,document.createTextNode(nm));sw.append(p)
 }
 sw.append(actBtn('Celý riadok 777',()=>{$('tableRow').value=l.id;useGuide('c')}))
 report(3,'Prečo tieto farby a mená',[
  ($('row').value!==''?'Ručný riadok ':'Riadok podľa karty ')+l.id+' · '+l.title+' / '+l.meaning+'.',
  'V · meno: '+l.name+'\nXIV · tarot: '+l.card+'\nXIX · egyptské priradenie: '+l.egypt+'\nXXXIV · grécke mená: '+l.god+'\nXL · kameň: '+l.stone+'\nXLI · nástroj: '+l.instrument,
  'Farby sú štyri rôzne stupnice v poradí XV – XVIII. Pri prázdnej bunke nedosadzujem inú tradíciu. Výber symbolov nie je príkaz použiť fyzické predmety.'
 ],[['Liber O · tabuľka',sources.o],['Open 777',sources.table]],sw)
 report(4,'Meno a jeho druhá tvár',w?[
  (r.manualSpirit?'Ručne určené meno. ':'Meno určila karta a voľba dňa či noci. ')+w.id+' · '+w.sk+' / '+w.rank+'. V opise sa objavuje motív: '+w.motif+'.',
  '777 · '+w.column+' / riadok '+d.row+': '+w.he+' · '+w.sourceName+' · '+w.planet+'. Číslo mena spája dva zápisy. Planéta pri mene a vládca dekánu sú odlišné údaje.',
  'V rovnakom úseku stojí '+(r.night?'cez deň ':'v noci ')+o.sk+' ('+o.id+'): '+o.motif+'. Porovnaj tieto dve čítania so svojím zámerom „'+r.topic+'“. Ak nesedia, zmeň voľbu.',
  r.manualSpirit&&r.link?.key!==d.key?'Táto ručná dvojica patrí karte '+AG.card(d.key).sk+', nie pôvodnej karte.':'',
  $('addressed').value.trim()?'Vo vete si nahradil oslovenie vlastným menom. Historický záznam tým nemeníš.':''
 ]:['V tejto kombinácii som nedoplnila ducha iba kvôli číslu. V oslovení ostáva zvolená karta alebo vlastné meno.'],
 w?[['Originál č. '+w.id,sources.go+'#s'+w.id],['Druhý pól č. '+o.id,sources.go+'#s'+o.id]]:[['Goetia',sources.go]],
 chips([['Vybrať zo 72',()=>useGuide('g')]]))
 report(5,'Priestor a hodina',[
  r.wind?'Theurgia-Goetia · '+r.wind.join(' / ')+'. V latinskej vetve Almadelu má '+d.sign+' priradenie '+r.altar.join(' · ')+'. Podľa svetovej strany tejto polohy som zvolila vládcu smeru. Prepojenie kníh je naše.':'Smer a výška zostávajú neurčené, kým nevyberieš dekan alebo meno.',
  'Ars Paulina · '+r.hour+' '+(Number($('hour').value)?'Poradová hodina je tvoja voľba, nie výpočet podľa Slnka.':'Zvoliť ju môžeš vo vlastných pravidlách.')
 ],[['Smer',sources.th],['Hodiny',sources.pa],['Výšky',sources.alm],['Päť kníh',sources.lem]])
 report(6,'Ako má veta pôsobiť',[
  'Tvoj zámer: „'+r.original+'“',
  r.pact?'Príkaz stroju: '+r.pact.command+'. Tvoj možný následný krok: '+r.act+'.':'Spojovací článok: '+r.act+'.',
  'Za viditeľný výsledok beriem: '+r.check+'. Ak úkon túto zmenu nemôže priniesť, uprav úkon alebo zámer. Samotné vyslovenie slov výsledok nezaručuje.'
 ],[['Magick · XIV',sources.link]])
 report(7,'Čo sa má vrátiť',[
  'Zakry vetu. Čo si pamätáš ako prvé: „'+r.word+'“, meno „'+r.invoked+'“ alebo úkon? Vráť sa k zápisu. Vlastnými slovami dopíš, čo sa stalo.',
  'Pečať · '+signature.map(i=>H[i]).join(' · ')+'. Čítam prvé výskyty znakov vo vete a oslovení. Pri kliatbe pridám na začiatok adresáta a na koniec pozíciu z čísla mena a počtu autorít. Prázdny krúžok je začiatok, plný bod koniec. Toto je kresba XVADUR, nie historická pečať ani preklad hebrejčiny.'
 ],[['Liber E · záznam',sources.e],['Ars Notoria · pamäť',sources.not]],chips([['Otvoriť denník',()=>{$('record').open=true;$('observed').focus()}]]))
}
function compose(){
 reading=AG.make($('will').value,settingsRite())
 const r=reading
 renderPact(r)
 $('reading').hidden=!!r.missing
 if(r.missing){
  signature=[];tint='#e7c583'
  $('calcState').textContent=r.original?'Nenašla som spoľahlivý koreň. Vyber zámer ručne.':'Čakám na tvoju vetu.'
  draw();return
 }
 night=r.night
 manualRite(r)
 signature=sigilData(r)
 tint=/^#[0-9a-f]{6}$/i.test(r.line.hex)?r.line.hex:'#e7c583'
 $('calcState').textContent=r.manual?'Tvoja voľba · '+r.topic:'Návrh · '+r.topic
 $('resultTitle').textContent=(r.pact?'KLIATBA  /  ':'ZAKLÍNADLO  /  ')+r.topic.toLocaleUpperCase('sk')
 $('verse').textContent=r.formula
 $('toneLabel').textContent=r.symbol.sk
 $('titleLabel').textContent='777 · '+r.line.id+' / '+r.line.title
 $('crossName').textContent=r.witness?r.witness.id+' · '+r.witness.sk+' / '+r.selected.sign+' '+r.selected.d:'Bez jedinej dvojice'
 $('byDay').ariaPressed=String(!r.night);$('byNight').ariaPressed=String(r.night)
 for(const [id,key] of [['focusWord','word'],['addressed','invoked'],['imageWord','image'],['act','act'],['check','check']])$(id).placeholder=r[key]
 interpret(r);covenantInfo(r)
 $('readAll').textContent='Rozvinúť celý výklad'
 draw()
}
function phase(isNight){
 if($('spirit').value){
  const pair=AG.bySpirit(+$('spirit').value)
  $('spirit').value=pair[isNight?'night':'day'].id
 }
 night=isNight;compose()
}
function sendRite(){
 $('plain').value=reading.formula;go('write');convert()
}
function resetRite(clearInput){
 for(const k of persist)if($(k).tagName==='SELECT')$(k).selectedIndex=0;else if(k!=='will'||clearInput)$(k).value=''
 $('recordNote').textContent='Nový zápis. Rozpracované znenie sa neodosiela ani neukladá automaticky.'
 $('target').value='Kremík';setBooks({enabled:Object.keys(KREMEN.sources),raw:true,long:false});night=false;openedFile=null;compose()
}
function reportText(){
 const lists=[...$('allRead').querySelectorAll('details')].map(e=>[e.querySelector('summary').textContent,...[...e.querySelectorAll('p')].map(v=>v.textContent),...[...e.querySelectorAll('a')].map(a=>a.href)].join('\n'))
 return ['XVADUR 231 / Autogrimoár · 1',new Date().toISOString(),'Pôvodná veta\n'+$('will').value,'Autorská formula\n'+reading.formula,...lists,reading.pact?.long||'', $('verdict').textContent,'Moje pozorovanie\n'+$('observed').value].join('\n\n')
}
function packet(){
 return {format:'XVADUR-AG-1',books:bookStates(),at:new Date().toISOString(),fields:Object.fromEntries(persist.map(id=>[id,$(id).value])),night,lexicon:[...lexicon],trace:reading.trace,seal:[...signature],report:reportText(),formula:reading.formula}
}
function restoreRite(state){
 if(!state||state.format!=='XVADUR-AG-1'||!state.fields||!Array.isArray(state.lexicon)||state.lexicon.length!==PRAVIDLA.length||!state.lexicon.every(x=>typeof x==='string'&&x.length<=4000)||typeof state.night!=='boolean')throw Error('Zvoľ pracovný zápis XVADUR-AG-1.')
 for(const id of persist){
  const v=state.fields[id],x=$(id)
  if(typeof v!=='string'||v.length>100000||(x.tagName==='SELECT'&&![...x.options].some(o=>o.value===v)))throw Error('Nerozpoznané pole: '+id)
 }
 for(const id of persist)$(id).value=state.fields[id]
 lexicon=[...state.lexicon];$('lex').value=lexicon[+$('topicRules').value]
 setBooks(state.books);night=state.night;openedFile=state;compose()
 $('recordNote').textContent=reading.formula===state.formula?'Pôvodná formula sa zhoduje s novým čítaním.':'Pravidlá sa zmenili. Pôvodná formula: '+String(state.formula)
}
function showLib(){
 const which=$('libType').value,search=AG.fold($('query').value).split(/\s+/).filter(Boolean)
 $('777pick').hidden=which!=='c'
 let rows=[]
 const action=(id,key)=>()=>{
  if(id==='card'){$('spirit').value='';$('row').value=''}
  $(id).value=key
  if(!$('will').value.trim())$('will').focus()
  go('rite')
 }
 if(which==='g'){
  rows=GOETIA.map(([name,rank],i)=>{
    const d=AG.bySpirit(i+1),n=d.day.id===i+1?d.day:d.night
    return [pad2(i+1)+' · '+name+' / '+n.he,rank+' · '+MOTIVY[i],d.sign+' '+d.d+' · '+n.sourceName+' · '+(n.id===d.day.id?'deň':'noc')+' · '+AG.card(d.key).sk,sources.go+'#s'+(i+1),action('spirit',i+1)]
  })
 }else if(which==='t'){
  rows=CARDS.map(([k,n])=>{
   const d=AG.byCard(k),s=AG.card(k)
   return [s.sk,s.lesson,n+' · '+s.family+(d?' · '+d.sign+' '+d.d+' / '+d.day.sk+' ↔ '+d.night.sk:''),sources.art+k,action('card',k)]
  })
 }else if(which==='c'){
  const t=+$('tableRow').value
  rows=TABLE777.map(([field],i)=>[field,AG.cell(i,t)||'—','777 · '+t+' · '+(AG.cell(1,t)||'')+' / pole '+(i+1),sources.table])
 }else if(which==='m'){
  rows=readingGuide
 }else{
  rows=SHELVES.filter(([kind,,,cat])=>which==='l'?kind==='H'&&['A','B','C','D','E','AB'].includes(cat):kind===which)
   .map(([st,name,link,cat])=>[name,'',(st==='R'?'Hall of Raziel':'Hermetic Cloud')+' · '+cat,(st==='R'?RA:HC)+link])
 }
 const subset=search.length?rows.filter(x=>{const t=AG.fold(x.slice(0,4).join(' '));return search.every(w=>t.includes(w))}):rows
 $('found').textContent=fmt(subset.length)+' z '+fmt(rows.length)
 $('hits').replaceChildren()
 for(const [head,note,label,href,use] of subset.slice(0,libLimit)){
  const box=el('div','','hit');box.append(el('small',label),el('h3',head))
  if(note)box.append(el('p',note))
  box.append(ref('Prameň',href));if(use)box.append(actBtn('Použiť vo výklade',use))
  $('hits').append(box)
 }
 if(!subset.length)$('hits').append(el('p','Bez zhody. Skús časť názvu alebo iný jazyk.'))
 $('moreHits').hidden=subset.length<=libLimit
}
function initiate(){
 installMenus();pactInit()
 $('lex').maxLength=4000
 for(const field of persist){
  if(field==='observed'||field==='echoed')continue
  const x=$(field);x.maxLength=field==='will'?4000:1000
  x.addEventListener(x.tagName==='SELECT'?'change':'input',()=>{
   if(field==='aim'){$('card').value='';$('spirit').value='';$('row').value=''}
   if(field==='card'){$('spirit').value='';$('row').value=''}
   compose()
  })
 }
 change('topicRules',()=>$('lex').value=lexicon[+$('topicRules').value])
 bind('changeRule',()=>{lexicon[+$('topicRules').value]=$('lex').value;resetChoice();compose();say('Slovník prepočítaný.')})
 bind('autoRule',()=>{resetChoice();compose()})
 bind('fresh',()=>{resetRite(true);$('will').focus()})
 many('[data-sample]').forEach(x=>x.onclick=()=>{$('will').value=x.dataset.sample;resetRite(false)})
 bind('cast',()=>{compose();if(reading.missing){$('aim').focus();return}many('#allRead details').forEach(e=>e.open=true);$('readAll').textContent='Zložiť výklad';$('verse').scrollIntoView({block:'center'})})
 bind('byDay',()=>phase(false));bind('byNight',()=>phase(true))
 bind('readAll',()=>{const d=many('#allRead details'),expand=d.some(x=>!x.open);d.forEach(x=>x.open=expand);$('readAll').textContent=expand?'Zložiť výklad':'Rozvinúť celý výklad'})
 bind('spellToCode',sendRite)
 bind('saveSigil',()=>download('XVADUR-znak.svg',riteSvg(),'image/svg+xml'))
 many('[data-rCopy]').forEach(b=>b.onclick=()=>clip(reading.formula))
 bind('method',()=>useGuide('m'))
 bind('journal',()=>{if(reading.missing)return say('Zadaj vetu a zámer.');download('XVADUR-vyklad.txt',reportText())})
 bind('bundle',()=>{if(reading.missing)return say('Zadaj vetu a zámer.');download('XVADUR-obrad.json',JSON.stringify(packet(),null,2),'application/json')})
 bind('resume',()=>$('incoming').click())
 change('incoming',async e=>{
   const file=e.target.files[0];if(!file)return
   try{if(file.size>3000000)throw Error('Maximálna veľkosť zápisu je 3 MB.');restoreRite(JSON.parse(await file.text()))}
   catch(err){$('recordNote').textContent='Zápis sa nepodarilo načítať. '+err.message}
   finally{e.target.value=''}
 })
 for(const id of ['libType','tableRow'])change(id,()=>{libLimit=30;$('query').value='';showLib()})
 $('query').oninput=()=>{libLimit=30;showLib()}
 bind('useRow',()=>{$('row').value=$('tableRow').value;go('rite')})
 bind('toRite',()=>go('rite'))
 bind('moreHits',()=>{libLimit+=40;showLib()})
}
