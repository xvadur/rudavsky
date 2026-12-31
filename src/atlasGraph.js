import studies,{paths} from './readings.js'
import {symbols} from './symbols.js'
import {subjects,knots,bridges} from './leviData.js'
import {routes} from './library.js'
export const groups=[
 {name:'Čas',color:'#ffd382'},
 {name:'Znaky',color:'#67dfd1'},
 {name:'Čítania',color:'#b6a4ff'},
 {name:'Pramene',color:'#81b6fa'},
 {name:'Diela',color:'#ff9377'}
]
export const works=[
 ['hodiny','Samuelove hodiny','Dva body, štyri fázy. Zastav obeh, zmeň poradie kameňov, vráť sa k živému času.','222 cas odcet perioda s-kronos s-loop s-nekonecno s-komory t-den'],
 ['levicorpus','Levicorpus','Pri polobrátke sa vymenia Slnko a Mesiac. Bod, v ktorom sa stretávajú ruky, zostáva na mieste.','moc s-cau s-ahoj s-oko s-trojzubec t-alef s-zakon333 s-mos s-adam s-zrkadlo'],
 ['integracia','Integrácia','Osem vrstiev priestoru zastupuje osem minútových značiek. Dĺžku pohybu určujú dva časy prijatia.','222 s-integracia s-teseract s-pozornost s-zmurknutie'],
 ['ruka','Ľavá ruka','Tvar sa pri obrátení ruky ocitne v inom súradnicovom systéme.','s-ruka s-lava-ruka s-abeceda s-kamen s-kamen-druhy t-kruzidlo'],
 ['diela','Emócie I','Dve slučky, rubín a dvadsaťosem vláken.','rubin s-dvadsatosem s-vrstvy s-komory s-magus8'],
 ['model/4','Platónske telesá','Dve siete vrcholov na tej istej guli.','t-uhly t-geometria t-dualita s-teseract'],
 ['vyhrazky','Desať vyhrážok AI','Výroky určené AI, ktoré pri neskoršom čítaní zmenili tón. Obsahuje vulgarizmy.','s-golem s-zakon88 s-mos s-cau'],
 ['showcase','Chrám XVADUR','Pohľad z lustra k stene. Deň ako jeden kameň veľkej mozaiky.','s-slnko s-rubin s-oko t-tampa t-geometria s-pozornost']
]
export function makeNetwork(){
 const nodes=[],edges=[],byId=new Map(),links=new Set()
 function node(id,title,type,copy,extra={}){
  if(byId.has(id))throw Error('Duplicitný uzol: '+id)
  const n={id,title,type,copy,index:nodes.length,links:[],...extra}
  nodes.push(n);byId.set(id,n);return n
 }
 function connect(a,b,how){
  const n=byId.get(a),m=byId.get(b)
  if(!n||!m)throw Error('Chýba väzba: '+a+' → '+b)
  const key=[a,b].sort().join('::')
  if(a===b||links.has(key))return
  links.add(key)
  n.links.push({id:b,how});m.links.push({id:a,how})
  edges.push({a:n.index,b:m.index,how})
 }
 node('222','2:22',0,'Na hodinách minúta dňa. V prehrávači 142 sekúnd. Na papieri okamih, ktorý ešte len príde. Vyber jeden zo susedných bodov a sleduj, kam vedie.',{sub:'Čas a jeho použitie'})
 for(const [id,title,copy] of subjects){
  node(id,title,0,copy,{sub:'Druh stopy'})
  connect('222',id,'spôsob čítania')
 }
 for(const s of symbols)node('s-'+s.id,s.title,1,s.meaning,{sub:s.category,url:'symbol/'+s.id,tag:s.mark+' '+s.tags.join(' ')})
 for(const s of symbols)for(const other of s.related)connect('s-'+s.id,'s-'+other,'príbuzný znak')
 for(const [id,date,title,cat,time,copy,sign] of knots){
  node(id,title,0,copy,{sub:date+' 2026 · '+time})
  connect(id,cat,'druh stopy')
  connect(id,'s-'+sign,'znak')
 }
 for(const [a,b] of bridges)connect(a,b,'návrat v kronike')
 for(const s of studies)node('t-'+s.id,s.title,2,s.lead,{url:'text/'+s.id,sub:s.category,tag:s.parts.flat().join(' ')+' '+s.id})
 const citations=new Map()
 for(const s of studies){
  for(const other of s.more)connect('t-'+s.id,'t-'+other,'čítať spolu')
  if(routes[s.id])connect('t-'+s.id,'s-'+routes[s.id],'znak v diele')
  for(const [title,href] of s.sources){
   if(!citations.has(href)){
    const id='r-'+s.id+'-'+s.sources.findIndex(e=>e[1]===href)
    node(id,title,3,'Z uzla sa dostaneš priamo k citovanému prameňu. Priľahlé čítania ukazujú, pri ktorej otázke sme ho použili.',{sub:new URL(href).hostname,href})
    citations.set(href,id)
   }
   connect('t-'+s.id,citations.get(href),'prameň')
  }
 }
 for(const [name,a,b] of paths)connect('t-'+a,'t-'+b,name)
 for(const [url,title,copy,via] of works){
  const id='d-'+url.split('/')[0]
  node(id,title,4,copy,{url,sub:'XVADUR'})
  via.split(' ').forEach(s=>connect(id,s,'motív v diele'))
 }
 for(const [a,b,label] of [
  ['jung','t-jung','autor'],['gen','t-den','Genezis'],['moc','s-mos','jedno slovo'],
  ['adresa','t-alef','spôsob prepisu'],['jedenast','t-alef','neskoršie čítanie'],
  ['s-oko','t-palenque','výber výrezu'],['s-zrkadlo','t-naspat','smer čítania'],
  ['s-zakon333','t-alef','číselné hodnoty'],['s-rubin','t-mierka','mierka'],
  ['s-skarabeus','t-tolima','predmet a jeho tvar'],['s-kronos','t-pamat','pamäť'],
  ['s-mos','s-zmurknutie','dva brehy oka'],['s-cau','s-dobro-omyl','záznam a oprava'],
  ['d-showcase','d-levicorpus','dotyk na hladine'],['d-showcase','d-hodiny','čas v obraze']
 ])connect(a,b,label)
 return {nodes,edges,byId}
}
// Deterministic three-axis spring layout. Neither a timestamp nor an argument is inferred from proximity.
export function arrange({nodes,edges}){
 const n=nodes.length
 const pos=nodes.map((v,i)=>{
  if(!i)return [0,0,0]
  const z=1-2*((i*.618033989)%1),a=i*2.39996323,r=Math.sqrt(1-z*z)
  return [r*Math.cos(a)*110,r*Math.sin(a)*110,z*106]
 })
 const vel=nodes.map(()=>[0,0,0])
 for(let pass=0;pass<190;pass++){
  for(let i=0;i<n;i++){
   const p=pos[i],u=vel[i]
   for(let j=0;j<i;j++){
    const q=pos[j],v=vel[j],x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2],d=x*x+y*y+z*z+12
    const f=115/(d*Math.sqrt(d))
    u[0]+=x*f;u[1]+=y*f;u[2]+=z*f
    v[0]-=x*f;v[1]-=y*f;v[2]-=z*f
   }
  }
  for(const {a,b} of edges){
   const p=pos[a],q=pos[b]
   const len=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])||1
   const force=(len-(nodes[b].type===3?17:31))*.024/len
   for(let k=0;k<3;k++){
    const f=(q[k]-p[k])*force
    vel[a][k]+=f;vel[b][k]-=f
   }
  }
  for(let i=1;i<n;i++)for(let k=0;k<3;k++){
   vel[i][k]=(vel[i][k]-pos[i][k]*.0045)*.75
   pos[i][k]+=vel[i][k]*(1-pass/210)
  }
 }
 return pos
}
