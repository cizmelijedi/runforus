import assert from 'node:assert/strict'
import {build} from './src/room.js'
import {zone} from './src/plan.js'
import {buildPaths,buildSight} from './src/paths.js'
import {bells,breaks,placements,Recess} from './src/recess.js'
import {Hunter} from './src/hunt.js'
const {V,I,parts,solid}=build(),nav=buildPaths(solid),ray=buildSight(V,I,parts)
let seed=77281
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const r=new Recess(nav,ray,random),p={x:7.46,y:.01,z:-3.98,height:.53,r:.19,moving:false}
const bot=(x=7.6,z=.86)=>{const a=new Hunter(nav,ray,random);a.x=x;a.z=z;a.h=Math.PI;a.inspect('Listen',a.h);return a}
const eye=a=>({x:a.x,y:1.63,z:a.z,h:a.h})
const step=(a,n,u=p)=>{for(let i=0;i<n;i++)a.tick(.05,u,eye(a),4)}
const trigger=(a,n=1,visible=()=>true)=>{for(let i=0;i<n;i++)r.tick(.05,a,p,Math.PI,1.77,false,visible)}
const chase=a=>{a.enter('chase','Run');a.last={x:p.x,z:p.z};a.visible=true;a.meter=1;a.time=.85}
const a=bot(),text=new Set()
let last=-1
for(let i=0;i<120;i++){
 const bag=new Set()
 for(let j=0;j<3;j++){
  const row=r.draw()
  assert.notEqual(row.type,last);last=row.type;bag.add(last)
  assert.equal(row.answer===0?row.left:1-row.left,row.variant)
  text.add(row.text)
 }
 assert.equal(bag.size,3)
}
assert.equal(text.size,18)
for(const [type,data] of breaks.entries())for(let variant of [0,1])for(let card=0;card<data.pairs.length;card++){
 const a=bot()
 r.reset();r.wait=0;r.deck=[type];r.cards[type]=card;r.random=()=>variant?.75:.25
 trigger(a,6)
 const q=r.offer
 assert.equal(q.text,data.pairs[card][variant])
 const id=q.answer
 assert.equal(r.choose(1-id,a,p),'wrong');assert.equal(a.lives,3)
 trigger(a,7)
 assert.equal(r.choose(id,a,p),['plane','shield','sport'][type])
 assert(!r.choose(id,a,p))
 assert.equal(r.wins[type],1)
 if(type===0)assert(a.gag==='plane'&&a.blind)
 if(type===1)assert.equal(a.shield,24)
 if(type===2)assert(a.sprint===7&&a.gag==='sport')
}
console.log('18 English prompts, retries and one-time rewards passed, with 120 shuffled cycles')
for(const b of bells){
 const user={...p,x:7.51,z:b.z-2.05}
 assert(nav.free(b.stop.x,b.stop.z))
 const h=bot(7.52,b.z+2)
 r.reset();chase(h)
 assert.equal(r.ring(b.id,h,user),'bell')
 assert.equal(r.ring(b.id,h,user),'cool')
 assert.equal(h.escapes,1);assert.equal(h.meter,0)
 step(h,72,user);assert(h.arrived)
 step(h,24,user);assert.equal(h.phase,'sweep')
 trigger(h,522);assert.equal(r.cool[b.id],0)
}
r.reset()
assert.equal(r.ring(0,bot(7.62,10.22),p),'far')
assert.equal(r.ring(0,bot(11.61,-2.72),p),'far')
assert.equal(r.ring(0,bot(),{x:11.3,z:-2.7}),'near')
const tag=bot(7.46,-3.23)
tag.shield=24;chase(tag);step(tag,1)
assert.deepEqual([tag.shield,tag.saves,tag.lives,tag.escapes,tag.gag],[0,1,3,1,'bubble'])
assert.equal(r.ring(0,tag,p),'busy')
assert(!tag.throwCopy(p.x,p.z,3.11,0))
step(tag,85);assert.equal(tag.phase,'sweep')
tag.h=Math.PI;chase(tag);step(tag,1)
assert.equal(tag.lives,2)
const expiry=bot()
expiry.shield=24;expiry.sprint=7;expiry.cloak=30
step(expiry,141);assert(expiry.shield>16&&!expiry.sprint);step(expiry,340);assert(!expiry.shield)
console.log('All three bell approaches and cooldowns, distance and wall checks, shield rescue, second catch and power expiry passed')
r.reset();r.wait=0
a.countdown();trigger(a,120);assert(!r.offer)
a.inspect('Listen',Math.PI);trigger(a,10,()=>false);assert(!r.offer)
trigger(a,12)
const shown=r.offer;assert(shown)
trigger(a,30,()=>false);assert(!r.offer&&r.pending)
trigger(a,10);assert.equal(r.offer.text,shown.text);assert(r.offer.leftTime<12)
trigger(a,260);assert(!r.offer&&!r.pending);assert.equal(a.lives,3)
for(const [x,z] of [[-4.02,6.18],[19.04,6.25],[7.66,22],[-3.3,23]])assert.equal(placements(nav,ray,{x,z},a,0,.5),null)
let pairs=0,rooms=new Set()
for(const aspect of [.45,1.78])for(const [x,z] of [[7.46,-3.98],[0,.35],[15.2,2.1],[-.43,14.56],[15.2,14.14],[9.5,32.13]]){
 for(let j=0;j<24;j++){
  const s=placements(nav,ray,{x,z},a,j*Math.PI/12,aspect)
  if(!s)continue
  for(const v of s){
   assert.equal(zone(v.x,v.z),zone(x,z));assert(nav.fit(v.x,v.z,false,.38,1.28))
  }
  rooms.add(zone(x,z));pairs++
 }
}
assert.equal(rooms.size,6)
console.log(pairs,'clear locations tested across all six spaces, with unavailable floors, expiry and moving out of view checked')
