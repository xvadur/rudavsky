import * as T from 'three'
import {TAU, vec, mesh, assemble, copies, rib, gradientGlow} from './showcaseWorkshop.js'

// The long axis is Z. The side entrance and the line of sight from the board
// are deliberately distinct: floor plan 47, section 67 and perspective 07.
export const plan={
  length:24,width:12,height:9, gallery:6,walk:3, cupola:8,
  columnZ:[-9.6,-7.6,-5.7,-3.6,-1.6,1.6,3.6,5.7,7.6,9.6],
  board:3.85
}
const {sin,cos,PI}=Math
const sides=[-1,1]
const upper=[-9,-3,3,9]
const lower=[-10.6,-5.1,5.1,10.6]
const portraitZ=[-8.6,-6.65,-2.62,2.62,6.65,8.6]
const side=(parent,dir)=>{
  const g=new T.Group()
  g.position.x=dir*6
  g.rotation.y=-dir*PI/2
  parent.add(g)
  return g
}

export function fittings(add){
  const block=(mat,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),mat,[x,y,z])
  const rod=(mat,x,y,z,r,h,n=12)=>add(new T.CylinderGeometry(r,r,h,n),mat,[x,y,z])
  function turned(mat,x,y,z,profile,steps=20){
    add(new T.LatheGeometry(profile.map(([height,radius])=>new T.Vector2(radius,height)),steps),mat,[x,y,z])
  }
  function rim(mat,x,y,z,r,t){
    add(new T.TorusGeometry(r,t,6,56),mat,[x,y,z])
  }
  function frame(mat,x,y,z,w,h,width,depth){
    for(const dir of sides){
      block(mat,x+dir*w/2,y,z,width,h+width,depth)
      block(mat,x,y+dir*h/2,z,w-width,width,depth)
    }
  }
  return {block,rod,turned,rim,frame}
}

function gildedChain(m){
  const length=.20, width=.065
  const path=[]
  for(const sign of sides){
    for(let i=0;i<7;i++){
      const angle=(sign===1?-.5:.5)*PI+i*PI/6
      path.push(vec(sign*(length-width)/2+cos(angle)*width/2,sin(angle)*width/2,0))
    }
  }
  const link=new T.TubeGeometry(new T.CatmullRomCurve3(path,true),18,.012,5,true)
  const chain=assemble(add=>{
    for(const dir of sides)for(const vertical of [false,true]){
      const d=vertical?10:4.5, count=Math.round(2*d/.152)
      for(let i=0;i<count;i++){
        const p=2*(i+.5)/count-1
        const part=link.clone().rotateX((i%2)*PI/2+.24)
        if(vertical)part.rotateY(PI/2)
        const x=vertical?dir*4.5:p*d
        const z=vertical?p*d:dir*10
        add(part,m,[x,8.6+.035*cos(p*PI*8),z])
      }
    }
  })
  link.dispose()
  chain.name='Zlatá reťaz · +8,60 m'
  return chain
}

function galleryRail({gold,marble,wood}){
  const baluster=assemble(add=>{
    const {turned,rod}=fittings(add)
    turned(marble,0,0,0,[[0,.054],[.04,.054],[.05,.047],[.09,.043],[.15,.027],[.21,.025],[.32,.052],[.36,.052],[.38,.034],[.45,.026],[.50,.048],[.54,.048]],10)
    rod(gold,0,.37,0,.055,.018,10)
  })
  const g=assemble(add=>{
    const {block}=fittings(add)
    for(const [y,h,d,m] of [[6.05,.11,.21,marble],[6.68,.09,.19,wood],[6.73,.014,.195,gold]]){
      block(m,0,y,0,23.82,h,d)
    }
    for(let i=-5;i<=5;i++){
      const x=i*2.35
      block(marble,x,6.36,0,.19,.68,.19)
      block(gold,x,6.6,0,.20,.027,.20)
    }
  })
  copies(g,baluster,Array.from({length:120},(_,i)=>[-11.75+(i+.5)*23.5/120,6.10,0]))
  return g
}

