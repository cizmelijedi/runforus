const {open,launch}=require('./view.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await launch()
 try{
  const p=await open(b,844,390,true,process.argv[2])
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(35000)
  assert.equal(await p.evaluate(()=>playtest.state().mode),'hunt')
  await p.click('#startHunt')
  await p.evaluate(()=>{playtest.step(.073);window.h=playtest})
  await p.click('#views')
  assert.equal(await p.locator('[data-stop]').count(),0)
  assert.equal(await p.evaluate(()=>{const t=h.hunter.time;h.step(.05);return h.hunter.time===t}),true)
  await p.click('#resume')
  await p.keyboard.down('w');await p.keyboard.press('Shift')
  const speed=await p.evaluate(()=>{
   const s=h.state()
   for(let i=0;i<5;i++)h.step(.05,false)
   const delta=h.state().z-s.z,cool=h.hunter.cool;h.fireDash()
   return [delta,cool===h.hunter.cool]
  })
  await p.keyboard.up('w')
  assert(speed[0]>1.26&&speed[1])
  console.log('Paused map, no travel, dash speed and recharge passed')
  await p.evaluate(require('./shots.cjs'))
  for(const q of [0,1]){
   const info=await p.evaluate(async q=>{
    await g.detail(q)
    const states=[]
    for(const i of [1,2,3,4,5]){
     let s=[],low=2,high=0
     for(let k=0;k<cuts[i][0];k++){
      const result=shot(i,k,false)
      const e=g.eyes();low=Math.min(low,e.y);high=Math.max(high,e.y)
      s.push(result)
     }
     states.push({states:[...new Set(s.map(r=>r[0]))],seen:s.some(x=>x[2]),unseen:s.some(x=>!x[2]),low,high,credit:s.at(-1)[4],escapes:s.at(-1)[8],lives:s.at(-1)[9]})
    }
    return states
   },q)
   const [desk,feint,chase,escape,caught]=info
   assert(desk.seen&&desk.unseen&&desk.low<.76&&desk.high>1.58&&desk.credit===1)
   assert(feint.seen&&feint.unseen&&feint.states.includes('alert'))
   assert(chase.states.includes('chase'))
   assert(escape.escapes===1&&escape.lives===3)
   assert(caught.lives===2&&caught.states.includes('caught'))
   console.log('Model',q,'desk check, fake departure and turn, chase, vent and catch passed')
  }
  const result=await p.evaluate(require('./run-round.cjs'),.13)
  console.log('Continuous route',result)
  assert(result.won)
  await p.click('#replay')
  assert.equal(await p.evaluate(()=>h.state().index),0)
  const defeat=await p.evaluate(()=>{
   const a=h.hunter,job=h.state().job.clue,seq=[]
   for(let i=0;i<3;i++){
    a.x=7.61;a.z=-1.62;a.h=Math.PI
    a.inspect('Listen',a.h);g.setDriver(a)
    for(let j=0;j<170&&!['over','count'].includes(a.phase);j++)h.step(.05,false)
    seq.push([a.phase,a.lives])
   }
   return {job,seq}
  })
  assert.deepEqual(defeat.seq,[['count',2],['count',1],['over',0]])
  await p.click('#replay')
  assert.deepEqual(await p.evaluate(()=>[h.state().job.clue,h.hunter.lives,h.state().index]),[defeat.job,3,0])
  console.log('Three catches, recovery and same-clue replay passed')
  const checkpoint=await p.evaluate(()=>{
   h.startMode('hunt',true)
   const a=h.hunter
   h.task(0);h.pose(6.2,-2.01,0,.1,0);h.step(.05,false);h.attempt()
   for(let k=0;k<52;k++)h.step(.05,false)
   h.pose(7.55,-4.4,3,.134,0);a.x=7.61;a.z=-1.32;a.h=Math.PI
   a.inspect('Listen',a.h);g.setDriver(a)
   for(let j=0;j<180&&a.phase!=='count';j++)h.step(.05,false)
   return [h.state().index,a.lives,a.phase]
  })
  assert.deepEqual(checkpoint,[1,2,'count'])
  console.log('Completed hide retained on catch')
  await p.evaluate(()=>h.draw())
  await p.click('#menu');await p.click('#practice')
  assert.equal(await p.isVisible('#watch'),false)
  await p.click('#views');assert.equal(await p.locator('[data-stop]').count(),10)
  assert.deepEqual(errors,[])
  console.log('Practice travel restored. No page errors.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
