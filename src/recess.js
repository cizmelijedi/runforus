import {zone,ground} from './plan.js'
import {surface} from './forms.js'
import {distance} from './paths.js'

// The order of cards and the answer side are independent of the patrol RNG.
// Each row is an instruction for variant A or B of the same physical object.
export const breaks=[
 {name:'Paper planes',benefit:'Plane parade',pairs:[
  ['Launch the blue plane.','Launch the red plane.'],
  ['Fly the plane with stars.','Fly the striped plane.'],
  ['Send the plane without stripes.','Send the plane without stars.']
 ],hint:['Look for stars.','Look for stripes.']},
 {name:'Bubble break',benefit:'One free escape',pairs:[
  ['Pop the bigger bubble.','Pop the smaller bubble.'],
  ['Tap the large bubble.','Tap the little bubble.'],
  ['Find the bubble with a fish.','Find the bubble without a fish.']
 ],hint:['Find the big one.','Find the small one.']},
 {name:'Sports day',benefit:'Super speed',pairs:[
  ['Tap the basketball.','Tap the football.'],
  ['Pick the orange ball.','Pick the black and white ball.'],
  ['Choose the ball for the hoop.','Choose the ball for the goal.']
 ],hint:['Find the orange ball.','Look for black and white.']}
]
export const bells=[[9.54,-.83,-1],[9.54,7.38,-1],[5.66,11.66,1]].map(([x,z,side],id)=>({id,x,z,side,at:[x,1.34,z],stop:{x:x+side*.71,z}}))
const flat=i=>i<=4||i===7
const {sin,cos,max}=Math
const clear=(ray,from,to)=>ray(from.x,from.y,from.z,...to.at)
export function placements(nav,ray,p,a,yaw,aspect,visible=()=>true){
 const area=zone(p.x,p.z)
 if(!flat(area))return null
 const width=aspect<.68?.61:.84,head={x:p.x,y:ground(p.x,p.z)+.75,z:p.z}
 for(const dist of [2.66,2.04,3.45,1.64,4.34]){
  for(const off of [0,-.26,.26,-.48,.48]){
   let spots=[]
   for(const sign of [-1,1]){
    const lat=sign*width+dist*off
    const x=p.x+sin(yaw)*dist+cos(yaw)*lat,z=p.z-cos(yaw)*dist+sin(yaw)*lat
    if(zone(x,z)!==area||!nav.fit(x,z,false,.38,1.28))break
    const y=surface(x,z)
    const spot={x,y,z,at:[x,y+.66,z]}
    if(distance(a,spot)<.88||!clear(ray,head,spot)||!visible(spot))break
    spots.push(spot)
   }
   if(spots.length===2)return spots
  }
 }
 return null
}
export class Recess {
 constructor(nav,ray,random=Math.random){
  this.nav=nav;this.ray=ray;this.random=random;this.deck=[];this.last=-1;this.cards=[0,0,0]
  this.reset()
 }
 reset(){
  this.pending=null;this.offer=null;this.fx=null;this.wait=2.45+this.random()*1.3
  this.cool=[0,0,0];this.wins=[0,0,0];this.bells=0;this.misses=0
 }
 draw(){
  if(!this.deck.length){
   const t=[0,1,2]
   while(t.length)this.deck.push(t.splice(Math.floor(t.length*this.random()),1)[0])
   if(this.deck[0]===this.last)this.deck.reverse()
  }
  const type=this.last=this.deck.shift(),card=this.cards[type]++%3
  const variant=this.random()<.5?0:1,left=this.random()<.5?0:1
  return {type,card,variant,left,text:breaks[type].pairs[card][variant],answer:left===variant?0:1}
 }
 begin(a,p,yaw,aspect,visible){
  const spots=placements(this.nav,this.ray,p,a,yaw,aspect,visible)
  if(!spots)return false
  const next=this.pending||this.draw()
  this.pending=null
  this.offer={...next,spots,area:zone(p.x,p.z),leftTime:next.leftTime??13,age:0,away:0,wrong:-1,shake:0}
  return true
 }
 close(){
  this.offer=this.pending=null;this.wait=10+this.random()*6
 }
 tick(dt,a,p,yaw,aspect,busy,visible,playing=true){
  if(a.frozen||a.phase==='ready'||a.phase==='count'){
   if(a.frozen){this.offer=this.pending=this.fx=null;this.wait=3}
   return
  }
  for(let i=0;i<3;i++)this.cool[i]=max(0,this.cool[i]-dt)
  if(this.fx&&(this.fx.age+=dt)>1.24)this.fx=null
  if(!playing){this.offer=this.pending=null;return}
  const blocked=busy||p.locked||a.occupied||a.copy||a.cloak>0||!flat(zone(p.x,p.z))
  const q=this.offer
  if(q){
   q.age+=dt;q.leftTime-=dt;q.shake=max(0,q.shake-dt)
   if(q.leftTime<=0){this.close();return}
   const leftRoom=zone(p.x,p.z)!==q.area
   const away=leftRoom||q.spots.some(s=>distance(s,p)>6.8||!visible(s,true))
   q.away=away?q.away+dt:0
   if(blocked||leftRoom||q.away>1.3){
    // A player moving into another room gets the same items and time left.
    this.offer=null;this.pending=q;this.wait=.32
   }
   return
  }
  if(this.pending){
   this.pending.leftTime-=dt
   if(this.pending.leftTime<1.15){this.close();return}
  }
  if(blocked)return
  this.wait-=dt
  if(this.wait<=0){
   if(this.begin(a,p,yaw,aspect,visible))return 'open'
   this.wait=.4
  }
 }
 choose(id,a,p){
  const q=this.offer
  if(!q||q.age<.2||a.frozen||a.occupied||a.copy||a.cloak||p.locked||!Number.isInteger(id)||id<0||id>1)return
  const spot=q.spots[id]
  if(zone(p.x,p.z)!==q.area||distance(p,spot)>7||!clear(this.ray,{x:p.x,y:ground(p.x,p.z)+.75,z:p.z},spot))return
  if(q.shake>.68)return
  if(id!==q.answer){q.wrong=id;q.shake=.94;this.misses++;return 'wrong'}
  this.fx={...spot,age:0,type:q.type,variant:q.variant}
  this.wins[q.type]++
  if(q.type===0)a.stunt('plane')
  if(q.type===1)a.shield=24
  if(q.type===2){
   a.sprint=7;a.cool=0
   if(a.audible(a,p,7.2))a.stunt('sport')
  }
  this.close()
  return ['plane','shield','sport'][q.type]
 }
 ring(id,a,p){
  const b=bells[id]
  if(!b||a.frozen||p.locked||zone(p.x,p.z)!==4||distance(p,b)>7.5||
    !clear(this.ray,{x:p.x,y:1,z:p.z},b))return 'near'
  if(a.phase==='count'||a.phase==='ready')return 'count'
  if(this.cool[id])return 'cool'
  if(a.occupied||a.copy||a.cloak)return 'busy'
  if(zone(a.x,a.z)!==4||distance(a,b)>8.5||!clear(this.ray,{x:a.x,y:1.56,z:a.z},b))return 'far'
  a.stunt('bell',b)
  this.cool[id]=26;this.bells++
  return 'bell'
 }
}
