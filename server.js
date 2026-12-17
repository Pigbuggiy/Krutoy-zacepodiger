const express=require('express'),app=express(),server=require('http').createServer(app),{WebSocketServer}=require('ws'),rooms=new Map()
app.get('/',(_,res)=>res.sendFile(__dirname+'/index.html'))
app.use('/assets',express.static(__dirname+'/assets'))
const net=new WebSocketServer({server,maxPayload:2048})
net.on('connection',(ws,req)=>{
 const code=new URL(req.url,'http://localhost').searchParams.get('room')||'01'
 if(!/^[a-z0-9_-]{1,24}$/i.test(code)||(!rooms.has(code)&&rooms.size>=128))return ws.close()
 if(!rooms.has(code))rooms.set(code,{people:new Set(),trips:[null,null],state:{seed:Math.floor(Math.random()*1e8),open:{},taken:{},drops:{}}})
 const {people,state,trips}=rooms.get(code)
 if(people.size>=16)return ws.close()
 const id=require('crypto').randomUUID(),send=o=>ws.send(JSON.stringify(o)),cast=o=>{for(let p of people)if(p!==ws)p.send(JSON.stringify(o))}
 people.add(ws);send({state,id,now:Date.now(),trips})
 let n=0,stamp=Date.now()
 ws.on('message',data=>{
 if(Date.now()-stamp>1000){n=0;stamp=Date.now()}
 if(++n>80)return ws.close()
 try{
 const {pose,key,action,item,city,service,kind}=JSON.parse(data)
 if(action==='train'&&[0,1].includes(city)&&[0,1,2,3,4].includes(service)&&[0,1,2,3].includes(kind)){
  const now=Date.now()
  if(!trips[city]||now-trips[city].start>=34000)trips[city]={service,start:now}
  const trip=trips[city]
  send({trip,city,kind,board:now-trip.start<1550,now})
  cast({trip,city,now})
  return
 }
 if(Array.isArray(pose)&&pose.length===7&&pose.every(v=>Number.isFinite(v)&&Math.abs(v)<10000))return cast({id,pose})
 if(typeof key!=='string'||!/^([0-9]+-){1,3}[0-9]+$/.test(key)||key.length>48)return
 if(action==='open'&&!state.open[key]&&Object.keys(state.open).length<1000)state.open[key]=1
 else if(action==='drop'&&Array.isArray(item)&&item.length===6&&item.every(v=>Number.isFinite(v)&&Math.abs(v)<10000)&&Number.isInteger(item[0])&&item[0]>=0&&item[0]<14&&!state.drops[key]&&Object.keys(state.drops).length<300)state.drops[key]=item
 else if(action==='take'&&!state.taken[key]&&Object.keys(state.taken).length<5000){state.taken[key]=1;delete state.drops[key]}
 else return send({denied:key})
 let event={id,key,action,item};send(event);cast(event)
 }catch{}
 })
 ws.on('close',()=>{people.delete(ws);cast({gone:id})})
})
server.listen(process.env.PORT||3000,()=>console.log('http://localhost:'+server.address().port))
