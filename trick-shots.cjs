// Capture real interactions with staged start marks. Movement, English tasks,
// reward timers, the chase and recognition all use the game's own simulation.
module.exports=()=>{
 const h=playtest,k=h.station,a=h.hunter,pi=Math.PI
 k.stations.random=()=>.21;a.random=()=>.28
 const cuts=[
  [40,'Tap Decoy to send out a wind-up copy.','DOUBLE TROUBLE'],
  [57,'He took the bait. Time to slip away!','GETAWAY'],
  [37,'Watch for the second look.','MR. SAYMAZ'],
  [25,'Need more copies? Head to the art room.','7-A'],
  [92,'Find the odd word on each sheet to print two decoys.','COPY PRESS'],
  [58,'Same backpack? He remembers this trick!','SECOND TRY'],
  [26,'A noisy dash can give you away.','LIBRARY'],
  [121,'Return each book to the right shelf.','BOOK SORTER'],
  [49,'For 20 seconds, even a dash is silent.','QUIET STEPS'],
  [60,'Change your disguise to fool him again.','COURTYARD']
 ]
 const place=(x,z,r,id,tx,tz,th,chase=false)=>{
  h.pose(x,z,r,.146,id)
  a.x=tx;a.z=tz;a.h=th;a.meter=0;a.last=null;a.visible=false;a.prev=null
  if(chase){
   a.enter('chase','DoubleTake');a.meter=1;a.last={x,z};a.visible=true
  }else a.inspect('Listen',th)
  g.setDriver(a);h.draw()
 }
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
 const cam=(x,y,z,u,v,w,f=54)=>g.view(x,y,z,Math.atan2(u-x,z-w),Math.atan2(v-y,Math.hypot(u-x,w-z)),f)
 window.cuts7=cuts
 window.trickShot=(i,n,render=true)=>{
  const t=n/cuts[i][0]
  if(!n){
   if(k.active&&k.puzzle?.done)k.close(true)
   if(i===0)place(7.32,-3.44,3.10,0,7.6,.49,pi,true)
   if(i===3)place(12.68,13.42,-pi/2,0,7.6,-1.7,pi)
   if(i===4||i===7){if(!k.open(i===4?4:5))throw Error('Station out of reach')}
   if(i===5)place(7.32,9.42,3.10,0,7.6,13.14,pi,true)
   if(i===6)place(-3.17,13.20,-pi/2,0,7.6,16,0)
   if(i===8)place(7.6,7.14,pi,0,7.62,12.8,0)
   if(i===9)place(8.55,31.89,3.12,4,8.31,35.95,pi,true)
  }
  if(i===0&&n===15||i===5&&n===10||i===9&&n===12)h.fireDecoy()
  if(i===1&&(n===2||n===14))key('KeyS',n===2)
  const q=k.puzzle
  if(i===4&&q){
   const good=q.orders[q.page].indexOf(3)
   if(n===18)k.choose((good+1)%4)
   if([36,63].includes(n))k.choose(good)
  }
  if(i===7&&q&&[17,42,67,92].includes(n))k.choose(Math.floor(q.orders[0][q.page]/2))
  if(i===8){
   if(n===4){key('KeyW',true);h.fireDash()}
   if(n===20)key('KeyW',false)
  }
  const closeup=[0,1,2,5,6,8,9].includes(i)
  h.step(1/18,render&&!closeup)
  if(render&&closeup){
   h.showToy(a.copy)
   if(i===0)cam(8.11-.47*t,.736+.106*t,-5.36,7.67+.43*t,.781,-2.51,54)
   if(i===1)cam(6.55+1.19*t,.73+.52*t,-5.57+1.77*t,9.28,.97+.19*t,-1.64,51)
   if(i===2)cam(7.81+.57*t,1.43,-3.54,9.14,1.45,-1.59,55)
   if(i===5)cam(8.04-.46*t,.85,7.69,8.02+.2*t,.79,10.53,57)
   if(i===6)cam(-2.04-.24*t,1.21,11.87,-4.42,1.07,13.2,66)
   if(i===8)cam(6.38+.19*t,.824,6.14+4.72*t,7.61,.79,9.68+2.71*t,69)
   if(i===9)cam(9.38-1.07*t,-1.58,29.39+.35*t,8.70+1.59*t,-1.5,33.31,52)
  }
  return {name:a.phase,active:k.active,success:[...k.stations.wins],counts:[a.copies,a.foiled,a.recognised],position:[a.x,a.z,h.state().x,h.state().z],copy:a.copy?.end,quiet:a.quiet}
 }
 return cuts.map(c=>c[0])
}
