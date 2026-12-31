import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {TAU, vec, mesh, assemble, geometry, paint, gradientGlow, random, rib} from './showcaseWorkshop.js'
import {fittings, plan} from './showcaseLodge.js'
import ink from './ink.json'

export const mural={width:6,height:7.5,base:.69,z:11.63}
export const scale=50/mural.height
const {PI,sin,cos}=Math

// Single source of asset paths, also used by the static reader.
export const artFiles={
  obloha:'/showcase/obloha.webp', krajina:'/showcase/krajina.webp',
  chram:'/showcase/chram.webp', exodus:'/showcase/exodus.webp',
  vahy:'/showcase/vahy.webp', apsida:'/showcase/apsida.webp',
  mozaika:'/showcase/mozaika.webp'
}

function rosette(c,x,y,radius){
  c.save()
  c.translate(x,y)
  c.lineWidth=1.6
  c.strokeStyle='#e7b666'
  for(const s of [.26,.63,.94,.98,1]){
    c.beginPath();c.arc(0,0,radius*s,0,TAU);c.stroke()
  }
  for(let i=0;i<132;i++){
    c.rotate(TAU/132)
    c.beginPath();c.moveTo(0,radius*.94);c.lineTo(0,radius*(i%6?.969:1));c.stroke()
    if(i%6===0){
      c.beginPath();c.ellipse(0,-radius*.57,radius*.116,radius*.356,0,0,TAU);c.stroke()
    }
  }
  c.scale(.72*radius,-.72*radius)
  c.lineWidth=.014
  c.lineCap='round'
  c.lineJoin='round'
  for(const [z,line] of ink.mark){
    c.strokeStyle=z>0?'#99ece9':'#ffe19f'
    c.beginPath()
    for(const [u,v] of line)c.lineTo(u,v)
    c.stroke()
  }
  c.restore()
}

function boardPrint(){
  return paint(1280,896,(c,w,h)=>{
    const shade=c.createRadialGradient(433,300,42,460,340,813)
    shade.addColorStop(0,'#1e3848');shade.addColorStop(.8,'#0c1827');shade.addColorStop(1,'#180f10')
    c.fillStyle=shade;c.fillRect(0,0,w,h)
    c.strokeStyle='#ca965a'
    for(const pad of [8,17,28])c.strokeRect(pad,pad,w-pad*2,h-pad*2)
    rosette(c,428,448,364)
    c.save()
    c.translate(1048,449)
    c.rotate(-.07)
    c.shadowColor='#080a0b'
    c.shadowBlur=22
    c.shadowOffsetY=12
    c.fillStyle='#ff4b11'
    c.fillRect(-194,-241,365,466)
    c.shadowColor='transparent'
    c.translate(-175,-93)
    c.fillStyle='white'
    c.font='900 148px Impact, Arial Black, sans-serif'
    c.fillText('XVADUR',0,0,323)
    c.fillStyle='#110d09'
    c.font='900 73px Impact, Arial Black, sans-serif'
    c.fillText('SKÚMAM SVET.',0,90,321)
    c.fillText('STAVIAM S AI.',0,171,321)
    c.fillRect(0,252,313,4)
    c.restore()
  })
}

export function drawingBoard(p){
  const g=assemble(add=>{
    const {block,frame}=fittings(add)
    block(p.wood,0,0,0,2,1.4,.11)
    frame(p.wood,0,0,.065,1.91,1.31,.089,.092)
    frame(p.gold,0,0,.113,1.879,1.279,.014,.025)
    for(const d of [-1,1])for(const e of [-1,1]){
      block(p.gold,d*.954,e*.66,.13,.11,.10,.043)
      add(new T.SphereGeometry(.018,10,8),p.black,[d*.955,e*.66,.15])
    }
  })
  const paper=mesh(g,new T.PlaneGeometry(1.87,1.27),new T.MeshBasicMaterial({map:boardPrint(),color:0xf9eedc}),0,0,.082)
  g.position.set(0,.84,0)
  g.rotation.x=-1.02
  const stand=assemble(add=>{
    const {block}=fittings(add)
    for(const direction of [-1,1]){
      block(p.wood,direction*.762,.504,-.392,.069,1.008,.069)
      block(p.wood,direction*.762,.256,.43,.069,.512,.069)
      block(p.gold,direction*.762,.055,-.392,.078,.11,.078)
      block(p.gold,direction*.762,.055,.43,.078,.11,.078)
    }
    block(p.wood,0,.145,.43,1.476,.052,.059)
    block(p.wood,0,.145,-.392,1.476,.052,.059)
  })
  stand.name='Rysovacia doska · 2 × 1,4 m'
  stand.add(g)
  stand.position.z=plan.board
  return {stand,paper}
}

