const {open,launch}=require('./view.cjs'),assert=require('assert/strict')
;(async()=>{
 const b=await launch()
 try{
 const p=await open(b,844,390,true,process.argv[2])
 p.setDefaultTimeout(24000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 async function doIt(code,input){return p.evaluate(code,input)}
 await p.evaluate(()=>playtest.startMode('hide'))
 let first=await doIt(()=>playtest.state())
 assert.equal(first.mode,'hide');assert.equal(first.outfit,0)
 await p.click('#hint');await p.evaluate(()=>playtest.draw());assert.equal(await p.isVisible('#guide'),true);await p.click('#hint')
 await p.click('#wardrobe');await p.click('[data-form="1"]')
 await doIt(()=>{for(let i=0;i<8;i++)playtest.step(.075,false)})
 assert.equal((await doIt(()=>playtest.state())).outfit,1)
 await p.click('#conceal')
 await doIt(()=>{for(let i=0;i<40;i++)playtest.step(.08,false);playtest.draw()})
 assert.equal((await doIt(()=>playtest.state())).index,0)
 await p.click('#rotate')
 await p.click('#conceal')
 await doIt(()=>{for(let i=0;i<9;i++)playtest.step(.08,false);playtest.draw()})
 await p.click('#wardrobe');await p.click('[data-form="0"]')
 console.log('Wrong place does not score. Change, turn, release and hint passed.')
 const result=await doIt(async()=>{
  let h=playtest
  const key=(down,code)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
  const advance=n=>{for(let i=0;i<n;i++)h.step(.06,false);h.draw()}
  const step=(a,b)=>{
   const {x,z,outfit}=h.state(),dir=Math.atan2(a-x,z-b)
   h.orient(dir,.045)
   const len=Math.hypot(a-x,b-z),frames=Math.ceil(len/.107)
   key(true,'KeyW')
   for(let i=0;i<frames;i++)h.step(len/frames/h.forms[outfit].speed,false)
   key(false,'KeyW')
   let s=h.state()
   if(Math.hypot(a-s.x,b-s.z)>.052)throw Error('blocked '+[a,b]+' at '+[s.x,s.z])
  }
  let data=[]
  const hold=(id,a,b)=>{
    let {index}=h.state()
    step(a,b);advance(3);key(true,'Space');key(false,'Space');advance(8)
    if(h.state().index!==index||!h.state().locked)throw Error('early score or failed hide')
    advance(38)
    const s=h.state()
    data.push([s.place,s.outfit,s.index,s.pos])
    if(s.index!==index+1||s.active!==id)throw Error('no credit '+JSON.stringify(s))
  }
  g.setCue(7,1.35);g.size(285,192,1)
  step(8.65,-2.63);hold(0,8.86,-1.51)
  h.stop(0);h.transform(1)
  step(.24,1.657);step(1.5,1.705);hold(1,1.553,2.016)
  h.stop(2);h.transform(2);hold(2,.485,16.88)
  h.stop(1);h.transform(4);step(15.425,3.66);hold(4,15.541,2.02)
  h.stop(5);h.transform(6);step(7.6,24.76);hold(6,9.104,24.75)
  h.complete()
  return data
 })
 console.log('First round with movement and Space',result)
 await p.click('#replay');assert.equal((await doIt(()=>playtest.state())).index,0)
 await p.click('#views');await p.click('[data-stop="9"]')
 assert.equal((await doIt(()=>playtest.state())).outfit,9)
 await p.click('#wardrobe');await p.click('[data-form="4"]')
 assert.equal((await doIt(()=>playtest.state())).outfit,9)
 await doIt(()=>{g.setCue(7,1);g.size(272,176,1)})
 for(let quality of [1,0]){
 const all=await doIt(async q=>{
  await g.detail(q)
  const h=playtest,tests=[]
  for(let [k,job] of h.jobs.entries()){
   const {ax,az}=job.spots[0]
   h.pose(ax,az,0,.025,job.form);h.task(k);h.step(.03,false);h.attempt()
   for(let i=0;i<12;i++)h.step(.07,false)
   h.draw();let s=h.state()
   if(!s.visible)tests.push('close camera '+k)
   if(!s.locked||s.index!==0||!s.park)throw Error('cannot settle '+k)
   for(let i=0;i<28;i++)h.step(.07,false)
   if(h.state().index!==1)throw Error('missed '+k)
   h.unlockMove()
   for(let i=0;i<12;i++)h.step(.07,false)
   if(Math.hypot(h.state().pos[0]-ax,h.state().pos[2]-az)>.01)throw Error('release '+k)
  }
  return tests
 },quality)
 console.log('28 clues with full lock and release at detail',quality,all)
 }
 const copy=await doIt(()=>{
  const h=playtest;h.startMode('free')
  h.pose(13.32,32.82,0,.01,2)
  h.step(.073);const item=g.targets[63],p=g.project(item)
  if(g.hit(p.x,p.y).item!==item)throw Error('cannot target real court ball')
  h.check((p.x+1)*innerWidth*.5,(1-p.y)*innerHeight*.5)
  return h.state().outfit
 })
 assert.equal(copy,1)
 console.log('Copied court ball from 3D geometry. All checks passed.')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
