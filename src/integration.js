// Public score, not a reconstruction of received messages.
export const notation = '!dobro:)(8zlo8)'
export const earlier = 'dobro:)(:)'
export const selection = 'dobro:)(:'
export const core = '8zlo8'
export const duration = 4047
export const instants = ['1:11','1:18']
export const arrived = ['01:18:37,299','01:18:41,346']
const minute = s => { const [h,m]=s.split(':').map(Number); return 60*h+m }
export const steps = minute(instants[1])-minute(instants[0])
export const letters = Array.from(notation)
export const mirror = (position, length) => length - 1 - position
export const positions = Array.from({length:steps+1},(_,i) => {
  const second=mirror(i,letters.length)
  return i===second ? [i] : [i,second]
})
export function plane(i, separation) {
  // Parallel orthographic projection: eight disks at equal depths.
  const yaw=separation*1.12, angle=-.23*separation
  const x=Math.cos(angle), y=Math.sin(angle)
  const d=(i-steps/2)*Math.sin(yaw)*83
  return [x*Math.cos(yaw),y*Math.cos(yaw),-y,x,d*x,d*y]
}
