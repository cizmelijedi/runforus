import {zone,ground,names} from './plan.js'
// Every scene has a physical perch, two objects and prompts for either object.
// Local +Z points out of the box towards the player.
const data=[
 [4,5.711,.87,.64,Math.PI/2,'Locker mix-up',
  ['Red cap','Blue top hat'],
  [['Give me the red cap.','Find the baseball cap.','I want the shorter hat.'],['Give me the blue hat.','Which hat is taller?','I want the top hat.']],
  'I can see you, Miso!'],
 [0,-1.533,1.615,5.066,Math.PI,'Snack break',
  ['Apple','Doughnut'],
  [['Pass me the fruit.','Which snack grows on a tree?','I want the red apple.'],['Which snack has a hole?','Pass me the doughnut.','Find the pink icing.']],
  'Is it lunchtime?'],
 [1,15.2,1.024,-4.75,0,'Space club',
  ['Rocket','Planet'],
  [['Which one can we fly in?','Launch the rocket.','Find the one with fins.'],['Which one has rings?','Show me the planet.','Find the round one.']],
  'Miso in space!'],
 [2,2.29,1.611,14.762,0,'Secret shelf',
  ['Book','Key'],
  [['Find something to read.','Which one has pages?','Hand me the book.'],['Which one opens a lock?','Which one is made of gold?','Find the key.']],
  'Quiet, please!'],
 [3,15.32,.855,9.145,0,'Art club',
  ['Paintbrush','Palette'],
  [['Pass me the brush.','Find the one with bristles.','Which one leaves a stroke?'],['Where can I mix colours?','Pass me the palette.','Which one has a thumb hole?']],
  'My new look?'],
 [7,18.838,-1.898,32.57,-Math.PI/2,'Court captain',
  ['Basketball','Football'],
  [['Which ball is orange?','Pass me the basketball.','Choose the ball for the hoop.'],['Choose the ball for the goal.','Find the black and white ball.','Pass me the football.']],
  'Who is the coach?']
]
export const perches=data.map(([area,x,y,z,r,title,toys,asks,line],id)=>({id,area,x,y,z,r,title,toys,asks,line,name:names[area],at:[x,y+.555,z],radius:.36}))
export const bitCount=n=>n?1+bitCount(n&(n-1)):0
export class CatTrail{
 constructor(rng=Math.random){this.rng=rng;this.begin()}
 begin(){this.done=0;this.active=null;this.pending=[];this.disturbed=0}
 open(site){
  if(this.active||!perches.includes(site)||this.done&(1<<site.id))return false
  const i=site.id
  if(!this.pending[i]){
   const answer=+(this.rng()<.5),left=+(this.rng()<.5)
   this.pending[i]={site,answer,order:[left,1-left],text:site.asks[answer][Math.floor(this.rng()*3)]}
  }
  this.active=this.pending[i];this.age=0;this.miss=-1;this.win=-1;this.wrong=-2
  return true
 }
 tick(dt){if(this.active)this.age+=dt}
 choose(side){
  if(!this.active||this.win>=0||this.age<.32||this.age-this.wrong<.48||![0,1].includes(side))return
  const {answer,order,site}=this.active
  if(answer!==order[side]){
   this.wrong=this.age;this.miss=side
   return 'retry'
  }
  this.win=this.age;this.done|=1<<site.id
  return 'solved'
 }
 close(){
  const solved=this.active&&this.win>=0?this.active.site:null
  this.active=null
  return solved
 }
 // A meow must be close, in the same space, with a clear acoustic path.
 distract(h,s){
  if(!h||h.blind||h.copy||zone(h.x,h.z)!==s.area||Math.hypot(h.x-s.x,h.z-s.z)>7.4)return false
  if(!h.ray(h.x,ground(h.x,h.z)+1.59,h.z,...s.at))return false
  h.stunt('miso',s);this.disturbed++
  return true
 }
}
