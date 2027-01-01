import {build} from './src/room.js'
import {stops} from './src/map.js'
import {zone,passable,names,ground,doors} from './src/plan.js'
import {route} from './src/patrol.js'
import {navigatorFor} from './src/navigate.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {solid,targets}=build(),ok=passable(solid)
const navigate=navigatorFor(ok)
for(let [i,[x,y,z]] of stops.entries())assert(ok(x,z,y<1),'spawn '+i)
for(let [i,[len,n,z,u,h,b,x,v]] of route.entries())for(let j=0;j<=100;j++)assert(ok(x+(v-x)*j/100,z+(u-z)*j/100,false,.26),'patrol '+i)
for(let [i,zs] of doors.entries())for(let z of zs)for(let x=-1;x<=1;x+=.04)assert(ok((i%2?10.3:4.9)+x,z),'door '+i+' '+z)
for(let x of [-4.02,19.05])for(let z=5;z<8.24;z+=.025){
 assert(ok(x,z,true),'vent '+x+' '+z)
 if(Math.abs(z-6.6)<.99)assert(!ok(x,z),'height fail')
}
for(let x of [7.6,-3.15])for(let z=18;z<27.1;z+=.05){
 assert(ok(x,z),'slope '+x+' '+z)
 assert(Math.abs(ground(x,z)-ground(x,z+.055))<.035)
}
for(let low of [false,true]){
 let seen=new Set(),stack=[[76,-52]],points=[],zones=new Set()
 while(stack.length){
  let [i,j]=stack.pop(),key=i*10000+j
  if(seen.has(key))continue
  seen.add(key)
  let x=i*.1,z=j*.1
  if(!ok(x,z,low))continue
  points.push([x,z]);zones.add(zone(x,z))
  stack.push([i-1,j],[i+1,j],[i,j-1],[i,j+1])
 }
 console.log(low?'prop':'standing',points.length,'cells',Array.from(zones).map(k=>names[k]))
 assert.equal(zones.size,low?10:8)
 if(!low){
  const views=targets.map(o=>{
   let [x,y,z]=o.at
   const dist=p=>Math.hypot(x-p[0],z-p[1])
   let list=points.filter((p,k)=>k%7===0&&zone(x,z)===zone(...p)&&dist(p)>.73&&dist(p)<2.64).sort((p,k)=>dist(p)-dist(k))
   assert(list.length>0,o.name)
   return list.filter((p,i)=>i%4===0).slice(0,24).map(([a,b])=>[a,ground(a,b)+1.4,b,Math.atan2(x-a,b-z),Math.atan2(y-ground(a,b)-1.4,Math.hypot(x-a,z-b)),61])
  })
  fs.writeFileSync('views.json',JSON.stringify(views))
 }
 for(let o of targets)for(let [x,y,z] of stops){
  if(y<1&&!low)continue
  if(zone(x,z)!==zone(o.at[0],o.at[2])&&navigate(x,z,low,o)===o)console.log('bad hint',o.name,low,x,z)
 }
}
console.log('Valid route, spawns, doors and slopes.',targets.length,'targets')

