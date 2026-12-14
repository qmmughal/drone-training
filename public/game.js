import * as T from './three.module.js'
const $=id=>document.getElementById(id),pi=Math.PI,V=T.Vector3
const scene=new T.Scene(), cam=new T.PerspectiveCamera(60,1,.06,550)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
function resize(){
 cam.aspect=innerWidth/innerHeight
 cam.updateProjectionMatrix()
 renderer.setSize(innerWidth,innerHeight)
}
resize()
window.onresize=resize
scene.background=new T.Color(0x77c4f4)
scene.fog=new T.FogExp2(0xc2e3ed,.0056)
scene.add(new T.HemisphereLight(0xfffaff,0xbac3d2,1.65))
const sun=new T.DirectionalLight(0xffedd1,2.1)
sun.position.set(-60,90,35)
scene.add(sun)
const flat=new T.MeshStandardMaterial({flatShading:true,roughness:.84})
let seed=12345
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rnd()*a.length)]
const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1),cone=new T.ConeGeometry(1,1,8),tube=new T.CylinderGeometry(1,1,1,16),disc=new T.CircleGeometry(1,32)
const batches=new Map(),obj=new T.Object3D()
function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 obj.position.set(x,y,z)
 obj.rotation.set(rx,ry,rz)
 obj.scale.set(w,h,d)
 obj.updateMatrix()
 if(!batches.has(g))batches.set(g,[])
 batches.get(g).push([obj.matrix.clone(),new T.Color(c)])
}
function flush(parent=scene){
 for(const [g,list] of batches){
  const mesh=new T.InstancedMesh(g,flat,list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  parent.add(mesh)
 }
 batches.clear()
}
const grass=0x91bd55,white=0xfaf8ea,orange=0xff5306,black=0x253144
add(cube,grass,0,-.52,-55,106,1,224)
add(cube,0x35bccc,0,-1.3,0,700,2,700)
for(let i=0;i<80;i++){
 const a=i*2.4,r=145+rnd()*110,x=r*Math.sin(a),z=-55+r*Math.cos(a),h=27+rnd()*58
 const geo=new T.ConeGeometry(1,1,9,5).toNonIndexed(),p=geo.attributes.position,colors=[]
 const shade=pick([0x668398,0x536c89,0x6f8596])
 for(let k=0;k<p.count;k++){
  let y=p.getY(k),u=p.getX(k),v=p.getZ(k)
  p.setXYZ(k,u+.16*y,y+.085*Math.sin(u*14+v*7),v)
  colors.push(...new T.Color(y>.19&&h>52?0xf3faff:shade).toArray())
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}))
 m.scale.set(70,h,65);m.position.set(x,h*.45,z);scene.add(m)
}
for(let i=0;i<100;i++){
 const a=i*2.4,x=Math.sin(a)*153,z=-60+Math.cos(a)*157
 add(rock,pick([0x477e68,0x437566,0x65a364]),x,-5,z,40,13+rnd()*32,36)
 if(i%3===0)for(let j=0;j<8;j++)add(rock,0xffffff,x+j*4,48+Math.sin(i)*15+rnd()*4,z,9,2+rnd()*5,6)
}
function pine(x,z,h){
 add(tube,0x744734,x,h*.19,z,h*.047,h*.38,h*.047)
 for(let k=0;k<3;k++)add(cone,[0x145544,0x1d7050,0x368656][k],x,h*(.42+k*.215),z,h*(.29-k*.045),h*.53,h*(.29-k*.045),0,k*.5)
 add(disc,0x638f41,x+h*.25,.005,z-h*.14,h*.54,h*.22,1,-pi/2,0,.45)
}
for(let i=0;i<450;i++){
 let x=(rnd()-.5)*102,z=48-rnd()*212
 if(Math.abs(x)>22||z>22||z< -136)pine(x,z,3+rnd()*12)
}
for(let i=0;i<7400;i++){
 const x=rnd()*104-52,z=45-rnd()*208
 if(Math.hypot(x,z)<4||Math.hypot(x,z+115)<4)continue
 if(i<360&&Math.abs(x)>17)add(rock,0x88918a,x,0,z,1.5,1.3*rnd(),1.1)
 const s=rnd()*.48
 add(cone,pick([0x679e3b,0x78ad42,0xb0ce51]),x,s*.36,z,s*.24,s,s*.24,0,0,.38)
 if(i%5===0)add(rock,pick([0xffbd24,white]),x,s*.8,z,.075,.065,.075)
 if(i%3===0)add(disc,pick([0x88b74d,0x9bc450]),x,.001,z,.3+rnd()*1.9,.5,1,-pi/2)
}
for(const side of [-1,1]){
 for(let z=14;z>-134;z-=4){
  const x=side*19
  add(cube,0x905933,x,.7,z,.18,1.4,.18)
  for(const y of [.5,1.08])add(cube,0xc28d53,x,y,z-2,.12,.14,4)
  if(z%24===-10){
   add(tube,black,x*.85,3,z,.06,6,.06)
   add(cube,orange,x*.85+side*.65,5,z,1.3,2.2,.06)
   for(const dy of [-.5,.5])add(cube,white,x*.85+side*.65,5+dy,z,1.32,.24,.08)
  }
 }
}
import {aircraft,weather,route,controls,wind,fly,crossing,landed} from './flight.mjs'
function pad(z){
 add(tube,black,0,.03,z,3.6,.12,3.6)
 for(const [r,c,y] of [[3.38,orange,.1],[3.06,black,.11],[2.65,white,.12],[2.49,black,.13]])add(tube,c,0,y,z,r,.01,r)
 for(let x of [-.9,.9])add(cube,white,x,.15,z,.48,.02,3)
 add(cube,white,0,.15,z,1.8,.02,.46)
}
pad(0);pad(-115)
flush()
const gateShadows=new T.Group()
scene.add(gateShadows)
for(const [x,y,z] of route){
 for(let j=0;j<48;j++){
  const a=j*pi/24,h=y+2.65*Math.sin(a)
  add(disc,0x789e45,x+2.65*Math.cos(a)+h*.6,.014,z-h*.38,.33,.11,1,-pi/2,0,Math.atan2(.38*Math.cos(a),-Math.sin(a)+.6*Math.cos(a)))
 }
}
flush(gateShadows)
function part(parent,g,c,x,y,z,w=1,h=1,d=1){
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c}))
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
const gates=route.map(([x,y,z])=>{
 const group=new T.Group()
 scene.add(group);group.position.set(x,y,z)
 const rim=part(group,new T.TorusGeometry(2.65,.155,12,80),orange,0,0,0)
 for(let i=0;i<8;i++)part(group,new T.TorusGeometry(2.65,.162,12,6,.19),white,0,0,0).rotation.z=i*pi/4-.095
 for(const dx of [-1.55,1.55]){
  part(group,tube,black,dx,-y/2-1.05,0,.07,y-2.1,.07)
  part(group,cube,black,dx,-y+.12,0,.55,.24,.8)
 }
 return rim
})
const drone=new T.Group()
scene.add(drone)
const shell=part(drone,rock,white,0,.015,0,.44,.23,.63)
part(drone,rock,black,0,-.084,0,.41,.19,.56)
part(drone,cube,black,0,.01,.53,.51,.18,.08)
const rotors=[]
for(let a of [-1,1]){
 part(drone,cube,black,0,.02,0,1.96,.115,.16).rotation.y=a*.58
 part(drone,cube,orange,a*.21,.199,0,.045,.02,.42).rotation.z=-a*.39
 for(let b of [-1,1]){
  const x=a*.81,z=b*.53
  part(drone,tube,black,x,.05,z,.163,.27,.163)
  part(drone,tube,white,x,.13,z,.17,.085,.17)
  part(drone,tube,black,x,.23,z,.071,.15,.071)
  const rotor=part(drone,tube,black,x,.24,z,.55,.009,.55)
  rotor.material.transparent=true;rotor.material.opacity=.17
  const blade=part(drone,cube,black,x,.244,z,1.09,.012,.086)
  blade.material.transparent=true;blade.material.opacity=.56;rotors.push(blade)
  part(drone,cube,black,a*.32,-.22,z*.52,.062,.33,.07).rotation.z=a*.4
 }
 part(drone,cube,black,a*.38,-.37,0,.09,.055,.78)
 const led=part(drone,cube,0x14ffaf,a*.134,0,.578,.17,.045,.016)
 led.material.emissive.setHex(0x00ff80)
}
const shadow=part(scene,disc,0x172b35,0,.18,0,1.23,.73,1)
shadow.rotation.x=-pi/2;shadow.material.transparent=true;shadow.material.opacity=.31

