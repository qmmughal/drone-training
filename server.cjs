const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const lan=process.argv.includes('--lan')
const port=lan?8766:8765
const url='http://127.0.0.1:'+port, file=lan?'.lan-session':'.flight-session'
const addresses=lan?Object.values(require('node:os').networkInterfaces()).flat()
 .filter(i=>!i.internal&&i.family==='IPv4').map(i=>'http://'+i.address+':'+port):[]
const paths={'/flight.mjs':'public/flight.mjs','/':'public/index.html','/game.js':'public/game.js','/style.css':'public/style.css',
 '/three.module.js':'node_modules/three/build/three.module.js','/three.core.js':'node_modules/three/build/three.core.js'}
const action=process.argv[2]
async function run(){
 const alive=await fetch(url+'/health',{signal:AbortSignal.timeout(1500)}).then(r=>r.text()).catch(()=>null)
 const old=alive==='AeroDrill'&&action==='start'&&!(await fetch(url+'/flight.mjs')).ok
 if(action==='stop'||old){
  if(old&&!fs.existsSync(file))throw Error('Stop the old manually started server and try again.')
  if(!fs.existsSync(file)||alive!=='AeroDrill') return console.log('No launcher session running.')
  const r=await fetch(url+'/stop',{method:'POST',body:fs.readFileSync(file,'utf8')})
  if(!r.ok) throw Error('Server belongs to another session.')
  fs.unlinkSync(file)
  if(!old)return
 }
 if(!old&&alive==='AeroDrill')return console.log(url)
 if(action==='start'){
  const token=crypto.randomUUID()
  const proc=require('node:child_process').spawn(process.execPath,[__filename,...(lan?['--lan']:[])],{windowsHide:true,detached:true,stdio:'ignore',env:{...process.env,FLIGHT_TOKEN:token}})
  proc.unref()
  for(let i=0;i<50;i++){
   if(proc.exitCode!==null)break
   await new Promise(r=>setTimeout(r,100))
   if(await fetch(url+'/owner',{signal:AbortSignal.timeout(500)}).then(r=>r.text()).catch(()=>null)===crypto.createHash('sha256').update(token).digest('hex')){
    fs.writeFileSync(file,token)
    return
   }
  }
  throw Error('Could not start. Check port '+port+'.')
 }
 const {race}=await import('./races.mjs')
 const server=http.createServer((req,res)=>{
  if(req.url==='/owner'&&req.socket.remoteAddress==='127.0.0.1'&&process.env.FLIGHT_TOKEN)return res.end(crypto.createHash('sha256').update(process.env.FLIGHT_TOKEN).digest('hex'))
  if(req.url==='/health')return res.end('AeroDrill')
  if(req.url==='/network')return res.end(JSON.stringify(addresses))
  if(req.url==='/race'&&req.method==='POST'){
   if(req.headers['content-type']!=='application/json'||req.headers.origin!=='http://'+req.headers.host)return res.writeHead(403).end()
   let data=''
   req.on('data',b=>{data+=b;if(data.length>1024)req.destroy()}).on('end',()=>{
    try{res.end(JSON.stringify(race(JSON.parse(data))))}
    catch(e){res.writeHead(400).end(JSON.stringify({error:e.message}))}
   })
   return
  }
  if(req.socket.remoteAddress==='127.0.0.1'&&req.url==='/stop'&&req.method==='POST'&&process.env.FLIGHT_TOKEN){
   let data=''
   req.on('data',b=>{data+=b;if(data.length>128)req.destroy()}).on('end',()=>{
    if(data!==process.env.FLIGHT_TOKEN)return res.writeHead(403).end()
    res.end('Stopped')
    server.close()
    server.closeIdleConnections()
   })
   return
  }
  if(!Object.hasOwn(paths,req.url))return res.writeHead(404).end()
  res.setHeader('Content-Type',req.url==='/'?'text/html':req.url.endsWith('css')?'text/css':'text/javascript')
  fs.createReadStream(paths[req.url]).on('error',()=>res.writeHead(500).end()).pipe(res)
 }).listen(port,lan?'0.0.0.0':'127.0.0.1',()=>console.log(url,...addresses))
}
run()
