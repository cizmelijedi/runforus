// Script the inputs, starting locations and camera angles for the film.
// Every answer, tag, pursuit and reward runs through the live game.
module.exports=()=>{
 window.director=true
 const h=playtest,k=h.recess,a=h.hunter,pi=Math.PI
 const cuts=[
  [48,'Launch the blue plane.','PAPER PLANES'],
  [61,'Slip away while Mr. Saymaz has his hands full.','PAPER PARADE'],
  [37,'Tap a gold bell when he’s in the hall.','RING!'],
  [45,'The sound draws him towards the lockers.','GETAWAY'],
  [49,'Pop the bubble with a fish in it.','BUBBLE BREAK'],
  [34,'The shield blocks one catch.','CLOSE CALL'],
  [51,'Three hearts left and a very foamy moustache.','SAVED!'],
  [45,'Choose the ball for the goal.','SPORTS DAY'],
  [28,'Mr. Saymaz calls a time-out.','TIME OUT'],
  [52,'Enjoy seven seconds of super speed.','COURTYARD']
 ]
 k.random=()=>.27;a.random=()=>.28
 function place(x,z,r,id,tx,tz,th,type=-1,card=0){
  h.pose(x,z,r,.153,id)
  a.x=tx;a.z=tz;a.h=th;a.meter=0;a.last=null;a.visible=false;a.prev=null
  a.gag=null;a.inspect('Listen',th);g.setDriver(a)
  k.close();k.fx=null
  if(type>=0){
   k.deck=[type];k.cards[type]=card;k.wait=0
   k.random=()=>type===2?.71:.27
  }
  h.draw()
 }
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
 const cam=(x,y,z,u,v,w,f=54)=>g.view(x,y,z,Math.atan2(u-x,z-w),Math.atan2(v-y,Math.hypot(u-x,w-z)),f)
 const close=(u,x=.59,z=-2.49,top=1.54)=>cam(a.x+x-.37*u,g.eyes().y-.17,a.z+z+.21*u,a.x,g.eyes().y-.09+(top-1.54),a.z,56)
 window.cuts8=cuts
 window.playShot=(i,n,render=true)=>{
  const u=n/cuts[i][0]
  if(!n){
   if(i===0)place(7.46,-3.98,3.11,0,7.6,.86,pi,0)
   if(i===2)place(7.42,-1.29,1.32,0,7.67,2.42,pi)
   if(i===4)place(7.49,8.57,pi,0,7.66,13.13,pi,1,2)
   if(i===5){
    a.enter('chase','DoubleTake');a.meter=1;a.last={x:h.state().x,z:h.state().z};a.visible=true;g.setDriver(a)
   }
   if(i===7)place(9.56,29.88,pi,1,9.43,35.32,pi,2,2)
  }
  if(i===0&&n===13)h.eventAction(1-k.offer.answer)
  if(i===0&&n===35||i===4&&n===29||i===7&&n===34)h.eventAction(k.offer.answer)
  if(i===2&&n===17)h.ringBell(0)
  if(i===3&&(n===2||n===17))key('KeyS',n===2)
  if(i===9&&n===2)key('KeyD',true)
  if(i===9&&n===10){key('KeyD',false);key('KeyW',true)}
  if(i===9&&n===33)key('KeyW',false)
  const cine=[1,3,6,8,9].includes(i)
  const need=render||([0,4,7].includes(i)&&n===6)
  h.step(1/18,need&&!cine)
  const s=h.state()
  if(render&&cine){
   const [x,y,z]=s.pos
   h.schoolFX.show(k,a,{x,y,z,height:h.forms[s.outfit].h+.053,moving:a.prev.moving},s.yaw)
   if(i===1)close(u,.74,-2.64,1.62)
   if(i===3)cam(6.31+.61*u,1.29,-3.14,8.99,1.15,-.36,61)
   if(i===6)close(u,.69,-2.29,1.5)
   if(i===8)close(u,.56,-2.51)
   if(i===9)cam(s.x+3.57,-1.28,s.z+2.19,s.x,-1.72,s.z-.65,54)
  }
  return {phase:a.phase,kind:a.gag,wins:[...k.wins],count:k.bells,saves:a.saves,lives:a.lives,speed:a.sprint,shield:a.shield,prop:[s.x,s.z]}
 }
 return cuts.map(c=>c[0])
}
