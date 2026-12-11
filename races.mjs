import {randomBytes,randomInt} from 'node:crypto'
import {aircraft,fly,crossing,landed,route} from './public/flight.mjs'

const rooms=new Map()
const neutral=[0,0,0,0]
const tick=1/90
function advance(room,now){
 for(const p of room.pilots){
  if(now-p.seen>12000&&!p.finish)p.left=true
 }
 room.pilots=room.pilots.filter(p=>!p.left||room.start&&p.finish)
 if(!room.start)return
 const elapsed=(now-room.start)/1000
 while(room.time+tick<=elapsed&&room.time<300){
  room.time+=tick
  for(const p of room.pilots){
   if(p.finish)continue
   const prev=fly(p.ship,now-p.seen<400?p.input:neutral,room.level,room.time,tick)
   if(p.gate<route.length){
    const pass=crossing(p.ship,prev,p.gate)
    if(pass===1){p.gate++;p.miss=0}
    if(pass===-1)p.miss=room.time+2
   }else if(landed(p.ship,prev,-115))p.finish=room.time
   else if(prev.touchdown)p.miss=room.time+2
  }
 }
}
setInterval(()=>{
 const now=performance.now()
 for(const [code,r] of rooms){
  advance(r,now)
  if(!r.pilots.some(p=>now-p.seen<12000)||now-r.created>1200000)rooms.delete(code)
 }
},1000).unref()

export function race(msg,now=performance.now()){
 let {code,action,token}=msg
 if(action==='create'){
  if(rooms.size>=64)throw Error('No rooms available')
  do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
  rooms.set(code,{level:[0,1,2].includes(msg.level)?msg.level:1,created:now,pilots:[],time:0,start:0})
 }
 const r=rooms.get(code)
 if(!r)throw Error('Room unavailable')
 advance(r,now)
 let me=r.pilots.find(p=>p.token===token)
 if(action==='create'||action==='join'){
  if(r.start||r.pilots.length>=4)throw Error('Race started or room full')
  const id=[1,2,3,4].find(n=>!r.pilots.some(p=>p.id===n))
  me={id,token:randomBytes(18).toString('hex'),ship:aircraft(3,[-1.5,1.5,-4.5,4.5][id-1]),input:neutral,gate:0,finish:0,seen:now}
  r.pilots.push(me)
 }
 if(!me)throw Error('Session expired')
 me.seen=now
 if(action==='leave'){
  if(!me.finish)r.pilots.splice(r.pilots.indexOf(me),1)
  return {}
 }
 if(action==='start'&&!r.start&&me===r.pilots[0]&&r.pilots.length>=2)r.start=now+3000
 if(Array.isArray(msg.input)&&msg.input.length===4&&msg.input.every(n=>[-1,0,1].includes(n)))me.input=msg.input
 return {code,id:me.id,token:me.token,level:r.level,host:r.pilots[0].id,
  time:r.start?(now-r.start)/1000:null,done:r.time>=300||r.pilots.every(p=>p.finish),
  pilots:r.pilots.map(({id,ship,gate,finish,miss})=>({id,ship,gate,finish,miss}))}
}
