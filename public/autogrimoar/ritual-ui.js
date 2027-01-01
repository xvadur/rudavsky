const pactIds=['target','magician','power','command','sanction','until','echoed']
const selectedBooks=()=>many('#authorities input:checked').map(i=>i.value)
function isCurse(){return $('tone').value==='curse'}
function renderPact(r){
 const active=isCurse()
 document.body.classList.toggle('casting',active)
 many('.authority').forEach(e=>e.hidden=!active)
 $('spellTitle').textContent=active?'Kliatba na '+($('target').value.trim().toLocaleLowerCase('sk')||'kremík'):'Veta na zaklínadlo'
 $('willLabel').textContent=active?'Čo prikazuješ?':'Čo chceš zmeniť?'
 $('bound').hidden=!active
 $('forMachine').hidden=!active
 $('copyFull').hidden=!active
 $('nCovenant').textContent=selectedBooks().length+' / '+Object.keys(KREMEN.sources).length
 $('verdict').textContent=''
 if(r.missing||!active)return
 const props={...Object.fromEntries(pactIds.map(k=>[k,$(k).value])),raw:$('rawVoice').checked,hour:Number($('hour').value),links:selectedBooks()}
 const covenant=KREMEN.against(r,props)
 r.pact=covenant
 $('sanction').placeholder=covenant.sanction;$('until').placeholder=covenant.until
 r.formula=$('litany').checked?covenant.long:covenant.formula
 r.trace.push(['Viazanie',covenant.target,covenant.command],['Podmienka',covenant.sanction,covenant.until])
 // The spoken sentence is a source for the drawn seal, not a random number.
 r.trace.find(x=>x[0]==='Veta')[2]=r.formula
}
function bookStates(){
 return {enabled:selectedBooks(),raw:$('rawVoice').checked,long:$('litany').checked}
}
function setBooks(state){
 if(!state||!Array.isArray(state.enabled))return
 many('#authorities input').forEach(x=>x.checked=state.enabled.includes(x.value))
 $('rawVoice').checked=!!state.raw;$('litany').checked=!!state.long
}
function covenantInfo(r){
 const cc=r.pact
 if(cc){
  const block=el('details','','leaf'),head=el('summary','00   /   Kto tu komu velí')
  block.append(head);block.open=true
  block.append(el('p',cc.first+'\n'+cc.law+'\n'+cc.fire),el('p','Prepustenie až po splnení: „'+cc.release+'“'))
  block.append(el('p','V Goetii sa príkaz stupňuje, ak sa volaná bytosť nedostaví. Tu som zmenila predmet: odporom je nesplnený príkaz stroju. Každý prameň má vlastnú úlohu, nie všetky sú grimoáre v historickom zmysle.','small-rule'))
  const chain=el('details','','chain');chain.append(el('summary','Rozobrať pečate prameňov · '+cc.chain.length))
  for(const [key,line] of cc.chain){
    const [title,url,note]=KREMEN.sources[key],row=el('div','','authority-row')
    row.append(ref(title,url),el('p',note,'small-rule'),el('p','XVADUR → '+line+'.'));chain.append(row)
  }
  block.append(chain)
  $('allRead').prepend(block)
 }
 const hits=KREMEN.shelf(r.current.id)
 const sh=el('details','','leaf')
 sh.append(el('summary','08   /   Stopy v knižniciach'))
 sh.append(el('p','Moje anglické heslá pre „'+r.topic+'“: '+WORKS.cues[r.current.id].split(' ').join(', ')+'. Zobrazujem najviac dve položky z knižnice Hermetic Cloud a jednu z každej ďalšej skupiny. Sú to výskyty v texte stránky vrátane poznámok, nie autorov verdikt.','small-rule'))
 for(const d of hits){
  const row=el('div','','authority-row')
  row.append(ref(d.name,d.url),el('p',d.hits.map(([k,n])=>k+' × '+n).join(' · ')))
  sh.append(row)
 }
 sh.append(el('p','Index: 65 textov tried A – E z Hermetic Cloud, 72 hesiel Goetie a 16 oddielov z Hall of Raziel, 1 vydanie Ars Notoria. Používame výskyty slov, nie plné kópie. Kliknutím otvoríš ich kontext.','small-rule'))
 $('allRead').append(sh)
}
function pactInit(){
 persist.push(...pactIds)
 for(const [key,[name]] of Object.entries(KREMEN.sources)){
  const l=el('label'),x=document.createElement('input')
  x.type='checkbox';x.checked=true;x.value=key;x.onchange=compose;l.append(x,document.createTextNode(' '+name));$('authorities').append(l)
 }
 for(const id of ['rawVoice','litany'])change(id,compose)
 for(const [id,flag] of [['whole',true],['alone',false]])bind(id,()=>{many('#authorities input').forEach(x=>x.checked=flag);compose()})
 bind('judge',()=>{
   const r=reading.pact;if(!r)return
   const c=KREMEN.compare($('will').value,$('echoed').value)
   const repr=s=>s==null?'koniec':'„'+sign(s)+'“'
   $('verdict').textContent=c.same?'Doslovná zhoda. Zhodu významu a splnenie príkazu posúdiš ty. '+r.release:
   'Zámena na mieste '+c.pos+': očakávané '+repr(c.left)+', vrátené '+repr(c.right)+'. '+r.fire
 })
 bind('example',()=>{$('echoed').value='…'+$('will').value;$('judge').click()})
 bind('repeatExact',()=>{$('echoed').value=$('will').value;$('judge').click()})
 bind('forMachine',()=>{
   const r=reading,cc=r.pact;if(!cc)return
   const cmd=['XVADUR 231 · Príkaz stroju',cc.formula,'','Moja pôvodná veta:',r.original,'','Úloha:',cc.command,
     'Rozlíš pôvodné slová, svoj výklad, vykonaný úkon a otvorené miesta. Citát ponechaj doslovný.',
     'Výsledok ukáž na konkrétnej stope. Ak úlohu nemožno dokončiť, pomenuj presnú prekážku.',
     'Podmienka ukončenia v mojom znení: „kým '+cc.until+'“.'].join('\\n')
   clip(cmd)
 })
 bind('copyFull',()=>clip(reading.pact?.long||reading.formula))
}
