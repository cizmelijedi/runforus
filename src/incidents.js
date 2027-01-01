// All durations use the paused game clock. The camera never accesses a real camera.
export class Incidents{
 constructor(random=Math.random){
  this.random=random
  this.next=random()<.5?'lights':'photo'
  this.reset()
 }
 reset(){
  this.kind=null;this.wait=6+this.random()*4;this.age=0;this.dark=0
  this.pictures=this.flashes=this.blackouts=0;this.result=null;this.first=true
 }
 begin(kind){
  this.next=kind==='photo'?'lights':'photo'
  this.kind=kind;this.age=0;this.result=null;this.first=false;this.still=0
  if(kind==='lights')this.blackouts++
 }
 stop(h){
  if(this.kind)this.wait=12+this.random()*5
  this.kind=null;this.dark=0;this.result=null
  if(h){h.dark=false;h.power=0}
 }
 tick(dt,h,p,index,occupied,enabled){
  if(!enabled||h.frozen||h.phase==='ready'||h.phase==='count'){this.stop(h);return}
  if(!this.kind){
   this.wait-=dt
   if(this.wait>0||this.first&&index===0&&this.wait> -13||occupied||h.occupied||h.chasing||h.copy||p.busy||h.cloak>0)return
   this.begin(this.next)
   return this.kind
  }
  this.age+=dt
  const t=this.age
  if(this.kind==='lights'){
   this.dark=Math.max(0,Math.min(1,t*1.55,(14-t)*1.45))
   h.power=this.dark;h.dark=this.dark>.46
   if(t>=14)this.stop(h)
   return
  }
  if(!this.result){
   if(p.busy||p.moving||this.lastId!==p.id)this.still=0
   else this.still+=dt
   this.lastId=p.id
   if(t>=5){
    this.flashes++;this.photo=p.id
    const frozen=this.still>=.95
    this.result=frozen?'shield':'miss'
    if(frozen){this.pictures++;h.shield=Math.max(h.shield,18)}
    return this.result
   }
  }else if(t>7.65)this.stop(h)
 }
 get banner(){
  if(this.kind==='lights')return ['Lights out','Stay outside his beam',Math.max(1,Math.ceil(14-this.age))+'s',1-this.age/14]
  if(this.result)return this.result==='shield'?['Perfect pose!','Shield ready','✓',1]:['Photo day','You moved! Try next time.','',0]
  return ['Photo day',this.age<3.1?'Hold still for a shield':'Freeze now!',String(Math.max(1,Math.ceil(5-this.age))),1-this.age/5]
 }
}
