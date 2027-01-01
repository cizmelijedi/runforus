import source from './lessons.js'
import {school} from './stations.js'
export const unitIds=Object.keys(source)
export const unitLabel=id=>'Grade '+id[1]+' · '+(+id[1]<7?'Theme ':'Unit ')+id.slice(3)
export function buildLesson(id,random=Math.random){
 const {q,b,v,c,s}=JSON.parse(source[id])
 function shuffled(a){
  const r=a.slice()
  for(let i=r.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}
  return r
 }
 // Send the matched call to a real room, independent of the subject being studied.
 const rooms=shuffled(school.calls.slice(0,4))
 const calls=q.map((pairs,i)=>({...rooms[i%4],pairs}))
 const vocab=shuffled(v),mixes=[]
 for(let i=0;i<vocab.length;i+=3)mixes.push([0,1,2].map(j=>vocab[(i+j)%vocab.length]))
 function page([title,yes,no]){return [title,...shuffled(yes).slice(0,3),no[Math.floor(random()*no.length)]]}
 const press=Array.from({length:12},()=>shuffled(c).slice(0,2).map(page))
 const shelves=Array.from({length:12},(_,k)=>{
  const [a,b,x,y]=s[k%s.length]
  const [i,j,u,v]=random()<.5?[a,b,x,y]:[b,a,y,x]
  const books=(cat,idx)=>shuffled(idx).slice(0,2).map(n=>c[cat][1][n])
  return [c[i][0],c[j][0],...books(i,u),...books(j,v)]
 })
 return {id,calls,bolts:b,mixes,press,shelves}
}
export class Record{
 constructor(){this.types=new Set();this.steps=new WeakMap();this.total=0;this.correct=0}
 answer(task,result){
  if(!['wrong','right','done'].includes(result))return
  // Match by question on the intercom, otherwise by the next required slot.
  const n=task.type===0?(result==='wrong'?task.lastQuestion:task.joined[task.joined.length-1][0]):task.used.length-(result==='wrong'?0:1)
  if(!this.steps.has(task))this.steps.set(task,new Set())
  const answered=this.steps.get(task)
  if(!answered.has(n)){answered.add(n);this.total++;if(result!=='wrong')this.correct++}
  if(result==='done')this.types.add(task.type)
 }
 get accuracy(){return this.total?Math.floor(100*this.correct/this.total):0}
 get eligible(){return this.types.size>=2&&this.accuracy>=55}
 get summary(){return this.types.size+(this.types.size===1?' station type':' station types')+(this.total?' · '+this.correct+'/'+this.total+' first try ('+this.accuracy+'%)':'')}
}