const modes=['Gate circuit','Hover practice','Free flight'],pos=new V(),vel=new V(),keys=new Set()
const pointers=new Map()
const held={has:code=>keys.has(code)||[...pointers.values()].includes(code)}
function releaseControls(){keys.clear();pointers.clear()}
for(const button of document.querySelectorAll('[data-key]')){
 button.onpointerdown=e=>{
  if(e.button!==0||$('panel').open)return
  e.preventDefault()
  button.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,button.dataset.key)
  active=true
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>pointers.delete(e.pointerId)
 button.oncontextmenu=e=>e.preventDefault()
}
$('restart').onclick=()=>{if(!session)reset()}
let yaw,mode,index,time,active,hold,fpv=false,ctx,muted=true,motor,notice,until,finished
const clamp=T.MathUtils.clamp
let session=null,network=[],ship=aircraft(),level=1
const rivals=new Map()
const pilotColors=['','#14cdf5','#f87cce','#ffd24e','#81ff71']
const hosted=!['8765','8766'].includes(location.port)
let connecting
if(hosted)$('race').textContent='Race'
else fetch('/network').then(r=>r.json()).then(a=>network=a).catch(()=>{})
function windMenu(){
 if(session)return
 menu('Wind conditions','Changing wind restarts your exercise. The host sets the wind for all racers.',[
  ...['Calm - still air','Breeze - light drift','Gusts - shifting wind'].map((s,i)=>[s,()=>{level=i;reset()}]),['Cancel',resume]])
}
$('weather').onclick=windMenu
$('race').onclick=()=>session?raceMenu():raceSetup()
function raceSetup(error='',invite=''){
 const info=hosted?'Online for 2-4 pilots. Share a link or enter a code. The host keeps this tab open.\n\nPeerJS connects players directly. Other players may see your IP address.':'Race through seven gates and land on H. Two to four pilots.'
 menu(hosted?'Online race':'Multiplayer race',error||info+'\n\nHost wind: '+weather[level]+'.',[
 ['Create room',()=>enter('create')],['Join with code',()=>enter('join')],['Back',resume]])
 const field=document.createElement('input')
 field.placeholder='Six-digit room code';field.maxLength=6;field.inputMode='numeric';field.id='code'
 field.value=invite
 field.onkeydown=e=>{if(e.key==='Enter')enter('join')}
 $('choices').children[1].before(field)
}
async function send(data){
 const response=await fetch('/race',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(3500)})
 const state=await response.json()
 if(state.error)throw Error(state.error)
 return state
}
async function enter(action){
 const code=$('code').value.trim()
 if(action==='join'&&!/^\d{6}$/.test(code))return $('detail').textContent='Enter the six digits shown on the host screen.'
 const attempt=new AbortController()
 connecting=attempt
 menu('Connecting','Opening room...', [['Cancel',()=>{attempt.abort();resume()}]])
 try{
  const online=hosted?await (await import('./online.mjs')).connect({action,code,level},attempt.signal):null
  const data=online?online.data:await send({action,code,level})
  if(attempt.signal.aborted||!$('panel').open){online?.close();return}
  reset(0)
  session={online,code:data.code,token:data.token,id:data.id,stage:'lobby',next:'poll',oldLevel:level}
  level=data.level
  $('course').textContent='Race / P'+data.id
  $('race').textContent='Leave'
  $('weather').disabled=true
  updateRace(data)
  poll(session)
 }catch(e){if(!attempt.signal.aborted)raceSetup(e.message,code)}
 finally{if(connecting===attempt)connecting=null}
}
function leave(message){
 const s=session
 if(!s)return
 session=null
 if(s.online)s.online.close()
 else send({action:'leave',code:s.code,token:s.token}).catch(()=>{})
 level=s.oldLevel
 for(const {model} of rivals.values()){
  scene.remove(model)
  model.userData.tag.remove()
  model.children.forEach(m=>m.material.dispose())
 }
 rivals.clear()
 $('standings').hidden=true
 $('bindings').lastElementChild.hidden=false
 $('weather').disabled=false
 $('race').textContent='Race'
 reset(0)
 if(message)raceSetup(message)
}
function raceMenu(){
 if(session.stage==='lobby'||session.stage==='results')return
 menu('Leave race?','The race continues while this menu is open.',[['Keep flying',resume],['Leave race',()=>leave()]])
}
async function poll(s){
 if(session!==s)return
 const action=s.next;s.next='poll'
 try{
  const request={action,code:s.code,token:s.token,input:controls(held)}
  const data=s.online?s.online.poll(request):await send(request)
  if(session!==s)return
  updateRace(data)
  if(s.stage==='results')return
  setTimeout(()=>poll(s),s.stage==='lobby'?180:s.stage==='results'?500:32)
 }catch(e){if(session===s)leave('Disconnected. '+e.message)}
}
function updateRace(data){
 const s=session,me=data.pilots.find(p=>p.id===s.id)
 const sorted=data.pilots.slice().sort((a,b)=>(a.finish||Infinity)-(b.finish||Infinity)||b.gate-a.gate||a.ship.z-b.ship.z)
 const board=sorted.map((p,i)=>(i+1)+'.  P'+p.id+(p.id===s.id?' (you)':'')+'   '+(p.finish?p.finish.toFixed(2)+' s':data.done?'DNF':p.gate+' / 7')).join('\n')
 if(data.time===null){
  const host=data.host===s.id
  if(s.host!==host){
   s.host=host
   const options=[['Leave room',()=>leave()]]
   if(s.online)options.unshift(['Copy invite link',async()=>{
    const link=location.origin+location.pathname+'#room='+s.code
    const button=[...$('choices').children].find(b=>b.textContent.includes('invite'))
    try{await navigator.clipboard.writeText(link);button.textContent='Copied invite link'}
    catch{window.prompt('Copy this link',link)}
   }])
   if(host)options.unshift(['Start race',()=>{s.next='start'}])
   menu('Room '+s.code,'',options)
  }
  if(host)$('choices').firstChild.disabled=data.pilots.length<2
  const directions=s.online?'Share the invite link or six-digit code. Keep this tab open until everyone finishes.':network.length?'Share this address and code on your LAN:\n'+network.join('\n'):'Same computer only. Open another browser window at '+location.origin+' or use Start LAN Race.cmd for other devices.'
  $('detail').textContent='You are P'+s.id+'   /   '+weather[level]+'\n'+data.pilots.map(p=>'P'+p.id).join('  +  ')+'   ('+data.pilots.length+'/4)\n\n'+directions+'\n\n'+(host?(data.pilots.length<2?'Two pilots required.':'Ready to start.'):'Waiting for the host to start.')
  return
 }
 if(s.stage==='lobby'){
  $('panel').close();s.stage='flying';releaseControls()
  ship={...me.ship};sync()
 }
 if(s.stage==='results')return
 s.countdown=data.time<0?Math.ceil(-data.time):data.time<.7?'GO!':''
 time=me.finish||Math.max(0,data.time)
 s.goal=me.ship
 $('bindings').lastElementChild.hidden=true
 if(index<me.gate)beep(620)
 while(index<me.gate)gates[index++].material.color.set(0x00bc82)
 until=me.miss||0;notice=index<7?'Missed gate - back up and realign':'Lift off and retry landing'
 $('standings').hidden=false;$('standings').textContent=board
 for(const p of data.pilots){
  if(p.id===s.id)continue
  if(!rivals.has(p.id)){
   const model=drone.clone()
   model.position.copy(p.ship)
   const tint=pilotColors[p.id]
   const tag=document.createElement('div')
   tag.className='pilot';tag.style.borderColor=tint;tag.textContent='P'+p.id
   tag.hidden=true;document.body.append(tag)
   model.userData.tag=tag
   model.children.forEach(m=>{
    m.material=m.material.clone()
    m.material.color.lerp(new T.Color(tint),.72)
    m.material.transparent=true;m.material.opacity*=.75
   })
   scene.add(model);rivals.set(p.id,{model})
  }
  rivals.get(p.id).goal=p.ship
 }
 for(const [id,r] of rivals)r.model.visible=data.pilots.some(p=>p.id===id)
 s.finish=me.finish
 if(data.done){
  s.stage='results';releaseControls()
  menu(sorted[0].finish?'P'+sorted[0].id+' wins!':'Time expired',board,[['New room',()=>{leave();raceSetup()}],['Solo flight',()=>leave()]])
 }
}
function interpolate(dt){
 const a=1-Math.exp(-22*dt)
 const goal=session.goal
 if(!goal)return
 for(const k in ship)ship[k]+=(goal[k]-ship[k])*a
 sync()
 for(const {model,goal:g} of rivals.values()){
  model.position.lerp(g,a)
  model.rotation.set(g.pitch,g.yaw,g.roll,'YXZ')
  rotors.forEach(r=>model.children[drone.children.indexOf(r)].rotation.y=r.rotation.y)
 }
}
function sync(){
 pos.copy(ship);vel.set(ship.vx,ship.vy,ship.vz);yaw=ship.yaw
}
function beep(freq){
 if(muted)return
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=freq;o.connect(g).connect(ctx.destination)
 g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.26)
 o.start();o.stop(ctx.currentTime+.27)
}
$('sound').onclick=()=>{
 if(!ctx){
  ctx=new AudioContext()
  motor=ctx.createOscillator()
  const gain=ctx.createGain();gain.gain.value=.023
  motor.type='triangle';motor.connect(gain).connect(ctx.destination);motor.start()
 }
 muted=!muted
 $('waves').setAttribute('d',muted?'M16 10l5 5m0-5l-5 5':'M16 8q4 4 0 8M19 5q7 7 0 14')
 if(muted)ctx.suspend()
 else ctx.resume()
}
function reset(n=mode){
 mode=n;index=time=hold=yaw=until=0;active=finished=false
 ship=aircraft(mode===1?.55:3);sync();releaseControls()
 $('course').textContent=modes[mode]
 gateShadows.visible=n===0
 gates.forEach((g,i)=>{g.parent.visible=!mode;g.material.color.set(i?0xff7431:orange)})
 $('progress').innerHTML='<div></div>'.repeat(mode===0?7:mode===1?5:0)
 $('panel').close()
}
const format=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')
function menu(title,detail,options){
 releaseControls()
 $('title').textContent=title;$('detail').textContent=detail
 $('choices').replaceChildren()
 for(const [label,fn] of options){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;$('choices').append(b)
 }
 $('panel').showModal()
}
function courses(){
 if(session)return raceMenu()
 menu('Choose training','Selecting an exercise starts a new flight.',[...modes.map((m,i)=>[m,()=>reset(i)]),['Cancel',resume]])
}
function resume(){if(!finished)$('panel').close();else complete()}
function pause(){
 if(session)return raceMenu()
 if(!$('panel').open)menu('Flight paused','Release movement keys to brake and hold altitude. Press C to switch cameras.',[['Resume',resume],['Restart',()=>reset()],['Choose training',courses]])
}
function complete(){
 finished=true;beep(920)
 const key='ad-v2-'+mode+'-'+level
 let best=time
 try{best=Math.min(time,Number(localStorage.getItem(key))||Infinity);localStorage.setItem(key,best)}catch{}
 menu(mode?'Hover complete':'Circuit complete','Soft landing! Time '+time.toFixed(1)+' s  /  Personal best '+best.toFixed(1)+' s',[['Fly again',()=>reset()],['Choose training',courses]])
}
$('choose').onclick=courses;$('pause').onclick=pause
$('panel').oncancel=e=>{e.preventDefault();connecting?.abort();if(!session||session.stage==='flying')resume()}
$('help').onclick=()=>{const b=$('bindings');b.hidden=!b.hidden;$('help').lastElementChild.style.transform=b.hidden?'rotate(180deg)':''}
$('camera').onclick=()=>{$('view').textContent=(fpv=!fpv)?'FPV':'Chase'}
window.onblur=()=>{releaseControls();if(active)pause()}
window.onkeydown=e=>{
 if($('panel').open)return
 if(e.code==='Escape'){e.preventDefault();pause()}
 if(!session&&e.code==='KeyR')reset()
 if(e.code==='KeyC'&&!e.repeat)$('camera').click()
 if(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft'].includes(e.code)){
  e.preventDefault();keys.add(e.code);active=true
 }
}
window.onkeyup=e=>keys.delete(e.code)
function target(){
 return new V(...(mode===2?[0,0,0]:mode===1?[0,index?0:3,0]:route[index]||[0,0,-115]))
}
function tip(s){notice=s;until=time+2}
function step(dt){
 if(session)return interpolate(dt)
 if(!active||$('panel').open)return
 time+=dt
 const prev=fly(ship,controls(held),level,time,dt,mode===2?46:16)
 sync()
 if(prev.boundary)tip('Training boundary')
 const t=target()
 if(!mode&&index<route.length){
  const pass=crossing(ship,prev,index)
  if(pass===1){
   gates[index++].material.color.set(0x00bc82);beep(510+index*40);until=0
  }else if(pass===-1)tip('Missed gate - back up and realign')
 }else if(mode===1&&!index){
  hold=pos.distanceTo(t)<.55?hold+dt:0
  if(hold>=5){index++;beep(740)}
 }else if(mode!==2&&pos.y<=.55){
  if(landed(ship,prev,t.z))complete()
  else if(prev.touchdown)tip('Lift off and descend slowly over H')
 }
}
const dirs=['N','NE','E','SE','S','SW','W','NW']
$('tape').innerHTML=dirs.map(s=>'<span>'+s+'</span>').join('')
function display(){
 const bearing=((Math.round(-yaw*180/pi)%360)+360)%360
 $('degrees').textContent=String(bearing).padStart(3,'0')+'\u00b0'
 Array.from($('tape').children).forEach((el,i)=>el.style.left=150+2*((i*45-bearing+540)%360-180)+'px')
 const t=target(),distance=pos.distanceTo(t),landing=mode===0?index===7:mode===1&&index
 $('alt').textContent=pos.y.toFixed(1);$('speed').textContent=vel.length().toFixed(1);$('dist').textContent=Math.round(distance)
 $('objective').textContent=mode===2?'Explore the valley':landing?'Land gently on the H':mode?'Hold at 3 m over H for 5 s':'Fly through gate '+(index+1)
 $('count').textContent=mode===2?'Home pad':mode?Math.min(5,hold).toFixed(1)+' / 5 s':index+' / 7 gates'
 $('timer').textContent=format(time)
 Array.from($('progress').children).forEach((e,i)=>e.className=i<(mode?Math.floor(hold):index)?'done':'')
 $('hint').textContent=time<until?notice:landing?'Brake over H, then hold \u2193':mode===1?'Use \u2191 and \u2193 to reach 3 m':''
 if(time>=until&&(landing||mode===1)){
  const offset=t.clone().sub(pos).applyAxisAngle(new V(0,1,0),-yaw)
  const gap=Math.hypot(offset.x,offset.z)
  const dir=Math.abs(offset.x)>Math.abs(offset.z)?(offset.x>0?'D':'A'):(offset.z>0?'S':'W')
  if(gap>(landing?2.1:.5))$('hint').textContent='Pad '+gap.toFixed(1)+' m away - tap '+dir
  else if(landing)$('hint').textContent=Math.hypot(vel.x,vel.z)>=1.2?'Brake before descending':'Over pad - hold Down to land'
 }
 const [wx,,wz]=wind(level,time)
 const angle=Math.atan2(wx,-wz)+yaw
 $('arrow').style.transform='rotate('+angle+'rad)'
 $('wind').textContent=weather[level]+' '+Math.hypot(wx,wz).toFixed(1)+' m/s'
 if(session){
  if(session.countdown)$('hint').textContent=session.countdown
  if(session.finish)$('hint').textContent='Finished in '+session.finish.toFixed(2)+' s - waiting for other pilots'
  $('timer').textContent=format(Math.max(0,300-time))
 }
 const m=$('marker')
 m.hidden=landing&&Math.hypot(pos.x-t.x,pos.z-t.z)<3||mode===1||mode===2&&distance<6
 const local=cam.worldToLocal(t.clone())
 const point=t.clone();point.y+=landing||mode===2?1:3.18
 point.project(cam)
 const behind=local.z>=0
 const side=behind?Math.sign(local.x||1)*2:point.x
 m.style.left=clamp((side+1)*innerWidth/2,64,innerWidth-64)+'px'
 m.style.top=clamp((1-point.y)*innerHeight/2-38,86,innerHeight-76)+'px'
 m.textContent=(side<-.85?'\u25c0 ':'')+(landing||mode===2?'H':String(index+1).padStart(2,'0'))+'  \u00b7  '+Math.round(distance)+' m'+(side>.85?' \u25b6':'')
}
let last=performance.now(),hud=0
function frame(now){
 let dt=Math.min(.1,(now-last)/1000);last=now
 while(dt>0){step(Math.min(dt,1/90));dt-=1/90}
 drone.position.copy(pos)
 drone.rotation.set(ship.pitch,yaw,ship.roll,'YXZ')
 drone.visible=!fpv
 rotors.forEach((r,i)=>r.rotation.y=now*.052*(i%2?1:-1))
 shadow.position.set(pos.x,.18,pos.z)
 if(motor)motor.frequency.value=$('panel').open?0:83+vel.length()*8
 cam.position.set(0,fpv?.04:2,fpv?0:5.6).applyAxisAngle(new V(0,1,0),yaw).add(pos)
 cam.rotation.set(fpv?-.06+ship.pitch*.35:-.18,yaw,fpv?ship.roll*.45:0,'YXZ')
 cam.updateMatrixWorld()
 for(const {model} of rivals.values()){
  const tag=model.userData.tag
  const marker=model.position.clone()
  marker.y+=.9
  marker.project(cam)
  tag.hidden=!model.visible||marker.z<0||marker.z>1||Math.abs(marker.x)>1||Math.abs(marker.y)>1
  tag.style.left=(marker.x+1)*innerWidth/2+'px'
  tag.style.top=(1-marker.y)*innerHeight/2+'px'
 }
 if(now>=hud){display();hud=now+40}
 renderer.render(scene,cam)
 requestAnimationFrame(frame)
}
reset(0);requestAnimationFrame(frame)
if(hosted&&/^#room=\d{6}$/.test(location.hash)){
 raceSetup('',location.hash.slice(6))
 history.replaceState(null,'',location.pathname+location.search)
}
