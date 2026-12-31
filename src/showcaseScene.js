import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {throwLight} from './showcaseLight.js'
import {createAltar} from './showcaseAltar.js'
import {createHomer} from './showcaseHomer.js'
import {createVisitors} from './showcaseVisitors.js'
import {createGlobes} from './showcaseGlobes.js'
import {createStone} from './showcaseStone.js'
import {createOrrery} from './showcaseOrrery.js'
import {createChandelier} from './showcaseLustre.js'
import {vec,random,paint} from './showcaseWorkshop.js'
import {buildLodge} from './showcaseLodge.js'
import {artFiles,scale,dayAt,bluePosition,rubyPosition,apse,mosaic,drawingBoard} from './showcaseArtwork.js'

const {PI,sin,cos,min,max,atan2,asin}=Math
const {lerp,clamp,degToRad,radToDeg}=T.MathUtils

// Camera and all objects use the drawing's metres up to the single, uniform
// transformation of the whole building. No isolated scaling of the artwork.
const eye=[2.56,6.51,.12]
const shots=[
  [eye,[1,3.88,11.63],49,42],
  [[0,1.66,6.16],[0,1.89,-4.76],43,52],
  [[.16,2.13,6.36],[0,.94,3.56],45,46],
  [[-1.42,1.98,2.85],[.02,1.29,0],39,52],
  [[.23,1.72,-3.04],[0,3.11,-12.1],52,48],
  [[2.10,2.48,-5.06],[2.62,2.21,-3.15],45,57],
  [[-1.20,1.72,9.69], [bluePosition[0],bluePosition[1]-.18,bluePosition[2]],46,56],
  [[-.47,4.54,7.04],[rubyPosition[0],rubyPosition[1]-.10,rubyPosition[2]],53,42]
]
function shot(index){
  const [a,b,f,h]=shots[index],d=vec(...b).sub(vec(...a)).normalize()
  return {x:a[0],y:a[1],z:a[2],yaw:atan2(-d.x,-d.z),pitch:asin(d.y),f,h}
}
function lights(scene){
  const sky=new T.HemisphereLight(0xfff8ef,0xeeceb9,1.48)
  const sun=new T.DirectionalLight(0xffe6bc,2.22)
  sun.position.set(-12*scale,9*scale,6*scale)
  const amber=new T.PointLight(0xff993a,12*scale*scale,6.3*scale,2)
  amber.position.set(0,1.67*scale,0)
  const east=new T.PointLight(0xffc475,14*scale*scale,7.3*scale,2)
  east.position.set(1.7*scale,3.8*scale,-9.6*scale)
  const wick=new T.PointLight(0xffa844,.16*scale*scale,2.4*scale,2)
  wick.position.set((eye[0]-.1)*scale,(eye[1]-.17)*scale,(eye[2]+.39)*scale)
  scene.add(wick)
  const west=new T.PointLight(0xffce88,16*scale*scale,8.8*scale,2)
  west.position.set(-2.2*scale,4.6*scale,8.2*scale)
  scene.add(sky,sun,sun.target,amber,east,west)
  return {sky,sun,amber,east,west}
}

function marbleReflection(compact){
  const mirror=new Reflector(new T.PlaneGeometry(12,24),{
    textureWidth:compact?320:640, textureHeight:compact?384:400,
    color:0xbdb9b2,multisample:0,clipBias:.001
  })
  mirror.name='Odraz na mramore'
  mirror.rotateX(-PI/2)
  mirror.position.y=.002
  mirror.material.transparent=true
  mirror.material.depthWrite=false
  mirror.renderOrder=-2
  mirror.material.fragmentShader=mirror.material.fragmentShader.replace(
    'blendOverlay( base.rgb, color ), 1.0','blendOverlay( base.rgb, color ), 0.255'
  )
  return mirror
}

function dust(){
  const rand=random(300),pos=[]
  for(let i=0;i<740;i++)pos.push(rand()*10-5,rand()*8.5,rand()*20-10)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  const map=paint(16,16,g=>{g.fillStyle='white';g.beginPath();g.arc(8,8,7,0,PI*2);g.fill()})
  return new T.Points(geo,new T.PointsMaterial({color:0xffe1ad,map,size:.010*scale,transparent:true,opacity:.46,depthWrite:false,blending:T.AdditiveBlending}))
}

