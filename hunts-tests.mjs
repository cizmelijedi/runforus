import assert from 'node:assert/strict'
import {HuntRoute,checkExit,readHistory} from './src/hunts.js'
import {jobs} from './src/forms.js'
import {Incidents} from './src/incidents.js'
import {build} from './src/room.js'
import {zone,ground} from './src/plan.js'
import {buildPaths,buildSight,distance} from './src/paths.js'
import {Hunter} from './src/hunt.js'
let seed=9827
const draw=()=>((seed=seed*16807%2147483647)/2147483647)
let route=new HuntRoute([],draw)
assert.deepEqual(route.begin(),jobs.slice(0,5))
route.remember()
for(let i=0;i<2000;i++){
 if(i%3===0)route=new HuntRoute(route.history,draw)
 const clues=route.begin(),start=clues.slice()
 assert.equal(clues.length,5)
 assert.equal(new Set(clues.map(t=>t.area)).size,5)
 assert.equal(new Set(clues.map(t=>t.form)).size,5)
 assert([0,1,4].includes(clues[0].area))
 assert(!clues.some(t=>route.history.slice(0,5).includes(jobs.indexOf(t))))
 assert.equal(route.offer(0),null)
 for(let j=0;j<5;j++){
  route.earn(j);route.earn(j)
  assert.equal(route.credits,1)
  const opt=route.offer(j)
  assert(opt&&opt!==clues[j]&&opt.area!==clues[j].area)
  assert(!clues.some(v=>v.form===opt.form))
  assert.equal(route.offer(j),opt)
  assert(!route.swap(j,clues[j]))
  assert(route.swap(j,opt))
  assert.equal(route.credits,0)
  assert(!route.swap(j,opt))
  assert(!clues.some((v,i)=>v.area===clues[i-1]?.area))
 }
 if(i%2===0)assert.deepEqual(route.begin(true),start)
 route.remember()
}
globalThis.localStorage={getItem(){return '[999]'}}
assert.deepEqual(readHistory(),[])
console.log('2,000 routes and 10,000 swaps passed, including restarts, repeat stations and invalid history')
const {solid,V,I,parts}=build(),nav=buildPaths(solid),ray=buildSight(V,I,parts)
const hunter=()=>new Hunter(nav,ray,draw)
const eye=h=>({x:h.x,z:h.z,y:ground(h.x,h.z)+1.64,h:h.h})
const distant={x:8,z:37,y:-2.39,height:.51,r:.19,parked:true,locked:true}
function verifyPost(h,vent){
 let arrived=false
 for(let i=0;i<430;i++){
  h.tick(.05,distant,eye(h),4)
  assert(zone(h.x,h.z)<8)
  if(h.phase==='guard'&&h.posted){
   assert.equal(h.destination.vent,vent)
   assert(distance(h,h.destination)<.28,JSON.stringify([h.x,h.z,h.destination]))
   arrived=true;break
  }
 }
 assert(arrived)
 for(let i=0;i<60;i++)h.tick(.05,distant,eye(h),4)
 assert.notEqual(h.phase,'guard')
 assert.equal(h.guards,1)
}
for(const x of [-4.02,19.05])for(const z of [4.98,8.29]){
 const h=hunter()
 h.x=x;h.z=z;h.last={x,z};h.enter('chase','Run')
 h.observe({...distant,x,z:6.6},eye(h),.1)
 assert(h.check.vent)
 assert.equal(h.check.z,z<6?8.29:4.98)
 verifyPost(h,true)
}
const h=hunter()
h.x=7.6;h.z=.1;h.inspect('Listen',0)
h.hearDash(7.6,1.2);assert(!h.check)
h.age+=6;h.hearDash(7.6,1.8);assert(h.check)
verifyPost(h,false)
h.hearDash(7.6,1.4);h.hearDash(7.6,1.4);assert(!h.check)
h.age+=30;h.trace=null
checkExit(h,{x:7.6,z:3},'escape');h.age+=36
checkExit(h,{x:7.6,z:3},'escape');assert(!h.check)
checkExit(h,{x:7.6,z:3},'escape');assert(h.check)
h.mist();assert(!h.check&&!h.trace)
console.log('Observed exits, trace timeout, door cooldown, mist and all four far-vent paths passed')
const a=hunter()
a.x=7.6;a.z=-4;a.h=0;a.inspect('Think',0)
const see=(x,z)=>a.sees(eye(a),{...distant,x,z,y:.01})
assert(see(7.6,4)&&see(9.1,-2.5))
a.dark=true
assert(!see(7.6,4)&&!see(9.1,-2.5)&&see(7.6,2.85))
a.h=-Math.PI/2;a.z=0;assert(!see(3,0))
const e=new Incidents(()=>.1),p={id:2,moving:false}
const tick=(n,block=false)=>{for(let i=0;i<n;i++)e.tick(.05,a,p,1,block,true)}
tick(290,true);assert(!e.kind)
tick(20);assert.equal(e.kind,'lights');assert(a.dark)
tick(268);assert(!e.kind&&!a.dark)
tick(280);assert.equal(e.kind,'photo')
tick(104);assert.equal(e.result,'shield');assert.equal(a.shield,18)
e.stop(a);a.shield=0;e.begin('photo')
tick(92);p.moving=true;tick(1);p.moving=false;tick(11)
assert.equal(e.result,'miss');assert.equal(a.shield,0)
e.stop(a);e.begin('lights');tick(15)
e.tick(.05,a,p,1,false,false)
assert(!e.kind&&!a.dark&&!a.power)
console.log('Beam angle, distance, walls, mutually exclusive events, shield, movement and settings passed')
