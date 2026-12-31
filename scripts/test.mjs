import test from 'node:test'
import assert from 'node:assert/strict'
import {symbols} from '../src/symbols.js'
import {solids,coord} from '../src/solids.js'
import {isop,find,reverse,books} from '../src/library.js'
import readings,{paths} from '../src/readings.js'
import {chapters} from '../src/video.js'
import {readFileSync} from "node:fs"
test('Všetky heslá a väzby',()=>{
 const ids=new Set(symbols.map(s=>s.id))
 assert.equal(ids.size,symbols.length)
 assert(ids.size>=50)
 for(const s of symbols){
  assert(s.mark&&s.meaning&&s.reading&&s.source&&s.title&&s.use)
  assert(!/http|\.jsonl|\/Users\/|codex-remote|správa od Laury/.test(JSON.stringify(s)))
  for(const id of s.related)assert(ids.has(id),id)
 }
})
test('Tvary, duály, čas a uhly',()=>{
 assert.deepEqual(solids.map(s=>s.sum),[720,2160,1440,3600,6480])
 solids.forEach((s,i)=>{
 assert.equal(s.v.length-s.e.length+s.f.length,2)
 assert.equal(solids[s.dual].v.length,s.f.length)
 assert.equal(s.sum,coord(i).year)
 assert.equal(coord(i).deficit,720)
 })
 assert.equal(coord(4,25771.5).year,6442.875)
})
test('Čítanie odzadu a súčty písmen',()=>{
 assert.equal(reverse('XVADUR'),'RUDAVX')
 assert.equal(reverse('RUDAVXVADUR'),'RUDAVXVADUR')
 assert.equal(reverse('👁️🔆🔱🔆👁️'),'👁️🔆🔱🔆👁️')
 assert.equal(isop('ἀλήθεια').sum,64)
 assert.equal(isop('ἡ ἀλήθεια').sum,72)
 assert.equal(isop('Ἰησοῦς').sum,888)
 assert.equal(isop('abc').sum,null)
})
test('Kapitoly, témy, vzťahy a adresy',()=>{
 const ids=new Set(readings.map(s=>s.id));assert.equal(ids.size,readings.length)
 for(const r of readings){r.more.forEach(x=>assert(ids.has(x),x));r.sources.forEach(([,s])=>assert.equal(new URL(s).protocol,'https:'))}
 for(const [,a,b] of paths)assert(ids.has(a)&&ids.has(b))
 for(let i=0;i<chapters.length;i++){
 const [sec,,,id]=chapters[i];assert(ids.has(id));assert(sec<7349);if(i)assert(sec>chapters[i-1][0])
 }
 assert.equal(find('Gn 1')[0].url,'kniha/gn/1')
 assert.equal(find('Zj 21')[0].url,'kniha/zj/21')
 assert(find('kamen').some(s=>s.url==='symbol/kamen'))
 assert.equal(books.length,78)
 assert.equal(books.reduce((s,b)=>s+b.chapters.length,0),1339)
})
test('Verejná projekcia neobsahuje súkromné zdroje',()=>{
 for(const f of ['public/emotion.html','public/pohyb.js','src/symbols.js','src/ink.json']){
 const src=readFileSync(f,'utf8')
 assert(!/\/Users\/|\.jsonl|\.codex\/|chatgpt\.com\/space|^\s*\+421/m.test(src),f)
 }
})

