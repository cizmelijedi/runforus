// The reel uses the real school, station hardware and reward handlers.
// Reset the starting camera between locations, then let the normal actor logic run.
module.exports=()=>{
 const h=playtest,k=h.station,a=h.hunter
 const pi=Math.PI
 k.stations.random=()=>.21
 const cuts=[
  [35,'A backpack in trouble','MAIN HALL'],
  [96,'Wire the questions to their replies.','INTERCOM'],
  [39,'Mr. Saymaz follows the call to the library.','DISTRACTION'],
  [21,'Find a secret locker.','MAIN HALL'],
  [83,'Build the sentence to unlock the passage.','SECRET LOCKER'],
  [46,'Slip out at the other end of the hall.','SHORTCUT'],
  [23,'One more trick in the science lab…','SCIENCE LAB'],
  [85,'Mix the right ingredients.','MIST MIXER'],
  [50,'Twelve seconds to sneak past him.','INVISIBLE']
 ]
 window.cuts6=cuts
 const place=(x,z,r,id,tx,tz,th)=>{
  h.pose(x,z,r,.153,id)
  a.x=tx;a.z=tz;a.h=th;a.meter=0;a.last=null;a.visible=false;a.prev=null
  a.inspect('Listen',th);g.setDriver(a);h.draw()
 }
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
 window.stageShot=(i,n,render=true)=>{
  if(n===0){
   if(i===0)place(7.33,-3.68,3.03,0,7.62,-.23,pi)
   if(i===1||i===4||i===7){k.open([,0,,,1,,,3][i]);if(!k.active)throw Error('no station '+i)}
   if(i===3)place(7.38,1.27,1.57,0,.15,3.97,0)
   if(i===6)place(13.26,.581,-pi/2,0,15.2,-1.15,0)
   if(i===8)place(15.25,3.84,0,0,15.2,-.72,0)
  }
  const q=k.puzzle
  if(i===1&&q){
   for(let j=0;j<3;j++){
    if(n===10+j*23)k.choose(j)
    if(n===21+j*23)k.choose(3+q.order.indexOf(j))
   }
  }
  if(i===4&&q&&[11,26,41,56].includes(n))k.choose(q.order.indexOf(q.used.length))
  if(i===5&&n===5)k.open(1)
  if(i===7&&q&&[12,34,56].includes(n))k.choose(q.order.indexOf(q.requests[q.used.length]))
  if(i===8){
   if(n===3)key('KeyW',true)
   if(n===23)key('KeyW',false)
  }
  h.step(1/18,render)
  return {name:a.phase,active:k.active,success:[...k.stations.wins],rides:k.stations.rides,x:h.state().x,z:h.state().z,cloak:a.cloak}
 }
 return cuts.map(c=>c[0])
}
