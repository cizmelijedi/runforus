import assert from 'node:assert/strict'
import {createLeague} from './src/league.js'
// Synthetic identities and ticket replies. No external network.
const store=Object.create(null)
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:Object.assign(store,{
 getItem(k){return this[k]??null},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}
})})
globalThis.addEventListener=()=>{}
const anna={id:'5-A:gryffindor:0',name:'Demo A',team:'gryffindor',className:'5-A'}
const ben={id:'5-C:ravenclaw:0',name:'Demo C',team:'ravenclaw',className:'5-C'}
let seq=0,actions=[],fail='',block,delayed=false
globalThis.fetch=async(_,opts)=>{
 const data=JSON.parse(opts.body)
 actions.push(data)
 if(data.action==='start'){
  const ticket='test'+(++seq)+data.student
  if(delayed)await new Promise(r=>block=r)
  return Response.json({status:'success',ticket})
 }
 assert.equal(data.action,'claim')
 if(fail==='offline')throw Error()
 if(fail==='busy')return Response.json({retry:true},{status:503})
 if(fail==='refused')return Response.json({status:'error',reason:'too-fast'},{status:400})
 if(fail==='bad')return Response.json({status:'success'})
 return Response.json({status:'success',game:'proppanic',grade:5,team:'ravenclaw',points:fail==='limit'?0:3,reason:fail==='limit'?'device-limit':undefined})
}
let league=createLeague(()=>{})
const station={bank:{id:'g5u1'}}
const make=async(student,ready=true)=>{
 league.choose('g5u1',student)
 league.begin(true,station);league.start();league.start()
 const run=league.current
 if(ready)await run.pending
 return run
}
const rules=(run,n,correct)=>{
 for(let i=0;i<n;i++)run.record.types.add(i)
 run.record.correct=correct;run.record.total=20
}
const claims=()=>actions.filter(e=>e.action==='claim')
await make(null);await league.finish(true);assert.equal(actions.length,0)
for(const [won,types,score] of [[false,2,20],[true,0,20],[true,1,20],[true,2,10]]){
 const r=await make(anna);rules(r,types,score);await league.finish(won)
}
assert.equal(claims().length,0)
delayed=true
const earlier=await make(anna,false);rules(earlier,2,11)
const pending=league.finish(true)
delayed=false
const newer=await make(ben)
block();await pending
assert.equal(claims()[0].ticket,earlier.ticket)
assert.notEqual(newer.ticket,earlier.ticket)
assert.equal(league.current.message,'')
assert.equal(league.current.student.id,ben.id)
rules(newer,2,11);fail='offline'
await Promise.all([league.finish(true),league.finish(true)])
assert.equal(claims().length,2)
assert.equal(league.count,1)
assert(!JSON.stringify(store).includes(ben.name))
fail='busy'
league=createLeague(()=>{})
await new Promise(r=>setTimeout(r,5))
assert.equal(league.count,1)
fail='bad';await league.retry();assert.equal(league.count,1)
fail='';await Promise.all([league.retry(),league.retry()])
assert.equal(league.count,0)
assert.equal(claims().length,5)
assert(claims().slice(1).every(a=>a.ticket===newer.ticket))
for(const [code,why] of [['limit',/limit/],['refused',/quickly/]]){
 const run=await make(ben);rules(run,5,20);fail=code;await league.finish(true)
 assert.match(run.message,why)
 assert.equal(league.count,0)
}
fail='offline'
const run=await make(anna)
run.time-=47*60*60*1000
rules(run,2,14)
await league.finish(true)
assert.match(run.message,/expired/);assert.equal(league.count,0)
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('disabled')}})
league=createLeague(()=>{})
const temp=await make(ben);rules(temp,2,20);await league.finish(true)
assert.match(temp.message,/tab open/);assert.equal(league.count,1)
fail='';await league.retry();assert.equal(league.count,0)
console.log('Guest, loss, insufficient tasks, threshold, old tickets, reload, retry, malformed replies, limits, final refusal, expiry and blocked storage passed.')