function windowFrame({gold,wood,marble,glass}){
  return assemble(add=>{
    const {block,frame}=fittings(add)
    block(glass,0,0,-.08,1.22,2.41,.03)
    frame(marble,0,0,0,1.36,2.56,.14,.21)
    frame(gold,0,0,.115,1.34,2.54,.019,.016)
    frame(wood,0,0,.025,1.21,2.41,.045,.093)
    block(wood,0,0,.025,.048,2.4,.09)
    for(const y of [-.4,.4])block(wood,0,y,.025,1.2,.045,.085)
    block(marble,0,-1.31,.04,1.63,.085,.38)
    block(gold,0,-1.36,.04,1.52,.021,.34)
  })
}

function doorway({wood,gold,marble,black},w){
  const g=assemble(add=>{
    const {block,frame}=fittings(add)
    block(black,0,1.6,0,w,3.2,.14)
    frame(marble,0,1.62,.12,w+.18,3.28,.165,.22)
    frame(gold,0,1.62,.24,w+.13,3.25,.025,.025)
    for(const dir of sides){
      const x=dir*w/4
      block(wood,x,1.6,.083,w/2-.022,3.16,.093)
      for(const [y,h] of [[.66,.94],[1.94,1.36],[2.89,.32]]){
        frame(wood,x,y,.169,w/2-.26,h,.075,.09)
        frame(gold,x,y,.205,w/2-.29,h-.03,.012,.02)
      }
      add(new T.SphereGeometry(.061,12,8),gold,[dir*.14,1.31,.212])
    }
    block(marble,0,3.35,.09,w+.61,.144,.49)
    block(gold,0,3.43,.09,w+.55,.026,.44)
    block(marble,0,3.51,.09,w+.68,.148,.55)
  })
  g.name='Dvere'
  return g
}

function walls(root,p){
  const windows=windowFrame(p)
  const door=doorway(p,2.2)
  const gate=doorway(p,4)
  const rail=galleryRail(p)
  const {wood,black,gold,plaster,marble}=p
  const bases=[]
  for(const dir of sides){
    const wall=side(root,dir)
    wall.name=dir===1?'Stena · vstup':'Stena · galéria'
    const g=assemble(add=>{
      const {block}=fittings(add)
      // Window bays are openings in the wall, not emissive decals.
      function course(centres,bottom,top){
        let start=-12
        for(const z of [...centres,12.6]){
          const end=z-.60
          if(end>start)block(plaster,(start+end)/2,(bottom+top)/2,-.20,end-start,top-bottom,.38)
          start=z+.60
        }
      }
      course([],0,2.25)
      course(lower,2.25,4.65)
      course([],4.65,6.1)
      course(upper,6.1,8.5)
      course([],8.5,9.02)
      block(wood,0,.60,.038,24,1.2,.09)
      for(const [h,y,d,m] of [[.14,.08,.19,black],[.071,.19,.161,wood],[.025,1.11,.16,gold],[.12,1.19,.21,wood]]){
        block(m,0,y,.065,24,h,d)
      }
      for(let i=-12;i<=12;i++)block(wood,i,.65,.131,.079,.94,.055)
      for(const z of [-11.8,-7.6,-3.6,3.6,7.6,11.8]){
        block(marble,z,4.39,.075,.31,8.77,.16)
        for(const y of [1.25,5.75,6,8.5]){
          block(marble,z,y,.122,.42,.103,.25)
          block(gold,z,y+.058,.13,.42,.016,.25)
        }
      }
      // Three-metre gallery slab, the inner edge follows the column line.
      block(wood,0,5.97,.41,24,.23,3)
      block(marble,0,5.87,1.88,24,.153,.19)
      block(gold,0,5.77,1.88,24,.036,.19)
      block(wood,0,5.82,1.88,24,.066,.235)
    })
    wall.add(g)
    const railSegment=rail.clone()
    railSegment.position.z=1.86
    wall.add(railSegment)
    copies(wall,windows,[...upper.map(x=>[x,7.3,0]),...lower.map(x=>[x,3.45,0])])
    const mainDoor=(dir===1?gate:door).clone()
    mainDoor.position.z=.06
    wall.add(mainDoor)
    for(const z of plan.columnZ)bases.push([dir*4.1,0,z])
  }
  p.column.name='Korintský rád · 0,8 × 6 m'
  copies(root,p.column,bases)
  const west=assemble(add=>{
    const {block}=fittings(add)
    block(plaster,0,4.5,12.21,12,9,.4)
    block(wood,0,.61,11.95,12,1.22,.13)
    block(gold,0,1.22,11.9,12,.028,.09)
  })
  root.add(west)
  copies(root,door,[[-4.53,0,11.95,PI],[4.53,0,11.95,PI]])
  const east=assemble(add=>{
    const {block}=fittings(add)
    for(const dir of sides){
      const x=4.5*dir
      block(plaster,x,2.65,-12.2,3,5.3,.4)
      block(plaster,x,8.36,-12.2,3,1.33,.4)
      for(const shift of [-1.05,1.05])block(plaster,x+shift,6.5,-12.2,.90,2.4,.4)
      block(black,x,.5,-11.91,3,1,.21)
    }
    block(plaster,0,8.24,-12.2,6,1.55,.4)
  })
  root.add(east)
  copies(root,windows,[[-4.5,6.5,-12],[4.5,6.5,-12]])
}

