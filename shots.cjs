// Script player inputs and starting positions for the preview. The game handles
// movement, sight checks, reactions and scoring. The director uses a few alternate cameras.
module.exports=()=>{
 const h=playtest,pi=Math.PI
 const key=(on,code='KeyW')=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
 const cuts=[
  [83,'Hide a backpack beside the lockers.','Head start',[7.21,-4.42,2.603,.165,0],[7.62,-.23,pi]],
  [78,'Stay still when he checks under the desk.','Inspection',[1.54,.35,pi,.135,1],[.03,.35,pi/2]],
  [84,'Wait! He might look back.','Fake departure',[7.46,-5.15,pi,.138,4],[7.64,-.4,pi]],
  [99,'He spotted you. Run!','The chase',[7.5,10.34,pi,.148,0],[7.5,13.29,pi]],
  [55,'Small props can escape through a vent.','Getaway',[-4.02,3.83,pi,.242,9],[-1.38,3.98,-pi/2]],
  [81,'“That backpack has homework to do!”','Caught!',[7.415,-4.64,3.10,.198,0],[7.61,-1.11,pi]],
  [87,'A perfect hide in the science lab.','Blended in',[15.33,2.12,1.594,.153,4],[15.21,-.38,0]]
 ]
 const cam=(x,y,z,u,v,w,f=54)=>g.view(x,y,z,Math.atan2(u-x,z-w),Math.atan2(v-y,Math.hypot(u-x,w-z)),f)
 const fps=20
 window.cuts=cuts
 window.shot=(i,k,render=true)=>{
  const [len,title,phase,player,teacher]=cuts[i],t=k/len
  if(!k){
   h.startMode('hunt',true);h.pose(...player)
   const a=h.hunter
   a.random=()=>.19
   ;[a.x,a.z,a.h]=teacher
   h.task([0,1,3,0,2,0,3][i])
   if(i===0)a.start()
   if(i===1||i===6){
    h.step(.05,false);h.attempt()
    for(let j=0;j<11;j++)h.step(.05,false)
    a.inspect(i===1?'DeskInspection':'Inspect',a.h)
   }
   if(i===2)a.feint()
   if(i===3)a.inspect('Listen',pi)
   if(i===4||i===5){
    a.enter('chase','DoubleTake');a.meter=1;a.last={x:player[0],z:player[1]}
   }
   g.setDriver(a)
  }
  if(i===0){
   if(k===6)key(true)
   if(k===29)key(false)
   if(k===31)h.attempt()
  }
  if(i===2){
   if(k===43)key(true,'KeyD')
   if(k===54)key(false,'KeyD')
  }
  if(i===3){
   if(k===0)key(true,'KeyS')
   if(k===78)key(false,'KeyS')
  }
  if(i===4){
   if(k===9)key(true)
   if(k===42)key(false)
  }
  h.step(.05,render&&i!==1&&i!==2&&i!==6)
  let a=h.hunter,s=h.state()
  if(render){
   if(i===1)cam(.925-.19*t,.306,.35-1.73,.93,.51+.39*Math.max(0,Math.cos(2*pi*t)),.35,61)
   if(i===2)cam(6.63+.59*t,1.426-.16*t,-2.87,7.64,1.35,-.4,52)
   if(i===6)cam(15.31-.28*t,1.411,4.45,15.852,1.341,1.75,42)
  }
  return [a.phase,a.clip,a.visible,a.meter,s.index,s.x,s.z,s.hold,a.escapes,a.lives]
 }
 return cuts.map(c=>c[0])
}
