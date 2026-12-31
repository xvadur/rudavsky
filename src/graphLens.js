import {PerspectiveCamera, Vector3, Scene, BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial, Color, Points, ShaderMaterial, WebGLRenderer, AdditiveBlending} from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {groups,arrange} from './atlasGraph.js'
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const vertexShader='attribute vec3 tint;attribute float radius;varying vec3 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=radius*clamp(380./-p.z,0.68,1.5);}'
const fragmentShader='varying vec3 c;void main(){float r=distance(gl_PointCoord,vec2(.5))*2.;if(r>1.) discard;float a=1.-smoothstep(.19,.27,r);float b=pow(1.-r,3.);gl_FragColor=vec4(mix(c,vec3(1.),.24*a),min(1.,a+.77*b));}'
let savedPositions
export function graphLens(canvas,overlay,net,notify){
 const {nodes,edges}=net
 const points=(savedPositions??=arrange(net)).map(v=>new Vector3(...v))
 const scene=new Scene(),camera=new PerspectiveCamera(43,1,1,2200)
 const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true})
 const web=ctx?new WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true}):null
 const c=overlay.getContext('2d')
 const controls=new OrbitControls(camera,overlay)
 controls.enableDamping=true;controls.dampingFactor=.13;controls.enablePan=true
 controls.minDistance=40;controls.maxDistance=1400;controls.zoomSpeed=.85;controls.rotateSpeed=.64
 controls.autoRotateSpeed=.5
 const palettes=groups.map(g=>g.color)
 const glyphs=new BufferGeometry()
 const radii=new Float32BufferAttribute(nodes.map(()=>20),1)
 const tint=new Float32BufferAttribute(nodes.flatMap(n=>new Color(palettes[n.type]).convertLinearToSRGB().toArray()),3)
 glyphs.setAttribute('position',new Float32BufferAttribute(points.flatMap(v=>v.toArray()),3))
 glyphs.setAttribute('radius',radii);glyphs.setAttribute('tint',tint)
 const dots=new Points(glyphs,new ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthTest:false,depthWrite:false,blending:AdditiveBlending}))
 dots.frustumCulled=false;dots.renderOrder=2;scene.add(dots)
 const geometries=[.22,.84].map((opacity,i)=>{
  const geometry=new BufferGeometry(),material=new LineBasicMaterial({color:i?0xffdb94:0x9cbbe7,opacity,transparent:true,depthWrite:false,depthTest:false})
  const obj=new LineSegments(geometry,material)
  obj.renderOrder=i;obj.frustumCulled=false;scene.add(obj);return obj
 })
 let w=1,h=1,dpr=1,selected=0,enabled=new Set(nodes.map(n=>n.index)),near=new Set(),hover=-1,labels=[],screen=[]
 let auto=false,startPos,wasMoved=false,lerp,prev=0,raf=0,dead=false,changed=true,lastPick=0
 const home=()=>Math.max(355,340/Math.min(1,camera.aspect))
 function indexGeometry(geometry,ids,max){
  if(!geometry.index)geometry.setIndex(Array(max).fill(0))
  geometry.index.array.set(ids)
  geometry.index.needsUpdate=true
  geometry.setDrawRange(0,ids.length)
 }
 function refresh(){
  near=new Set(nodes[selected].links.map(l=>net.byId.get(l.id).index))
  for(let i=0;i<nodes.length;i++){
   const v=nodes[i]
   const diameter=i===selected?74:i===hover?58:near.has(i)?46:v.type===3?17:Math.min(40,23+v.links.length*.82)
   radii.setX(i,diameter*dpr)
  }
  radii.needsUpdate=true
  indexGeometry(glyphs,[...enabled],nodes.length)
  for(let i=0;i<2;i++){
   const idx=[]
   for(const {a,b} of edges)if(enabled.has(a)&&enabled.has(b)&&Number(a===selected||b===selected)===i)idx.push(a,b)
   const obj=geometries[i];obj.geometry.setAttribute('position',glyphs.getAttribute('position'));indexGeometry(obj.geometry,idx,edges.length*2)
  }
  changed=true;invalidate()
 }
 function fit(){
  const old=home();
  w=overlay.clientWidth;h=overlay.clientHeight
  if(!w||!h)return
  dpr=Math.min(devicePixelRatio||1,2.25)
  web?.setPixelRatio(dpr);web?.setSize(w,h,false)
  overlay.width=w*dpr;overlay.height=h*dpr
  c.setTransform(dpr,0,0,dpr,0,0)
  camera.aspect=w/h;camera.updateProjectionMatrix();if(lastPick&&!lerp)camera.position.sub(controls.target).multiplyScalar(home()/old).add(controls.target);refresh()
 }
 function reset(){
  lerp=null
  controls.target.copy(points[selected])
  camera.position.copy(controls.target).add(new Vector3(0,0,home()))
  controls.update();changed=true;invalidate()
 }
 function focus(id,visible,spin){
  const n=net.byId.get(id)
  const moved=n.index!==selected
  selected=n.index
  const filterChanged=visible.size!==enabled.size
  enabled=visible;auto=spin;controls.autoRotate=spin
  if(moved||filterChanged||!lastPick){
   if(!lastPick)reset()
   const full=visible.size>65
   const goal=full?home()*(selected===0?1:.86):clamp(250/Math.min(1,camera.aspect),200,520)
   const from=controls.target.clone(),delta=camera.position.clone().sub(from)
   const dir=delta.clone().normalize().multiplyScalar(goal)
   const instant=matchMedia('(prefers-reduced-motion: reduce)').matches
   lerp={start:performance.now()-(instant?530:0),from,delta,dir,to:points[selected]}
   lastPick=performance.now()
  }
  hover=-1;refresh()
 }
 const proj=new Vector3()
 function paint(){
  camera.updateMatrixWorld()
  c.clearRect(0,0,w,h)
  web?.render(scene,camera)
  screen=[]
  for(const i of enabled){
   proj.copy(points[i]).project(camera)
   if(proj.z< -1||proj.z>1)continue
   const d=points[i].distanceTo(camera.position)
   const x=(proj.x+1)*w/2,y=(1-proj.y)*h/2
   screen[i]={x,y,d,i,r:radii.getX(i)*clamp(380/d,.68,1.5)/dpr/8}
  }
  if(!web){
   for(const {a,b} of edges){
    const from=screen[a],to=screen[b]
    if(!from||!to)continue
    c.strokeStyle=a===selected||b===selected?'#ffdb94d9':'#90afd440';c.lineWidth=.85
    c.beginPath();c.moveTo(from.x,from.y);c.lineTo(to.x,to.y);c.stroke()
   }
   for(const {x,y,r,i} of screen.filter(Boolean)){
    c.fillStyle=palettes[nodes[i].type];c.shadowColor=c.fillStyle;c.shadowBlur=r*1.6
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
   }
   c.shadowBlur=0
  }
  const main=screen[selected]
  if(main){c.strokeStyle='#ffdc96';c.lineWidth=1.3;c.beginPath();c.arc(main.x,main.y,main.r+5,0,Math.PI*2);c.stroke()}
  const priority=a=>(a.i===hover?2000:0)+(a.i===selected?1800:near.has(a.i)?1300:0)+nodes[a.i].links.length*3+(nodes[a.i].type===4?30:0)-a.d*.18
  labels=[]
  for(const {x,y,i,r} of screen.filter(Boolean).sort((a,b)=>priority(b)-priority(a))){
   const hot=i===hover||i===selected,adj=near.has(i)
   if(!hot&&!adj&&(labels.length>Math.max(6,w*h/22000)||nodes[i].type===3))continue
   if(x<0||y<0||x>w||y>h)continue
   if(!hot&&(y<56||y>h-68||x>w-62&&y<246))continue
   const n=nodes[i]
   let title=n.title.split(' · ')[0] + (n.id==='s-integracia'?' · znak':'')
   if(title.length>(hot?33:21))title=title.slice(0,hot?32:20)+'…'
   c.font=(hot?'600 ':adj?'550 ':'450 ')+(hot?15:w<490?11.5:12.5)+'px "DM Sans Variable",system-ui'
   const l=c.measureText(title).width+11,hh=hot?25:21
   const box={x:clamp(x-l/2,1,w-l-1),y:y+r+(hot?8:4),w:l,h:hh,i}
   if(box.y+hh>h)box.y=y-r-hh-7
   if(i!==hover&&labels.some(b=>box.x<b.x+b.w+2&&box.x+l+2>b.x&&box.y<b.y+b.h+2&&box.y+hh+2>b.y))continue
   c.fillStyle=hot?'#091628f2':'#040a18b0'
   c.beginPath();c.roundRect(box.x,box.y,l,hh,5);c.fill()
   c.fillStyle=hot?'#fff5ce':adj?palettes[n.type]:'#c5d2e0'
   c.textBaseline='middle';c.fillText(title,box.x+5,box.y+hh/2)
   labels.push(box)
  }
 }
 function update(now){
  raf=0
  if(dead)return
  const dt=Math.min(.06,(now-prev)/1000);prev=now
  if(lerp){
   const f=clamp((now-lerp.start)/510,0,1),t=f*f*(3-2*f)
   controls.target.lerpVectors(lerp.from,lerp.to,t)
   camera.position.lerpVectors(lerp.delta,lerp.dir,t).add(controls.target)
   if(f>=1)lerp=null
   changed=true
  }
  const motion=controls.update(dt)
  if(changed||motion){paint();changed=false}
  if(auto||lerp||motion)invalidate()
 }
 function invalidate(){if(!dead&&!raf)raf=requestAnimationFrame(update)}
 function mark(){changed=true;invalidate()}
 function interrupt(){lerp=null;mark()}
 function hit(e){
  const rect=overlay.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
  const text=labels.find(v=>x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h)
  if(text)return text.i
  let best=-1,dist=e.pointerType==='touch'?18:10
  for(const v of screen){if(!v)continue
   const d=Math.hypot(x-v.x,y-v.y)
   if(d<dist){best=v.i;dist=d}
  }
  return best
 }
 function down(e){if(!e.isPrimary){wasMoved=true;return}startPos=[e.clientX,e.clientY];wasMoved=false}
 function move(e){
  if(e.buttons||startPos){
   if(startPos&&Math.hypot(e.clientX-startPos[0],e.clientY-startPos[1])>5)wasMoved=true
   return
  }
  const i=hit(e);if(hover===i)return
  hover=i;overlay.style.cursor=i<0?'grab':'pointer';refresh()
 }
 function leave(){startPos=null;hover=-1;refresh()}
 function up(e){if(!wasMoved&&startPos&&e.isPrimary){const i=hit(e);if(i>=0)notify(nodes[i].id)}startPos=null}
 function zoom(factor){
  lerp=null
  const delta=camera.position.clone().sub(controls.target).multiplyScalar(factor)
  camera.position.copy(controls.target).add(delta);controls.update();mark()
 }
 function keys(e){
  const map={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]}
  if(e.key in map){
   e.preventDefault();const [x,y]=map[e.key]
   camera.position.sub(controls.target).applyAxisAngle(new Vector3(0,1,0),x).applyAxisAngle(new Vector3(1,0,0),y).add(controls.target)
   interrupt()
  }else if(e.key==='Home')reset();else if(e.key==='+')zoom(.8);else if(e.key==='-')zoom(1.25)
 }
 const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:leave,pointerleave:leave,keydown:keys}
 controls.addEventListener('change',mark);controls.addEventListener('start',interrupt)
 for(const [k,v] of Object.entries(events))overlay.addEventListener(k,v)
 const observer=new ResizeObserver(fit)
 observer.observe(overlay);fit();reset()
 return {focus,reset,zoom,close(){
  dead=true;cancelAnimationFrame(raf);observer.disconnect()
  for(const [k,v] of Object.entries(events))overlay.removeEventListener(k,v)
  controls.removeEventListener('change',mark);controls.removeEventListener('start',interrupt);controls.dispose()
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});web?.dispose()
 }}
}
