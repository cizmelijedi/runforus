import {launchCopy,moveCopy} from './lure.js'
import {checkExit} from './hunts.js'
import {zone,ground} from './plan.js'
import {distance} from './paths.js'
const {PI,atan2,sin,cos,min,max,abs}=Math
export const angle=a=>atan2(sin(a),cos(a))
const bearing=(a,b)=>atan2(b.x-a.x,b.z-a.z)
const lengths={Peek:2.32,DeskInspection:3.56,Listen:2.8,Inspect:3.2,FakeDeparture:4.16,FalseAccusation:3.56,SuspiciousBrow:2.48}
// Room landmarks, with a direction to face on arrival. No prop coordinates are in the itinerary.
export const tours=[
 [[0,-1.64,1.57,'DeskInspection'],[0,.35,-1.57,'DeskInspection'],[0,3.98,-1.57,'Peek'],[-3.88,4.32,0,'Listen']],
 [[15.2,-1.1,-1.57,'Inspect'],[15.2,2.135,1.57,'Peek'],[18.95,3.91,0,'Listen']],
 [[-.43,12.13,1.57,'Inspect'],[-.43,16.55,.62,'Peek'],[-.43,14.59,-1.57,'Listen']],
 [[15.2,11.265,-1.57,'DeskInspection'],[15.2,14.14,1.57,'DeskInspection'],[11.42,16.96,3.14,'Peek']],
 [[7.6,-2.61,-1.27,'Inspect'],[7.6,4,.7,'Listen'],[7.6,10.51,2.02,'Peek'],[7.6,16.9,-1.55,'Listen']],
 [[7.6,18.29,0,'Listen']], [[-3.15,18.15,3.14,'Peek']],
 [[7.6,25.92,2.2,'Peek'],[9.47,32.12,1.57,'Listen'],[4.42,37.38,3,'Inspect'],[12.4,28.2,.24,'Listen']]
]
const nearby=[[4,1,2],[0,4,3],[4,3,6],[2,4,5],[0,1,2,3,5],[7,4],[2,7],[6,5,4]]
const point=([x,z,h,clip])=>({x,z,h,clip})
export class Hunter{
 constructor(nav,ray,random=Math.random){
  this.nav=nav;this.ray=ray;this.random=random
  this.x=7.61;this.z=-.7;this.h=PI
  this.meter=0;this.lives=3;this.escapes=0
  this.visible=false;this.sense=0;this.lost=0;this.route=[];this.turn=0
  this.action=0;this.visit=0;this.queries=0;this.feints=0;this.age=0
  this.copies=1;this.deployed=0;this.foiled=0;this.copy=null;this.remember=-1;this.quiet=0;this.sweeps=0
  this.sprint=0;this.shield=0;this.saves=0;this.gag=null
  this.cloak=0;this.call=null;this.cool=0;this.boost=0;this.rate=1;this.events=[]
  this.enter('ready','Think')
 }
 enter(phase,clip,duration=0){
  if(phase==='count'||phase==='divert'||phase==='bait'||phase==='stunt'){
   this.trace=this.check=null
  }
  this.phase=phase;this.clip=clip;this.limit=duration;this.time=0;this.route=[];this.replan=0
  this.blocked=0;this.reachTime=0;this.rate=1;this.serial=(this.serial||0)+1
 }
 get frozen(){return ['caught','over','won'].includes(this.phase)}
 get chasing(){return this.phase==='chase'}
 get threatened(){return this.chasing||this.phase==='alert'&&this.meter>.5}
 get occupied(){return this.phase==='stunt'||this.phase==='bait'||this.phase==='divert'}
 get blind(){return this.occupied||this.cloak>0||this.phase==='count'||this.phase==='ready'||this.frozen}
 start(){
  if(this.phase!=='ready')return
  this.countdown()
 }
 countdown(){
  this.shield=this.sprint=0;this.gag=null
  this.copy=null;this.meter=0;this.lost=0;this.visible=false;this.last=null;this.cool=this.boost=0
  this.action=0;this.sense=0;this.enter('count','Count',8)
 }
 loseTrail(){
  if(this.chasing)this.escapes++
  this.visible=false;this.sense=0;this.lost=0;this.meter=0;this.action=0
  if(this.chasing||this.phase==='alert')this.trail(true)
 }
 radio(call){
  this.start();this.loseTrail();this.call=call
  if(this.phase!=='count')this.answer()
 }
 answer(){
  const [x,z]=this.call.at
  this.callName=this.call.to;this.call=null
  this.destination={x,z};this.arrived=false
  this.enter('divert','Listen',10)
 }
 mist(){
  this.start();this.loseTrail();this.trace=this.check=null;this.cloak=12
  if(this.phase==='guard')this.sweep()
 }
 stunt(kind,bell=null){
  const [clip,limit]={miso:['DoubleTake',4.35],plane:['DoubleTake',4.6],bubble:['DoubleTake',4.2],sport:['Point',2.18],bell:['Listen',4.7]}[kind]
  if(this.chasing)this.escapes++
  this.meter=this.lost=this.sense=this.action=0
  this.visible=false;this.last=null;this.gag=kind;this.bell=bell;this.arrived=false;this.startH=this.h
  this.enter('stunt',clip,limit)
 }
 perform(dt,p){
  const k=this.gag
  if(this.time>=this.limit){this.gag=null;this.sweep();return}
  if(k==='miso'){
   this.turnTo(bearing(this,this.bell),dt,3.06)
   if(this.time>.72)this.clip=['MoustacheStroke','VictoryLaugh','Surrender','CloseEncounter','SuspiciousBrow','FalseAccusation'][this.bell.id]
  }else if(k==='bell'){
   if(this.time>.4&&!this.arrived&&this.time<3.55)this.arrived=this.moveTo(this.bell.stop,dt,p,true,.39)
   if(this.arrived||this.time<.4||this.time>=3.55){
    this.turnTo(bearing(this,this.bell),dt)
    if(this.arrived||this.time>=3.55){this.clip='FalseAccusation';this.rate=1}
   }
  }else if(k==='plane'){
   if(this.time>.82)this.clip='Surrender'
   if(this.time>3.38)this.clip='Think'
   this.turnTo(this.startH+Math.sin(this.time*3.7)*.53,dt,2.6)
  }else if(k==='bubble'&&this.time>.62)this.clip='MoustacheStroke'
  else if(k==='sport'&&this.time>1.01)this.clip='SuspiciousBrow'
 }
 showMove(seconds=.29){
  this.start()
  if(!this.blind)this.action=max(seconds,this.action)
 }
 throwCopy(x,z,yaw,id,aspect){
  if(this.frozen||this.copy||this.copies<1||this.phase==='ready'||this.phase==='count'||this.occupied)return false
  const copy=launchCopy(this.nav,x,z,yaw,id,this,aspect)
  if(!copy)return false
  this.copy=copy;this.copies--;this.deployed++
  return true
 }
 audible(a,b,maxRange){
  if(distance(a,b)>maxRange||zone(a.x,a.z)!==zone(b.x,b.z)||zone(b.x,b.z)>=8)return false
  return this.ray(a.x,ground(a.x,a.z)+1.13,a.z,b.x,ground(b.x,b.z)+.47,b.z)
 }
 hearDash(x,z){
  if(this.quiet||this.blind||this.chasing||this.phase==='alert'||!this.audible(this,{x,z},6.65))return
  // Investigate a single sound, never the player's updated location.
  this.noise={x,z};checkExit(this,this.noise,'dash');this.enter('listen','Listen',.78);this.events.push('heard')
 }
 sweep(){
  this.enter('sweep','Seek',2.85)
  this.sweepFrom=this.h;this.direction=this.random()>.5?-1:1
  this.sweeps++
 }
 noticeCopy(c){
  if(this.chasing)this.escapes++
  c.noticed=true
  this.foiled++;this.meter=0;this.visible=false;this.sense=0;this.lost=0;this.last=null;this.action=0
  this.recognised=this.remember===c.id
  this.remember=c.id
  const span=this.recognised?2.15:5.25
  c.life=c.age+span
  this.enter('bait','DoubleTake',span)
  this.arrived=false;this.events.push(this.recognised?'recognised':'fooled')
 }
 attendCopy(dt,p,eye){
  const c=this.copy
  if(!c)return false
  if(!moveCopy(c,dt)){
   this.copy=null
   if(this.phase==='bait'){this.events.push('check');this.sweep();return true}
   return false
  }
  if(!c.noticed&&this.phase!=='divert'&&c.age>.034&&
    (this.audible(this,c,7.2)||this.sees(eye,c)))this.noticeCopy(c)
  if(this.phase!=='bait')return false
  if(this.time<.44||this.arrived){this.turnTo(bearing(this,c),dt);return true}
  if(this.replan<=0){this.route=[];this.replan=.26}
  if(this.moveTo(c,dt,p,distance(this,c)>2.32,.96)&&c.age>1.09){
   this.arrived=true;this.rate=1
   this.clip=this.recognised?'SuspiciousBrow':'FalseAccusation'
  }
  return true
 }

