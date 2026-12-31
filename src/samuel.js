// DOBROAE · 28 XII 2026. A second hand on a different scale from civil time.
export const anchor=Date.parse('2026-12-28T23:00:00+01:00')
export const period=19000
export const start=anchor+1385000
export const end=anchor+1406000
export const story=[[0,'·','Prvá bodka'],[5,'·   23:23','Čas medzi bodkami'],[7,'·   23:23   ·','Druhá bodka'],[13,'·   23:23   ·','Vracia sa celé čítanie.'],[21,'♾️','Uzavretý 74. obeh']]
const zone='Europe/Bratislava'
const formatter=new Intl.DateTimeFormat('sk-SK',{timeZone:zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
const day=new Intl.DateTimeFormat('sk-SK',{timeZone:zone,day:'numeric',month:'long',year:'numeric'})
export const clockText=t=>formatter.format(t)
export const dateText=t=>day.format(t)
export const mod=n=>((n%period)+period)%period
export function position(t,mirror=true){
 const ms=mod(t-anchor),unit=ms/period,step=Math.floor(unit*32)
 return {ms,theta:unit*2*Math.PI,phase:Math.floor(unit*4),frame:mirror?(step<16?step+1:32-step):Math.max(0,Math.floor(ms/1000)-2),back:mirror&&step>=16}
}
export const frameOffset=(k,mirror,back=false)=>mirror?((back?32-k:k-1)+.5)*period/32:k?(k+2)*1000+500:1500
export function replayEvent(time){return story.filter(([s])=>s*1000<=time-start).at(-1)||story[0]}
export const halfSquare=r=>r*Math.sqrt(Math.PI)/2
