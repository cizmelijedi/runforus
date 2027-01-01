const {launch}=require('./qa.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await launch()
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(100000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('https://mrsaymaz.netlify.app/**',r=>r.abort())
 await p.addInitScript(()=>{window.film=true;localStorage.setItem('prop-panic-schoolgraphics','Light')})
 await p.goto(process.argv[2]||'file://'+process.cwd()+'/release/Prop-Panic-Phase-12.html')
 const ready=async()=>{
  await p.waitForFunction(()=>window.playtest)
  await p.evaluate(()=>{
   window.h=playtest;window.a=h.hunter;window.e=h.incidents;window.k=h.station
   window.go=n=>{for(let i=0;i<n;i++)h.step(.05,i===n-1)}
   window.ids=()=>h.huntRoute.clues.map(j=>h.jobs.indexOf(j))
  })
 }
 const tap=id=>p.tap('#'+id)
 const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(165)}
 const targets=async selectors=>{
  const bad=await p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(el=>{
   const r=el.getBoundingClientRect()
   return !(r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight&&r.width&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
  }).map(el=>[el.id||el.ariaLabel,innerWidth,innerHeight]),selectors)
  assert.deepEqual(bad,[])
 }
 await ready()
 assert.deepEqual(await p.evaluate(()=>ids()),[0,1,2,3,4])
 await tap('useStation');await p.evaluate(()=>k.step(.48))
 const order=await p.evaluate(()=>k.puzzle.order)
 for(let i=0;i<3;i++)for(let j of [i,3+order.indexOf(i)]){await p.tap('[data-part="'+j+'"]');await p.evaluate(()=>k.step(.38))}
 await p.evaluate(()=>go(37))
 assert.equal(await p.evaluate(()=>h.huntRoute.credits),1)
 assert(await p.isVisible('#swapCount'))
 await tap('wardrobe')
 const before=await p.evaluate(()=>a.age)
 for(const [w,l] of [[568,320],[640,305],[844,390],[768,1024],[320,568],[390,844],[960,450]]){
  await resize(w,l);await targets('#seeSwap,.slot,#wheelClose,#gridView')
  await tap('seeSwap');await targets('#keepClue,#acceptSwap')
  assert.equal(await p.locator('.choiceCard').count(),2)
  assert(await p.evaluate(()=>{go(5);return h.huntRoute.credits===1&&ids()[0]===0}))
  await tap('keepClue')
 }
 assert.equal(await p.evaluate(()=>a.age),before)
 await tap('seeSwap')
 const offer=await p.locator('.choiceCard:last-of-type div').textContent()
 await tap('acceptSwap')
 assert.equal(await p.textContent('#target'),offer)
 assert(await p.evaluate(()=>h.state().marker&&h.huntRoute.credits===0&&ids()[0]!==0))
 await p.evaluate(()=>{h.huntRoute.earn(2);go(2)})
 await tap('wardrobe');assert(!await p.isVisible('#seeSwap'));await tap('wheelClose')
 const route=await p.evaluate(()=>{
  const j=h.state().job,s=j.spots[0];h.pose(s.ax,s.az,0,.15,j.form);go(8)
  h.attempt();go(55)
  if(h.state().index!==1)throw Error('new clue failed to score')
  return ids()
 })
 assert(await p.isVisible('#swapCount'))
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('prop-panic.routes.1'))),route)
 console.log('Intercom, swap preview, cancel, confirm, guide, one swap per clue and hide passed at seven viewport sizes')
 await p.reload();await ready()
 const next=await p.evaluate(()=>ids())
 assert(!next.some(i=>route.includes(i)))
 assert.deepEqual(await p.evaluate(()=>{h.startMode('hunt',true);return ids()}),next)
 await p.evaluate(()=>{
  window.a=h.hunter;a.x=7.6;a.z=2.66;a.inspect('Think',0);a.limit=130;a.h=0;g.setDriver(a)
  h.pose(7.7,-4.4,Math.PI,.146,0)
  h.recess.wait=900;e.next='lights';go(485)
 })
 assert(await p.evaluate(()=>e.kind==='lights'&&a.dark&&a.power===1))
 assert.equal(await p.textContent('#breakType'),'Lights out')
 const age=await p.evaluate(()=>e.age)
 await tap('views');await p.evaluate(()=>go(20));await tap('resume')
 assert.equal(await p.evaluate(()=>e.age),age)
 await tap('useStation');await p.evaluate(()=>go(20));await tap('leaveStation')
 assert.equal(await p.evaluate(()=>e.age),age)
 await tap('menu');await tap('surprises')
 assert(await p.evaluate(()=>!a.dark&&!a.power&&!e.kind))
 await tap('surprises');await tap('resume')
 await p.evaluate(()=>{e.wait=0;go(32)})
 assert.equal(await p.evaluate(()=>e.kind),'photo')
 await resize(320,568);await p.evaluate(()=>go(58))
 await targets('#menu,#views,#wardrobe,#decoy,#conceal')
 await p.evaluate(()=>go(24))
 assert(await p.evaluate(()=>e.result==='shield'&&a.shield>16))
 await resize(844,390);await p.evaluate(()=>go(20))
 await targets('#menu,#views,#wardrobe,#decoy,#conceal')
 await p.evaluate(()=>{
  const s=h.state();a.x=s.x;a.z=s.z+.72;a.last={x:s.x,z:s.z};a.h=Math.PI;a.enter('chase','Run');a.meter=1;g.setDriver(a)
  go(25)
 })
 assert.deepEqual(await p.evaluate(()=>[a.lives,a.saves,a.gag]),[3,1,'bubble'])
 assert.deepEqual(errors,[])
 console.log('Reload, retry, automatic blackout, map and puzzle pause, event toggle, Photo Day and shield save passed')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
