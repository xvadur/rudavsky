'use strict';
const alphabet=["\t", "\n", " ", "!", "\"", "%", "&", "'", "(", ")", "+", ",", "-", ".", "/", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ":", ";", "\u003c", "=", ">", "?", "@", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "[", "\\", "]", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z", "{", "|", "}", "\u00a7", "\u00b2", "\u00b3", "\u00b4", "\u00b7", "\u00c1", "\u00c9", "\u00cd", "\u00d4", "\u00d7", "\u00da", "\u00dd", "\u00e1", "\u00e4", "\u00e9", "\u00ed", "\u00f3", "\u00f4", "\u00fa", "\u00fd", "\u0101", "\u0107", "\u010c", "\u010d", "\u010e", "\u010f", "\u011b", "\u013a", "\u013d", "\u013e", "\u0148", "\u0155", "\u0159", "\u0160", "\u0161", "\u0164", "\u0165", "\u016f", "\u017d", "\u017e", "\u02c7", "\u0391", "\u0399", "\u03a7", "\u03b1", "\u03b4", "\u03b7", "\u03b9", "\u03bc", "\u03bf", "\u03c1", "\u03c2", "\u03c3", "\u03c4", "\u03c5", "\u05d0", "\u05d1", "\u05d3", "\u05d4", "\u05d5", "\u05d7", "\u05d9", "\u05dc", "\u05dd", "\u05de", "\u05ea", "\u2013", "\u2014", "\u2019", "\u201c", "\u201d", "\u201e", "\u2022", "\u2026", "\u20ac", "\u2192", "\u2212", "\u221e", "\u231a", "\u23f0", "\u2601", "\u2604", "\u2625", "\u262f", "\u2653", "\u267e", "\u2728", "\u2764", "\u2b50", "\ufe0f", "\ud83c\udf0d", "\ud83c\udf0e", "\ud83c\udf1a", "\ud83c\udf1d", "\ud83c\udf1e", "\ud83d\udc41", "\ud83d\udc4f", "\ud83d\udc95", "\ud83d\udcf2", "\ud83d\udd06", "\ud83d\udd31", "\ud83d\ude02", "\ud83d\ude04", "\ud83d\ude0c", "\ud83d\ude2d", "\ud83d\ude42", "\ud83e\udd11", "\ud83e\udda6", "\ud83e\ude90", "\ud83e\udeac", "\ud83e\udee1"];
'use strict'
const $=id=>document.getElementById(id),many=s=>[...document.querySelectorAll(s)]
const H=[...'אבגדהוזחטיכלמנסעפצקרשת'], N='Alef Bet Gimel Dalet He Vav Zajin Chet Tet Jod Kaf Lamed Mem Nun Samech Ajin Pe Cade Kof Reš Šin Tav'.split(' ')
const deeps='Začiatok|Koniec|Dobro|Zlo|Hore|Dole|Východ|Západ|Sever|Juh'.split('|')
const pairs=[],gateId=Array.from({length:22},()=>[])
for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){
 gateId[i][j]=gateId[j][i]=pairs.length;pairs.push([i,j])
}
const AL=new Map(alphabet.map((c,i)=>[c,i]))
const fmt=n=>n.toLocaleString('sk-SK'),pad=n=>String(n).padStart(3,'0'),mod=(x,n)=>(x%n+n)%n
const sign=c=>({' ':'␣','\n':'↵','\t':'⇥','\r':'␍','\u00a0':'⍽','\u200d':'ZWJ','\ufe0f':'VS'}[c]||((c||'').trim()?c:'·'))
const glyph=g=>pairs[g].map(i=>H[i]).join(''), title=g=>pairs[g].map(i=>N[i]).join(' · ')
const number=n=>[Math.floor(n/53361),Math.floor(n/231)%231,n%231]
const expand=a=>a[0]*53361+a[1]*231+a[2]
const pattern=(g,k,p)=>mod(p.depth+p.dir*(g+(k%231)*(p.step%231)),231)
const unpattern=(g,k,p)=>mod(p.dir*(g-p.depth)-(k%231)*(p.step%231),231)
const base=c=>AL.has(c)?[AL.get(c)]:[230,...number(c.codePointAt(0))]
const header=p=>'XV1/'+String(p.depth+1).padStart(2,'0')+'/'+(p.dir===1?'+':'-')+'/'+p.step
function encode(s,p){
 const gates=[],offsets=[],chars=Array.from(s)
 for(const c of chars){
  offsets.push(gates.length)
  for(const g of base(c))gates.push(pattern(g,gates.length,p))
 }
 return {chars,offsets,gates}
}
function rawCode(x,p,letters=false){
 const show=g=>letters?glyph(g):pad(g+1)
 return header(p)+'\n'+x.gates.map(show).join(' ')
}
function decode(s){
 const t=s.trim().split(/\s+/),h=/^XV1\/(0[1-9]|10)\/([+-])\/([0-9]{1,7})$/.exec(t.shift())
 if(!h)throw Error('Chýba platná hlavička, napríklad XV1/01/+/0.')
 const p={depth:Number(h[1])-1,dir:h[2]==='+'?1:-1,step:Number(h[3])}
 const raw=t.map((unit,k)=>{
  let n=-1
  if(/^\d{1,3}$/.test(unit))n=Number(unit)-1
  else if([...unit].length===2){
   const [a,b]=[...unit].map(c=>H.indexOf(c)); if(a>=0&&b>a)n=gateId[a][b]
  }
  if(!(n>=0&&n<231))throw Error('Neplatná brána na mieste '+(k+1)+'. Pôvodný text zostáva.')
  return unpattern(n,k,p)
 })
 const chars=[]
 for(let i=0;i<raw.length;i++){
  const g=raw[i]
  if(g===230){
   if(i+3>=raw.length)throw Error('Chýba časť zápisu Unicode.')
   const n=expand(raw.slice(i+1,i+4));i+=3
   if(n>0x10ffff||(n>=0xd800&&n<=0xdfff))throw Error('Neplatný znak Unicode.')
   const c=String.fromCodePoint(n)
   if(AL.has(c))throw Error('Tento znak má vlastnú priamu bránu.')
   chars.push(c)
  }else if(g<AL.size)chars.push(alphabet[g])
  else throw Error('Rezervovaná brána na mieste '+(i+1)+'. Skontroluj hlavičku.')
 }
 return {s:chars.join(''),p}
}
let page='write',view='ring',p={depth:0,dir:1,step:0},idx=0,gate=0,sel=null,track,manual=false,raised=false,theta=0,timer,toast,dirty=false,walkTimer,walkAt=0
const ok=(el,msg,err=false)=>{el.textContent=msg;el.classList.toggle('bad',err)}
const say=t=>{clearTimeout(toast);$('note').hidden=false;$('note').textContent=t;toast=setTimeout(()=>$('note').hidden=true,2800)}
const bind=(id,fn)=>$(id).onclick=fn
const change=(id,fn)=>$(id).onchange=fn
function valid(el){return el.value!==''&&el.validity.valid&&Number.isInteger(el.valueAsNumber)}
function download(filename,content,type='text/plain;charset=utf-8'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}))
 a.download=filename;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)
}
async function clip(text){
 try {await navigator.clipboard.writeText(text);say('Skopírované.')}
 catch{
  const area=document.createElement('textarea');area.value=text;document.body.append(area);area.select()
  const success=document.execCommand('copy');if(success)area.remove()
  say(success?'Skopírované.':'Text označený. Použi ⌘ C.')
 }
}
function settings(){
 $('depth').value=p.depth;$('dir').value=p.dir;$('stride').value=p.step
}
function convert(end=false){
 stop();dirty=false
 track=encode($('plain').value,p)
 $('code').value=rawCode(track,p)
 const checked=decode($('code').value).s===$('plain').value
 ok($('quality'),checked?'✓ Spätné čítanie sedí   ·   '+fmt(track.chars.length)+' znakov   ·   '+fmt(track.gates.length)+' brán':'Nezhoda',!checked)
 selectChar(end?track.chars.length-1:0)
}
function receive(){
 stop()
 try{
  const r=decode($('code').value)
  if(r.s.includes('\r'))throw Error('Textové pole používa konce riadkov LF. Zápis CR sa nezmenil.')
  p=r.p;settings();$('plain').value=r.s;convert();return true
 }catch(e){ok($('quality'),e.message,true);return false}
}
function selectChar(i){
 manual=false;sel=null
 idx=Math.max(0,Math.min(track.chars.length-1,i))
 gate=track.gates[track.offsets[idx]]??0
 $('cursor').max=Math.max(1,track.chars.length);$('cursor').value=idx+1
 $('cursorlabel').textContent=track.chars.length?'Znak '+fmt(idx+1)+' z '+fmt(track.chars.length):'Prázdny zápis'
 $('ribbon').replaceChildren()
 const begin=Math.max(0,Math.min(track.chars.length-9,idx-4))
 for(let i=begin;i<Math.min(track.chars.length,begin+9);i++){
  const btn=document.createElement('button'),u=document.createElement('small')
  btn.type='button';btn.textContent=sign(track.chars[i]);btn.ariaPressed=String(i===idx)
  u.textContent=pad(track.gates[track.offsets[i]]+1)+(base(track.chars[i]).length>1?'+':'')
  btn.appendChild(u);btn.onclick=()=>{stop();selectChar(i)};$('ribbon').append(btn)
 }
 showGate()
}
function hand(g){stop();manual=true;gate=g;sel=null;showGate()}
function showGate(){
 const raw=unpattern(gate,track.gates.length,p)
 const actual=track.chars[idx]
 $('pair').replaceChildren(...pairs[gate].map(i=>{const s=document.createElement('span');s.textContent=H[i];return s}))
 $('gate').value=gate+1;$('name').textContent=title(gate)
 $('gateinfo').textContent=manual?'Ďalší krok: '+(raw<201?'„'+sign(alphabet[raw])+'“':raw===230?'prefix Unicode':'rezerva'):
  actual?'Brána '+pad(gate+1)+'  /  '+sign(actual)+(base(actual).length>1?' · zápis zo 4 brán':''):'Brána '+pad(gate+1)
 $('append').disabled=manual?raw>=201:!actual
 $('append').textContent=manual?'Pridať':'Zopakovať'
 draw()
}
function stop(){if(timer)clearInterval(timer);timer=null;$('play').textContent='Prehrať  ▷'}
bind('play',()=>{
 if(timer){stop();return}
 if(!track.chars.length)return
 if(idx>=track.chars.length-1)selectChar(0)
 $('play').textContent='Pauza  Ⅱ'
 timer=setInterval(()=>{if(idx+1===track.chars.length)stop();else selectChar(idx+1)},520)
})
$('cursor').oninput=e=>{stop();selectChar(+e.target.value-1)}
$('plain').oninput=e=>{if(!e.isComposing)convert(true)}
$('code').oninput=()=>{dirty=true;ok($('quality'),'Zmenený zápis. Zvoľ Prečítať ↑.')}
function useParams(){
 if(dirty&&document.activeElement!==$('encode')){
  settings();ok($('quality'),'Najprv prečítaj vložený zápis alebo zvoľ Zapísať na jeho nahradenie.',true);return
 }
 if(!valid($('stride'))){$('stride').reportValidity();return}
 p={depth:+$('depth').value,dir:+$('dir').value,step:+$('stride').value};convert()
}
for(const id of ['depth','dir','stride'])change(id,useParams)
bind('encode',()=>{dirty=false;useParams()});bind('decode',receive)
bind('empty',()=>{$('plain').value='';convert();$('plain').focus()})
many('[data-copy]').forEach(b=>b.onclick=()=>clip($(b.dataset.copy).value))
bind('saveCode',()=>download('XVADUR-231.txt',$('code').value))
bind('glyphs',()=>clip(rawCode(track,p,true)))
change('gate',()=>valid($('gate'))?hand(+$('gate').value-1):$('gate').reportValidity())
bind('backone',()=>hand(mod(gate-1,231)));bind('fwdone',()=>hand((gate+1)%231))
bind('append',()=>{
 if(dirty){say('Najprv prečítaj zmenený zápis.');return}
 const c=manual?alphabet[unpattern(gate,track.gates.length,p)]:track.chars[idx]
 if(c){$('plain').value+=c;convert(true)}
})
function go(next){
 pauseWalk();stop();page=next
 document.body.classList.toggle('ritemode',['rite','lib'].includes(page))
 if(page==='rite'||page==='lib'){compose();if(page==='lib')showLib()}
 if(!document.body.classList.contains('studio'))window.scrollTo(0,0)
 many('article').forEach(e=>e.hidden=e.id!==page)
 many('[data-page]').forEach(b=>b.ariaPressed=String(page===b.dataset.page))
 makeGrid();setView(page==='hebrew'?'grid':'ring')

 if(page==='walk')walk(currentStep)
 if(page==='wood')grove()
}
many('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page))
function setView(v){
 view=v;sel=null
 many('[data-view]').forEach(b=>{
  b.hidden=(['lib','rite'].includes(page)||page==='walk'||page==='wood'||(page==='hebrew'&&b.dataset.view==='star'))
  b.ariaPressed=String(b.dataset.view===view)
 })
 $('sky').hidden=view==='grid';$('cells').hidden=view!=='grid'
 $('angles').hidden=view!=='ring'||page==='wood'
 $('head').textContent=['rite','lib'].includes(page)?'Pečať vety':page==='wood'?'1 + 8':page==='walk'?'22 krokov':view==='star'?'Päť bodov':view==='grid'?'Matica 22 × 22':'231 brán'
 $('exportpic').hidden=v==='grid';$('studio').hidden=v==='grid'
 draw()
}
many('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view))
bind('about',()=>$('guide').showModal());bind('close',()=>$('guide').close())
bind('lift',()=>{raised=!raised;$('lift').textContent=raised?'Položiť na rovinu':'Zdvihnúť stred';if(raised&&!theta){theta=48;$('tilt').value=48}draw()})
$('tilt').oninput=e=>{theta=+e.target.value;draw()}
bind('exportpic',()=>{$('sky').toBlob(blob=>download('XVADUR-'+view+'.png',blob,'image/png'))})
let film=null,orbit=0,frame=0,camHint
function studio(state){
 if(!state&&film){
  cancelAnimationFrame(frame);frame=0
  ;({theta,raised,view,sel}=film);film=null;orbit=0;cv.hidden=view==='grid';$('cells').hidden=view!=='grid'
  document.body.classList.remove('onlyScene');$('cameraKeys').hidden=true
 }
 document.body.classList.toggle('studio',state);$('return').hidden=!state;draw()
}
function filmMode(){
 if(film)return
 stop();pauseWalk();film={theta,raised,view,sel};view='ring';sel=null;raised=true;theta=0;orbit=0
 cv.hidden=false;$('cells').hidden=true
 document.body.classList.add('onlyScene')
 $('cameraKeys').hidden=false
 clearTimeout(camHint);camHint=setTimeout(()=>$('cameraKeys').hidden=true,3600)
 studio(true)
}
function aim(lens){
 if(!film)return
 $('cameraKeys').hidden=true;cancelAnimationFrame(frame)
 const t0=performance.now(),from=theta,az=orbit,target=lens===0?0:64
 const delta=lens===0?0:mod((lens-1)*Math.PI/4-az+Math.PI,tau)-Math.PI
 function sweep(t){
   const ratio=Math.max(0,Math.min(1,(t-t0)/2600)),u=ratio*ratio*ratio*(10+ratio*(-15+ratio*6))
   theta=from+(target-from)*u;orbit=az+delta*u;draw()
   frame=ratio<1?requestAnimationFrame(sweep):0
 }
 frame=requestAnimationFrame(sweep)
}
bind('scene',filmMode)

bind('studio',()=>studio(true));bind('return',()=>studio(false))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')studio(false)
 if(film&&/^[0-8]$/.test(e.key)){e.preventDefault();aim(+e.key);return}
 if(e.code==='Space'&&document.body.classList.contains('studio')){
  e.preventDefault()
  if(film){if(!frame)aim(theta>1?0:1);return}
  if(page==='walk')$('trace').click()
  else if(page==='write')$('play').click()
 }
})
const profiles=[[1,'Obvod','susedný bod'],[2,'Dva okruhy','každý druhý bod'],[3,'Vpred','tri miesta'],[19,'Späť','tri miesta opačne'],[9,'Deväť','všetkých 22 bodov'],[11,'Priemer','dva protiľahlé body'],[22,'Návrat','celý obeh']]
let currentStep=3,path=[],startPoint=0
function pathFor(step,start){
 const trace=[start]
 do{trace.push(mod(trace.at(-1)+step,22))}while(trace.at(-1)!==start)
 return trace
}
function pauseWalk(){
 clearInterval(walkTimer);walkTimer=null;$('trace').textContent='Prehrať obeh ▷'
}
$('stepNo').oninput=e=>{pauseWalk();walkAt=Number(e.target.value);draw()}
bind('trace',()=>{
 if(walkTimer){pauseWalk();return}
 if(walkAt===path.length-1)walkAt=0
 draw();$('trace').textContent='Pauza Ⅱ'
 walkTimer=setInterval(()=>{
  walkAt=Math.min(walkAt+1,path.length-1);draw()
  if(walkAt===path.length-1)pauseWalk()
 },310)
})
function walk(step){
 pauseWalk();currentStep=step;$('custom').value=step;startPoint=+$('start').value
 path=pathFor(step,startPoint)
 walkAt=path.length-1
 $('stepNo').max=walkAt
 const k=step%22
 $('strideInfo').textContent=fmt(step)+' krokov · '+fmt(Math.floor(step/22))+' celých otáčok a '+k+' miest. Návrat po '+(path.length-1)+' ťahoch.'
 many('[data-count]').forEach(e=>e.ariaPressed=String(+e.dataset.count===step))
 draw()
}
for(const [n,nm,hint] of profiles){
 const b=document.createElement('button');b.dataset.count=n
 const t=document.createElement('b'),m=document.createElement('span'),sm=document.createElement('small'),i=document.createElement('i')
 t.textContent=fmt(n);m.textContent=nm;sm.textContent=hint;m.append(sm);i.textContent='+'+n%22;b.append(t,m,i);b.onclick=()=>walk(n)
 $('ritual').append(b)
}
change('custom',()=>valid($('custom'))?walk(+$('custom').value):$('custom').reportValidity())
change('start',()=>walk(currentStep))
bind('apply',()=>{p.step=currentStep;settings();go('write');convert()})
function sealSvg(){
 const pt=i=>[100+84*Math.sin(i*Math.PI/11),100-84*Math.cos(i*Math.PI/11)].map(n=>n.toFixed(2)).join(' ')
 let d=''
 for(const g of new Set(track.gates))d+='M'+pt(pairs[g][0])+'L'+pt(pairs[g][1])
 return '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 200 200" stroke="#262821" fill="none"><title>XVADUR · 231</title><circle cx="100" cy="100" r="95"/><circle cx="100" cy="100" r="85"/><path d="'+d+'"/>'+H.map((_,i)=>'<circle cx="'+pt(i).split(' ')[0]+'" cy="'+pt(i).split(' ')[1]+'" r="2" fill="#262821"/>').join('')+'</svg>'
}
function grove(){
 if(!valid($('keeper')))return $('keeper').reportValidity()
 const k=+$('keeper').value,j=+$('tree').value
 $('seal').innerHTML=sealSvg()
 $('woodinfo').textContent='Háj '+k+' · miesto '+((k-1)*9+j+1)+' / 3 600 · '+track.gates.length+' brán v zápise'
 draw()
}
change('keeper',grove);change('tree',grove)
bind('svg',()=>download('XVADUR-pecat.svg',sealSvg(),'image/svg+xml'))
bind('forest',()=>{
 const rows=['haj\tmiesto\tstrom\tuhol\tzapis']
 const s=rawCode(track,p).replace('\n',' ')
 if(3600*s.length>50000000)return say('Na 3 600 kópií zvoľ kratší nápis.')
 for(let k=1;k<=400;k++)for(let j=0;j<=8;j++)rows.push([k,(k-1)*9+j+1,j||'stred',j?(j-1)*45:'-',s].join('\t'))
 download('XVADUR-Haje.tsv',rows.join('\n'),'text/tab-separated-values')
})
bind('toWrite',()=>go('write'))
const cv=$('sky'),cx=cv.getContext('2d'),tau=2*Math.PI
let hit=[]
function makeGrid(){
 const el=$('cells')
 el.replaceChildren()
 const heb=page==='hebrew'
 document.body.classList.toggle('he-grid',heb)
 for(let i=-1;i<22;i++)for(let j=-1;j<22;j++){
  const g=(i>=0&&j>=0)?gateId[i][j]:undefined
  if(heb&&i===j&&i!==-1){
   const b=document.createElement('button');b.textContent=H[i]+H[i];b.className='repeat';b.onclick=()=>heHit(i,i);b.title='Opakovanie · '+N[i];el.append(b);continue
  }
  const b=document.createElement(g===undefined?'span':'button')
  if(g===undefined)b.textContent=i<0?(j<0?'':H[j]):j<0?H[i]:'·'
  else{
   b.textContent=heb?H[i]+H[j]:pad(g+1);b.dataset.g=g;b.dataset.row=i;b.dataset.col=j
   b.className=i>j?'lower':''
   b.title=title(g)+' · '+pad(g+1)
   b.setAttribute('aria-label',b.title+' / '+N[i]+' → '+N[j])
   b.onclick=()=>{if(heb)return heHit(i,j);hand(g)}
  }
  el.append(b)
 }
}
function draw(){
 if(!track)return
 $('degree').textContent=theta+'°'
 const encoded=page==='hebrew'?heTrace:track.gates
 if(view==='grid'){
  const group=new Set(encoded)
  many('#cells button').forEach(b=>{b.classList.toggle('match',group.has(+b.dataset.g));b.classList.toggle('chosen',page==='hebrew'?+b.dataset.row===heFrom&&+b.dataset.col===heTo:page==='write'&&+b.dataset.g===gate);b.classList.toggle('opposite',page==='hebrew'&&+b.dataset.row===heTo&&+b.dataset.col===heFrom)})
  $('caption').textContent=page==='hebrew'?'Riadok '+N[heFrom]+' → stĺpec '+N[heTo]+' · '+(heFrom===heTo?'opakovanie':'brána '+pad(gateId[heFrom][heTo]+1)):page==='write'?'Brána '+pad(gate+1)+' · '+title(gate)+' · rovnaké číslo na oboch stranách uhlopriečky.':'Štyri dvojice mena · čítané v číselnom poradí adresy.'
  return
 }
 const w=cv.getBoundingClientRect().width
 if(!w)return
 const factor=Math.min(3,Math.max(1.7,window.devicePixelRatio||1))
 cv.width=cv.height=Math.round(w*factor);cx.scale(cv.width/w,cv.height/w)
 const radius=w*.403, C=w/2, phi=theta*Math.PI/180, ca=Math.cos(phi),sa=Math.sin(phi)
 const z=+(!!film||(view==='ring'&&raised&&page!=='wood'))
 const centerY=C+radius*z*sa*.36
 const circle=(x,y,r,stroke,width=1,fill='')=>{
  cx.beginPath();cx.arc(x,y,r,0,tau)
  if(fill){cx.fillStyle=fill;cx.fill()}
  if(stroke){cx.lineWidth=width;cx.strokeStyle=stroke;cx.stroke()}
 }
 const label=(t,x,y,size,color,font='Georgia')=>{
  cx.textAlign='center';cx.textBaseline='middle';cx.font=size+'px '+font;cx.fillStyle=color;cx.fillText(t,x,y)
 }
 const stroke=(a,b,color,width=1)=>{
  cx.strokeStyle=color;cx.lineWidth=width;cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.stroke()
 }
 const flat=(i,m=22,r=1)=>[Math.sin(i*tau/m)*r,-Math.cos(i*tau/m)*r]
 const pt=(i,m=22,r=1)=>flat(i,m,r).map(v=>C+radius*v)
 const project=(x,y)=>[C+radius*(x*Math.cos(orbit)-y*Math.sin(orbit)),centerY+radius*(ca*(y*Math.cos(orbit)+x*Math.sin(orbit))-z*sa*(1-x*x-y*y))]
 const P=(i,r=1)=>project(...flat(i,22,r))
 const edge=(a,b,color,width=1)=>{
  const raw=flat(a),raw2=flat(b)
  const u=P(a),v=P(b),m=project((raw[0]+raw2[0])/2,(raw[1]+raw2[1])/2)
  cx.beginPath();cx.strokeStyle=color;cx.lineWidth=width;cx.moveTo(...u)
  cx.quadraticCurveTo(2*m[0]-(u[0]+v[0])/2,2*m[1]-(u[1]+v[1])/2,...v);cx.stroke()
 }
 const gold='#e7c583',mint='#99cfc0',warm='#fff1cd',red='#ff7942',paper='#103033'
 cx.lineCap='round'
 hit=[]
 if(page==='wood'&&!film){
  circle(C,C,radius*.838,'#a59463')
  for(let n=0;n<9;n++){
   const [x,y]=n?pt(n-1,8,.838):[C,C]
   const R=radius*.267
   circle(x,y,R*1.04,+$('tree').value===n?red:gold,1.3,paper)
   circle(x,y,R*.93,gold,.5)
   const pos=i=>flat(i).map((u,o)=>[x,y][o]+u*R*.90)
   for(const g of new Set(encoded))stroke(pos(pairs[g][0]),pos(pairs[g][1]),warm,1)
   for(let j=0;j<22;j++)circle(...pos(j),1.25,null,0,gold)
   if(n)label(n,...pt(n-1,8,.49),13,warm)
   hit.push([x,y,R,n])
  }
  $('caption').textContent='Jedna pečať · deväť odtlačkov. Vyber strom v kruhu.'
  return
 }
 if(view==='star'){
  for(let j=0;j<110;j++)stroke(pt(j,110,1.06),pt(j,110,j%11?1.08:1.115),'#c4a66686',.75)
  circle(C,C,radius,gold,1.15);circle(C,C,radius*1.06,gold,.5)
  for(let j=0;j<5;j++)stroke(pt(j,5),pt(j+2,5),'#d0b26e77',1.25)
  const ticks=track.chars.map(c=>/^[1-5]$/.test(c)?Number(c)-1:base(c)[0]%5),end=idx
  const used=new Set()
  for(let k=1;k<=end;k++){
   let x=ticks[k-1],y=ticks[k]
   if(!used.has(x+','+y)){
    stroke(pt(x,5),pt(y,5),mint,1.65);used.add(x+','+y)
   }
  }
  if(end>0)stroke(pt(ticks[end-1],5),pt(ticks[end],5),red,3)
  for(let j=0;j<5;j++){
   const [x,y]=pt(j,5)
   circle(x,y,Math.max(13,w*.033),gold,1.2,ticks[end]===j?red:paper)
   label(j+1,x,y,w*.037+3,warm)
   hit.push([x,y,Math.max(20,w*.04),j])
  }
  $('caption').textContent='Skús 135241. Číslice vyberú vrcholy priamo. Klik na vrchol vpíše jeho číslo.'
  return
 }
 for(let j=0;j<132;j++)stroke(P(j/6,1.018),P(j/6,j%6?1.035:1.048),'#c7a86f94',j%6?.6:1.05)
 for(const rr of [.986,1.01,1.051,1.176]){
  cx.strokeStyle=rr>1.17?'#d8bc827c':'#d8bc82ae';cx.lineWidth=.85;cx.beginPath()
  cx.ellipse(C,centerY,radius*rr,radius*rr*ca,0,0,tau);cx.stroke()
 }
 for(let g=0;g<231;g++){
  const [a,b]=pairs[g]
  edge(a,b,sel!==null&&(a===sel||b===sel)?'#efbd79b0':'#b8d5be38',w>410?.75:.54)
 }
 let special=[],highlight=[]
 if(film){
  for(let i=1;i<22;i++)edge(0,i,red,Math.max(1.3,w/480))
  special=H.map((_,i)=>i);highlight=[0]
 }else if(['rite','lib'].includes(page)){
  const mark=signature
  for(let i=1;i<mark.length;i++){
    edge(mark[i-1],mark[i],gold,3.8)
    edge(mark[i-1],mark[i],tint,1.9)
  }
  special=mark
  if(mark.length){highlight=[mark.at(-1)];circle(...P(mark[0]),9,warm,1.6)}
 }else if(page==='walk'){
  const arrow=(a,b,t,ink)=>{
   if(a===b)return
   const u=flat(a),v=flat(b)
   const pos=f=>project(u[0]*(1-f)+v[0]*f,u[1]*(1-f)+v[1]*f)
   const A=pos(t),B=pos(t-.018)
   cx.save();cx.translate(...A);cx.rotate(Math.atan2(A[1]-B[1],A[0]-B[0]))
   const size=Math.max(6,w*.016)
   cx.beginPath();cx.moveTo(size*.5,0);cx.lineTo(-size*.56,-size*.44);cx.lineTo(-size*.56,size*.44);cx.closePath()
   cx.fillStyle=ink;cx.fill();cx.restore()
  }
  for(let i=1;i<=walkAt;i++)edge(path[i-1],path[i],gold,1.9)
  if(walkAt)edge(path[walkAt-1],path[walkAt],warm,2.6)
  if(walkAt)edge(path[0],path[1],red,2.8)
  for(let i=1;i<=walkAt;i++)arrow(path[i-1],path[i],.67,i===1?red:warm)
  special=path.slice(0,walkAt+1);highlight=[path[walkAt]]
  $('stepNo').value=walkAt
  $('stepLabel').textContent='Ťah '+walkAt+' z '+(path.length-1)+'  /  '+(walkAt?((path[walkAt-1]+1)+' → '):'')+(path[walkAt]+1)
 }else{
  for(const g of new Set(encoded))edge(...pairs[g],gold,w>450?1.95:1.5)
  special=[...new Set(encoded.flatMap(g=>pairs[g]))]
  if(page==='write'&&(track.chars.length||manual)){
   const chosen=manual?[gate]:encoded.slice(track.offsets[idx],track.offsets[idx+1]??encoded.length)
   for(const g of chosen){edge(...pairs[g],red,2.9);highlight.push(...pairs[g])}
   if(!manual&&idx>0){
    const from=encoded[track.offsets[idx-1]]
    if(from!==undefined&&!chosen.includes(from))edge(...pairs[from],warm,1.6)
   }
  }else if(page==='hebrew'&&heFrom!==heTo){edge(heFrom,heTo,red,2.4);highlight=[heFrom,heTo]}
 }
 if(sel!==null)highlight=[sel]
 for(let j=0;j<22;j++){
  const [x,y]=P(j),[xx,yy]=P(j,1.112)
  const active=highlight.includes(j),r=active?5.4:special.includes(j)?3.8:2.55
  circle(x,y,r,active?warm:null,1,active?red:special.includes(j)?gold:mint)
  const size=Math.max(14,Math.min(w*.041,26))
  if(!film&&(theta<59||j%2===0))label(H[j],xx,yy,size,active?red:warm,'Arial')
  if(!film&&theta<42&&w>=413)label(j+1,...P(j,1.217),10,'#c7c9b0','Menlo,monospace')
  hit.push([xx,yy,Math.max(17,w*.043),j]);hit.push([x,y,14,j])
 }
 const [x,y]=project(0,0),rr=radius*.092
 circle(x,y,rr,gold,1,paper);circle(x,y,rr*.79,'#ad9359',.6)
 cx.beginPath();cx.moveTo(x-rr*.78,y);cx.quadraticCurveTo(x,y-rr*.94,x+rr*.78,y)
 cx.quadraticCurveTo(x,y+rr*.94,x-rr*.78,y);cx.fillStyle=warm;cx.fill()
 circle(x,y,rr*.4,null,0,red);circle(x,y,rr*.22,null,0,paper)
 $('caption').textContent=['rite','lib'].includes(page)?(signature.length?'Začiatok ○ · koniec ●   /   '+signature.map(i=>N[i]).join(' › '):'Pečať čaká na zámer.') :page==='walk'?'Oranžová: prvý ťah · '+path.slice(0,walkAt+1).map(x=>x+1).join(' → '):page==='hebrew'?'Kliknutím na písmeno ho vložíš do hebrejského zápisu.':sel!==null?N[sel]+' · vyber druhé písmeno.':manual?'Vybraná brána '+pad(gate+1)+' · '+title(gate):'Zlatá: zápis   /   biela: predošlý znak   /   oranžová: terajší znak'
}
cv.addEventListener('click',e=>{
 if(film){if(!frame)aim(theta>1?0:1);return}
 const rect=cv.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
 const closest=hit.map(([a,b,r,n])=>[Math.hypot(a-x,b-y),n,r]).filter(v=>v[0]<=v[2]).sort((a,b)=>a[0]-b[0])[0]
 if(!closest){sel=null;draw();return}
 const j=closest[1]
 if(['rite','lib'].includes(page)){$('tableRow').value=11+j;useGuide('c');return}
 if(page==='wood'){$('tree').value=j;grove();return}
 if(page==='walk'){$('start').value=j;walk(currentStep);return}
 if(view==='star'){$('plain').value+=j+1;convert(true);return}
 if(page==='hebrew'){heAdd(H[j]);return}

 stop()
 if(sel!==null&&j!==sel)hand(gateId[sel][j])
 else{sel=sel===j?null:j;draw()}
})
for(let i=0;i<10;i++)$('depth').add(new Option((i+1)+' · '+deeps[i],i))
for(let i=0;i<22;i++)$('start').add(new Option((i+1)+' · '+N[i],i))
for(let i=0;i<9;i++)$('tree').add(new Option(i===0?'Stred':i+' · '+((i-1)*45)+'°',i))
const endings={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'}
const finals=Object.fromEntries(Object.entries(endings).map(([a,b])=>[b,a]))
const vals=[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400]
const heIndex=c=>H.indexOf(endings[c]||c)
let heFrom=0,heTo=1,heInitial=true,heTrace=[]
function hPack(s){
 let prev=-1,sum=0,letters=[],g=[],steps=[]
 for(const c of s){
  const k=heIndex(c)
  if(k<0){
   steps.push('U'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0'))
   if(!/\p{M}/u.test(c))prev=-1
   continue
  }
  sum+=vals[k];letters.push(k)
  let code
  if(prev<0)code='L'+String(k+1).padStart(2,'0')
  else if(k===prev)code='='
  else{
   const n=gateId[prev][k];g.push(n);code=(prev<k?'+':'-')+pad(n+1)
  }
  steps.push(code+(endings[c]?'*':''));prev=k
 }
 return {sum,letters,g,code:'H1 '+steps.join(' ')}
}
function hUnpack(t){
 const parts=t.trim().split(/\s+/)
 if(parts.shift()!=='H1')throw Error('Očakávam zápis s hlavičkou H1.')
 let result='',prev=-1
 for(const [k,item] of parts.entries()){
  const err=()=>{throw Error('Neplatný krok '+(k+1)+' · skontroluj nadväznosť, smer a koncový tvar.')}
  if(/^U[\dA-F]{4,6}$/i.test(item)){
   const n=parseInt(item.slice(1),16)
   if(n>0x10ffff||n>=0xd800&&n<=0xdfff||n===13)err()
   const c=String.fromCodePoint(n)
   if(heIndex(c)>=0)err()
   result+=c;if(!/\p{M}/u.test(c))prev=-1
   continue
  }
  const short=item.replace(/\*$/,''),sofit=item.endsWith('*')
  let next
  if(/^L\d\d$/.test(short)&&prev<0)next=Number(short.slice(1))-1
  else if(short==='='&&prev>=0)next=prev
  else if(/^[+-]\d{3}$/.test(short)&&prev>=0){
    const pair=pairs[+short.slice(1)-1],u=short[0]==='+'?0:1
    if(!pair||pair[u]!==prev)err()
    next=pair[1-u]
  }else err()
  if(!H[next]||(sofit&&!finals[H[next]]))err()
  result+=sofit?finals[H[next]]:H[next];prev=next
 }
 return result
}
function pairInfo(i,j){
 heFrom=i;heTo=j
 const name=i===j?'opakovanie':'Brána '+pad(gateId[i][j]+1)
 $('heStraight').textContent=H[i]+H[j];$('heReverse').textContent=H[j]+H[i]
 $('heNames').textContent=N[i]+' → '+N[j]
 $('heValue').textContent=name+' · '+vals[i]+' + '+vals[j]+' = '+(vals[i]+vals[j])
}
function heUpdate(remember=true){
 const m=hPack($('heInput').value)
 heTrace=m.g
 if(remember&&m.letters.length>=2)pairInfo(...m.letters.slice(-2))
 $('heCode').value=m.code
 $('heStatus').textContent=m.letters.length?
 m.letters.slice(0,32).map(i=>N[i]).join(' · ')+(m.letters.length>32?' …':'')+'  /  '+m.letters.length+' písmen  /  súčet '+fmt(m.sum)+'  /  '+m.g.length+' prechodov':'Zvoľ písmeno alebo dvojicu v matici.'
 ok($('heHint'),hUnpack(m.code)===$('heInput').value?'✓ Zhodný návrat. L = prvé písmeno, + / − = smer, * = koncový tvar, = opakovanie, U = ďalší znak.':'Skontroluj vstup.')
 draw()
}
function heAdd(t){
 const field=$('heInput')
 if(heInitial)field.value=''
 heInitial=false
 const i=field.selectionStart,j=field.selectionEnd
 field.setRangeText(t,i,j,'end');heUpdate()
}
function heHit(a,b){pairInfo(a,b);heAdd(H[a]+H[b])}
$('heInput').oninput=()=>{heInitial=false;heUpdate()}
$('heInput').onfocus=()=>heInitial=false
$('heCode').oninput=()=>ok($('heHint'),'Zvoľ Vrátiť písmená ↑, aby sa nový zápis prečítal.')
bind('heClear',()=>{heInitial=false;$('heInput').value='';heUpdate()})
bind('heStraight',()=>heHit(heFrom,heTo));bind('heReverse',()=>heHit(heTo,heFrom))
bind('heSpace',()=>heAdd(' '))
bind('heDelete',()=>{
 const f=$('heInput');heInitial=false
 if(f.selectionStart===f.selectionEnd&&f.selectionStart>0){
  const s=f.selectionStart
  f.setSelectionRange(s-[...f.value.slice(0,s)].at(-1).length,s)
 }
 heAdd('')
})
bind('heFlip',()=>{
 const a=[...new Intl.Segmenter('he',{granularity:'grapheme'}).segment($('heInput').value)].map(x=>x.segment)
 $('heInput').value=a.reverse().join('');heInitial=false;heUpdate()
})
bind('heDecode',()=>{
 try{$('heInput').value=hUnpack($('heCode').value);heInitial=false;heUpdate()}
 catch(e){ok($('heHint'),e.message,true)}
})
bind('heSend',()=>{$('plain').value=$('heInput').value;go('write');convert()})
bind('heSave',()=>download('XVADUR-H1.txt',$('heCode').value))
for(const c of [...H,...Object.keys(endings)]){
 const k=heIndex(c),b=document.createElement('button')
 b.textContent=c;b.title=N[k]+(endings[c]?' · koncový tvar':'')+' · '+vals[k];b.onclick=()=>heAdd(c)
 b.setAttribute('aria-label',b.title)
 if(endings[c])b.classList.add('fin')
 $('heKeys').append(b)
}
many('[data-hw]').forEach(b=>b.onclick=()=>{heInitial=false;$('heInput').value=b.dataset.hw;heUpdate()})
pairInfo(0,1);heUpdate()
makeGrid();settings();convert()
new ResizeObserver(draw).observe(cv)
initiate()
if(!location.hash||location.hash==='#obrad')go('rite')
else if(location.hash==='#strop')filmMode()
else if(location.hash==='#knihy')useGuide('l')
else if(location.hash==='#kroky')go('walk')
else if(location.hash==='#pisanie')go('write')
if(location.hash==='#matica')go('hebrew')