function benches({wood,black,gold}){
  return assemble(add=>{
    const {block}=fittings(add)
    for(const dir of sides){
      block(wood,dir*.87,.24,0,.08,.48,.42)
      block(black,dir*.87,.036,0,.13,.072,.46)
      block(wood,dir*.87,.65,.20,.075,.52,.085)
    }
    block(wood,0,.456,0,1.95,.104,.48)
    block(wood,0,.73,.208,1.95,.24,.059)
    block(wood,0,.861,.207,2,.074,.083)
    block(gold,0,.819,.24,1.89,.018,.017)
  })
}

function ceiling(root,p,art){
  const {gold,marble,plaster}=p
  const g=assemble(add=>{
    const {block}=fittings(add)
    block(plaster,0,9.07,0,12.5,.14,24.5)
    for(const dir of sides){
      for(const [offset,width,y,height,mat] of [
        [.012,.13,8.95,.115,marble],[.10,.057,8.875,.04,gold],
        [.221,.22,8.83,.206,plaster],[.346,.041,8.78,.10,gold],
        [.47,.201,8.89,.16,marble],[.59,.066,8.89,.10,gold]
      ]){
        block(mat,dir*(4.5+offset),y,0,width,height,20+offset*2+width)
        block(mat,0,y,dir*(10+offset),9+2*offset-width,height,width)
      }
      for(const [offset,width,height,m] of [[.18,.36,.25,plaster],[.36,.06,.36,gold],[.44,.14,.15,marble]]){
        block(m,dir*(6-offset),9-height/2,0,width,height,24)
        block(m,0,9-height/2,dir*(12-offset),12,height,width)
      }
      block(gold,dir*4.44,8.95,0,.033,.036,20)
      for(const z of [-10.0,-.39,.39,10])block(gold,0,8.929,z,9,.047,.061)
    }
    block(marble,0,8.92,0,9,.12,.68)
    block(gold,0,8.83,0,9,.056,.046)
    for(let i=-12;i<=12;i++){
      add(new T.OctahedronGeometry(.094),gold,[i*.347,8.85,0])
    }
  })
  g.name='Strop · +9 m'
  root.add(g,gildedChain(gold))
  // Two fronts from the original fresco, divided by a marble transom.
  for(const [name,z] of [['obloha',-5.19],['krajina',5.19]]){
    const mat=new T.MeshBasicMaterial({map:art[name],color:0xe9e5e9})
    const plane=mesh(root,new T.PlaneGeometry(9.63,9.03),mat,0,8.988,z)
    plane.rotation.set(PI/2,PI/2,0,'YXZ')
  }
}

