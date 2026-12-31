const phi=(1+Math.sqrt(5))/2
const sign=[-1,1]
const cube=sign.flatMap(x=>sign.flatMap(y=>sign.map(z=>[x,y,z])))
const octa=sign.flatMap(x=>[[x,0,0],[0,x,0],[0,0,x]])
function triple(x,y){return sign.flatMap(a=>sign.flatMap(b=>[[0,x*a,y*b],[y*b,0,x*a],[x*a,y*b,0]]))}
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const minus=(p,q)=>p.map((x,i)=>x-q[i])
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const unit=p=>p.map(x=>x/Math.hypot(...p))
const mean=ps=>[0,1,2].map(j=>ps.reduce((s,p)=>s+p[j],0)/ps.length)
// Zostroj každú opornú rovinu raz. Koplanárne trojice zlúč na celú stenu.
function solid(name,vertices,dual){
 const v=vertices.map(unit), f=[], seen=new Set(),edges=new Map()
 for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)for(let k=j+1;k<v.length;k++){
  let n=unit(cross(minus(v[j],v[i]),minus(v[k],v[i])))
  if(dot(n,v[i])<0)n=n.map(x=>-x)
  let d=v.map(p=>dot(n,p)-dot(n,v[i]))
  if(d.some(x=>x>1e-6))continue
  let face=d.flatMap((x,l)=>Math.abs(x)<1e-6?[l]:[])
  if(face.length<3||seen.has(face.join()))continue
  seen.add(face.join())
  const mid=mean(face.map(l=>v[l])),a=unit(minus(v[i],mid)),b=cross(n,a)
  const angle=l=>Math.atan2(dot(v[l],b),dot(v[l],a))
  face.sort((p,q)=>angle(p)-angle(q))
  face.forEach((p,o)=>{const q=face[(o+1)%face.length];edges.set([p,q].sort().join(','),[p,q])})
  f.push({face,n,mid})
 }
 const sides=f[0].face.length, sum=f.length*(sides-2)*180
 return {name,v,f,e:[...edges.values()],sides,sum,dual,portion:sum/25920}
}
export const solids=[
 solid('Štvorsten',cube.filter(([x,y,z])=>x*y*z===1),0),
 solid('Kocka',cube,2),solid('Osemsten',octa,1),
 solid('Dvadsaťsten',triple(1,phi),4),solid('Dvanásťsten',cube.concat(triple(1/phi,phi)),3)]
export const number=(x,n=2)=>x.toLocaleString('sk-SK',{maximumFractionDigits:n}).replace(/^(\d)(\d{3})(?=,|$)/,'$1\u00a0$2')
export const coord=(index,years=25920)=>({year:years*solids[index].portion,deficit:360*solids[index].v.length-solids[index].sum})

