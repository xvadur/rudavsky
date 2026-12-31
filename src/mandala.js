// Orthographic camera on a depth-separated drawing. All paths are calculated,
// including the two mirrored fingertips; no photograph is used as a texture.
import {Scene, Group, OrthographicCamera, WebGLRenderer, Color, Vector3, Matrix4, BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, DoubleSide} from 'three'
const pi=Math.PI, turn=pi*2, cos=Math.cos, sin=Math.sin
const gold=0xffd987, pale=0xfff0bd, bronze=0xb58045, ocean=0x5bdddc, blue=0x328bad, ruby=0xff7466
function layer(parent,h){
 const g=new Group()
 g.userData.h=h
 parent.add(g)
 const vertices=[],colors=[],faces=[],paths=[]
 const last=()=>vertices.length/3
 function pt(x,y,z,c){vertices.push(x,y,z);colors.push(c.r,c.g,c.b)}
 function stroke(color,w,samples,fn){
  const rgb=new Color(color),start=last()
  const poly=Array.from({length:samples+1},(_,i)=>fn(i/samples))
  const loop=samples>2&&Math.hypot(poly[0][0]-poly[samples][0],poly[0][1]-poly[samples][1])<1e-8
  paths.push([rgb.getStyle(),w,poly])
  for(let i=0;i<poly.length;i++){
   const [x,y,z=0]=poly[i],a=poly[loop&&i===0?samples-1:Math.max(0,i-1)],b=poly[loop&&i===samples?1:Math.min(samples,i+1)]
   const dx=b[0]-a[0],dy=b[1]-a[1],f=w/(2*Math.hypot(dx,dy)||1)
   pt(x-dy*f,y+dx*f,z,rgb);pt(x+dy*f,y-dx*f,z,rgb)
   const k=start+i*2
   if(i)faces.push(k-2,k-1,k,k-1,k,k+1)
  }
 }
 const ring=(r,c,w,x=0,y=0,z=0,n=200)=>stroke(c,w,n,t=>[x+r*cos(turn*t),y+r*sin(turn*t),z])
 const line=(a,b,c,w)=>stroke(c,w,1,t=>t===0?a:b)
 const dot=(x,y,r,c,z=0)=>ring(r/2,c,r,x,y,z,14)
 function finish(){
  const m=new BufferGeometry()
  m.setAttribute('position',new Float32BufferAttribute(vertices,3))
  m.setAttribute('color',new Float32BufferAttribute(colors,3))
  m.setIndex(faces)
  g.add(new Mesh(m,new MeshBasicMaterial({side:DoubleSide,vertexColors:true})))
  g.userData.paths=paths
 }
 return {g,stroke,ring,line,dot,finish}
}
function draw(parent){
 const bottom=layer(parent,-3)
 for(let i=0;i<22;i++){
  const a=i*turn/22
  for(let j=0;j<3;j++){
   bottom.stroke(j===0?bronze:0x735637,j===0?.0029:.0019,112,t=>{
    const f=turn*t,b=a+(.142-.035*j)*sin(f),r=.677+(.278-.033*j)*cos(f)
    return [r*cos(b),r*sin(b),.016*sin(f*2)]
   })
  }
  bottom.dot(.913*cos(a),.913*sin(a),.008,gold)
 }
 for(const r of [.397,.412,.616,.627,.934,.96,.976])bottom.ring(r,r===.96?gold:bronze,.0033)
 for(let i=0;i<132;i++){
  const a=turn*i/132, r=i%6===0?1.008:.985
  bottom.line([.954*cos(a),.954*sin(a)],[r*cos(a),r*sin(a)],i%6?bronze:pale,.0035)
 }
 bottom.finish()
 const alef=layer(parent,-2)
 for(let k=0;k<3;k++){
  const phase=turn/3*k
  for(let i=0;i<111;i++){
   const a=turn*i/111+phase,r=.75+.112*cos(a*4+phase)
   alef.dot(r*cos(a),r*sin(a),i%3===0?.006:.0038,[gold,ocean,0xd78e58][k],.038*sin(a*4+phase))
  }
  alef.stroke([bronze,blue,0xa96752][k],.0018,320,t=>{
   const a=t*turn+phase,r=.75+.112*cos(a*4+phase)
   return [r*cos(a),r*sin(a),.038*sin(a*4+phase)]
  })
 }
 alef.finish()
 const flower=layer(parent,-1)
 for(let i=0;i<6;i++)flower.ring(.32,0x457a88,.0029,.32*cos(i*pi/3),.32*sin(i*pi/3))
 flower.ring(.32,blue,.0028)
 for(let i=0;i<8;i++){
  const a=i*pi/4
  const p=k=>[.605*cos(k),.605*sin(k)]
  flower.line(p(a),p(a+pi*.75),bronze,.0022)
  flower.stroke(i%2?blue:ocean,.003,96,t=>{
   const u=turn*t,b=a+.31*sin(u),r=.41+.243*cos(u)
   return [r*cos(b),r*sin(b),.085*sin(u)]
  })
 }
 flower.finish()
 const pivots=layer(parent,0)
 pivots.ring(.672,bronze,.004);pivots.ring(.714,gold,.0029)
 for(let i=0;i<47;i++){
  const a=i*turn/47+pi/2
  pivots.dot(.693*cos(a),.693*sin(a),.0088,pale)
 }
 for(const side of [1,-1]){
  const bodyY=side*.784
  if(side===1){
   for(let i=0;i<32;i++){
    const a=turn*i/32,r=i%2?.103:.138
    pivots.line([.075*cos(a),bodyY+.075*sin(a)],[r*cos(a),bodyY+r*sin(a)],gold,.004)
   }
   pivots.dot(0,bodyY,.071,gold);pivots.ring(.057,0xfff7ce,.009,0,bodyY)
  }else{
   for(let j=0;j<15;j++)pivots.stroke(j%4?ocean:blue,.0052,64,t=>{
    const a=(t-.5)*pi
    return [.118*sin(a),bodyY-(.041+.0042*j)*cos(a)+.022,.001*j]
   })
   pivots.dot(0,bodyY+.045,.014,pale)
  }
 }
 pivots.finish()
 const stream=layer(parent,1)
 for(let i=-4;i<=4;i++)stream.stroke(i===0?pale:i%2?ocean:blue,i===0?.008:.0034,310,t=>{
  const a=turn*t
  return [.603*cos(a),(.383+.013*i)*sin(a)*cos(a),.101*sin(a)]
 })
 // A reflection in the horizontal plane: two hand profiles stop at the same line.
 for(const s of [-1,1]){
  const side=s<0?gold:ocean
  for(let j=0;j<3;j++)stream.stroke(side,j===0?.0055:.003,74,t=>[
   s*(.012+t*.61),(.263+.03*j)*sin(pi*t)*(.95-.23*t),.021*cos(t*pi)])
  stream.stroke(side,.005,76,t=>[s*(.012+t*.61),-.206*sin(t*pi),-.035])
 }
 stream.finish()
 const iris=layer(parent,2)
 for(const s of [-1,1]){
  const x=s*.357,c=s<0?gold:ocean
  for(let i=0;i<48;i++){
   const a=turn*i/48, r=.111+.018*(i%2)
   iris.line([x+.068*cos(a),.068*sin(a)],[x+r*cos(a+.056),r*sin(a+.056)],c,.0036)
  }
  iris.ring(.138,c,.009,x);iris.ring(.153,bronze,.003,x)
  iris.dot(x,0,.068,0x05111d,.01);iris.ring(.062,pale,.005,x,0,.011)
  iris.dot(x-.021,.022,.015,pale,.016)
 }
 iris.finish()
 const centre=layer(parent,3)
 centre.line([0,-.52],[0,.54],gold,.012)
 for(const s of [-1,1]){
  centre.stroke(gold,.011,66,t=>[s*.175*sin(pi/2*t),.201+.191*(1-cos(pi/2*t)),.016*sin(pi*t)])
  for(const x of [0,.175,-.175]){
   const y=x===0?.555:.406
   centre.line([x,y],[x+s*.032,y-.065],pale,.011)
  }
  centre.line([0,-.583],[s*.036,-.516],gold,.009)
  centre.line([0,-.444],[s*.036,-.516],gold,.009)
 }
 centre.dot(0,0,.088,0x240e20,.01)
 for(let i=0;i<8;i++)centre.ring(.087-.008*i,[pale,bronze,ruby,0xb73d44][i%4],.006,0,0,.012+i*.004,50)
 centre.dot(0,0,.032,ruby,.06);centre.dot(-.009,.008,.012,pale,.062)
 centre.finish()
}
export function mandala(canvas){
 const scene=new Scene(),root=new Group(),camera=new OrthographicCamera(-1,1,1,-1,.01,24)
 scene.add(root);camera.position.z=6;camera.updateMatrixWorld()
 draw(root)
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 const web=context?new WebGLRenderer({canvas,context,alpha:true,antialias:true}):null
 const ctx=web?null:canvas.getContext('2d')
 const matrix=new Matrix4(),point=new Vector3()
 let width=1,height=1
 function resize(){
  const scale=Math.min(2.5,Math.max(1.75,window.devicePixelRatio||1))
  width=Math.max(1,Math.round(canvas.clientWidth*scale));height=Math.max(1,Math.round(canvas.clientHeight*scale))
  if(web)web.setSize(width,height,false)
  else {canvas.width=width;canvas.height=height}
  const half=Math.min(width,height)/2.13
  camera.right=width/(2*half);camera.left=-camera.right;camera.top=height/(2*half);camera.bottom=-camera.top
  camera.updateProjectionMatrix()
 }
 function paint({turning,depth,yaw,pitch}){
  root.rotation.set(pitch+depth*.13,yaw+depth*.92,-turning*pi,'YXZ')
  // Keep the outside hoop in the frame even when looking across the full stack.
  root.scale.setScalar(1/Math.hypot(1,3*(.026+.257*depth)))
  for(const obj of root.children)obj.position.z=obj.userData.h*(.026+.257*depth)
  if(web){web.render(scene,camera);return}
  // The same Three.js camera and geometry with a line projection when WebGL2 is absent.
  scene.updateMatrixWorld()
  ctx.clearRect(0,0,width,height)
  for(const plane of root.children){
   matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(plane.matrixWorld)
   for(const [color,weight,path] of plane.userData.paths){
    ctx.strokeStyle=color;ctx.lineWidth=Math.max(.56,weight*Math.min(width,height)/2.13)
    ctx.beginPath()
    for(const [x,y,z=0] of path){
     point.set(x,y,z).applyMatrix4(matrix)
     ctx.lineTo((point.x+1)*width/2,(1-point.y)*height/2)
    }
    ctx.stroke()
   }
  }
 }
 function close(){
  root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
  web?.dispose()
 }
 return {resize,paint,close}
}
