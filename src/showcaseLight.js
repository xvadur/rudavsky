import * as T from 'three'
import {paint,random,gradientGlow,vec,geometry,mesh} from './showcaseWorkshop.js'
import {scale} from './showcaseArtwork.js'

export function throwLight(model,source,renderer,compact){
  const sun=source.sun
  // The frame and the mullions stop the light, the windows do not.
  model.lodge.traverse(o=>{
    if(!o.isMesh||o.material.transparent||o.material.isShaderMaterial||o.material===model.stone.glass)return
    o.castShadow=true
    o.receiveShadow=!o.material.isMeshBasicMaterial
  })
  sun.position.set(13*scale,8.35*scale,4.7*scale)
  sun.target.position.y=scale*2
  sun.castShadow=true
  const proj=sun.shadow.camera
  Object.assign(proj,{left:-14*scale,right:14*scale,top:10*scale,bottom:-7*scale,near:.05,far:36*scale})
  proj.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(compact?1024:2048)
  sun.shadow.bias=-.00013
  sun.shadow.normalBias=.008*scale
  sun.shadow.radius=2
  sun.shadow.autoUpdate=false
  sun.shadow.needsUpdate=true
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const group=new T.Group()
  group.name='Svetlo zo západných okien'
  const aperture=gradientGlow([[0,'#fff3c3b0'],[.24,'#ffb65058'],[.54,'#ffa54422'],[1,'#ff993000']])
  const flare=new T.SpriteMaterial({map:aperture,transparent:true,opacity:.67,depthWrite:false,blending:T.AdditiveBlending})
  const haze=paint(512,256,(g,w,h)=>{
    const rand=random(134)
    const falloff=g.createLinearGradient(0,0,w,0)
    for(const [t,col] of [[0,'#fff9e9c2'],[.16,'#ffe0a2a3'],[.51,'#ffe0b859'],[1,'#ffe8c200']])falloff.addColorStop(t,col)
    g.fillStyle=falloff;g.fillRect(0,0,w,h)
    g.globalCompositeOperation='destination-in'
    const edge=g.createLinearGradient(0,0,0,h)
    for(const [pos,a] of [[0,0],[.10,.66],[.23,1],[.31,.84],[.33,.16],[.35,.86],[.48,1],[.64,.86],[.67,.33],[.69,.84],[.91,1],[1,0]]){
      edge.addColorStop(pos,'rgba(255,255,255,'+a+')')
    }
    g.fillStyle=edge;g.fillRect(0,0,w,h)
    g.globalCompositeOperation='destination-out'
    for(let i=0;i<60;i++){
      g.fillStyle='rgba(0,0,0,'+rand()*.32+')'
      g.fillRect(0,rand()*h,w,rand()*2.2)
    }
  })
  const ray=new T.MeshBasicMaterial({map:haze,side:T.DoubleSide,transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending})
  const beam=(x,y,z,reach)=>{
    const a=vec(x,y,z), b=vec(x-reach,y-reach*.489,z-reach*.362)
    const v=[]
    for(const p of [a,b])for(const offset of [-1.22,1.22])v.push(p.x,p.y+offset,p.z)
    const geo=geometry(v,[0,0,0,1,1,0,1,1],[0,2,1,1,2,3])
    mesh(group,geo,ray)
    const sprite=new T.Sprite(flare)
    sprite.position.set(x-.18,y,z)
    sprite.scale.set(3.41,4.39,1)
    group.add(sprite)
  }
  for(const z of [-10.6,-5.1,5.1,10.6])beam(5.87,3.45,z,8.55)
  for(const z of [-9,-3,3,9])beam(5.87,7.3,z,9.25)
  model.lodge.add(group)
  return mode=>{
    ray.opacity=.33*(1-mode)
    flare.opacity=.9*(1-mode)
    group.visible=mode<.977
  }
}
