import assert from 'node:assert/strict'
import {build} from './src/room.js'
import {zone,ground} from './src/plan.js'
import {buildPaths,buildSight,distance} from './src/paths.js'
import {tours,Hunter} from './src/hunt.js'
const {solid,V,I,parts}=build(),nav=buildPaths(solid),ray=buildSight(V,I,parts)
let paths=0
for(const [x,z] of tours.flat())for(const [a,b] of tours.flat()){
 assert(nav.free(x,z))
 let start={x,z},dest={x:a,z:b}
 for(let p of nav.path(start,dest)){
  assert(nav.clear(start,p));assert(zone(p.x,p.z)<8)
  start=p
 }
 assert(distance(start,dest)<.07)
 paths++
}
console.log(nav.count,'connected cells,',paths,'routes')
assert(!nav.free(-4.02,6.6)&&!nav.free(19.05,6.6))
assert(ray(7.6,1.6,-3.98,3,.3,-3.98)) // open doorway
assert(!ray(7.6,1.6,0,3,.3,0))
assert(!ray(0,1.66,.35,1.54,.205,.35))
assert(ray(0,.66,.35,1.54,.205,.35))
const teacher=()=>new Hunter(nav,ray,()=>.15)
const eye=h=>({x:h.x+.1*Math.sin(h.h),z:h.z+.1*Math.cos(h.h),y:ground(h.x,h.z)+1.66,h:h.h})
const student={x:7.5,z:-4,y:.009,height:.53,r:.19,moving:false,locked:true,parked:false,exposed:true}
const tick=(h,p,n)=>{for(let j=0;j<n;j++)h.tick(.05,p,eye(h),4)}
let h=teacher();h.start()
tick(h,{...student,moving:true},159)
assert.equal(h.phase,'count');assert.equal(h.meter,0)
h.inspect('Listen',h.h);tick(h,{...student,parked:true},45)
assert.equal(h.meter,0)
tick(h,student,44)
assert(h.chasing,'stationary prop left in open')
tick(h,{...student,parked:true},36)
assert.equal(h.phase,'caught','hiding in full view after detection')
assert.equal(h.lives,2)
tick(h,student,60);assert.equal(h.phase,'count')
for(let hz of [12,20,30,60]){
 const a=teacher()
 a.h=0;a.inspect('Listen',0)
 let q={...student,z:4,moving:true,locked:false}
 for(let k=0;k<1.28*hz;k++)a.tick(1/hz,q,eye(a),4)
 assert(a.chasing)
 let prev={...a.last};q.x=-3;q.z=1
 for(let k=0;k<1.26*hz;k++)a.tick(1/hz,q,eye(a),4)
 assert.equal(a.escapes,1);assert.deepEqual(prev,a.last);assert.equal(a.phase,'search')
 assert.equal(a.lives,3)
}
let seed=8
h=new Hunter(nav,ray,()=>((seed=seed*16807%2147483647)/2147483647))
h.start()
const seen=new Set()
let area=0,repeat=0
for(let j=0;j<13200;j++){
 if(!(j%540))area=(area+1)%8
 h.tick(.075,{...student,x:-4.02,z:6.6},eye(h),area)
 assert(nav.free(h.x,h.z))
 const z=zone(h.x,h.z)
 assert(z<8);seen.add(z)
 if(h.phase==='patrol'&&h.time>14.9)repeat++
}
console.log('Patrol zones',Array.from(seen),'inspections',h.queries,'feints',h.feints,'long paths',repeat)
assert.equal(seen.size,8)
assert(h.queries>35&&h.feints>12)
console.log('Passed cover, disguise, last sight, recovery, escape and 12–60 Hz checks')

// Every assisted position must settle a chase by a tag or a loss of sight.
// The library's raised desk is just beyond the usual standing tag radius.
const {jobs,forms,surface}=await import('./src/forms.js')
let n=0
for(const {spots,area,form} of jobs)for(const slot of spots){
 const f=forms[form],p={...slot,y:slot.y||surface(slot.x,slot.z),height:f.h,r:f.r,parked:true,locked:true}
 const a=teacher(),result=nav.path({x:7.6,z:3.98},slot).at(-1)
 a.x=result.x;a.z=result.z;a.h=Math.atan2(slot.x-a.x,slot.z-a.z)
 a.enter('chase','DoubleTake');a.last={...slot};a.meter=1
 for(let t=0;t<80&&a.chasing;t++)a.tick(.055,p,eye(a),area)
 assert(!a.chasing,'unresolved chase at '+[form,slot.x,slot.z])
 n++
}
console.log('Chase resolved at all',n,'resting positions')
