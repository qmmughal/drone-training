import './peerjs.min.js'
import {createEngine} from './race-engine.mjs'

// PeerJS Cloud introduces browsers. Only the host simulates the race.
// A connection owns exactly one pilot. Guests only submit control axes.
const prefix='aerodrill-v1-'
const roomId=code=>prefix+code
const failure='Could not connect. Check your network and try again.'
const expired='The host left or the connection was lost.'
const errors={
 'peer-unavailable':'Room not found. Check the code and ask the host to keep the game open.',
 'unavailable-id':'This code is in use. Create a new room.',
 'browser-incompatible':'This browser does not support WebRTC.'
}

export function connect({action,code,level},signal){
 const hosting=action==='create'
 const engine=hosting?createEngine():null
 const host=hosting?engine.race({action,level}):null
 if(hosting)code=host.code
 const peer=new window.Peer(hosting?roomId(code):'pilot-'+crypto.randomUUID())
 const guests=new Map()
 let channel,latest,received,problem,closed=false
 const stop=()=>{
  if(closed)return
  closed=true
  peer.destroy()
 }
 const request=(pilot,action,input)=>engine.race({code,token:pilot.token,action,input})
 function transmit(conn,state){
  if(!conn.open||conn.bufferSize>4)return
  const {token,...snapshot}=state
  conn.send(snapshot)
 }
 function drop(conn){
  const pilot=guests.get(conn)
  guests.delete(conn)
  if(pilot)try{request(pilot,'leave')}catch{}
 }
 function welcome(conn){
  if(!hosting){conn.close();return}
  conn.on('close',()=>drop(conn))
  conn.on('error',()=>drop(conn))
  conn.on('open',()=>{
   try{
    const pilot=engine.race({action:'join',code})
    guests.set(conn,pilot)
    transmit(conn,pilot)
   }catch(e){
    conn.send({error:e.message})
    setTimeout(()=>conn.close(),800)
   }
  })
  conn.on('data',msg=>{
   const pilot=guests.get(conn)
   if(!pilot)return
   if(msg?.leave){drop(conn);return}
   try{transmit(conn,request(pilot,'poll',msg?.input))}
   catch{drop(conn);conn.close()}
  })
 }
 function poll({action,input}){
  if(problem)throw Error(problem)
  if(hosting){
   const state=request(host,action,input)
   for(const [conn,pilot] of guests){
    if(!state.pilots.some(p=>p.id===pilot.id)){
     drop(conn);conn.close()
    }else if(state.done)transmit(conn,{...state,id:pilot.id})
   }
   return state
  }
  if(!channel.open||performance.now()-received>12000)throw Error(expired)
  if(channel.bufferSize<4)channel.send({input})
  return latest
 }
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>fail(failure),18000)
  function fail(message){
   problem=message
   clearTimeout(timeout)
   stop()
   reject(Error(message))
  }
  function ready(data){
   clearTimeout(timeout)
   signal.removeEventListener('abort',cancel)
   resolve({data,poll,close(){
    if(channel?.open)channel.send({leave:true})
    stop()
   }})
  }
  const cancel=()=>fail('Cancelled')
  if(signal.aborted)return cancel()
  signal.addEventListener('abort',cancel,{once:true})
  peer.on('connection',welcome)
  peer.on('error',e=>{
   if(closed)return
   if(hosting&&e.type==='peer-unavailable')return
   fail(errors[e.type]||failure)
  })
  peer.on('open',()=>{
   if(hosting)return ready(host)
   channel=peer.connect(roomId(code),{serialization:'json',reliable:true})
   channel.on('error',()=>fail(expired))
   channel.on('close',()=>{if(!closed&&!latest?.done)fail(expired)})
   channel.on('data',data=>{
    if(data.error)return fail(data.error)
    if(!Array.isArray(data.pilots)||data.pilots.length>4||data.code!==code)return fail(failure)
    received=performance.now()
    if(!latest)ready(data)
    latest=data
   })
  })
 })
}