function frescoes(root,p,art){
  const frames=assemble(add=>{
    const {frame,block}=fittings(add)
    block(p.wood,0,0,0,1.90,2.5,.11)
    frame(p.gold,0,0,.086,1.84,2.44,.046,.078)
    frame(p.black,0,0,.087,1.775,2.375,.027,.052)
    frame(p.gold,0,0,.093,1.741,2.341,.021,.04)
  })
  const paints=new Map()
  const photos=[['obloha',4],['krajina',4],['vahy',4],['exodus',3],['chram',2],['apsida',3]]
  const positions=[]
  for(const [index,name,id] of [[0,0,0],[1,1,1],[2,2,1],[3,3,2],[4,4,0],[5,5,0],[6,1,3],[7,5,2],[8,2,3],[9,0,3],[10,4,1],[11,3,0]]){
    const sign=index<6?-1:1
    const z=portraitZ[index%6]
    const [map,count]=photos[name]
    if(!paints.has(map))paints.set(map,new T.MeshBasicMaterial({map:art[map],color:0xc2b7a3}))
    const plane=new T.PlaneGeometry(1.75,2.35)
    const uv=plane.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+id)/count)
    const a=mesh(root,plane,paints.get(map),sign*5.79,3.24,z)
    a.rotation.y=-sign*PI/2
    a.name='Freska '+(index+1)
    positions.push([sign*5.89,3.24,z,-sign*PI/2])
  }
  copies(root,frames,positions)
}

function spiralStair(root,p){
  const g=assemble(add=>{
    const {rod}=fittings(add)
    const rail=[]
    const steps=34
    for(let i=0;i<=steps;i++){
      const a=i/steps*TAU*1.52+.5
      const x=sin(a),z=cos(a),y=i/steps*6
      if(i){
        const tread=new T.BoxGeometry(.265,.079,1.12)
        tread.rotateY(a)
        add(tread,p.wood,[.61*x,y-.042,.61*z])
      }
      rod(p.gold,x*1.064,y+.391,z*1.064,.014,.81,8)
      rail.push(vec(x*1.064,y+.81,z*1.064))
    }
    add(rib(rail,.033,8),p.gold)
    rod(p.wood,0,3.46,0,.076,6.91)
    rod(p.gold,0,6.94,0,.087,.09)
  })
  g.name='Schodisko na galériu'
  g.position.set(4.3,0,8.68)
  root.add(g)
}

function shadeFloor(root){
  const map=gradientGlow([[0,'rgba(24,12,3,.94)'],[.46,'rgba(31,19,12,.64)'],[.66,'rgba(53,34,11,.24)'],[1,'rgba(53,34,11,0)']])
  const shade=new T.MeshBasicMaterial({map,transparent:true,opacity:.81,depthWrite:false})
  const group=new T.Group()
  mesh(group,new T.PlaneGeometry(2.4,2.4),shade).rotateX(-PI/2)
  const positions=[]
  for(const dir of sides)for(const z of plan.columnZ)positions.push([dir*4.1,.005,z])
  positions.push([0,.006,0,0,1.06],[0,.006,plan.board,0,1.36])
  copies(root,group,positions)
}

export function buildLodge(p,art){
  const root=new T.Group()
  root.name='Veľká lóža · 24 × 12 × 9 m'
  p.floor.name='Šachovnica'
  root.add(p.floor)
  walls(root,p)
  ceiling(root,p,art)
  frescoes(root,p,art)
  spiralStair(root,p)
  shadeFloor(root)
  const rows=[]
  for(const x of [-2.46,2.46])for(const z of [-8,-6.38,6.38,8])rows.push([x,0,z])
  copies(root,benches(p),rows)
  return root
}
