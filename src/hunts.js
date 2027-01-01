import {jobs} from './forms.js'
import {zone,doors} from './plan.js'
export const pick=(options,random)=>options[Math.floor(random()*options.length)]
const id=j=>jobs.indexOf(j)
const dataKey='prop-panic.routes.1'
export function readHistory(){
 try{
  const a=JSON.parse(localStorage.getItem(dataKey))
  if(Array.isArray(a)&&a.length<=10&&a.every(i=>Number.isInteger(i)&&jobs[i]))return a
 }catch{}
 return []
}
// Backtracking allows a choice of the first rooms without painting the final clue into a corner.
export function route(history,random=Math.random){
 const avoid=history.slice(0,5)
 const tasks=[]
 function fill(){
  if(tasks.length===5)return true
  const candidates=jobs.filter((j,i)=>!avoid.includes(i)&&!tasks.some(v=>v.form===j.form||v.area===j.area)
   &&(tasks.length>0||[0,1,4].includes(j.area)))
  const order=candidates.map(j=>({j,rank:random()+(history.includes(id(j))?1:0)})).sort((a,b)=>a.rank-b.rank)
  for(const {j} of order){
   tasks.push(j)
   if(fill())return true
   tasks.pop()
  }
  return false
 }
 if(!fill())throw Error('No compatible hunt')
 return tasks
}
export class HuntRoute{
 constructor(history=readHistory(),random=Math.random){
  this.history=history;this.random=random;this.clues=[]
 }
 begin(retry=false){
  if(!retry||!this.clues.length){
   this.initial=this.clues.length===0&&!this.history.length
   this.clues=this.initial?jobs.slice(0,5):route(this.clues.length?this.clues.map(id).concat(this.history.filter(i=>!this.clues.includes(jobs[i])).slice(0,5)):this.history,this.random)
   this.original=[...this.clues]
  }else this.clues=[...this.original]
  this.stamps=new Set();this.spent=new Set();this.past=[];this.option=null
  return this.clues
 }
 remember(){
  // Only the clue indexes are stored, never a player's name or location.
  this.history=this.clues.map(id).concat(this.history.filter(i=>!this.clues.includes(jobs[i]))).slice(0,10)
  try{localStorage.setItem(dataKey,JSON.stringify(this.history))}catch{}
 }
 earn(type){this.stamps.add(type)}
 get credits(){return this.stamps.size-this.spent.size}
 offer(index){
  const current=this.clues[index]
  if(!current||this.spent.has(index)||this.credits<=0)return null
  if(this.option?.index===index)return this.option.item
  const choices=jobs.filter(j=>!this.clues.some(v=>v.form===j.form)&&!this.past.includes(j)
   &&j.area!==current.area&&j.area!==this.clues[index-1]?.area&&j.area!==this.clues[index+1]?.area)
  const fresh=choices.filter(j=>!this.clues.some(t=>t.area===j.area))
  const eligible=fresh.length?fresh:choices
  const newClues=eligible.filter(j=>!this.history.slice(0,5).includes(id(j)))
  const item=pick(newClues.length?newClues:eligible,this.random)
  this.option={item,index}
  return item
 }
 swap(index,offer){
  if(!offer||this.offer(index)!==offer)return false
  this.spent.add(index);this.past.push(this.clues[index]);this.clues[index]=offer;this.option=null
  return true
 }
}
// Remember only a seen escape or an audible dash. Two incidents in one room
// prompt a check at its nearest doorway. Do not consult the current player.
export function checkExit(h,evidence,kind){
 if(!Number.isFinite(evidence?.x)||!Number.isFinite(evidence?.z))return
 const room=zone(evidence.x,evidence.z)
 if(room>4&&room!==7)return
 const old=h.trace
 h.trace={room,at:h.age}
 if(h.age<(h.coolCheck||0))return
 const vent=kind==='escape'&&room<4&&Math.abs(evidence.x-(room%2?19.05:-4.02))<.82&&Math.abs(evidence.z-6.6)<1.82
 if(!vent&&!(old?.room===room&&h.age-old.at<35))return
 let choices
 if(vent){
  // Approach the far opening by the hall. The adult never enters a duct.
  choices=[[room%2?19.05:-4.02,room<2?8.29:4.98,room<2?Math.PI:0]]
 }else if(room===7)choices=[[7.6,25.1,0],[-3.15,27.09,0]]
 else if(room===4)choices=doors.flatMap((pair,i)=>pair.map(z=>[i%2?9.52:5.66,z,i%2?Math.PI/2:-Math.PI/2]))
 else choices=doors[room].map(z=>[room%2?9.51:5.68,z,room%2?Math.PI/2:-Math.PI/2])
 choices=choices.filter(([x,z])=>h.nav.free(x,z))
 if(!choices.length)return
 const dist=v=>Math.hypot(v[0]-evidence.x,v[1]-evidence.z)
 const [x,z,angle]=choices.sort((a,b)=>dist(a)-dist(b))[0]
 h.check={x,z,h:angle,vent,until:h.age+(vent?17:11)}
 h.trace=null
}

