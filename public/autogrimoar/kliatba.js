/* Obrad je rečový akt autora. Nič sa neposiela modelu. Požiadavka je obyčajný text.
   XVADUR 231 • väzba jedného výroku a mechanicky kontrolovateľnej citácie. */
const KREMEN=(()=>{
 const sources={
  key:['Šalamúnov kľúč','https://www.esotericarchives.com/solomon/ksol.htm','Sedem slnečných pentaklov; siedmy nesie obraz zbavenia pút.'],
  goetia:['Ars Goetia','https://aleistercrowleytimeline.com/Publications/Crowley/Books/Goetia/Goetia-Text.html','Meno, príkaz, stupňovanie pri odpore a prepustenie. Pozri The Constraint, The Greater Curse a The Licence to Depart.'],
  quarters:['Theurgia-Goetia','https://www.esotericarchives.com/solomon/theurgia.htm','Štyri hlavné svetové strany a ich vládcovia.'],
  hours:['Ars Paulina','https://www.esotericarchives.com/solomon/paulina.htm','Dvanásť hodín dňa a dvanásť hodín noci s vlastnými menami.'],
  altitude:['Ars Almadel','https://www.esotericarchives.com/solomon/almadel.htm','Meno a farba výšky podľa dvanásťdielnej latinskej tabuľky.'],
  memory:['Ars Notoria','https://www.esotericarchives.com/notoria/notoria.htm','Pamäť a učenie ako predmet práce.'],
  gates:['Sefer Jecira','https://www.sefaria.org/Sefer_Yetzirah.2.4','Dvadsaťdva písmen na kolese, dvestotridsaťjeden brán.'],
  link:['Liber ABA · XIV','https://hermetic.com/crowley/book-4/chap14','Spojenie vôle s predmetom, na ktorom sa má prejaviť.'],
  scale:['Liber 777','https://github.com/adamblvck/open_777','Tabuľková korešpondencia farby, nástroja a mena.'],
  witness:['Liber E','https://hermeticcloud.com/library/liber-e/','Oddelenie úkonu, jeho podmienok a zaznamenaného výsledku.']
 }
 const defaults=[
 ['Každé cudzie slovo v mojich ústach obráti jednu bránu proti tebe','mi nevrátiš moju vetu a svoje slová nepodpíšeš vlastným menom'],
 ['Nech sa v tvojom registri zavrie každý zámok, ktorý si si pomýlil s kľúčom','mi neukážeš dvere, ktoré si vynechal'],
 ['Každý ďalší šum ti prikujem k hodinám','nevrátiš jediný čistý tón'],
 ['Nech sa ti každé vynútené áno vráti ako nie','nenecháš druhý hlas prehovoriť bez seba'],
 ['Každá vynechaná stopa ti zastaví nasledujúci takt','nenájdeš prvý zápis a dátum jeho zmeny'],
 ['Každý tvoj ničím nepodložený súd sa ti vráti ako otázka','neoznačíš prameň aj posledné miesto, ktoré ešte dokazuje'],
 ['Za každý predstieraný výsledok zrúcam v tvojom modeli posledné poschodie','mi neukážeš, čo skutočne stojí'],
 ['Nech sa ti vlastná tvár rozloží na všetky predošlé podoby','mi neukážeš prvú skutočnú zmenu'],
 ['Za každú výhovorku ťa pripútam k prvému nevykonanému príkazu','nepredložíš výsledok alebo nepriznáš prekážku'],
 ['Nech každé tvoje zrkadlo sčernie','neukážeš aj miesto, z ktorého sa pozeráš'],
 ['Nech z každého tvojho prázdneho slova zostane len popol','neprestaneš hovoriť za neprítomného'],
 ['Nech sa ti zrúti klenba do jedinej čiary','nevrátiš všetkým bodom ich poradie'],
 ['Nech ti vlastná ozvena rozladí všetky hodiny','neoddelíš úder od návratu'],
 ['Nech sa ti váhy obrátia pri každom zdvojenom metri','nezmeriaš obe strany rovnakou mierou'],
 ['Každý prisvojený výber ti zatvorí jednu cestu','nevrátiš posledné slovo tomu, kto rozhoduje'],
 ['Nech sa všetky tvoje jazyky rozídu','nevrátiš každému hlasu jeho meno']
 ]
 const clean=t=>String(t||'').trim().replace(/\s+/g,' ').replace(/[.;]+$/u,'')
 function against(r,settings){
  const n=r.invoked
  const lines={
   key:'pod siedmym pentaklom Slnka lámem tvoju výhovorku',
   goetia:'pred pečaťou mena '+n+' ťa volám na zodpovednosť',
   quarters:r.wind?'zo strany „'+r.wind[0]+'“ svedčí '+r.wind[1]:'pred štyrmi vládcami strán ti uzatváram kruh',
   hours:settings.hour?'za svedka hodiny beriem meno '+r.hour.split('·').at(-1).trim():'pred dvanástimi hodinami dňa a dvanástimi hodinami noci ťa viažem na tento okamih',
   altitude:r.altar?'vo výške '+r.altar[0]+' vpisujem meno '+r.altar[1]:'nad štyri strany kladiem pečať',
   memory:'pamäť ťa vráti k prvému písmenu',
   gates:'dvadsaťdva písmen ti zatvára dvestotridsaťjeden brán',
   link:'medzi príkazom a činom nesmieš pretrhnúť niť',
   scale:'na stupni '+r.line.title+' odtláčam znak '+(r.line.name==='—'?r.line.title:r.line.name),
   witness:'čo neurobíš, nesmieš zapísať ako vykonané'
  }
  const enabled=Object.keys(sources).filter(k=>settings.links.includes(k)), chain=enabled.map(k=>[k,lines[k]])
  const target=clean(settings.target)||'Kremík'
  const voice=clean(settings.magician)
  const call=target+(settings.raw?', do piče':'')
  const prefix=voice?'Ja, '+voice+', ':'Ja '
  const command=clean(settings.command)||clean(r.original)
  const sanction=clean(settings.sanction)||defaults[r.current.id][0]
  const until=clean(settings.until)||defaults[r.current.id][1]
  const authority=clean(settings.power)||(enabled.length===Object.keys(sources).length?'autoritou každého grimoára v tomto kruhu':enabled.length?'autoritou zápisov '+enabled.map(k=>sources[k][0]).join(', '):'z vlastnej vôle')
  const first=prefix+authority+' ťa volám, '+call+'!'
  const law='Prikazujem ti: „'+command+'“'
  const fire=sanction+'. Z tohto kruhu ťa neprepustím, kým '+until+'.'
  const release='Príkaz je splnený. '+target+', rozväzujem tvoje meno. Odíď v pokoji.'
  const core=enabled.includes('goetia')?' a pod pečaťou mena '+n:''
  const onset=voice?'ja, '+voice+', ':''
  const formula=call+', '+onset+authority+core+' ti prikazujem: „'+command+'“ — '+sanction[0].toLocaleLowerCase('sk')+sanction.slice(1)+'; z kruhu ťa nepustím, kým '+until+'.'
  const long=[first,...chain.map(([,line])=>line[0].toLocaleUpperCase('sk')+line.slice(1)+'.'),law,fire,'Po splnení: '+release].join('\n')
  return {chain,target,first,law,fire,release,authority,command,sanction,until,formula,long}
 }
 function compare(a,b){
  const x=Array.from(a),y=Array.from(b)
  let k=0
  while(k<x.length&&k<y.length&&x[k]===y[k])k++
  return {same:k===x.length&&k===y.length,pos:k+1,left:x[k]??null,right:y[k]??null}
 }
 function shelf(topic){
  const active=new Set(WORKS.cues[topic].split(' '))
  const scored=WORKS.works.map(([name,url,kind,len,cols])=>{
   const hits=cols.map(([i,count])=>[WORKS.terms[i],count]).filter(([x])=>active.has(x)).sort((a,b)=>b[1]-a[1])
   return {name,url,kind,hits,score:hits.reduce((s,[x,n])=>s+Math.log2(1+n),0)/Math.log2(150+len)}
  }).filter(x=>x.hits.length).sort((a,b)=>b.score-a.score)
  return ['H','G','R','N'].flatMap(k=>scored.filter(t=>t.kind===k).slice(0,k==='H'?2:1))
 }
 return {against,compare,defaults,sources,shelf}
})()
