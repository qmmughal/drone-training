import test from 'node:test'
import assert from 'node:assert/strict'
import {aircraft,fly,wind,route,crossing,landed,controls} from './public/flight.mjs'
test('arrow strafing works with keyboard aliases and opposite inputs cancel',()=>{
 const read=(...keys)=>controls(new Set(keys))
 assert.deepEqual(read('ArrowLeft','ArrowUp'),[-1,0,0,1])
 assert.deepEqual(read('ArrowRight','KeyD','KeyW'),[1,-1,0,0])
 assert.deepEqual(read('ArrowRight','KeyA'),[0,0,0,0])
})
import {race} from './races.mjs'

test('wind creates drift and controls bank before braking',()=>{
 const p=aircraft(),still=aircraft()
 for(let i=0;i<450;i++){
  fly(p,[0,0,0,0],1,i/90,1/90)
  fly(still,[0,0,0,0],0,i/90,1/90)
 }
 assert.equal(still.x,0)
 assert.equal(still.y,3)
 assert.ok(p.x>.3)
 assert.notDeepEqual(wind(2,0),wind(2,1))
 for(let i=0;i<90;i++)fly(p,[1,0,0,0],0,0,1/90)
 assert.ok(p.roll<0&&p.vx>2)
 const start=p.x
 for(let i=0;i<270;i++)fly(p,[0,0,0,0],0,0,1/90)
 assert.ok(p.x>start+1&&Math.abs(p.vx)<.1)
})
test('missed gate and unsafe touchdown do not count',()=>{
 assert.equal(crossing({x:4,y:3,z:-17},{oldX:4,oldY:3,oldZ:-15},0),-1)
 assert.equal(landed(aircraft(),{touchdown:true,impact:2},0),false)
})
test('host starts a shared race and both pilots complete it with control inputs',()=>{
 let now=performance.now()
 const a=race({action:'create',level:1},now)
 const b=race({action:'join',code:a.code},now)
 const send=(p,action,input)=>race({code:a.code,token:p.token,action,input},now)
 assert.equal(send(b,'start').time,null)
 assert.equal(send(a,'start').time,-3)
 assert.throws(()=>race({action:'join',code:a.code},now))
 let state=a
 const axis=n=>Math.abs(n)<.32?0:Math.sign(n)
 for(let i=0;i<1800;i++){
  now+=50
  for(const pilot of [a,b]){
   const player=state.pilots.find(p=>p.id===pilot.id)
   const p=player.ship
   const [x,y,z]=route[player.gate]||[0,3,-115]
   const landing=player.gate===7&&Math.hypot(p.x,p.z-z)<1.5
   const input=[axis(x-p.x-.42*p.vx),player.gate===7?axis(z-p.z-.48*p.vz):-1,0,landing?-1:axis(y-p.y-.24*p.vy)]
   state=send(pilot,'poll',input)
  }
  if(state.done)break
 }
 assert.ok(state.done,JSON.stringify(state.pilots))
 assert.ok(state.pilots.every(p=>p.gate===7&&p.finish>10))
})
test('room enforces capacity and transfers host on departure',()=>{
 const a=race({action:'create'})
 const join=()=>race({action:'join',code:a.code})
 const b=join();join();join()
 assert.throws(join)
 race({action:'leave',code:a.code,token:a.token})
 assert.equal(race({code:a.code,token:b.token}).host,b.id)
})
test('calm hover lasts five seconds and assisted descent lands softly',()=>{
 const p=aircraft(.55)
 let held=0,success=false
 for(let i=0;i<1000;i++){
  const lift=i<66?1:i<620?0:-1
  const prev=fly(p,[0,0,0,lift],0,i/90,1/90)
  if(Math.abs(p.y-3)<.55)held++
  if(landed(p,prev,0))success=true
 }
 assert.ok(held>=450)
 assert.ok(success)
})
test('lost connection removes a pilot and the race stops at five minutes',()=>{
 let now=performance.now()
 const a=race({action:'create',level:2},now)
 race({action:'join',code:a.code},now)
 const ask=action=>race({action,code:a.code,token:a.token},now)
 ask('start')
 for(let i=0;i<31;i++){
  now+=10000
  const r=ask('poll')
  if(i>0)assert.equal(r.pilots.length,1)
  assert.equal(r.done,i===30)
 }
})

