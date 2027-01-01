import assert from 'node:assert/strict'
import {buildLesson,Record,unitIds} from './src/bank.js'
import {puzzle,Stations} from './src/stations.js'
import source from './src/lessons.js'
let tested=0,bankCounts=[0,0,0,0,0]
const random=(()=>{let x=37;return ()=>((x=x*16807%2147483647)/2147483647)})()
const menu=[5,6,7,8].flatMap(grade=>Array.from({length:grade<7?10:12},(_,i)=>'g'+grade+'u'+(i+1)))
assert.deepEqual(unitIds.slice().sort(),menu.sort())
const unique=a=>assert.equal(new Set(a.map(v=>v.toLowerCase().trim())).size,a.length)
for(const id of menu){
 const original=JSON.parse(source[id])
 const bank=buildLesson(id,random)
 const decks=['calls','bolts','mixes','press','shelves']
 const stations=new Stations(bank,random)
 for(let type=0;type<5;type++){
  const deck=bank[decks[type]];assert(deck.length)
  bankCounts[type]+=deck.length
  for(let n=0;n<=deck.length;n++){
   const p=stations.begin(type),d=p.data,r=new Record()
   const choose=i=>{const result=p.pick(i);r.answer(p,result);return result}
   if(type===0){
    assert(d.to&&d.at.length===2);assert.equal(d.pairs.length,3)
    unique(d.pairs.map(a=>a[0]));unique(d.pairs.map(a=>a[1]))
    assert.equal(choose(0),'select')
    assert.equal(choose(3+p.order.indexOf(1)),'wrong')
    assert.equal(choose(3+p.order.indexOf(1)),'wrong')
    assert.equal(stations.begin(type),p)
    choose(3+p.order.indexOf(0))
    for(let i=1;i<3;i++){choose(3+p.order.indexOf(i));choose(i)}
   }else if(type<3){
    if(type===1){unique(d);assert.equal(d.length,4)}
    else{unique(d.map(x=>x[0]));unique(d.map(x=>x[1]));assert.equal(d.length,3)}
    for(const n of p.requests)choose(p.order.indexOf(n))
   }else if(type===3){
    for(const row of d){
     const cat=original.c.find(c=>c[0]===row[0])
     unique(row.slice(1));assert(row.slice(1,4).every(w=>cat[1].includes(w)));assert(cat[2].includes(row[4]))
     choose(p.orders[p.page].indexOf(3))
    }
   }else{
    unique(d.slice(2))
    const [a,b]=d.slice(0,2).map(title=>original.c.find(c=>c[0]===title))
    for(let i=2;i<6;i++)assert((i<4?a:b)[1].includes(d[i])&&(i<4?b:a)[2].includes(d[i]))
    for(let i=0;i<4;i++)choose(Math.floor(p.orders[0][p.page]/2))
   }
   assert(p.done);assert.equal(r.total,p.n);assert.equal(r.correct,p.n-(type===0?1:0));assert(!r.eligible)
   stations.unfinished[type]=null;tested++
  }
 }
}
const rec=new Record()
for(let j=0;j<5;j++){
 const p=puzzle(1,['One','two','three','four'],random)
 for(let i=0;i<4;i++){
  if(j<3&&i<3)rec.answer(p,p.pick(p.order.indexOf((i+1)%4)))
  rec.answer(p,p.pick(p.order.indexOf(i)))
 }
}
assert.equal(rec.accuracy,55);assert(!rec.eligible)
rec.types.add(3);assert(rec.eligible)
rec.correct--;assert(!rec.eligible)
console.log('All 44 lessons and five station types, '+tested+' solved puzzles including deck refills, distinct stations and 55% boundary passed.',bankCounts)

