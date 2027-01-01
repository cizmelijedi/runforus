const {launch}=require('./qa.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await launch()
 try{
  const p=await b.newPage({viewport:{width:667,height:320},hasTouch:true,isMobile:true,deviceScaleFactor:1})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.setDefaultTimeout(100000)
  await p.addInitScript(()=>{window.film=true;localStorage.setItem('prop-panic-schoolgraphics','Light')})
  await p.goto(process.argv[2]||'file://'+process.cwd()+'/release/Prop-Panic-Phase-12.html')
  await p.waitForFunction(()=>window.playtest)
  await p.evaluate(()=>{
   window.h=playtest;window.a=h.hunter;window.r=h.recess;window.fx=h.schoolFX
   window.run=(n)=>{for(let i=0;i<n;i++)h.step(.05,i===n-1)}
   window.setup=(t,card=0)=>{
    h.startMode('hunt',true);a=h.hunter
    h.pose(7.46,-3.98,3.11,.153,0)
    a.x=7.6;a.z=.86;a.h=Math.PI;a.inspect('Listen',a.h)
    g.setDriver(a);h.draw()
    r.deck=[t];r.cards[t]=card;r.random=()=>.24;r.wait=0;run(9)
   }
   window.coords=o=>{
    const q=g.project(o)
    const x=(q.x+1)*innerWidth*.5,y=(1-q.y)*innerHeight*.5
    const el=document.elementFromPoint(x,y)
    return {x,y,visible:fx.visible(o,true),tag:el?.id}
   }
  })
  const tap=id=>p.tap('#'+id)
  const check=async(s,ok=true)=>{
   const pt=await p.evaluate(ok=>coords(fx.hot[ok?r.offer.answer:1-r.offer.answer]),ok)
   assert(pt.visible&&pt.tag==='game',JSON.stringify([s,pt]));await p.touchscreen.tap(pt.x,pt.y)
  }
  const shot=async name=>{if(process.env.PROOF)await p.screenshot({path:name+'.jpg'})}
  const outcome=()=>p.evaluate(()=>[...r.wins,r.bells,a.phase,a.lives])
  await tap('startHunt')
  await p.evaluate(()=>{a.random=()=>.583;r.wait=2.74;r.random=()=>.25;r.deck=[0];run(153)})
  assert(!await p.isVisible('#recess'))
  await p.evaluate(()=>run(102))
  assert(await p.isVisible('#recess'))
  await shot('short')
  await check('wrong',false);await p.evaluate(()=>run(7))
  assert.equal(await p.textContent('#breakType'),'Try again')
  assert.equal(await p.evaluate(()=>r.misses),1)
  assert(!await p.evaluate(()=>h.collection.entries.event))
  await tap('views')
  assert(await p.evaluate(()=>{const t=r.offer.leftTime;run(30);return r.offer.leftTime===t}))
  await tap('resume')
  await p.setViewportSize({width:390,height:844})
  await p.evaluate(()=>run(14))
  assert(await p.evaluate(()=>Math.abs(g.cam.aspect-innerWidth/innerHeight)<.0001))
  await check('right')
  assert.deepEqual(await outcome(),[1,0,0,0,'stunt',3])
  await p.evaluate(()=>run(28));await shot('phoneactor')
  assert.equal(await p.evaluate(()=>a.gag),'plane')
  await p.waitForSelector('#reaction');await p.waitForFunction(()=>document.querySelector('#portrait').naturalWidth>100)
  await p.evaluate(()=>run(66))
  assert.equal(await p.evaluate(()=>a.phase),'sweep')
  console.log('Natural countdown, short phone, wrong choice, paused map, rotation, successful touch, return to searching passed')
  await p.evaluate(()=>setup(1,2))
  await shot('fish')
  await check('fish')
  await p.evaluate(()=>run(1))
  assert(await p.evaluate(()=>a.shield>23&&a.shield<=24))
  await shot('clear')
  await p.evaluate(()=>{
   a.z=-3.19;a.x=7.46;a.h=Math.PI;a.visible=true;a.last={x:7.46,z:-3.98}
   a.enter('chase','Run');a.meter=1;a.time=1;g.setDriver(a);run(26)
  })
  assert.deepEqual(await p.evaluate(()=>[a.saves,a.gag,a.lives,a.shield]),[1,'bubble',3,0])
  await shot('foam')
  await p.setViewportSize({width:844,height:390});await p.waitForTimeout(220)
  await p.evaluate(async()=>{await g.detail(0);setup(2)})
  await shot('sport')
  await p.keyboard.press('1');await p.evaluate(()=>run(7))
  assert.equal(await p.evaluate(()=>a.gag),'sport')
  await p.keyboard.down('w')
  const dx=await p.evaluate(()=>{const z=h.state().z;run(5);return h.state().z-z})
  await p.keyboard.up('w');assert(dx>1&&dx<1.16)
  await p.evaluate(()=>{
   setup(0);r.close();a.x=7.55;a.z=2.51;a.h=Math.PI;a.inspect('Listen',a.h)
   h.pose(7.44,-1.27,1.32,.2,0);g.setDriver(a);h.draw()
  })
  const pt=await p.evaluate(()=>coords({at:[9.54,1.34,-.83]}))
  await p.touchscreen.tap(pt.x,pt.y)
  assert.equal(await p.evaluate(()=>a.gag),'bell')
  assert.deepEqual(await p.evaluate(()=>[h.collection.entries.event,h.collection.entries.save,h.collection.entries.bell]),[7,1,1])
  await p.evaluate(()=>run(44));await shot('ringing')
  assert(await p.evaluate(()=>r.bells===1&&a.arrived))
  await p.keyboard.press('b');assert.equal(await p.evaluate(()=>r.bells),1)
  await tap('menu');await tap('surprises');await tap('live')
  await p.evaluate(()=>{a=h.hunter;a.start();run(235)})
  assert(await p.evaluate(()=>!r.offer&&r.bells===0&&!a.saves&&!a.sprint&&!a.shield&&r.wins.every(v=>!v)))
  await tap('menu');await tap('surprises');await tap('practice')
  assert(await p.evaluate(()=>!h.hunter&&!h.schoolFX.fixtures[0].root.parent.visible))
  assert.deepEqual(errors,[])
  console.log('Bubble shield, real tag, detailed model, sports sprint, bell tap and recharge, events toggle, replay, practice and page errors passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
