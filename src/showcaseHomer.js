import * as T from 'three'
import {assemble,mesh,paint} from './showcaseWorkshop.js'
import {fittings} from './showcaseLodge.js'
import scan from './showcaseHomer.json'

// Scan of the cast of Homer, Royal Cast Collection, SMK, KAS210 · CC0.
// https://commons.wikimedia.org/wiki/File:Ubekendt,_Portr%C3%A6t_af_Homer_8_%C3%A5rh_fKr_,_gr%C3%A6sk_digter,_,_KAS210,_Statens_Museum_for_Kunst,_3D_model.stl
// 72,000 triangles after decimation. Delta-coded xyz and vertex indices;
// inline data works in both the one-file reader and the networked Atlas.
function portrait(){
  const raw=atob(scan.data)
  let offset=0
  function delta(){
    let result=0,shift=0,byte
    do{
      byte=raw.charCodeAt(offset++)
      result|=(byte&127)<<shift
      shift+=7
    }while(byte&128)
    return (result>>>1)^-(result&1)
  }
  const positions=new Float32Array(scan.vertices*3)
  const indices=new Uint16Array(scan.indices)
  const latest=[0,0,0]
  for(let i=0;i<positions.length;i++)positions[i]=(latest[i%3]+=delta())/scan.unit
  let index=0
  for(let i=0;i<indices.length;i++)indices[i]=(index+=delta())
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(positions,3))
  geo.setIndex(new T.BufferAttribute(indices,1))
  geo.computeVertexNormals()
  const normals=geo.attributes.normal.array
  const shade=new Float32Array(positions.length)
  for(let i=0;i<shade.length;i+=3){
    const value=.76+.24*normals[i+1]
    shade[i]=value;shade[i+1]=value;shade[i+2]=value
  }
  geo.setAttribute('color',new T.BufferAttribute(shade,3))
  return geo
}

export function createHomer(p){
  const statue=assemble(add=>{
    const {block,frame}=fittings(add)
    block(p.black,0,.071,0,.91,.142,.91)
    block(p.gold,0,.153,0,.87,.023,.87)
    block(p.marble,0,.206,0,.816,.091,.816)
    block(p.marble,0,.845,0,.733,1.19,.733)
    block(p.black,0,1.406,0,.769,.088,.769)
    block(p.gold,0,1.459,0,.819,.018,.819)
    block(p.marble,0,1.508,0,.86,.084,.86)
    frame(p.gold,0,1.093,.372,.604,.219,.009,.012)
  })
  const plaster=new T.MeshStandardMaterial({color:0xfff1de,roughness:.72,vertexColors:true})
  const head=mesh(statue,portrait(),plaster,0,1.55,0)
  head.scale.setScalar(2.42)
  head.name='Homér · SMK – Statens Museum for Kunst · KAS210'
  head.userData={source:scan.source,rights:scan.rights}
  const map=paint(512,160,(c,w,h)=>{
    c.fillStyle='#19212a';c.fillRect(0,0,w,h)
    c.fillStyle='#ffdc87';c.textAlign='center';c.font='72px Georgia, serif'
    c.fillText('Ο Μ Η Ρ Ο Σ',w/2,104)
  })
  mesh(statue,new T.PlaneGeometry(.598,.209),new T.MeshStandardMaterial({map}),0,1.093,.376)
  statue.name='Grécky básnik'
  statue.position.set(3.12,0,-3.35)
  statue.rotation.y=-1.87
  return statue
}
