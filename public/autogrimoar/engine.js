/* Autogrimoár. Pure, deterministic; no network, credentials, random numbers or local journal. */
const AG=(()=>{
const fold=t=>t.toLocaleLowerCase('sk').normalize('NFD').replace(/\p{M}/gu,'')
const words=t=>t.match(/[\p{L}\p{N}]+/gu)||[]
const cell=(column,row)=>String(TABLE777[column][row+1]||'').trim().replace(/^\.+$/,'')
const zRows=[15,16,17,18,19,20,22,24,25,26,28,29]
const decks=new Map(CARDS)
const court={P:'Princezná',N:'Rytier',Q:'Kráľovná',K:'Princ'}
const virtues={P:'premeň zámer na konkrétny predmet',N:'rozpohybuj vec a nes zodpovednosť za dôsledky',K:'prelož podnet do rozhodnutia',Q:'najprv prijmi a až potom odpovedz'}
function card(key){
 const name=decks.get(key)
 if(!name)throw Error('Karta chýba.')
 const n=key.slice(1),k=key[0]
 if(k==='M'){
  const [sk,lesson]=PROFILES[+n]
  return {key,name,sk,lesson,row:11+Number(n),family:'Veľké arkány',suit:'',basis:'Riadok podľa staršej tabuľky 777, nie podľa čísla na karte Thoth.'}
 }
 const [suit,element,object]=SUITS[k]
 if(court[n])return {key,name,sk:court[n]+' '+suit,lesson:virtues[n]+' v oblasti '+object,row:{P:10,N:2,K:6,Q:3}[n],family:'Dvorná karta · '+element,suit:k,basis:'Priradenie dvora podľa stĺpca XIV. Karta nemá jediný dekan.'}
 return {key,name,sk:(+n===1?'Eso':n)+' '+suit+' · '+MINORS[k][+n-1],lesson:DETAILS[k][+n-1],row:+n,family:'Malé arkány · '+element,suit:k,basis:'Číslo karty určuje riadok sefiry. Dekan čítame samostatne.'}
}
const cross=DECANS.map(([key,z,d,planet])=>{
 const row=zRows[z]
 const witness=night=>{
  const col=214+5*(d-1)+15*night
  const id=Number(cell(col+2,row))
  return {id,sk:GOETIA[id-1][0],rank:GOETIA[id-1][1],motif:MOTIVY[id-1],sourceName:cell(col+1,row),he:cell(col,row),planet:cell(col+3,row),column:TABLE777[col][0].split('.')[0]}
 }
 return {key,z,d,planet:PLANETS[planet]||planet,row,sign:ZODIAC[z],angel:cell(203+(d-1)*2,row),day:witness(0),night:witness(1)}
})
const bySpirit=id=>cross.find(x=>x.day.id===id||x.night.id===id)
const byCard=key=>cross.find(x=>x.key===key)
function analyze(text,personal=[]){
 const tokens=words(text)
 return PRAVIDLA.map(([topic,root],id)=>{
  const stems=fold(root+' '+(personal[id]||'')).split(/[\s,;]+/).filter(Boolean)
  const hits=[], excluded=[]
  tokens.forEach((s,i)=>{
   const w=fold(s)
   const hit=stems.find(t=>w===t||t.length>=3&&w.startsWith(t))
   if(hit){
    const pre=tokens.slice(Math.max(0,i-2),i).map(fold)
    const row={s,i,rule:hit}
    if(pre.some(t=>['nie','nechcem','bez','neziadam','nehladam','odmietam'].includes(t)))excluded.push(row)
    else hits.push(row)
   }
  })
  return {id,topic,hits,excluded,score:new Set(hits.map(h=>h.rule)).size}
 }).sort((a,b)=>b.score-a.score||(a.hits[0]?.i??99999)-(b.hits[0]?.i??99999)||a.id-b.id)
}
function make(raw,opts={}){
 const original=raw.trim()
 const matches=analyze(original,opts.lexicon)
 const manual=Number.isInteger(opts.topic)&&PRAVIDLA[opts.topic]!==undefined
 const current=manual?matches.find(x=>x.id===opts.topic):matches[0]
 if(!original||(!manual&&!current.score))return {original,matches,missing:true}
 const [topic,_,defaultCard,object,action,test,question]=PRAVIDLA[current.id]
 const key=opts.card||defaultCard
 const symbol=card(key)
 const explicit=Number(opts.spirit)||0
 const link=byCard(key), selected=explicit?bySpirit(explicit):link
 const manualSpirit=explicit!==0
 const night=manualSpirit?selected.night.id===explicit:!!opts.night
 const witness=selected?.[night?'night':'day'],other=selected?.[night?'day':'night']
 const angle=selected?Math.floor(selected.z/3):null
 const column=opts.row==null?symbol.row:opts.row
 const value=x=>cell(x,column)||'—'
 const line={id:column,title:value(1),meaning:value(2),name:value(4),color:value(18),hex:value(19),queen:value(20),god:value(34),egypt:value(26),instrument:value(41),stone:value(40),plant:value(39),card:value(17)}
 const word=opts.focus?.trim()||current.hits[0]?.s||words(original)[0]||original
 const act=opts.action?.trim()||action,check=opts.test?.trim()||test
 const speaker=opts.voice?.trim()||'Ja'
 const invoked=opts.invoke?.trim()||witness?.sk||symbol.sk
 const single=original.replace(/\s+/g,' ').replace(/[.!?;…]+$/u,'')
 const image=opts.image?.trim()||object
 const song={
  metal:invoked+', nesiem '+image+' — '+KOV[current.id]+'; '+single.charAt(0).toLocaleLowerCase('sk')+single.slice(1)+(original.endsWith('?')?'?':'.'),
  quiet:'Keď stíchne '+(night?'noc':'deň')+', v mene „'+invoked+'“ nesiem '+image+' a hovorím: „'+single+'“ — potom '+act+'.',
  direct:'„'+single+'“ — toto je môj zámer; pod znakom „'+invoked+'“ '+act+'.',
  echo:'Čo nesiem? '+image+'. Koho volám? '+invoked+'. Čo vraciam svetu? „'+single+'“ — '+act+'.'
 }
 const part=opts.hour?HOURS[(night?12:0)+opts.hour-1]:null
 const exclusions=matches.flatMap(m=>m.excluded.map(h=>h.s))
 const alt=matches.find(m=>m.id!==current.id&&m.score>0)
 const hours=opts.hour?(night?'Nočná ':'Denná ')+opts.hour+'. hodina • '+part:'Hodina nebola zvolená.'
 const motive=opts.voice?.trim()||'Ja'
 const tr=[['Pôvod','Tvoja veta',original],
 ['Vôľa',topic,manual?'Zámer si zvolil ručne.':current.hits.map(h=>'„'+h.s+'“ → '+h.rule).join(' · ')],
 ['Obraz',symbol.sk,symbol.lesson],
 ['Tabuľka 777',line.id+' · '+line.title,line.god+' · '+line.instrument+' · '+line.color]]
 if(selected){
  tr.push(['Dekan',selected.sign+' · '+selected.d+'/3',selected.planet+' · '+card(selected.key).sk],
          ['Goetia',witness.id+' · '+witness.sk,(night?'Noc':'Deň')+' · '+witness.motif])
 }
 tr.push(['Veta',opts.tone||'metal',song[opts.tone]||song.metal],['Skutok','Spojenie',act],['Návrat','Skúška',check])
 return {original,matches,manual,current,topic,symbol,link,selected,night,witness,other,line,word,act,check,question,invoked,image,exclusions,
  hour:hours,wind:angle===null?null:WINDS[angle],altar:selected?ALTITUDES[selected.z]:null,
  alt,manualSpirit,speaker:motive,formula:song[opts.tone]||song.metal,trace:tr}
}
return {analyze,card,byCard,bySpirit,cross,cell,fold,make}
})()
