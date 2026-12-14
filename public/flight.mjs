export const route=[[0,3,-16],[5,4,-31],[10,5,-46],[4,4,-61],[-5,3,-76],[-9,4,-91],[0,3,-105]]
export const weather=['Calm','Breeze','Gusts']
export const floor=.55
export function aircraft(y=3,x=0){
 return {x,y,z:0,vx:0,vy:0,vz:0,yaw:0,spin:0,pitch:0,roll:0,thrust:9.81}
}
export function controls(keys){
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 return [Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),
  axis('KeyS','KeyW'),axis('KeyQ','KeyE'),
  Number(keys.has('ArrowUp')||keys.has('Space'))-Number(keys.has('ArrowDown')||keys.has('ShiftLeft'))]
}
const {sin,cos,hypot,min,max}=Math
const limit=(x,m)=>max(-m,min(m,x))
export function wind(level,t){
 if(!level)return [0,0,0]
 const gust=level===2?1:0
 const speed=2.6+.65*sin(.8*t)+gust*(2.4+2.1*sin(1.7*t)+1.1*sin(.43*t))
 const direction=.18+.5*sin(.33*t)+gust*1.15*sin(.71*t)
 return [speed*cos(direction),gust*.65*sin(2*t),speed*sin(direction)]
}
// SI units, +Y up. A velocity controller commands body tilt and
// collective thrust. Drag depends on airspeed, not ground speed.
export function fly(p,[side,forward,turn,lift],level,time,dt,bounds=16){
 const g=9.81
 const follow=(from,to,rate)=>from+(to-from)*(1-Math.exp(-rate*dt))
 p.spin=follow(p.spin,turn*1.55,7)
 p.yaw+=p.spin*dt
 const c=cos(p.yaw),s=sin(p.yaw),scale=9/max(1,hypot(side,forward))
 const lateral=side*scale-(p.vx*c-p.vz*s)
 const longitudinal=forward*scale-(p.vz*c+p.vx*s)
 const gain=min(2.9,7.8/max(.01,hypot(lateral,longitudinal)))
 p.pitch=follow(p.pitch,Math.atan2(longitudinal*gain,g),9)
 p.roll=follow(p.roll,-Math.atan2(lateral*gain,g),9)
 const vertical=cos(p.pitch)*cos(p.roll)
 const climb=lift>0?3.4*lift:lift*(p.y<1.6?1:2.2)
 p.thrust=follow(p.thrust,min(18,max(0,(g+4*(climb-p.vy))/vertical)),15)
 const [wx,wy,wz]=wind(level,time)
 const drag=.09+.037*hypot(p.vx-wx,p.vy-wy,p.vz-wz)
 const ax=-sin(p.roll)*p.thrust,az=sin(p.pitch)*cos(p.roll)*p.thrust
 p.vx+=(ax*c+az*s-drag*(p.vx-wx))*dt
 p.vz+=(az*c-ax*s-drag*(p.vz-wz))*dt
 p.vy+=(p.thrust*vertical-g-drag*(p.vy-wy))*dt
 const oldX=p.x,oldY=p.y,oldZ=p.z
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
 const boundary=Math.abs(p.x)>bounds||p.y>25||p.z>16||p.z< -130
 if(Math.abs(p.x)>bounds){p.x=limit(p.x,bounds);p.vx=0}
 if(p.z>16||p.z< -130){p.z=max(-130,min(16,p.z));p.vz=0}
 if(p.y>25){p.y=25;p.vy=0}
 const touchdown=oldY>floor&&p.y<=floor,impact=-p.vy
 if(p.y<=floor){
  p.y=floor;p.vy=0
  p.vx*=Math.exp(-8*dt);p.vz*=Math.exp(-8*dt)
 }
 return {oldX,oldY,oldZ,boundary,touchdown,impact}
}
export function crossing(p,prev,index){
 const [x,y,z]=route[index]
 if((prev.oldZ-z)*(p.z-z)>0||prev.oldZ===p.z)return 0
 const f=(z-prev.oldZ)/(p.z-prev.oldZ)
 return hypot(prev.oldX+f*(p.x-prev.oldX)-x,prev.oldY+f*(p.y-prev.oldY)-y)<2.24?1:-1
}
export function landed(p,prev,z){
 return prev.touchdown&&prev.impact<1.65&&hypot(p.x,p.z-z)<2.5&&hypot(p.vx,p.vz)<1.2
}
