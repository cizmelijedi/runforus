// Capture the actual UI and WebGL view with scripted inputs and cuts between locations.
const {launch}=require('./qa.cjs'),fs=require('fs'),cp=require('child_process'),{once}=require('events'),assert=require('assert/strict')
const base='release/Prop-Panic-Phase-12'
async function record(stills=false){
 const b=await launch(),fps=12
 let pipe
 try{
 const p=await b.newPage({viewport:{width:960,height:450},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await require('./demo.cjs')(p,'Light')
 await p.goto('file://'+process.cwd()+'/'+base+'.html')
 await p.waitForFunction(()=>window.playtest,null,{timeout:90000})
 await p.evaluate(()=>{window.h=playtest;let state=12;Math.random=()=>((state=state*16807%2147483647)/2147483647);document.getElementById('skip').click()})
 const session=await p.context().newCDPSession(p)
 const shot=async()=>Buffer.from((await session.send('Page.captureScreenshot',{format:'jpeg',quality:stills?98:92,optimizeForSpeed:true})).data,'base64')
 fs.mkdirSync('stills',{recursive:true})
 if(!stills)pipe=cp.spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-threads','3','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart','stills/raw.mp4'],{stdio:['pipe','inherit','inherit']})
 const take=async(n,tag,paused=false)=>{
  frame+=n
  let prev
  for(let i=0;i<n;i++){
   if(!paused)await p.evaluate(([dt,r])=>h.step(dt,r),[1/fps,!stills||i===n-1])
   if(stills&&i!==n-1)continue
   if(!prev||!paused)prev=await shot()
   if(!stills&&!pipe.stdin.write(prev))await once(pipe.stdin,'drain')
  }
  if(tag){fs.writeFileSync('stills/'+tag+'.jpg',prev);console.log(tag)}
 }
 
 const freeze=(secs,tag)=>take(Math.round(secs*fps),tag,true)
 const audio=[]
 let frame=0
 const cue=(key,delay=0)=>audio.push([key,frame/fps+delay])
 const views=require('./cat-browser.cjs')
 const play=(secs,tag)=>take(Math.round(secs*fps),tag)
 await play(.42,'title');await freeze(.54)
 await p.evaluate(()=>{document.querySelector('#huntNow').click();document.querySelector('#startPass').click()})
 await p.evaluate(()=>{
  window.a=h.hunter;window.k=h.cat
  h.recess.wait=h.incidents.wait=900
  a.x=8.06;a.z=-1.71;a.h=Math.PI;a.inspect('Think',Math.PI);a.limit=250;g.setDriver(a)
 })
 const visit=async (j,answer,side,n=0)=>{
  await p.evaluate(([pos,answer,side,n])=>{
   const seq=[answer?.21:.71,side?.21:.71,(n+.4)/3]
   k.trail.rng=()=>seq.shift()
   h.pose(...pos);h.player.resetBoom();h.draw()
  },[views[j],answer,side,n])
  await play(j===0?1.08:.41,'room'+j)
  await p.evaluate(j=>{
   const s=k.art.current,pt=g.project(s)
   h.check((pt.x+1)*innerWidth/2,(1-pt.y)*innerHeight/2)
   if(!k.active||s.id!==j)throw Error('Cannot see Miso in room '+j)
  },j)
  cue('meow')
  await play(.68,'choice'+j);await freeze(j===0?1.09:.81)
  if(j===0){
   await p.evaluate(()=>document.querySelectorAll('.mPick')[1].click());cue('no')
   await play(.69,'retry')
  }
  await p.evaluate(()=>{
   const q=k.trail.active
   document.querySelectorAll('.mPick')[q.order.indexOf(q.answer)].click()
  })
  cue('yes')
  await play(j===2?.49:.94,'act'+j)
  await play(j===2?1.49:1.04,'end'+j)
  if(j===0)cue('meow')
 }
 await visit(0,0,0)
 await p.evaluate(()=>{h.pose(7.95,.07,.065,.535,0);document.getElementById('camera').click()})
 await play(1.03,'ears');await play(1.05,'laugh')
 assert.equal(await p.evaluate(()=>a.gag),'miso')
 await p.evaluate(()=>{
  a.x=7.62;a.z=13;a.inspect('Think',0);a.limit=500;a.gag=null;a.h=0;g.setDriver(a)
  h.pose(6.26,-2.11,-Math.PI/2,.193,0);h.draw()
 })
 await play(.52,'ready')
 await p.evaluate(()=>h.attempt())
 cue(0,.395);await play(1.31,'hide');await play(1.34,'first')
 assert.equal(await p.evaluate(()=>h.state().index),1)
 await visit(1,1,0,0)
 await visit(2,0,1,1)
 await visit(3,1,1,0)
 await visit(4,0,1,1)
 await visit(5,0,0,1)
 assert.equal(await p.evaluate(()=>h.collection.entries.miso),63)
 await play(.75,'crown')
 await p.evaluate(()=>{
  h.task(16);h.pose(9.47,33.18,0,.171,1);h.draw()
 })
 await play(.49,'ball')
 await p.evaluate(()=>h.attempt());cue(1,.396)
 await play(1.3,'score');await play(1.26,'finish')
 assert.deepEqual(errors,[])
 if(pipe){
  pipe.stdin.end();assert.equal((await once(pipe,'exit'))[0],0)
  const {waveform}=await import('./src/foley.js')
  const mix=new Float32Array(Math.ceil(frame/fps*24000))
  for(const [k,t] of audio){
   const pcm=waveform(k),o=Math.round(t*24000)
   for(let i=0;i<pcm.length&&o+i<mix.length;i++)mix[o+i]+=pcm[i]*1.51
  }
  cp.execFileSync('ffmpeg',['-loglevel','error','-y','-i','stills/raw.mp4','-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-c:v','copy','-c:a','aac','-b:a','72k','-movflags','+faststart',base+'.mp4'],{input:Buffer.from(mix.buffer)})
 }

 }finally{if(pipe&&!pipe.stdin.writableEnded)pipe.stdin.end();await b.close()}
}
module.exports=record
if(require.main===module)record(process.argv.includes('--stills'))
