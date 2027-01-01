import {devices,approach} from './src/stations.js'
import {build} from './src/room.js'
import {zone,ground,passable} from './src/plan.js'
import {forms,fit,fitsDuct,jobs,makeRound,accepted} from './src/forms.js'
import {strict as assert} from 'node:assert'
const {solid}=build(),ok=passable(solid)
let fails=[],num=0
for(let [i,f] of forms.entries()){
 const visited=new Uint8Array(270*490),queue=[[76,-46]],found=new Set()
 const id=(a,b)=>(a+54)*490+(b+73)
 while(queue.length){
  const [i,j]=queue.pop(),key=id(i,j)
  if(visited[key])continue
  visited[key]=1
  const x=i/10,z=j/10
  if(!fit(ok,x,z,f))continue
  visited[key]=2;found.add(zone(x,z))
  queue.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])
 }
 assert.equal(found.size,fitsDuct(f)?10:8,'unreachable zone for '+f.name)
 for(const d of devices){
  const s=approach(d)
  assert.equal(visited[id(Math.round(10*s.x),Math.round(10*s.z))],2,f.name+' cannot reach '+d.name)
 }
 for(let t of jobs.filter(j=>j.form===i)){
  for(let s of t.spots){
   num++
   if(!fit(ok,s.ax,s.az,f)||!accepted(t,s.ax,s.az,ok))fails.push([f.name,t.clue,s.ax,s.az,'blocked'])
   let available=false
   for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(visited[id(Math.round(s.ax*10)+a,Math.round(s.az*10)+b)]===2)available=true
   if(!available)fails.push([f.name,t.clue,s.ax,s.az,'not reachable'])
  }
 }
 console.log(f.name,'fits',found.size,'areas')
}
for(let i=1;i<1000;i++){
 let a=makeRound(i)
 assert.equal(new Set(a.map(t=>t.form)).size,5)
}
console.log(num,'resting spots,',forms.length * devices.length,'station approaches',fails)
assert.equal(fails.length,0)
