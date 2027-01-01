const {open,launch}=require('./view.cjs')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await launch()
 try{
 const p=await open(b,844,390,true,process.argv[2])
 await p.evaluate(()=>{window.h=playtest;h.hunter.start();h.step(.05)})
 // Check each clue's fit and hit targets, including the endpoints of the long labels.
 const sizes=[[568,320],[640,305],[667,320],[740,360],[844,390],[932,430],[960,450],[1024,768],[1366,768],[390,844],[320,568],[412,915]]
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height});await p.waitForTimeout(160)
  const problems=await p.evaluate(()=>{
   const issues=new Set()
   const node=k=>document.getElementById(k)
   const keys=['watch','quest','camera','views','menu','useStation','stick','rear','decoy','dash','wardrobe','conceal']
   for(let i=0;i<h.jobs.length;i++){
    h.task(i)
    const boxes=keys.map(id=>node(id).getBoundingClientRect())
    for(let j=0;j<keys.length;j++){
     const a=boxes[j],id=keys[j]
     if(a.x<0||a.y<0||a.right>innerWidth||a.bottom>innerHeight)issues.add(id+' bounds')
     if(node(id).matches('button')&&(!a.width||!node(id).contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2))))issues.add(id+' tap')
     for(let k=j+1;k<keys.length;k++){
      const b=boxes[k]
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)issues.add(id+' vs '+keys[k])
     }
    }
    for(let el of [node('target'),node('watchText'),node('copies')]){
     if(el.scrollWidth-el.clientWidth>1)issues.add(el.id+' clipped')
    }
   }
   return [...issues]
  })
  console.log(width,height,problems)
  if(problems.length)process.exitCode=1
  await p.keyboard.press('c')
  const usable=await p.evaluate(()=>[...document.querySelectorAll('.slot')].filter(el=>{
   const r=el.getBoundingClientRect()
   return r.width>=40&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }).length)
  assert.equal(usable,12)
  await p.keyboard.press('Escape')
 }
 }finally{await b.close()}
})()
