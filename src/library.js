import readings from './readings.js'
import {symbols} from './symbols.js'
import {chapters,stamp} from './video.js'
import bible from './canon.json' with {type:'json'}
export const clean=s=>s.toLocaleLowerCase('sk').normalize('NFD').replace(/[\u0300-\u036f\uFE0F]/g,'').trim()
export const glyphs='αβγδεϛζηθικλμνξοπϟρστυφχψωϡ'
export function isop(s){
 const rows=Array.from(s.toLocaleLowerCase('el').normalize('NFD').replace(/\p{M}/gu,'').replace(/ς/g,'σ')).filter(a=>!/[\s.,;·–—-]/.test(a)).map(c=>{
  const i=glyphs.indexOf(c)
  return [c,i<0?null:(1+i%9)*10**Math.floor(i/9)]
 })
 return {rows,sum:rows.every(r=>r[1]!==null)?rows.reduce((n,r)=>n+r[1],0):null}
}
export const reverse=s=>[...new Intl.Segmenter('sk',{granularity:'grapheme'}).segment(s)].map(a=>a.segment).reverse().join('')
export const books=bible.map(([slug,abbr,title,chapters,section])=>({slug,abbr,title,chapters,section}))
export const roman=['I','II','III']
export const liber=[['Nuit',66,'Čítaj I:3–6, I:36 a I:54. Sleduj obrazy hviezdy a stredu, potom pokyn uchovať znenie.'],['Hadit',79,'Porovnaj II:2–8 a II:75–76. Najprv hovorí stred, potom dostáva priestor ďalší čitateľ.'],['Ra-Hoor-Khuit',75,'Pri III:39 a III:47 si všímaj, či na čítanie všetkých znakov stačí prepis, alebo treba vidieť aj stránku.']]
export const routes={alef:'zakon333',everest:'oko',tampa:'dvadsatosem',tolima:'kamen',palenque:'skarabeus',jaskyna:'oko',hermes:'xvadur',skarabeus:'skarabeus',kamen:'kamen',slovo:'ahoj',cislo:'dvadsatosem',naspat:'loop',theuth:'pozornost',celo:'oko',timaios:'teseract'}
export const points=[
 ...symbols.map(s=>({url:'symbol/'+s.id,title:s.title,type:'Symbol · '+s.category,terms:[s.mark,...s.tags,s.meaning,s.reading,s.use].join(' ')})),
 ...readings.map(a=>({url:'text/'+a.id,title:a.title,type:'Výklad · '+a.category,terms:a.lead+' '+a.parts.flat().join(' ')})),
 ...chapters.map(([s,t,n])=>({url:'video/'+s,title:t,type:'Video · '+stamp(s),terms:n})),
 ...books.map(b=>({url:'kniha/'+b.slug+'/1',title:b.title,type:'Biblia · '+b.abbr,terms:b.abbr+' '+b.slug})),
 {url:'autogrimoar',title:'Autogrimoár · 231 brán',type:'Nástroj',terms:'Crowley 777 goetia sefirot hermetic cloud raziel tarot matica hebrejčina výklad pečať zaklínadlo'},
 {url:'hodiny',title:'Samuelove hodiny',type:'3D dielo',terms:'Levicorpus čas DOBROAE 19 sekúnd 23:23 palindróm kvadratúra'},
 {url:'showcase',title:'Chrám XVADUR',type:'3D dielo',terms:'showcase Veľká lóža mozaika orrery luster galéria'},
 {url:'levicorpus',title:'Levicorpus · Mandala',type:'3D dielo',terms:'MOC.rudavx.xvadur.www->-||-.AlefAlefAlef 11:11 alef 111 333 47 hebrejčina sefirot mandala zlo dobro čau ahoj MOS'},
 {url:'222',title:'Sieť 2:22',type:'Mapa vzťahov',terms:'142 s čas justice rubín čakanie 02:22 graph uzly 222'},
 {url:'vyhrazky',title:'Desať vyhrážok AI',type:'Kabaret',terms:'ultimáta humor vyhrážky nadávky'},
 {url:'integracia',title:'Integrácia',type:'3D dielo · 31. 12. 2026',terms:'vrstvy času 1:11 1:18 1:22:) !tysija!👁️👁️ !dobro:)(8zlo8) dobro:)(:) 8olz8 zrkadlo inverzia iterácia'},
 {url:'ruka',title:'Ľavá ruka · Emócie II',type:'3D štúdio',terms:'kreslenie vlastný znak tuš atrament štetec hebrejčina'},
 {url:'diela',title:'3M0710N:3N48L3!',type:'Priestorové dielo',terms:'emotion enable matematika 28 osem pohyb rubin salto'},
 {url:'model/4',title:'Platónske telesá',type:'3D štúdia',terms:'matematika steny hrany 3d kocka štvorsten osemsten dvadsaťsten dvanásťsten duál'},
 ...liber.map(([name,total],i)=>({url:'liber/'+(i+1),title:'Liber AL · '+roman[i]+' · '+name,type:total+' veršov',terms:'Crowley kniha zákona'}))
].map(r=>({...r,head:clean(r.title),query:clean(r.type+' '+r.terms)}))
export const links=new Map(points.map(t=>[t.url,t]))
export function find(input){
 const q=clean(input)
 if(!q)return points.slice(0,4)
 let m=q.match(/^(.+?)\s*(\d{1,3})(?:[:,.]\s*\d+)?$/)
 if(m){
   let b=books.find(t=>[t.slug,clean(t.abbr),clean(t.title)].includes(m[1].trim()))
   if(b&&b.chapters.includes(+m[2]))return [{url:'kniha/'+b.slug+'/'+Number(m[2]),type:'Biblia · '+b.abbr,title:b.title+' '+Number(m[2])}]
 }
 const words=q.split(/\s+/)
 const weight=r=>r.head===q?0:r.head.startsWith(q)?1:r.head.includes(q)?2:r.query.startsWith(q)?3:4
 return points.filter(r=>words.every(x=>r.head.includes(x)||r.query.includes(x))).sort((a,b)=>weight(a)-weight(b))
}
export function lookup(url){
 if(links.has(url))return links.get(url)
 if(url.startsWith('kniha/')){let [,slug,n]=url.split('/'),b=books.find(v=>v.slug===slug);if(b)return {url,type:'Biblia',title:b.title+' '+n}}
 if(url.startsWith('liber/')){let [,v,num]=url.split('/');return {url,type:'Prameň',title:'Liber AL · '+roman[+v-1]+(num?':'+num:'')}}
}