export function buildModel(art){
  const stone=createStone()
  stone.glass=new T.MeshBasicMaterial({color:0xfff0cc})
  const lodge=buildLodge(stone,art)
  const board=drawingBoard(stone), instrument=createOrrery(stone), mural=mosaic(stone,art)
  const chandelier=createChandelier({hero:true})
  const fixture=chandelier.group
  const arm=(9-eye[1])/(28.1-5.27)
  fixture.scale.setScalar(arm)
  fixture.rotation.y=shot(0).yaw
  fixture.position.set(...eye).sub(vec(0,5.27*arm,3.43*arm).applyQuaternion(fixture.quaternion))
  const {earth,sky}=createGlobes(stone)
  earth.position.set(-2.51,0,1.08)
  sky.position.set(2.51,0,1.08)
  lodge.add(earth,sky)
  const pendants=[]
  for(const x of [-3.27,3.27]){
    const lamp=createChandelier()
    lamp.group.scale.setScalar(.137)
    lamp.group.position.set(x,5.08,8.70)
    lodge.add(lamp.group)
    pendants.push(lamp)
  }
  // Visitors are the only unscaled reference: their height remains human.
  const positions=[[1.66,10.64],[1.84,10.68],[-1.28,10.35]]
  createVisitors().forEach((person,i)=>{
    const [x,z]=positions[i]
    person.scale.setScalar(1/scale)
    person.position.set(x,.0024,z)
    lodge.add(person)
  })
  const poet=createHomer(stone)
  lodge.add(poet)
  const eastern=apse(stone,art)
  lodge.add(createAltar(stone),eastern,board.stand,instrument.group,mural.root,fixture)
  lodge.scale.setScalar(scale)
  const targets=[
    [fixture,0],[earth,1],[sky,1],[board.stand,2],[instrument.group,3],[eastern,4],
    [poet,5],[mural.days,6],[mural.wall,7],[mural.gem,7]
  ]
  return {lodge,stone,targets,highlight:mural.highlight,tick(t){chandelier.tick(t);pendants.forEach(lamp=>lamp.tick(t));mural.tick(t);instrument.tick(t)}}
}

function releaseGraph(scene){
  const resources=new Set()
  scene.traverse(obj=>{
    if(obj.isInstancedMesh||obj.isReflector)resources.add(obj)
    if(obj.geometry)resources.add(obj.geometry)
    for(const material of [obj.material].flat()){
      if(!material)continue
      resources.add(material)
      for(const value of Object.values(material))if(value?.isTexture)resources.add(value)
      for(const u of Object.values(material.uniforms||{}))if(u?.value?.isTexture)resources.add(u.value)
    }
  })
  resources.forEach(v=>v.dispose())
}

