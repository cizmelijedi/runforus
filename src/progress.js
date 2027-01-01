// A single local collection. Only distinct completed objectives are stored.
// A retry, reload or second award for the same action cannot mint extra badges.
export const medals=[
 ['First hide','Complete a hiding clue.', 'hide',1,'star',0,'Sky Captain'],
 ['Word wizard','Solve any English station.', 'station',1,'book',2,'Spellbound'],
 ['Quick thinker','Win a school event.', 'event',1,'bolt',1,'Orbit'],
 ['Seeing double','Fool Mr. Saymaz with a decoy.', 'decoy',1,'mask',4,'Moon Walker'],
 ['All around school','Solve all five station types.', 'station',5,'key',5,'Captain Cocoa'],
 ['Hide and seek champion','Win a live hunt.', 'win',1,'cup',6,'Royal Cone'],
 ['Bell ringer','Lure Mr. Saymaz with a bell.', 'bell',1,'bell'],
 ['Escape artist','Escape a chase through a vent.', 'vent',1,'wind'],
 ['All three surprises','Win all three school event types.', 'event',3,'spark'],
 ['Costume collector','Complete clues as six different props.', 'hide',6,'bag'],
 ['Bubble rescue','Use a bubble to stop a catch.', 'save',1,'heart'],
 ['Untouchable','Win a live hunt with all three hearts.', 'perfect',1,'crown'],
 ['Miso’s friend','Help Miso in six rooms to earn a tiny crown.', 'miso',6,'paw']
].map(([name,task,key,n,icon,id,style],index)=>({name,task,key,n,icon,id,style,index}))
export const styles=medals.filter(m=>m.style)
const flags={miso:6,hide:12,station:5,event:3,decoy:1,win:1,bell:1,vent:1,save:1,perfect:1}
const id='prop-panic.collection.1'
const bits=x=>{let n=0;while(x){n++;x&=x-1}return n}
export class Collection{
 constructor(store){
  this.entries={};this.selected=0;this.saved=true;this.latest=[];this.opened=false
  try{
   this.store=store||localStorage
   const data=JSON.parse(this.store.getItem(id)||'{}')
   this.opened=data?.opened===true
   for(const [key,len] of Object.entries(flags)){
    const v=data?.entries?.[key]
    if(Number.isInteger(v)&&v>0&&v<2**len)this.entries[key]=v
   }
   this.selected=styles.reduce((s,m)=>s|(this.earned(m)?(data?.selected|0)&1<<m.id:0),0)
   this.write()
  }catch{this.saved=false}
 }
 write(){
  try{
   this.store.setItem(id,JSON.stringify({entries:this.entries,selected:this.selected,opened:this.opened}))
   this.saved=true
  }catch{this.saved=false}
 }
 seen(){this.opened=true;this.write()}
 begin(){this.latest=[]}
 count(m){return Math.min(m.n,bits(this.entries[m.key]|0))}
 earned(m){return this.count(m)===m.n}
 wearing(i){return !!(this.selected&1<<i)}
 toggle(i){
  const m=styles.find(m=>m.id===i)
  if(!m||!this.earned(m))return false
  this.selected^=1<<i;this.write()
  return true
 }
 mark(key,index=0){
  if(!Object.hasOwnProperty.call(flags,key)||!Number.isInteger(index)||index<0||index>=flags[key])return []
  const old=this.entries[key]|0,v=old|(1<<index)
  if(old===v)return []
  this.entries[key]=v
  const unlocked=medals.filter(m=>m.key===key&&m.n===bits(v))
  this.latest.push(...unlocked)
  this.write()
  return unlocked
 }
}