 dash(x,z){
  if(this.frozen||this.cool>0)return
  this.showMove(.33);this.boost=.88;this.cool=this.quiet?2.6:5.2
  if(Number.isFinite(x)&&Number.isFinite(z))this.hearDash(x,z)
 }
 turnTo(h,dt,rate=4.3){
  const d=angle(h-this.h),k=rate*dt
  this.h=angle(this.h+min(k,max(-k,d)))
  return abs(d)<=k+.08
 }
 sees(eye,p){
  if(this.blind||zone(p.x,p.z)>=8)return false
  const d=distance(eye,p),wide=this.dark?.52:d<1.17?1.43:this.chasing?1.15:.967
  if(d>(this.dark?7.2:this.chasing?15:11.6)||abs(angle(bearing(eye,p)-eye.h))>wide)return false
  const r=h=>this.ray(eye.x,eye.y,eye.z,p.x,p.y+h,p.z)
  return r(p.height*.76)||r(p.height*.31)
 }
 // Only a visible observation may write to last. A hidden player's new position is never a path target.
 observe(p,eye,dt){
  this.visible=this.sees(eye,p)
  if(this.visible){
   const d=distance(this,p)
   const moves=p.moving||this.action>0
   const watching=this.phase==='alert'&&this.meter>.5&&this.lost<.26
   const tucked=p.locked&&!moves&&(p.parked||!p.exposed)
   const odd=p.locked&&!tucked&&p.exposed
   const evidence=moves?(this.quiet?.53:1.10):watching?.64:tucked?0:odd?.437:d<3.65?.365:.12
   if(this.chasing||evidence>0){
    this.last={x:p.x,z:p.z};this.lost=0
   }else this.lost+=dt
   const factor=min(1.32,max(.53,1.34-d*.076))
   this.meter=this.chasing?1:min(1,max(0,this.meter+dt*(evidence?evidence*factor:-.88)))
  }else{
   this.lost+=dt
   if(!this.chasing)this.meter=max(0,this.meter-dt*.68)
  }
  if(this.chasing){
   if(!this.visible&&(this.lost>=1.16||zone(p.x,p.z)>=8)){
    checkExit(this,this.last,'escape')
    this.escapes++;this.meter=.19;this.events.push(zone(p.x,p.z)>=8?'vent':'escape')
    this.trail(true)
   }
  }else if(this.meter>=1&&this.visible){
   this.check=null;this.events.push('chase')
   this.enter('chase','DoubleTake')
  }else if(this.meter>=.29&&this.visible&&this.phase!=='alert'&&this.last){
   this.enter('alert','SuspiciousBrow')
   this.events.push('alert')
  }else if(this.phase==='alert'&&this.meter<=.08&&this.last)this.trail(false)
 }
 trail(escaped){
  this.destination={...this.last,h:bearing(this,this.last)}
  this.escaped=escaped;this.enter('search','Walk')
 }
 choose(area){
  const here=zone(this.x,this.z)
  const pick=a=>a[Math.floor(this.random()*a.length)]
  // Alternate checking the room named in the clue with a nearby route.
  let target=(this.visit++%2===0&&area!=null)?area:pick(nearby[here])
  let options=tours[target].filter(v=>distance(this,point(v))>1.85)
  if(!options.length)options=tours[target]
  const spot=point(pick(options))
  this.destination=spot;this.enter('patrol','Walk')
 }
 inspect(clip,h){
  this.inspectH=h;this.enter('inspect',clip,lengths[clip]);this.queries++
 }
 feint(){
  this.feints++;this.enter('feint','FakeDeparture',4.16)
 }
 moveTo(target,dt,p,run=false,stop=.085){
  if(distance(this,target)<stop)return true
  if(this.chasing?this.replan<=0:!this.route.length){
   this.route=this.nav.path(this,target);this.replan=.21
  }
  while(this.route.length&&distance(this,this.route[0])<.012)this.route.shift()
  const to=this.route[0]
  if(!to)return true
  const h=bearing(this,to),delta=abs(angle(h-this.h))
  this.turnTo(h,dt,run?6.6:4.65)
  if(delta>1.03){this.clip='Walk';this.rate=1;return false}
  const d=distance(this,to)
  const speed=run?(this.chasing?3.64:3.1):1.45
  this.clip=run?'Run':'Walk';this.rate=speed/(run?3.38:1.204)
  let k=min(d,speed*dt*(delta>.52?.54:1))/d
  let x=this.x+(to.x-this.x)*k,z=this.z+(to.z-this.z)*k
  // Don't walk over a convincing disguise. Stop to look at it, then take another route.
  if(distance({x,z},p)<.34+p.r&&distance({x,z},p)<distance(this,p)){
   this.blocked+=dt
   return this.blocked>.12
  }
  if(!this.nav.free(x,z)){this.route=[];this.blocked+=dt;return this.blocked>.38}
  this.blocked=0;this.x=x;this.z=z
  if(k>=1)this.route.shift()
  return !this.route.length
 }
 tick(dt,p,eye,area){
  this.age+=dt;this.time+=dt;this.replan-=dt
  this.cool=max(0,this.cool-dt);this.boost=max(0,this.boost-dt)
  if(this.phase==='ready'){
   if(p.moving)this.start()
   return
  }
  if(this.phase==='count'){
   if(this.time>=4&&this.time-dt<4)this.serial++
   if(this.time>=this.limit){if(this.call)this.answer();else this.choose(area);this.events.push('go')}
   return
  }
  if(this.phase==='caught'){
   if(this.time>1.33)this.clip='VictoryLaugh'
   if(this.time>2.85){
    if(this.lives){this.countdown();this.events.push('retry')}
    else {this.enter('over','Celebrate');this.events.push('over')}
   }
   return
  }
  if(this.frozen)return
  this.cloak=max(0,this.cloak-dt)
  this.quiet=max(0,this.quiet-dt)
  this.shield=max(0,this.shield-dt);this.sprint=max(0,this.sprint-dt)
  if(this.phase==='stunt'){this.perform(dt,p);return}
  if(this.attendCopy(dt,p,eye))return
  if(this.phase==='divert'){
   if(this.time>=this.limit){this.choose(area);return}
   if(this.time<.72||this.arrived)return
   const dest=this.destination
   if(this.moveTo(dest,dt,p,true,.4)){
    this.arrived=true;this.rate=1;this.clip='FalseAccusation'
   }
   return
  }
  this.sense+=dt
  if(this.sense>=.071||p.moving&&this.visible&&this.chasing||this.chasing&&distance(this,p)<1.3){
   this.observe(p,eye,this.sense);this.sense=0
  }
  this.action=max(0,this.action-dt)
  if(this.phase==='alert'){
   this.turnTo(bearing(this,this.last),dt);return
  }
  if(this.chasing){
   if(this.time<.61){this.turnTo(bearing(this,this.last),dt);return}
   // A perch can be more than an arm's length from the nearest walkable
   // cell. Pause to point at a watched prop on the furniture before tagging.
   const reach=this.reachTime>.84&&zone(this.x,this.z)===zone(p.x,p.z)?1.36:.81+p.r*.55
   if(this.visible&&distance(this,p)<reach&&abs(ground(this.x,this.z)-ground(p.x,p.z))<.52&&this.sees(eye,p)){
    if(this.shield>0){
     this.shield=0;this.saves++;this.stunt('bubble');this.events.push('saved');return
    }
    this.lives--;this.boost=0;this.enter('caught','Found');this.events.push('caught')
    return
   }
   if(this.moveTo(this.last,dt,p,true,.45)){
    this.turnTo(bearing(this,this.last),dt)
    this.reachTime=this.visible&&!p.moving?this.reachTime+dt:0
    this.clip=this.visible?'Point':'Listen';this.rate=1
   }else this.reachTime=0
   return
  }
  if(this.phase==='listen'){
   this.turnTo(bearing(this,this.noise),dt,2.94)
   if(this.time>=this.limit){
    this.destination={...this.noise,h:bearing(this,this.noise)}
    this.escaped=false;this.enter('search','Walk')
   }
   return
  }
  if(this.phase==='sweep'){
   // Readable shoulder check, with perception still driven by the eyes.
   this.turnTo(this.sweepFrom+this.direction*1.49*sin(2*PI*this.time/this.limit),dt,3.62)
   if(this.time>=this.limit)this.choose(area)
   return
  }
  if(this.phase==='guard'){
   const post=this.destination
   if(!this.posted){
    if(this.moveTo(post,dt,p,distance(this,post)>3,.24)||this.time>12){
     this.posted=true;this.time=0;this.clip='Seek';this.rate=1
    }
   }else{
    this.turnTo(post.h+.96*sin(this.time*2.45),dt,4)
    if(this.time>2.72)this.choose(area)
   }
   return
  }
  if(this.phase==='search'){
   if(this.moveTo(this.destination,dt,p,distance(this,this.destination)>3,.99)||this.time>6){
    if(this.check&&this.age<this.check.until){
     this.destination=this.check;this.check=null;this.posted=false;this.coolCheck=this.age+22
     this.guards=(this.guards||0)+1
     this.events.push(this.destination.vent?'ventcheck':'doorcheck')
     this.enter('guard','Walk')
     return
    }
    const lab=[0,3].includes(zone(this.x,this.z))
    this.inspect(this.escaped?'FalseAccusation':lab?'DeskInspection':'Peek',bearing(this,this.destination))
   }
   return
  }
  if(this.phase==='patrol'){
   const d=distance(this,this.destination)
   if(this.moveTo(this.destination,dt,p,d>6.5||d>3.8&&this.clip==='Run')||this.time>15){
    this.inspect(this.destination.clip,this.destination.h)
   }
   return
  }
  if(this.phase==='inspect'){
   this.turnTo(this.inspectH,dt)
   if(this.time>=this.limit){
    const tactic=this.random()
    if(tactic>.7)this.sweep()
    else if(this.queries%3===1||tactic<.21)this.feint()
    else this.choose(area)
   }
  }else if(this.phase==='feint'&&this.time>=this.limit)this.choose(area)
 }
}

