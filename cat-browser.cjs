const {launch}=require('./qa.cjs'),assert=require('node:assert/strict')
const views=[
 [7.75,.64,-Math.PI/2,.385,0],
 [0,1.15,-2.77,.49,0],
 [15.2,-2.62,0,.38,0],
 [2.29,16.49,0,.673,0],
 [15.29,10.16,0,.517,0],
 [16.372,31.27,2.055,.323,0]
]
module.exports=views
if(require.main===module)(async()=>{
 const b=await launch()
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(100000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('https://**/*',r=>r.abort())
 await p.addInitScript(()=>{window.film=true;localStorage.setItem('prop-panic-schoolgraphics','Light')})
 await p.goto(process.argv[2]||'file://'+process.cwd()+'/release/Prop-Panic-Phase-12.html')
 await p.waitForFunction(()=>window.playtest)
 await p.evaluate(()=>{
  window.h=playtest;window.k=h.cat;window.a=h.hunter;window.go=n=>{for(let i=0;i<n;i++)h.step(.05,i===n-1)}
  a.x=8.85;a.z=-1.7;a.inspect('Think',Math.PI);a.limit=500;g.setDriver(a)
  h.recess.wait=h.incidents.wait=999
 })
 const state=()=>p.evaluate(()=>[a.age,a.lives,h.state().index,h.league.current?.record?.total||0,h.huntRoute.credits])
 const pick=i=>p.locator('.mPick').nth(i).tap()
 const resize=async (width,height)=>{
  await p.setViewportSize({width,height})
  await p.waitForFunction(()=>Math.abs(g.cam.aspect-innerWidth/innerHeight)<.001)
  assert(await p.evaluate(()=>[...document.querySelectorAll('#miso button')].every(b=>{
   const r=b.getBoundingClientRect()
   return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  })),width+'×'+height)
 }
 for(let j=0;j<6;j++){
  const data=await p.evaluate(P=>{
   h.pose(...P);h.player.resetBoom();go(3)
   const s=k.art.current;if(!s)return []
   const q=g.project(s),x=(q.x+1)*innerWidth/2,y=(1-q.y)*innerHeight/2
   return [s.id,x,y,!!k.art.pick(q.x,q.y),document.elementFromPoint(x,y)?.id]
  },views[j])
  console.log('target',data)
  assert.equal(data[0],j);assert(data[3]);assert.equal(data[4],'game')
  const before=await state()
  await p.touchscreen.tap(data[1],data[2]);assert(await p.isVisible('#miso'))
  await p.evaluate(()=>go(12))
  if(j===0){
   const label=await p.textContent('#mPrompt')
   await p.keyboard.press('Escape')
   assert(!await p.isVisible('#miso'))
   await p.touchscreen.tap(data[1],data[2])
   assert.equal(label,await p.textContent('#mPrompt'))
   await p.evaluate(()=>go(12))
   await resize(320,568);await resize(568,320)
  }
  const answer=await p.evaluate(()=>k.trail.active.order.indexOf(k.trail.active.answer))
  if(j===0){
   await pick(1-answer)
   assert.equal(await p.getAttribute('#miso','data-state'),'wrong')
   await p.evaluate(()=>go(13));await resize(844,390)
  }
  await pick(answer)
  await p.evaluate(()=>go(21))
  assert.equal(await p.getAttribute('#miso','data-state'),'win')
  assert.deepEqual(await state(),before)
  await p.evaluate(()=>go(18))
  assert(!await p.isVisible('#miso'))
  if(j===0)assert.deepEqual(await p.evaluate(()=>[a.gag,a.phase,k.trail.disturbed]),['miso','stunt',1])
  assert.equal(await p.evaluate(()=>h.collection.entries.miso),2**(j+1)-1)
  if(j===0){
   await p.touchscreen.tap(data[1],data[2])
   assert(!await p.isVisible('#miso'))
   await p.evaluate(()=>{go(24);a.inspect('Think',Math.PI);a.limit=900})
  }
 }
 assert.deepEqual(await p.evaluate(()=>[a.lives,k.trail.disturbed,h.state().index,h.huntRoute.credits,h.collection.latest.at(-1).name]),[3,1,0,0,'Miso’s friend'])
 await p.reload();await p.waitForFunction(()=>window.playtest)
 assert.deepEqual(await p.evaluate(()=>[playtest.collection.entries.miso,playtest.cat.trail.done]),[63,0])
 assert.deepEqual(errors,[])
 console.log('Six world taps, one distraction, wrong choice, rotation, pause, no score, one award per room, persistent crown and reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
