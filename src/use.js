import {devices,Stations} from './stations.js'
import {mount,cabinet,tunnel,mistEffect} from './machines.js'
import {zone} from './plan.js'
const $=id=>document.getElementById(id)
const set=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text}
export function workshop(g,player,api){
 const stations=new Stations(),mounted=mount(g),ghost=mistEffect(player)
 let d=null,p=null,model=null,age=0,finish=0,lock=0,dirty=0,near=-1,ride=false
 function reset(){
  if(d)close(true)
  mounted.update(null,0,0,0);stations.reset();near=-1;ghost(false)
  $('useStation').hidden=$('perk').hidden=true
 }
 function prompt(s){
  if(!s.h||s.h.frozen||s.locked||player.busy)return -1
  return stations.nearest(s.x,s.z,zone(s.x,s.z),s.priority)
 }
 function sync(render){
  const s=api.state(),h=s.h
 
  if(!render)return
  mounted.update(h?stations:null,s.x,s.z,s.t)
  ghost(!!h&&h.cloak>0,s.t,s.form)
  near=prompt(s)
  $('useStation').hidden=near<0
  if(near>=0){
   const a=devices[near],cd=Math.ceil(stations.cool[a.type])
   const travel=a.type===1&&stations.opened
   $('useStation').dataset.kind=a.type
   $('useStation').disabled=cd>0
   set('stationName',travel?'Travel':a.name)
   set('stationGoal',cd>0?'Ready in '+cd+'s':travel?near===1?'To the library':'To 6-C':['Distract him','Unlock shortcut','Turn invisible','Print two decoys','Get quiet steps'][a.type])
  }
  let perks=[]
  if(h&&!h.frozen){
   if(h.shield>0)perks.push('Shield · '+Math.ceil(h.shield)+'s')
   if(h.sprint>0)perks.push('Speed · '+Math.ceil(h.sprint)+'s')
   if(h.quiet>0)perks.push('Quiet · '+Math.ceil(h.quiet)+'s')
   if(h.call)perks.push('Call queued')
   if(h.phase==='divert')perks.push(h.callName+' · '+Math.ceil(h.limit-h.time)+'s')
   if(h.cloak>0)perks.push('Invisible · '+Math.ceil(h.cloak)+'s')
  }
  $('perk').hidden=!perks.length
  set('perk',perks.join('   /   '))
 }
 function resize(){
  if(!d)return
  model?.dispose()
  model=ride?tunnel(g):cabinet(g,d,p,choose)
  dirty=age+.6
  model.draw(ride?age/1.04:.018)
 }
 function open(id=prompt(api.state())){
  const s=api.state()
  if(d||id<0||!s.h||s.locked||player.busy||s.h.frozen||s.paused)return false
  if(prompt({...s,priority:id})!==id){api.track(id);return false}
  const a=devices[id]
  if(stations.cool[a.type]>0){api.notice('Recharging…');return false}
  d=a;age=0;finish=0;lock=0;ride=a.type===1&&stations.opened
  p=ride?null:stations.begin(d.type)
  api.pause();player.root.visible=false
  document.body.classList.add('station')
  $('stationLayer').hidden=false;$('leaveStation').hidden=ride
  $('controls3d').setAttribute('aria-label',d.name)
  resize();api.swoop(222,ride?818:390,.145)
  if(ride)api.ride(d)
  else $('leaveStation').focus({preventScroll:true})
  return true
 }
 function close(silent=false){
  if(!d)return
  model?.dispose();model=null;player.root.visible=true
  const task=p,spot=d
  d=null;p=null;finish=0;ride=false
  document.body.classList.remove('station')
  $('stationLayer').hidden=true;api.resume()
  if(!silent){
   if(task?.done){
    const call=api.state().h.call
    const text=[call?'Call queued for when he finishes counting.':'Mr. Saymaz is heading to the '+(task.data.to||'').toLowerCase()+'!', 'Shortcut open! Tap Travel to use it.', 'You’re invisible for 12 seconds!','Two decoys ready! Tap Decoy when he’s close.','Quiet steps! Dashes are silent for 20 seconds.'][task.type]
    api.notice(text+(stations.wins[task.type]===1?' +1 clue swap in Props.':''),3.35,true)
   }else if(!task)api.notice(spot.id===1?'You slipped out near the library!':'You slipped out near 6-C!',2.14,true)
   else api.notice('Your progress is saved for this round.',1.7)
   api.draw()
  }
 }
 function choose(i){
  if(!p||age<lock||p.done)return
  const result=p.pick(i)
  api.answer(p,result)
  if(result==='ignore')return
  dirty=age+1.52
  model.feedback(i,result)
  if(result==='select'){api.swoop(205,360,.09);return}
  if(result==='wrong'){api.tone(false);lock=age+.225;return}
  api.tone(true);lock=age+(p.type===2?.736:p.type>=3?.707:.165)
  if(result==='done'){
   const h=api.state().h
   if(stations.award(p,h))api.earned(p.type)
   api.swoop(335,970,.284)
   finish=age+(p.type>=2?1.62:1.32)
  }
 }
 function step(dt,render=true){
  if(!d)return
  age+=dt
  if(ride&&age>=1.04||finish&&age>=finish){close();return}
  if(render&&(ride||age<=dirty||finish||dirty>0&&age-dt<=dirty))model.draw(ride?age/1.04:dt)
 }
 function key(e){
  if(!d)return false
  if(ride){e.preventDefault();return true}
  if(e.key==='Escape'){close();e.preventDefault()}
  else if(!e.repeat&&/^[1-6]$/.test(e.key)){choose(Number(e.key)-1);e.preventDefault()}
  return true
 }
 function hit(u,v){
  const id=mounted.hit(u,v)
  if(id<0)return false
  open(id);return true
 }
 $('leaveStation').onclick=()=>{if(!ride)close()}
 $('useStation').onclick=()=>open()
 return {stations,sync,reset,open,step,resize,close,choose,key,hit,get active(){return !!d},get puzzle(){return p},get near(){return near}}
}
export function stationList(st){
 return '<div class="stationList">'+devices.map(d=>{
  const open=d.type===1&&st.opened
  return '<button data-track="'+d.id+'" data-kind="'+d.type+'"><b>'+(d.id+1)+'</b><span>'+d.name+' · '+d.where+'<small>'+(open?(d.id===1?'Travel towards the library':'Travel towards 6-C'):d.action)+'</small></span><i>›</i></button>'
 }).join('')+'</div>'
}