export function apse(p,art){
  const g=new T.Group()
  g.name='Východ · apsida'
  const faces=[],uv=[],verts=[]
  const n=72
  // Arc length is pi * radius. The art follows the actual half-cylinder.
  for(let i=0;i<=n;i++){
    const a=PI*(i/n-.5)
    for(const j of [0,1]){
      verts.push(3*sin(a),.58+j*7.44,-12-3*cos(a))
      uv.push(i/n,j)
    }
    if(i){const v=i*2;faces.push(v-2,v,v+1,v-2,v+1,v-1)}
  }
  mesh(g,geometry(verts,uv,faces),new T.MeshStandardMaterial({map:art.apsida,roughness:.69,emissiveMap:art.apsida,emissive:0xffffff,emissiveIntensity:.23}))
  const roof=new T.CircleGeometry(3,48,0,PI)
  const underside=p.plaster.clone()
  underside.side=T.BackSide
  mesh(g,roof,underside,0,7.99,-12).rotateX(-PI/2)
  const radial=assemble(add=>{
    const {rim,block}=fittings(add)
    for(let i=0;i<56;i++){
      const a=i/56*TAU
      const length=(i%2?.51:.85)+.055*cos(a*8)
      const part=new T.BoxGeometry(.012,length,.029)
      part.translate(0,1.15+length/2,0).rotateZ(a)
      add(part,p.gold,[0,5.75,-13.68])
    }
    for(const elev of [.68,.76,7.65,7.73]){
      const arc=Array.from({length:36},(_,i)=>vec(2.97*sin(PI*(i/35-.5)),elev,-12-2.97*cos(PI*(i/35-.5))))
      add(rib(arc,.048),p.gold)
    }
    for(const dir of [-1,1]){
      for(const [x,w,depth,m] of [[3.06,.22,.38,p.marble],[3.17,.045,.41,p.gold],[3.22,.07,.29,p.wood]]){
        block(m,dir*x,4,-12,w,8,depth)
      }
    }
    rim(p.gold,0,5.62,-13.49,1.055,.042)
    for(const r of [.92,1.16])rim(p.gold,0,5.62,-13.53,r,.012)
    const points=[vec(-1.45,4.79,-13.46),vec(0,7.28,-13.46),vec(1.45,4.79,-13.46)]
    points.forEach((v,i)=>add(rib([v,points[(i+1)%3]],.035),p.gold))
  })
  g.add(radial)
  const medallion=new T.CircleGeometry(1.05,64)
  const coords=medallion.attributes.uv
  for(let i=0;i<coords.count;i++){
    coords.setXY(i,.5+(coords.getX(i)-.5)*.147,.708+(coords.getY(i)-.5)*.478)
  }
  mesh(g,medallion,new T.MeshBasicMaterial({map:art.vahy}),0,5.62,-13.51)
  return g
}

const rubX=(585/1122-.5)*mural.width
const rubY=(1-734/1402)*mural.height
export const rubyPosition=[-rubX,mural.base+rubY,mural.z-.117]
const minU=723/1122,maxU=1028/1122,minV=1-1316/1402,maxV=1-1143/1402
export const bluePosition=[-((maxU+minU)/2-.5)*mural.width,mural.base+(minV+maxV)*mural.height/2,mural.z-.05]

