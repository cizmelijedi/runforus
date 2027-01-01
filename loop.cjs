const {open,launch}=require('./view.cjs')
;(async()=>{
 const b=await launch()
 try{
  const p=await open(b,352,209,true)
 await p.evaluate(()=>playtest.startMode('search'))
  console.log(await p.evaluate(()=>{
   const play=playtest
   let zones=new Set(),distance=0
   // Freeze the seeker in the other classroom while testing the walking routes.
   g.setCue(7,1.55);g.size(300,178,1)
   function walk(x,z,low=false){
    let a=play.state(),r=Math.atan2(x-a.x,a.z-z),d=Math.hypot(x-a.x,z-a.z)
    play.position(a.x,a.z,r,0,low)
    let steps=Math.ceil(d/.115)
    dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
    for(let j=0;j<steps;j++)play.move(d/steps/(low?2.08:3.28))
    dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
    play.draw()
    let s=play.state();distance+=d;zones.add(s.place)
    if(Math.hypot(s.x-x,s.z-z)>.018)throw Error('Blocked at '+[s.x,s.z]+' en route to '+[x,z])
   }
   walk(7.6,3.98);walk(-4.02,3.98)
   walk(-4.02,6.61,true);walk(-4.02,8.751,true);walk(-.525,8.751);walk(-.525,16.95)
   walk(-3.15,16.95);walk(-3.15,22);walk(-3.15,27.24);walk(7.6,27.24)
   walk(7.6,20.14);walk(7.6,11.65);walk(11.162,11.65);walk(11.162,8.168)
   walk(19.05,8.168);walk(19.05,6.69,true);walk(19.05,3.72,true)
   walk(7.6,3.72);walk(7.6,-5.83)
   if(zones.size!==10)throw Error('missing rooms')
   return {zones:[...zones],distance}
  }))
 }finally{await b.close()}
})()
