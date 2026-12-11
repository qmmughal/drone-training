const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const url='http://127.0.0.1:8765', file='.flight-session'
const paths={'/':'public/index.html','/game.js':'public/game.js','/style.css':'public/style.css',
 '/three.module.js':'node_modules/three/build/three.module.js','/three.core.js':'node_modules/three/build/three.core.js'}
const action=process.argv[2]
async function run(){
 const alive=await fetch(url+'/health',{signal:AbortSignal.timeout(1500)}).then(r=>r.text()).catch(()=>null)
 if(action==='stop'){
  if(!fs.existsSync(file)||alive!=='AeroDrill') return console.log('No launcher session running.')
  const r=await fetch(url+'/stop',{method:'POST',body:fs.readFileSync(file,'utf8')})
  if(!r.ok) throw Error('Server belongs to another session.')
  fs.unlinkSync(file)
  return
 }
 if(alive==='AeroDrill')return console.log(url)
 if(action==='start'){
  const token=crypto.randomUUID()
  const proc=require('node:child_process').spawn(process.execPath,[__filename],{windowsHide:true,detached:true,stdio:'ignore',env:{...process.env,FLIGHT_TOKEN:token}})
  proc.unref()
  for(let i=0;i<50;i++){
   await new Promise(r=>setTimeout(r,100))
   if(await fetch(url+'/health').then(r=>r.text()).catch(()=>null)==='AeroDrill'){
    fs.writeFileSync(file,token)
    return
   }
  }
  throw Error('Could not start. Check port 8765.')
 }
 const server=http.createServer((req,res)=>{
  if(req.url==='/health')return res.end('AeroDrill')
  if(req.url==='/stop'&&req.method==='POST'&&process.env.FLIGHT_TOKEN){
   let data=''
   req.on('data',b=>data+=b).on('end',()=>{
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
 }).listen(8765,'127.0.0.1',()=>console.log(url))
}
run()
