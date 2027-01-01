import assert from 'node:assert/strict'
import {build} from './src/room.js'
import {buildPaths,buildSight} from './src/paths.js'
import {forms} from './src/forms.js'
import {zone} from './src/plan.js'
import {Hunter} from './src/hunt.js'
import {Stations,school} from './src/stations.js'
import {launchCopy,moveCopy} from './src/lure.js'
const {V,I,parts,solid}=build(),paths=buildPaths(solid),ray=buildSight(V,I,parts)
let seed=234
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const game=new Stations(school,random),actor=new Hunter(paths,ray,random)
const seen=new Set()
for(const type of [3,4]){
 const press=type===3,items=press?school.press:school.shelves
 for(let i=0;i<items.length;i++){
  game.reset()
  const p=game.begin(type),amount=actor.copies
  assert(!seen.has(p.data));seen.add(p.data)
  assert(!game.award(p,actor));assert.equal(p.pick(-1),'ignore')
  assert.equal(p.pick(press?4:2),'ignore')
  for(let j=0;j<p.n;j++){
   const labels=Array.from({length:press?4:2},(_,k)=>p.label(k))
   assert.equal(new Set(labels).size,labels.length)
   const id=press?labels.indexOf(p.data[j][4]):Number(p.data.slice(4).includes(p.subject))
   assert.equal(p.pick((id+1)%labels.length),'wrong')
   assert.equal(p.used.length,j)
   assert.equal(game.begin(type),p)
   assert.equal(p.pick(id),j===p.n-1?'done':'right')
  }
  assert.equal(p.mistakes,p.n)
  assert.equal(p.pick(0),'ignore')
  assert(game.award(p,actor));assert(!game.award(p,actor))
  assert.equal(actor.copies,press?amount+2:amount)
  if(!press)assert.equal(actor.quiet,20)
  game.tick((press?22:32)-.1);assert.equal(game.begin(type),null)
  game.tick(.11)
  assert.equal(game.cool[type],0)
 }
}
console.log(seen.size,'new tasks passed, including one retry per answer, resume, one reward per task and cooldowns')
const h=new Hunter(paths,ray,random),pi=Math.PI
const remote={x:9,z:32,y:-2.38,r:.19,height:.53,moving:false,locked:true,parked:true}
function advance(a,n,p=remote){for(let i=0;i<n;i++)a.tick(.05,p,{x:a.x,y:1.62,z:a.z,h:a.h},4)}
const send=(id=0)=>h.throwCopy(7.32,-3.44,3.10,id)
assert(!send());h.start();assert(!send());advance(h,161)
assert(!h.throwCopy(-4,6.25,0,0));assert(!h.throwCopy(7.64,20,0,0));assert.equal(h.copies,1)
for(const id of [0,0,4]){
 const repeat=h.remember===id
 h.x=7.6;h.z=-.25;h.h=pi;h.visible=true;h.meter=1;h.last={x:7.32,z:-3.44}
 h.enter('chase','Run')
 assert(send(id));assert(!send(id));advance(h,1)
 assert.equal(h.phase,'bait');assert.equal(h.recognised,repeat)
 assert.equal(h.limit,repeat?2.15:5.25)
 assert(!h.visible&&h.meter===0&&h.last===null)
 advance(h,repeat?44:106)
 assert.equal(h.phase,'sweep');assert(!h.copy)
 h.copies++
}
assert.deepEqual([h.deployed,h.foiled,h.escapes,h.sweeps],[3,3,3,3])
const far=new Hunter(paths,ray,random)
far.inspect('Listen',pi);assert(far.throwCopy(9.5,32,pi,0))
advance(far,129);assert(!far.copy&&!far.foiled&&!far.copies)
console.log('Bait, repeat recognition, costume switch, escape credit, expiry, missed lure, count and restricted floors passed')
const newBot=()=>{const a=new Hunter(paths,ray,random);a.h=0;a.inspect('Listen',0);return a}
const loud=newBot();loud.dash(7.3,-3.2)
assert.equal(loud.phase,'listen');assert.equal(loud.cool,5.2)
advance(loud,16);assert.equal(loud.phase,'search')
assert.equal(loud.destination.z,-3.2);assert(!loud.last)
const wall=newBot();wall.x=7.6;wall.z=.31;wall.dash(3.2,.32)
assert.equal(wall.phase,'inspect')
const quiet=newBot();quiet.quiet=20;quiet.dash(7.3,-3.2)
assert.equal(quiet.cool,2.6);assert.equal(quiet.phase,'inspect')
const movie={x:7.62,z:1,r:.19,y:.02,height:.53,moving:true}
const normal=newBot()
advance(normal,2,movie);advance(quiet,2,movie)
assert(quiet.visible&&quiet.meter>0&&normal.meter>quiet.meter*2)
advance(quiet,400);assert.equal(quiet.quiet,0)
console.log('Origin-only noise search, wall, quiet boost and expiry, lower suspicion with sight preserved passed')
let trials=0
for(let id=0;id<forms.length;id++){
 const f=forms[id]
 for(const ratio of [.45,1.78]){
  let total=0
  for(const [x,z] of [[7.32,-3.44],[7.11,14.3],[0,.35],[-.45,14.59],[15.2,14.14],[15.2,-1.1],[9.46,32.12]]){
   for(let r=0;r<6.28;r+=.79){
    const c=launchCopy(paths,x,z,r,id,actor,ratio)
    if(!c)continue
    for(let m=0;m<48;m++){
     moveCopy(c,1/36)
     assert.equal(zone(c.x,c.z),zone(x,z))
     assert(paths.fit(c.x,c.z,false,f.r,f.h+.26),[f.name,c.x,c.z])
    }
    total++;trials++
   }
  }
  assert(total>20)
 }
}
console.log(trials,'collision-checked paths for all 12 prop shapes, landscape and portrait')
