import assert from 'node:assert/strict'
import {perches,CatTrail,bitCount} from './src/miso.js'
import {waveform} from './src/foley.js'
import {Collection} from './src/progress.js'
import {Hunter} from './src/hunt.js'
import {build} from './src/room.js'
import {ground,zone,passable} from './src/plan.js'
import {fit,forms} from './src/forms.js'
import views from './cat-browser.cjs'
import {buildSight,buildPaths} from './src/paths.js'
const {solid,V,I,parts}=build(),nav=buildPaths(solid),ray=buildSight(V,I,parts),ok=passable(solid)
const storage={getItem(){return this.data},setItem(k,v){this.data=v}}
const badges=new Collection(storage)
const texts=new Set()
for(const s of perches){
 const [x,z,,,form]=views[s.id];assert(fit(ok,x,z,forms[form]));assert.equal(zone(x,z),s.area)
 for(let left=0;left<2;left++)for(let answer=0;answer<2;answer++)for(let n=0;n<3;n++){
  const rolls=[answer?.2:.7,left?.2:.7,(n+.4)/3]
  const trail=new CatTrail(()=>rolls.shift())
  assert(trail.open(s));assert.equal(trail.active.text,s.asks[answer][n])
  texts.add(trail.active.text)
  assert.equal(trail.active.order[0],left)
  const q=trail.active;assert(!trail.choose(0))
  assert(!trail.close());assert(trail.open(s))
  assert.equal(trail.active,q)
  trail.tick(.56)
  const idx=q.order.indexOf(answer)
  assert.equal(trail.choose(1-idx),'retry')
  assert.equal(trail.choose(idx),undefined)
  assert.equal(trail.done,0)
  trail.tick(.75)
  assert.equal(trail.choose(idx),'solved');assert(!trail.choose(idx))
  assert.equal(trail.close(),s);assert(!trail.open(s))
  badges.mark('miso',s.id)
  assert.equal(bitCount(trail.done),1)
  trail.begin();assert(trail.open(s))
 }
}
assert.equal(texts.size,36);assert.equal(badges.latest.length,1)
assert.equal(new Collection(storage).entries.miso,63)
const silent={getItem(){throw Error()},setItem(){throw Error()}}
const tmp=new Collection(silent)
for(const s of perches)tmp.mark('miso',s.id)
assert.equal(tmp.entries.miso,63)
console.log('All 36 prompts, both orders, retry lock, cancel, six approaches, crown and blocked storage passed')
const s=perches[0],h=new Hunter(nav,ray),trail=new CatTrail()
h.x=7.62;h.z=1
assert(!trail.distract(h,s));h.start();assert(!trail.distract(h,s))
h.inspect('Listen',0);h.x=3.9;assert(!trail.distract(h,s))
h.x=7.62;h.z=14;assert(!trail.distract(h,s))
h.z=1;h.mist();assert(!trail.distract(h,s));h.cloak=0;h.ray=()=>false;assert(!trail.distract(h,s))
h.ray=ray;h.enter('chase','Run');h.meter=1
assert(trail.distract(h,s));assert.equal(h.gag,'miso');assert.equal(h.escapes,1)
assert(!trail.distract(h,s))
const p={x:7.62,z:1,y:0,moving:true,r:.19,height:.53}
for(let j=0;j<85;j++)h.tick(.05,p,{x:h.x,z:h.z,h:h.h,y:1.66},4)
assert.equal(h.phase,'stunt');assert.equal(h.lives,3)
for(let j=0;j<3;j++)h.tick(.05,p,{x:h.x,z:h.z,h:h.h,y:1.66},4)
assert.equal(h.phase,'sweep')
console.log('Counting, range, walls, mist, chase break, no stacking, recovery and hearts passed')
for(const key of [...forms.keys(),'meow','yes','no']){
 const data=waveform(key),peak=Math.max(...data.map(Math.abs))
 assert(peak>.04&&peak<.85)
 assert(data.every(Number.isFinite))
 assert(Math.abs(data.at(-1))<1e-5)
}
console.log('All 12 landing sounds and three Miso sounds passed')

