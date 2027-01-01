import assert from 'node:assert/strict'
import {Collection,styles,medals} from './src/progress.js'
const store={getItem(){return this.value},setItem(k,v){this.value=v}}
let c=new Collection(store)
for(const m of styles)assert(!c.toggle(m.id))
assert.equal(c.latest.length,0)
assert.deepEqual(c.mark('station',5),[])
assert.deepEqual(c.mark('hide',-1),[])
assert.deepEqual(c.mark('other'),[])
assert.equal(c.mark('hide',0)[0].style,'Sky Captain')
assert.equal(c.mark('station',2)[0].style,'Spellbound')
assert.equal(c.mark('event',0)[0].style,'Orbit')
for(let i=0;i<10;i++){
 for(const [key,v] of [['hide',0],['station',2],['event',0]])assert.deepEqual(c.mark(key,v),[])
}
assert(!c.toggle(5))
assert.equal(c.latest.length,3)
assert(c.toggle(0));assert(c.toggle(2));c.seen()
c=new Collection(store)
assert(c.opened&&c.wearing(0)&&c.wearing(2)&&!c.wearing(1)&&c.saved)
assert(!c.latest.length)
for(const [k,n] of [['station',5],['event',3],['hide',6],['decoy',1],['win',1],['save',1],['bell',1],['vent',1],['perfect',1]]){
 for(let i=0;i<n;i++)c.mark(k,i)
}
assert.equal(c.latest.length,9)
for(let i=0;i<6;i++)c.mark('miso',i)
assert.equal(c.latest.length,10)
assert(medals.every(m=>c.earned(m)))
c.begin()
assert(!c.latest.length)
for(const m of styles){if(!c.wearing(m.id))assert(c.toggle(m.id))}
c=new Collection(store)
assert(styles.every(m=>c.wearing(m.id)))
assert(c.toggle(0));assert(!new Collection(store).wearing(0))
store.value='{"entries":{"hide":-1,"station":32,"event":"3"},"selected":127}'
c=new Collection(store)
assert.equal(c.selected,0)
assert.equal(Object.keys(c.entries).length,0)
store.value='bad json'
c=new Collection(store)
assert(!c.opened&&!c.selected)
assert.equal(c.mark('win')[0].style,'Royal Cone')
const disabled={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}}
c=new Collection(disabled)
c.mark('event',2)
assert(c.toggle(1)&&c.wearing(1)&&!c.saved)
console.log('All 13 thresholds, six style toggles, repeated actions, reload and unavailable storage passed')
