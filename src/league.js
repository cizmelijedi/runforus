// The game sends a ticket on a win. Only the English League sets and grants points.
import {unitIds,Record,buildLesson} from './bank.js'
export const teams={gryffindor:'Gryffindor',hufflepuff:'Golden Titan Bear',ravenclaw:'Ravenclaw',slytherin:'Slytherin'}
export const game='proppanic'
export const rules='Win the hunt, finish 2 different stations and get at least 55% right on the first try.'
const endpoint='https://mrsaymaz.netlify.app/api/ulti'
const prefix='prop-panic-10.',ttl=47*3600000
function read(key){try{return JSON.parse(localStorage.getItem(prefix+key))}catch{return null}}
function save(key,data){
 try{localStorage.setItem(prefix+key,JSON.stringify(data));return true}catch{return false}
}
function randomId(){
 const buf=new Uint8Array(12)
 if(globalThis.crypto?.getRandomValues)globalThis.crypto.getRandomValues(buf)
 else for(let i=0;i<buf.length;i++)buf[i]=Math.floor(256*Math.random())
 return Array.from(buf,b=>b.toString(16).padStart(2,'0')).join('')
}
async function post(fields){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),10000)
 try{
  const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields),signal:abort.signal,credentials:'omit',referrerPolicy:'no-referrer'})
  const data=await res.json()
  if(res.status>=500||[408,429].includes(res.status)||data?.retry)return null
  if(res.ok&&data?.status==='success')return data
  if(res.status===400||data?.status==='error'||res.status===403)return {refused:true,reason:data?.reason}
  return null
 }catch{return null}finally{clearTimeout(timer)}
}
export async function students(grade){
 const response=await post({action:'roster',grade})
 if(!Array.isArray(response?.students)||+response.grade!==grade)return null
 const seen=new Set()
 return response.students.filter(p=>{
  if(!p||typeof p.name!=='string'||!p.name.trim()||typeof p.id!=='string'||!/^[A-Za-z0-9:_-]{1,100}$/.test(p.id)||seen.has(p.id)||
   !Object.hasOwnProperty.call(teams,p.team)||!/^[5-8]-[A-Z]$/.test(p.className)||+p.className[0]!==grade)return false
  seen.add(p.id);return true
 }).sort((a,b)=>a.name.localeCompare(b.name,'tr')||a.id.localeCompare(b.id))
}
export async function pools(grade){
 const response=await post({action:'pools',grade})
 const s=response?.settings,c=s?.games?.[game]
 if(!s)return null
 const base=c?.points?.relaxed?.[0],e=s.featuredUnits?.[grade],m=s.featuredMultiplier
 const enabled=!!(s.enabled&&c?.enabled!==false&&Number.isSafeInteger(base)&&base>0)
 const timeDelta=Number.isFinite(response.now)?response.now-Date.now():0
 return {enabled,base,expires:e?.until-Date.now()-timeDelta,active:p=>enabled&&!s.offClasses?.includes(p.className),
  points(p){return response.classPools?.[p.className]?.[p.team]?.points??response.pools?.[grade]?.[p.team]?.points},
  boost(unit){
   const now=Date.now()+timeDelta
   return enabled&&Number.isSafeInteger(m)&&m>1&&e?.units?.[game]===unit&&e.from<=now&&now<e.until?m:1
  }}
}
const reasons={'too-fast':'The hunt ended too quickly for Ulti.',expired:'The ticket expired.',off:'Ulti is off for this game.','device-limit':'This device reached its daily limit.','team-limit':'Your team reached its daily limit.','student-limit':'You reached your daily limit.'}
function receipt(reply){
 const note=reasons[reply.reason]||''
 if(!Number.isSafeInteger(reply.points)||reply.points<1)return note||'The League did not award Ulti.'
 return (reply.duplicate?'Already counted · ':'')+'+'+reply.points+' Ulti · '+(reply.className||'Grade '+reply.grade)+' '+(teams[reply.team]||'')+(note?' · '+note:'')
}
export function createLeague(update){
 const last=read('pass'),queue=new Map(),waiting=new Map()
 let selected={unit:unitIds.includes(last?.unit)?last.unit:'g5u1',student:null}
 let current=null,device=read('device'),busy=0,latest=''
 if(typeof device!=='string'||!/^[a-f0-9]{24}$/.test(device)){device=randomId();save('device',device)}
 function choose(unit,student){
  selected={unit,student}
  save('pass',{unit,id:student?.id||''})
 }
 function refresh(){update(current,queue.size,busy,latest)}
 function erase(k){
  queue.delete(k)
  try{localStorage.removeItem(prefix+k)}catch{}
 }
 function restore(){
  try{
   for(const tag of Object.keys(localStorage))if(tag.startsWith(prefix+'win.')){
    const k=tag.slice(prefix.length),val=read(k)
    if(typeof val?.ticket==='string'&&Number.isFinite(val.time)&&typeof val.device==='string')queue.set(k,val)
   }
  }catch{}
 }
 async function send(k,item){
  if(waiting.has(k))return
  function show(msg){
   latest=msg
   if(current?.key===k)current.message=msg
  }
  if(Date.now()-item.time>=ttl){erase(k);show('The saved win expired.');refresh();return}
  waiting.set(k,true);busy++;refresh()
  try{
   const answer=await post({action:'claim',ticket:item.ticket,device:item.device})
   if(answer?.refused){
    erase(k);show(reasons[answer.reason]||'The League declined this win.')
   }else if(answer&&answer.game===game&&Number.isSafeInteger(answer.points)&&answer.points>=0&&teams[answer.team]&&[5,6,7,8].includes(answer.grade)){
    erase(k);show(receipt(answer))
   }else{
    show(item.stored?'Win saved. Reconnect to send it.':'Pending · Keep this tab open to retry.')
   }
  }finally{busy--;waiting.delete(k);refresh()}
 }
 async function retry(){
  restore()
  for(const [k,item] of [...queue])await send(k,item)
 }
 function request(r){
  if(!r||r.end||!r.student||r.ticket||r.pending||r.refused)return
  const {student,unit}=r
  r.time=Date.now()
  r.message='Connecting to the League…'
  r.pending=post({action:'start',game,grade:+unit[1],unit,student:student.id,team:student.team,arena:0,pace:'relaxed',device}).then(reply=>{
   r.ticket=typeof reply?.ticket==='string'?reply.ticket:null
   r.refused=!!reply?.refused
   if(!r.end)r.message=r.ticket?'':r.refused?'Ulti unavailable for this hunt.':'No ticket yet. Reconnect during the hunt.'
   r.pending=null
   if(r===current)refresh()
  })
  refresh()
 }
 function begin(live,stations){
  current=null
  if(!live&&stations)selected={...selected,student:null}
  if(live){
   const {unit}=selected
   if(stations.bank.id!==unit){
    stations.bank=buildLesson(unit);stations.decks=null
   }
   current={...selected,record:new Record(),key:'win.'+randomId(),message:''}
  }
  refresh()
 }
 function answer(task,result){
  if(!current||current.end)return
  current.record.answer(task,result)
  if(result==='done')request(current)
  if(result!=='select'&&result!=='ignore')refresh()
 }
 async function finish(won){
  const r=current
  if(!r||r.end)return
  r.end=true
  if(!r.student){r.message='Guest hunt · No Ulti';refresh();return}
  if(!won||!r.record.eligible){
   r.message=!won?'Win a hunt to earn Ulti.':r.record.types.size<2?'Next time, finish two different stations for Ulti.':'Reach 55% on the first try for Ulti.'
   refresh();return
  }
  if(r.pending)await r.pending
  if(!r.ticket){r.message='No League ticket for this hunt. No Ulti was sent.';refresh();return}
  const item={ticket:r.ticket,time:r.time,device,stored:true}
  item.stored=save(r.key,item);queue.set(r.key,item)
  r.message='Checking your win…'
  await send(r.key,item)
 }
 restore()
 addEventListener('online',()=>{retry();request(current)})
 if(queue.size)retry()
 return {choose,begin,answer,finish,start:()=>{if(!current?.time)request(current)},retry,refresh,
  get profile(){return selected},get current(){return current},get saved(){return read('pass')},
  get count(){return queue.size},get pending(){return busy}}
}
