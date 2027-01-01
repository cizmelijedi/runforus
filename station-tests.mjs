import assert from 'node:assert/strict'
import {Stations,devices,school,puzzle,approach} from './src/stations.js'
import {Hunter} from './src/hunt.js'
import {build} from './src/room.js'
import {buildPaths,buildSight} from './src/paths.js'
import {zone,passable} from './src/plan.js'
import {forms,fit} from './src/forms.js'
const {V,I,parts,solid}=build()
const paths=buildPaths(solid),ray=buildSight(V,I,parts)
let seed=5678
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const game=new Stations(school,rand),a=new Hunter(paths,ray,rand)
const distinct=new Set(),allowed=passable(solid)
for(const d of devices){
 const {x,z}=approach(d)
 assert.equal(zone(x,z),d.area)
 assert.equal(game.nearest(x,z,d.area),d.id)
 for(const f of forms)assert(fit(allowed,x,z,f),[d.name,f.name])
}
for(const [type,items] of [school.calls,school.bolts,school.mixes].entries()){
 const tested=new Set()
 for(let i=0;i<items.length;i++){
  game.reset()
  const p=game.begin(type)
  assert.equal(game.begin(type),p)
  assert.equal(game.award(p,a),false)
  assert(!tested.has(p.data));tested.add(p.data);distinct.add(p.data)
  const labels=Array.from({length:type===0?6:p.n},(_,i)=>p.label(i))
  assert.equal(new Set(labels).size,labels.length)
  if(type===0)assert(paths.free(...p.data.at))
  for(let j=0;j<p.n;j++){
   const bad=p.order.indexOf((p.requests[j]+1)%p.n),good=p.order.indexOf(p.requests[j])
   if(type===0)assert.equal(p.pick(j),'select')
   if(j===0)assert.equal(p.pick(bad+(type?0:3)),'wrong')
   assert.equal(p.used.length,j)
   const id=good+(type?0:3)
   assert.equal(p.pick(id),j===p.n-1?'done':'right')
   assert.equal(p.pick(id),'ignore')
  }
  assert.equal(p.mistakes,1)
  assert(game.award(p,a))
  assert(!game.award(p,a))
  assert(!game.begin(type))
  if(type===1)assert(game.opened)
 }
}
console.log(distinct.size,'unique tasks solved including wrong attempts, repeated clicks, resume and one-time awards')
const h=new Hunter(paths,ray,rand)
const active={x:7.65,z:-3.28,y:.02,r:.19,height:.53,moving:true}
const step=n=>{for(let i=0;i<n;i++)h.tick(.05,active,{x:h.x,y:1.66,z:h.z,h:h.h},4)}
h.radio(school.calls[0]);assert.equal(h.phase,'count')
step(161);assert.equal(h.phase,'divert')
step(196);assert.equal(h.phase,'divert')
assert.equal(h.lives,3);assert(h.arrived);assert.equal(zone(h.x,h.z),2)
step(6);assert.notEqual(h.phase,'divert')
h.enter('chase','Run');h.last={x:7.1,z:3.71};h.meter=1;h.visible=true
h.mist();assert(!h.chasing);assert.equal(h.cloak,12);assert(!h.visible)
step(235);assert(h.cloak>0);assert.equal(h.lives,3);assert.equal(h.meter,0)
step(7);assert.equal(h.cloak,0)
console.log('Verified all approaches, radio destination, timer expiry and escape from active pursuit')
