const {launch,open}=require('./view.cjs'),fs=require('fs'),assert=require('assert').strict
;(async()=>{
 const b=await launch()
 try{
 const p=await open(b,1160,708,true,process.argv[2])
 await p.evaluate(()=>playtest.startMode('search'))
 p.setDefaultTimeout(5000)
 const views=JSON.parse(fs.readFileSync('views.json'))
 console.log('Loaded',await p.evaluate(()=>[g.info(),performance.now(),performance.memory?.usedJSHeapSize]))
 if(!process.argv[2])for(let [w,h] of [[1160,708],[393,750],[844,390],[320,548]]){
  await p.setViewportSize({width:w,height:h});await p.waitForTimeout(170)
  await p.evaluate(()=>playtest.draw())
  console.log(w,await p.evaluate(()=>[...document.querySelectorAll('button,#quest,.line,#task,#target')].filter(e=>e.clientWidth>0&&(e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>innerWidth)).map(n=>n.id)))
  await p.screenshot({path:'ui'+w+'.png'});await p.click('#views')
  await p.screenshot({path:'map'+w+'.png'});await p.click('#close')
 }
 await p.setViewportSize({width:740,height:422})
 const good=[]
 for(let mode of [1,0]){
  const results=await p.evaluate(async ({mode,views})=>{
   await g.detail(mode);g.size(240,135,.5);g.setCue(0,.7)
   let misses=[],found=[],stats=[]
   for(let [i,o] of g.targets.entries()){
    let a=views[i].find(a=>{g.view(...a);return g.hit(0,0).item===o})
    if(!a)misses.push([o.name,o.at])
    found.push(a)
   }
   for(let i=0;i<10;i++){playtest.stop(i);stats.push(g.info().tri)}
   return {misses,found,stats}
  },{mode,views})
  good.push(results.found);console.log(mode,results.stats,'misses',results.misses)
 }
 let data=await p.evaluate(async arr=>{
   let found=[]
   g.size(innerWidth,innerHeight,1)
   for(let i=0;i<5;i++){
     let s=playtest.state(),id=g.targets.findIndex(o=>o.name===s.goal[i])
     if(!arr[id])throw Error('missing '+s.goal[i])
     const [x,y,z,r,p]=arr[id]
     playtest.position(x,z,r,p);playtest.draw()
     playtest.check(innerWidth/2,innerHeight/2)
     found.push([playtest.state().place,playtest.state().index,document.getElementById('note').textContent])
     await new Promise(r=>setTimeout(r,210))
   }
   return found
 },good[1])
 console.log(data)
 assert.equal(data[4][1],5)
 await p.evaluate(()=>playtest.complete());await p.click('#newRound')
 await p.click('#views');await p.click('[data-stop="8"]')
 await p.click('#height');assert.equal(await p.getAttribute('#height','aria-pressed'),'true')
 await p.keyboard.down('w');await p.evaluate(()=>{for(let i=0;i<28;i++)playtest.move(.052);playtest.draw()});await p.keyboard.up('w')
 await p.click('#height');assert.equal(await p.getAttribute('#height','aria-pressed'),'false')
 assert.equal(await p.evaluate(()=>playtest.state().place),2)
 await p.click('#hint')
 console.log('vent, map, 5-object round, restart, hint OK')
 assert.ok(good.every(a=>a.every(Boolean)))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