import {notation,selection,earlier,instants,arrived,steps,letters,positions,mirror,plane,duration,core} from '../src/integration.js'
test('Integrácia · záznam, výber, 15 znakov a spoločný ôsmy',()=>{
 assert.equal(earlier,'dobro:)(:)')
 assert.equal(selection,earlier.slice(0,-1))
 assert.equal(notation,'!dobro:)(8zlo8)')
 assert.equal(symbols.find(x=>x.id==='integracia').mark,notation)
 assert.equal(letters.length,15)
 assert.equal(letters[7],')')
 assert.equal(positions.length,8)
 assert.deepEqual(positions.at(-1),[7])
 assert.deepEqual(positions.flat().sort((a,b)=>a-b),letters.map((_,i)=>i))
 assert.equal(reverse(core),'8olz8')
 assert.equal(reverse(reverse(core)),core)
 assert.deepEqual([...core].map((c,i)=>c!==core[mirror(i,5)]?i+1:null).filter(Boolean),[2,4])
 assert.equal(find('integracia').some(x=>x.url==='integracia'),true)
 assert.equal(find('!dobro:)(8zlo8)').length>=2,true)
})
test('Dve časové mierky a projekcia ôsmich vrstiev',()=>{
 const difference=arrived.map(t=>Date.parse('2026-12-31T'+t.replace(',','.')+'+01:00'))
 assert.equal(difference[1]-difference[0],duration)
 assert.deepEqual(instants,['1:11','1:18'])
 assert.equal(duration,4047)
 assert.equal(steps,7)
 assert.equal(new Set(positions.map((_,i)=>plane(i,0).join())).size,1)
 assert.equal(new Set(positions.map((_,i)=>plane(i,1).join())).size,8)
 for(const i of [0,1,2,3])assert.equal(plane(i,1)[4],-plane(steps-i,1)[4])
})
import {address,seal,subjects,knots,bridges,stops} from '../src/leviData.js'
import {lines} from '../src/hlasky.js'
test('Levicorpus · od adresy k pečati a trom hlasom',()=>{
 assert.equal(reverse(address),'moc.rudavx.yksvadur')
 assert.equal(reverse('rudavx.xvadur'),'rudavx.xvadur')
 assert.equal(seal,'MOC.rudavx.xvadur.www->-||-.AlefAlefAlef')
 assert.equal(stops[0][1],'ZLO')
 assert.equal(stops[1][1],stops[2][0])
 assert.equal(1+30+80,111)
 assert.equal(20+10+9+6+2,47)
 for(const url of ['222','levicorpus','vyhrazky'])assert(find(url).some(x=>x.url===url))
})
test('Sieť · spojenia a desať hlášok',()=>{
 const ids=new Set(knots.map(k=>k[0]))
 assert.equal(ids.size,16)
 for(const k of knots){
  assert(subjects.some(s=>s[0]===k[3]));assert(symbols.some(s=>s.id===k[6]))
 }
 for(const [a,b] of bridges)assert(ids.has(a)&&ids.has(b))
 assert.equal(new Set(lines.map(q=>q[2])).size,10)
 for(const file of ['leviData.js','hlasky.js','Levi.jsx','Ultimatum.jsx','mandala.js']){
  assert(!/\/Users\/|\.jsonl|\.codex\/|chatgpt\.com\/space|^\s*\+421/m.test(readFileSync('src/'+file,'utf8')))
 }
})
import {makeNetwork,arrange} from '../src/atlasGraph.js'
import {anchor,start,end,period,position,frameOffset,halfSquare,replayEvent,clockText} from '../src/samuel.js'
test('Samuel · hodiny, 4 fázy, živý čas, história, film tam a späť',()=>{
 assert.equal(clockText(anchor),'23:00:00')
 assert.equal(clockText(start),'23:23:05')
 assert.equal(clockText(end),'23:23:26')
 assert.equal(end-anchor,period*74)
 assert.equal(position(anchor-1).ms,18999)
 assert.equal(position(end).ms,0)
 assert.equal(position(anchor+4750).phase,1)
 assert.equal(position(anchor+9500).phase,2)
 assert.equal(position(anchor+14250).phase,3)
 assert.equal(position(anchor+2999,false).frame,0)
 assert.equal(position(anchor+3000,false).frame,1)
 assert.equal(position(anchor+18999,false).frame,16)
 assert.equal(replayEvent(start+7000)[2],'Druhá bodka')
 const order=Array.from({length:32},(_,i)=>position(anchor+(i+.5)*19000/32).frame)
 assert.deepEqual(order.slice(0,16),Array.from({length:16},(_,i)=>i+1))
 assert.deepEqual(order,order.slice().reverse())
 for(let i=1;i<=16;i++)for(const back of [true,false])assert.equal(position(anchor+frameOffset(i,true,back)).frame,i)
 assert(Math.abs((2*halfSquare(252))**2-Math.PI*252**2)<1e-8)
})
test('Priestorový atlas · dosiahnuteľnosť od 2:22, hĺbka a jedinečné väzby',()=>{
 const graph=makeNetwork(),coords=arrange(graph)
 assert.equal(graph.nodes.length,coords.length)
 assert(coords.every(v=>v.every(Number.isFinite)))
 assert(new Set(coords.map(p=>p[2])).size>20)
 const reached=new Set(['222'])
 for(const n of reached)for(const e of graph.byId.get(n).links)reached.add(e.id)
 assert.deepEqual(graph.nodes.filter(n=>!reached.has(n.id)).map(n=>n.id),[])
 for(const id of ['s-mos','s-oko','t-palenque','t-tolima','t-tampa','t-everest','t-alef','d-hodiny','d-showcase'])assert(reached.has(id),id)
 assert.equal(graph.nodes.reduce((v,n)=>v+n.links.length,0),graph.edges.length*2)
})
test('91:91 · desať výjavov a verejné podklady',()=>{
 for(let i=1;i<=5;i++){
  const image=readFileSync('public/tarot/'+i+'.jpg')
  assert.equal(image.readUInt16BE(0),0xffd8)
 }
 const app=readFileSync('src/Ultimatum.jsx','utf8')
 for(const t of ['Váha slova','Dva hlasy','Zvolanie','Posledné zrno','Pred pečaťou','Tri prahy','Rez v slučke','Niť','Prázdny stolec','Posledný prostriedok'])assert(app.includes(t))
 assert(app.includes('91:91'))
})
