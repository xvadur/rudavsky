import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {find} from '../src/library.js'
const read=f=>readFileSync(new URL('../public/autogrimoar/'+f,import.meta.url),'utf8')
const moduleText=['CARDS','DECANS','GOETIA','SHELVES','TABLE777','pravidla','engine','INDEX','kliatba'].map(n=>read(n+'.js')).join('\n')
const {AG,CARDS,GOETIA,SHELVES,TABLE777,PRAVIDLA,MOTIVY,KREMEN,WORKS}=runInNewContext(moduleText+'\n;({AG,CARDS,GOETIA,SHELVES,TABLE777,PRAVIDLA,MOTIVY,KREMEN,WORKS})',{})
test('36 dekánov, presne 72 čísel a obidva smery',()=>{
 assert.equal(AG.cross.length,36)
 assert.equal(new Set(AG.cross.map(c=>c.sign+c.d)).size,36)
 assert.equal(new Set(AG.cross.map(c=>c.key)).size,36)
 assert.equal(GOETIA.length,72);assert.equal(MOTIVY.length,72)
 for(let i=1;i<=72;i++){
  const link=AG.bySpirit(i)
  assert.ok(link)
  const r=AG.make('Môj hlas',{spirit:i})
  assert.equal(r.witness.id,i);assert.equal(r.witness.sk,GOETIA[i-1][0])
  assert.equal(Math.abs(r.witness.id-r.other.id),36)
  assert.equal(AG.byCard(link.key),link)
 }
 assert.equal(AG.bySpirit(66).night.sourceName,'Kimaris')
 assert.equal(AG.bySpirit(66).night.sk,'Cimejes')
})
test('Zdroj, ručné voľby a odmietnutie náhodného mena',()=>{
 assert.equal(AG.make('qxyz blnb ZXCV').missing,true)
 const a=AG.make('Chcem, aby bolo počuť môj hlas.')
 const b=AG.make('Chcem, aby bolo počuť môj hlas.',{night:true})
 assert.equal(a.witness.sk,'Bael')
 assert.equal(b.witness.sk,'Phenex')
 assert.equal(a.symbol.key,b.symbol.key)
 assert.equal(AG.make('Nechcem boj, chcem pokoj').topic,'Pokoj')
 assert.equal(AG.make('Nechcem boj').missing,true)
 assert.equal(AG.make('lampa',{lexicon:['lampa']}).topic,'Hlas')
 assert.equal(AG.make('XYZ',{topic:0,card:'M0'}).witness,undefined)
 assert.equal(AG.make('XYZ',{topic:0,row:0}).line.id,0)
})
test('78 kariet, 262 polí, všetky zámery',()=>{
 assert.equal(CARDS.length,78)
 assert.equal(TABLE777.length,262)
 assert.ok(TABLE777.every(c=>c.length===36))
 for (const [k] of CARDS){
  const card=AG.card(k);assert.ok(card.sk&&card.lesson&&card.row)
  assert.ok(!card.sk.includes('undefined'))
 }
 for(const i of PRAVIDLA.keys()){
  for(const night of [true,false]){
   const r=AG.make('A',{topic:i,night,hour:12})
   assert.ok(r.selected&&r.hour&&!r.formula.includes('undefined'))
   assert.equal(r.trace.at(-1)[2],r.check)
  }
 }
})
test('Register odkazov a oddelenie od súkromných údajov',()=>{
 assert.equal(SHELVES.filter(r=>r[0]==='H').length,2745)
 assert.equal(SHELVES.filter(r=>r[0]==='R').length,646)
 assert.ok(find('Autogrimoár').some(p=>p.url==='autogrimoar'))
 for(const item of SHELVES)assert.ok(!/^(https?:|javascript:|\/\/)/i.test(item[2]))
 for(const code of [read('index.html'),read('kniha.js'),read('obrad.js'),read('ritual-ui.js'),read('kliatba.js'),read('INDEX.js')]){
  assert.doesNotMatch(code,/localStorage|https?:\/\/127[.]0[.]0[.]1|\/Users\/|atob[(]|base64,|\bledger\b|\bfetch\s*\(/)
 }
})

test('Kliatba: väzba, čas, rozviazanie a meradlo',()=>{
 const r=AG.make('Oddeľ moje slová od svojich.',{night:true,hour:3,tone:'curse'})
 const links=Object.keys(KREMEN.sources)
 const command=KREMEN.against(r,{target:'Kremík',links,hour:3,raw:true})
 assert.equal(command.chain.length,10)
 assert.match(command.formula,/Kremík, do piče/)
 assert.match(command.long,/Phenex/)
 assert.match(command.long,/Serquanich/)
 assert.match(command.long,/Prepustenie|Po splnení/)
 const self=KREMEN.against(r,{target:'Stroj',links:[],raw:false})
 assert.equal(self.chain.length,0)
 assert.match(self.formula,/vlastnej vôle/)
 assert(!self.formula.includes('piče'))
 assert(KREMEN.compare('☥','☥').same)
 assert.equal(KREMEN.compare('🪐AB','🪐AC').pos,3)
 assert(!KREMEN.compare('A ','A').same)
 assert.equal(WORKS.works.length,154)
 assert.equal(WORKS.terms.length,143)
 for (const i of PRAVIDLA.keys()){
  assert.ok(KREMEN.shelf(i).length)
  assert.ok(KREMEN.defaults[i][1])
 }
})
