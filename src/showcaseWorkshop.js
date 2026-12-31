// The cathedral is built in metres. +Y is the vault, the mosaic faces +Z.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const TAU = Math.PI * 2
export const vec = (x,y,z) => new T.Vector3(x,y,z)
export function random(seed=91){
  return () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296
}

export function paint(width,height,draw,repeat=false){
  const c=document.createElement('canvas')
  c.width=width;c.height=height
  const g=c.getContext('2d')
  draw(g,width,height)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  if(repeat) map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
}

export function gradientGlow(stops){
  return paint(128,128,g=>{
    const radial=g.createRadialGradient(64,64,0,64,64,64)
    stops.forEach(([p,c])=>radial.addColorStop(p,c))
    g.fillStyle=radial;g.fillRect(0,0,128,128)
  })
}

export function mesh(parent,geometry,mat,x=0,y=0,z=0){
  const obj=new T.Mesh(geometry,mat)
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}
export function geometry(positions,uv,indices){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Join static stonework before duplicating a bay. Keep a material boundary
// between glass, mortar, blue paint and gold to keep meshes exportable.
export function assemble(pieces){
  const group=new T.Group()
  const byMaterial=new Map()
  function add(shape,material,position,rotation){
    const g=shape.index?shape:shape.clone()
    if(rotation)g.rotateY(rotation)
    if(position)g.translate(...position)
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
    if(!byMaterial.has(material))byMaterial.set(material,[])
    byMaterial.get(material).push(g)
  }
  pieces(add)
  for(const [m,geos] of byMaterial){
    const united=mergeGeometries(geos)
    mesh(group,united,m)
    for(const g of geos)g.dispose()
  }
  return group
}

export function copies(parent,model,positions){
  model.updateMatrixWorld(true)
  model.traverse(o=>{
    if(!o.isMesh)return
    const row=new T.InstancedMesh(o.geometry,o.material,positions.length)
    positions.forEach(([x,y,z,angle=0,scale=1],i)=>{
      const matrix=new T.Matrix4().makeRotationY(angle)
      matrix.scale(vec(scale,scale,scale)).setPosition(x,y,z).multiply(o.matrixWorld)
      row.setMatrixAt(i,matrix)
    })
    row.name=model.name
    parent.add(row)
  })
}

// Two circular arcs meet at the point. High arches have their circle centres
// beyond the centre of the span, unlike a semicircular barrel vault.
export function rise(t,span=1,height=1.32){
  const p=Math.min(1,Math.max(0,t))
  return Math.sqrt(Math.max(0,p*(1+(1-p)*(span/height)**2)))
}
export function arc(half,base,height,x=0,z=0,steps=16){
  const pts=[]
  for(let i=0;i<=steps*2;i++){
    const u=(i-steps)/steps, k=1-(1-Math.abs(u))**2
    pts.push(vec(x+half*Math.sign(u)*k,base+height*rise(1-k,half,height),z))
  }
  return pts
}
export function rib(points,radius,radial=8){
  return new T.TubeGeometry(new T.CatmullRomCurve3(points,false,'centripetal'),Math.max(2,points.length-1),radius,radial,false)
}