export function createShowcase(canvas,{ready,fail,select}){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  if(!gl){fail();return null}
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true})
  const camera=new T.PerspectiveCamera(52,1,.024*scale,81*scale)
  camera.rotation.order='YXZ'
  const scene=new T.Scene()
  scene.background=new T.Color(0x1e1b21)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const compact=canvas.clientWidth<760
  const light=lights(scene)
  const clock={time:0,last:0,frame:0}
  const offset={yaw:0,pitch:0,magnify:1}
  const points=new Map()
  const controller=new AbortController()
  const on=(name,fn,opts={})=>canvas.addEventListener(name,fn,{...opts,signal:controller.signal})
  let model,particles,env,daylight,live=true,visible=true,start=true,move=null,current=shot(0),mode=0,night=false
  let dirty=true,active=null,previousPinch=0,selection=null
  const reset=()=>{offset.yaw=0;offset.pitch=0;offset.magnify=1;dirty=true}
  function go(index){
    const from={...current,yaw:current.yaw+offset.yaw,pitch:current.pitch+offset.pitch}
    const to=shot(index)
    reset()
    const delta=to.yaw-from.yaw
    to.yaw=from.yaw+atan2(sin(delta),cos(delta))
    if(reduced||start){current=to;move=null;return}
    const dist=Math.hypot(to.x-from.x,to.y-from.y,to.z-from.z)
    move={from,to,started:performance.now(),duration:clamp(920+dist*174,1150,3350),arc:min(2.42,dist*.19)}
  }
  function zoom(factor){
    offset.magnify=clamp(offset.magnify*factor,.65,3.6)
    dirty=true
  }
  function cameraPath(now){
    if(move){
      const {from,to,started,duration,arc}=move
      const u=clamp((now-started)/duration,0,1)
      const phase=u*u*u*(10+u*(6*u-15))
      const hump=sin(phase*PI)
      for(const k in current)current[k]=lerp(from[k],to[k],phase)
      current.y+=arc*hump
      current.x-=hump*min(1.59,arc)
      if(u===1)move=null
    }
    const a=clock.time
    const bob=reduced?0:1
    camera.position.set(current.x+bob*.028*sin(a*.25),current.y+bob*.017*sin(a*.44),current.z)
    camera.position.multiplyScalar(scale)
    camera.rotation.set(clamp(current.pitch+offset.pitch,-1.47,1.47),current.yaw+offset.yaw+.003*bob*sin(a*.24),0,'YXZ')
    const portrait=radToDeg(2*Math.atan(Math.tan(degToRad(current.h/2))/camera.aspect))
    camera.fov=clamp(max(portrait,current.f)/offset.magnify,12,104)
    camera.updateProjectionMatrix()
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(min(devicePixelRatio||1,1.85,Math.sqrt(2350000/(w*h))))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    dirty=true
  }
  const resizeObserver=new ResizeObserver(resize)
  resizeObserver.observe(canvas)
  const showObserver=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;clock.last=0;dirty=true
  })
  showObserver.observe(canvas)
  resize()
  function illuminance(delta){
    const target=night?1:0
    mode=reduced?target:lerp(mode,target,1-Math.exp(-4.3*delta))
    daylight(mode)
    light.sky.intensity=lerp(.90,.14,mode)
    light.sun.intensity=lerp(5.15,.23,mode)
    light.sun.color.setRGB(1-mode*.78,.81-mode*.48,.6+mode*.4)
    light.amber.intensity=lerp(1.4,2.45,mode)*scale*scale
    light.west.intensity=lerp(14,9,mode)*scale*scale
    light.east.intensity=lerp(13,9,mode)*scale*scale
    scene.environmentIntensity=lerp(.265,.075,mode)
    model.stone.glass.color.setRGB(1-.98*mode,.88-.82*mode,.69-.54*mode)
  }
  function draw(now){
    if(!live)return
    clock.frame=requestAnimationFrame(draw)
    if(!visible||document.hidden||!model||(!dirty&&!move&&reduced))return
    if(!dirty&&!move&&now-clock.last<30)return
    const delta=clock.last?min(.12,Math.max(0,now-clock.last)/1000):0
    clock.last=now
    if(!reduced)clock.time+=delta
    illuminance(delta)
    cameraPath(now)
    model.tick(clock.time)
    particles.position.y=.09*sin(clock.time*.42)
    particles.position.x=.11*sin(clock.time*.24)
    renderer.render(scene,camera)
    dirty=false
    if(start){start=false;ready()}
  }
  function pick(e){
    if(!model)return
    const bounds=canvas.getBoundingClientRect()
    const v=new T.Vector2((e.clientX-bounds.left)/bounds.width*2-1,1-2*(e.clientY-bounds.top)/bounds.height)
    const ray=new T.Raycaster()
    ray.setFromCamera(v,camera)
    let best=Infinity,index=null,cell=null
    for(const [obj,i] of model.targets){
      const hit=ray.intersectObject(obj,true)[0]
      if(hit&&hit.distance<best){
        best=hit.distance
        cell=i===6?hit.instanceId+1:i===7&&obj.geometry?.type==='PlaneGeometry'?dayAt(hit.uv):null
        index=cell?6:i
      }
    }
    return {index,cell}
  }
  on('pointerdown',e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId,[e.clientX,e.clientY])
    active={x:e.clientX,y:e.clientY,moved:points.size>1}
  })
  on('pointermove',e=>{
    const point=points.get(e.pointerId)
    if(!point||!active)return
    const dx=e.clientX-point[0],dy=e.clientY-point[1]
    point[0]=e.clientX;point[1]=e.clientY
    if(points.size>1){
      const [a,b]=[...points.values()]
      const distance=Math.hypot(a[0]-b[0],a[1]-b[1])
      if(previousPinch&&distance)zoom(distance/previousPinch)
      previousPinch=distance
      active.moved=true
    }else{
      const k=degToRad(camera.fov)/max(100,canvas.clientHeight)
      offset.yaw+=dx*k
      offset.pitch=clamp(offset.pitch+dy*k,-1.5-current.pitch,1.5-current.pitch)
      if(Math.hypot(e.clientX-active.x,e.clientY-active.y)>5)active.moved=true
      dirty=true
    }
  })
  const end=e=>{
    if(!points.has(e.pointerId))return
    points.delete(e.pointerId)
    if(e.type==='pointerup'&&active&&!active.moved){
      const hit=pick(e)
      if(hit?.index!=null)select(hit.index,hit.cell)
    }
    previousPinch=0
    if(!points.size)active=null
  }
  on('pointerup',end)
  on('lostpointercapture',end)
  on('pointercancel',end)
  on('wheel',e=>{
    if(document.fullscreenElement||document.activeElement===canvas){
      e.preventDefault();zoom(Math.exp(-.0014*e.deltaY))
    }
  },{passive:false})
  on('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(clock.frame);fail()})
  const manager=new T.LoadingManager()
  const loader=new T.TextureLoader(manager)
  const art={}
  for(const [key,file] of Object.entries(artFiles)){
    const map=loader.load(file)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy())
    art[key]=map
  }
  manager.onLoad=()=>{
    if(!live)return
    try{
      const room=new RoomEnvironment()
      const pmrem=new T.PMREMGenerator(renderer)
      env=pmrem.fromScene(room,.02)
      scene.environment=env.texture
      room.dispose()
      pmrem.dispose()
      model=buildModel(art)
      model.highlight(selection)
      particles=dust()
      daylight=throwLight(model,light,renderer,compact)
      model.lodge.add(particles,marbleReflection(compact))
      scene.add(model.lodge)
      draw(performance.now())
    }catch(error){
      cancelAnimationFrame(clock.frame)
      console.warn('Model lóže sa nepodarilo načítať.',error)
      fail()
    }
  }
  return {go,zoom,highlight(value){selection=value;model?.highlight(value);dirty=true},light(value){night=value;dirty=true},dispose(){
    live=false;controller.abort();cancelAnimationFrame(clock.frame)
    resizeObserver.disconnect();showObserver.disconnect()
    releaseGraph(scene);light.sun.shadow.dispose();env?.dispose();renderer.dispose()
  }}
}
