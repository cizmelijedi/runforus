import assert from 'node:assert/strict'
import {build} from './src/room.js'
import {passable,doors} from './src/plan.js'
import {forms,fit} from './src/forms.js'
import {corner} from './src/handling.js'
const {solid}=build(),valid=passable(solid)
let entries=0
for(let f of forms){
 const free=(x,z)=>fit(valid,x,z,f)
 for(let [room,gates] of doors.entries()){
  for(let mid of gates){
   for(let sign of [-1,1]){
    const direction=room%2?1:-1
    const x=(room%2?10.135-f.r:5.065+f.r)-direction*.001
    let z=mid+sign*(.942-f.r+.087)
    if(!free(x,z))continue
    let n=0
    while(!free(x+direction*.042,z)&&n++<7){
     const dz=corner(x,z,direction*.042,0,free)
     if(!dz)break
     assert(Math.abs(dz)<.042&&dz*sign<0)
     z+=dz;assert(free(x,z))
    }
    if(free(x+direction*.042,z))entries++
   }
  }
 }
}
assert(entries>65,String(entries))
assert.equal(corner(0,0,-.048,0,(x,z)=>x>=0),0)
assert.equal(corner(0,0,.048,0,(x,z)=>x<=0||Math.abs(z)>.25),0)
assert.equal(corner(0,0,0,.05,(x,z)=>z<=0||Math.abs(x)>.24),0)
assert.equal(corner(0,0,.042,.04,()=>true),0)
console.log(entries+' approaches across all 12 props passed, plus solid walls and intentional diagonal input')