// A tap in the thin gold joint belongs to its nearest tessera, not the
// photograph behind it. This matters for small displays and touch input.
export function dayAt(uv){
  if(!uv||uv.x<minU||uv.x>maxU||uv.y<minV||uv.y>maxV)return null
  const week=Math.min(12,Math.floor((uv.x-minU)/(maxU-minU)*13))
  const row=Math.min(6,Math.floor((maxV-uv.y)/(maxV-minV)*7))
  return week*7+row+1
}
function tesserae(root,p){
  const brass=p.gold
  const rand=random()
  const geo=new RoundedBoxGeometry(1,1,1,2,.095)
  const mat=new T.MeshStandardMaterial({roughness:.27,metalness:.13,map:p.marble.map,bumpMap:p.marble.map,bumpScale:.0012,emissive:0x001d69,emissiveIntensity:.31})
  const cells=new T.InstancedMesh(geo,mat,91)
  const pos=new T.Object3D()
  const du=(maxU-minU)/13,dv=(maxV-minV)/7
  const w=mural.width*du,h=mural.height*dv
  const colors=['#2a77e6','#0152ca','#153a96','#5296f5','#0253cf','#4499e1','#bbdaff','#1839a1']
  const tile=[]
  let selected=-1
  for(let col=0;col<13;col++)for(let row=0;row<7;row++){
    const i=col*7+row
    const x=(minU+du*(col+.5)-.5)*mural.width
    const y=(minV+dv*(6.5-row))*mural.height
    const d=.016+rand()*.015
    tile.push({x,y,d,rotation:(rand()-.5)*.039})
    tile[i].color=new T.Color(colors[Math.floor(rand()*colors.length)])
    cells.setColorAt(i,tile[i].color)
  }
  const rim=assemble(add=>{
    const {frame,block}=fittings(add)
    const x=-bluePosition[0],y=bluePosition[1]-mural.base
    block(brass,x,y,.005,13*w,7*h,.012)
    frame(brass,x,y,.014,w*13,h*7,.013,.028)
  })
  cells.name='13 × 7 dní'
  cells.frustumCulled=false
  cells.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(rim,cells)
  function tick(t){
    for(let i=0;i<91;i++){
      const q=tile[i]
      const crest=i===selected?2.45:Math.pow(Math.max(0,cos(i*.071-t*.79)),14)
      pos.position.set(q.x,q.y,.015+q.d/2+.011*crest)
      pos.rotation.set(crest*.08,-crest*.076,q.rotation)
      pos.scale.set(.912*w,.912*h,q.d+.014*crest)
      pos.updateMatrix()
      cells.setMatrixAt(i,pos.matrix)
    }
    cells.instanceMatrix.needsUpdate=true
  }
  tick(0)
  return {tick,cells,highlight(day){
    if(selected>=0)cells.setColorAt(selected,tile[selected].color)
    selected=day==null?-1:day-1
    if(selected>=0)cells.setColorAt(selected,new T.Color(3.2,1.66,.35))
    cells.instanceColor.needsUpdate=true
  }}
}

export function mosaic(p,art){
  const root=new T.Group()
  root.name='Západ · mozaika 40 × 50 m'
  root.position.set(0,mural.base,mural.z)
  root.rotation.y=PI
  const {width:w,height:h}=mural
  const mat=new T.MeshStandardMaterial({map:art.mozaika,roughness:.54,metalness:.13,bumpMap:art.mozaika,bumpScale:.0018,
    emissiveMap:art.mozaika,emissive:0xffffff,emissiveIntensity:.39})
  const wall=mesh(root,new T.PlaneGeometry(w,h),mat,0,h/2,.001)
  const frame=assemble(add=>{
    const {frame,block}=fittings(add)
    block(p.black,0,h/2,-.132,w+.24,h+.21,.25)
    for(const [extra,z,width,depth,m] of [
      [.018,.006,.026,.057,p.gold],[.063,-.012,.051,.056,p.black],[.129,-.01,.073,.105,p.gold],
      [.31,-.047,.17,.19,p.marble],[.49,-.072,.043,.15,p.gold]
    ])frame(m,0,h/2,z,w+extra,h+extra,width,depth)
    for(const dir of [-1,1]){
      block(p.marble,0,h/2+dir*(h/2+.244),-.027,6.6,.096,.38)
      block(p.gold,0,h/2+dir*(h/2+.304),-.02,6.64,.027,.41)
      for(let j=0;j<52;j++){
        add(new T.OctahedronGeometry(.026),p.gold,[dir*3.149,.021+j*.146,.07])
      }
    }
    block(p.marble,0,-.45,-.08,6.47,.40,.48)
    block(p.black,0,-.628,-.08,6.8,.12,.58)
  })
  root.add(frame)
  const jewels=tesserae(root,p)
  const gem=mesh(root,new T.OctahedronGeometry(.069,1),new T.MeshStandardMaterial({
    color:0xca0033,emissive:0x9f0011,emissiveIntensity:.69,metalness:.43,roughness:.20,flatShading:true
  }),rubX,rubY,.084)
  const aura=new T.Sprite(new T.SpriteMaterial({
    map:gradientGlow([[0,'#fff5b0'],[.06,'#ffe693f7'],[.13,'#ffb32a9a'],[.29,'#fa790643'],[1,'#ff570000']]),
    depthWrite:false,transparent:true,blending:T.AdditiveBlending
  }))
  aura.position.set(rubX,rubY,.177)
  root.add(aura)
  const waves=[]
  for(let i=0;i<3;i++){
    const m=new T.MeshBasicMaterial({color:0xffe499,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
    const ring=mesh(root,new T.TorusGeometry(1,.0027,5,120),m,rubX,rubY,.018)
    waves.push(ring)
  }
  function tick(t){
    jewels.tick(t)
    gem.rotation.y=t*.38
    aura.scale.setScalar(.23+.09*sin(t*2.9))
    waves.forEach((ring,i)=>{
      const phase=(i/3+t*.154)%1
      ring.scale.set(phase*1.98,.023+.145*phase,1)
      ring.material.opacity=.58*sin(PI*phase)
    })
  }
  return {root,wall,gem,days:jewels.cells,highlight:jewels.highlight,tick}
}
