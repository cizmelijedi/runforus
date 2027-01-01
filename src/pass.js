import {icon} from './identity.js'
import {unitIds,unitLabel} from './bank.js'
import {teams,pools,students,rules} from './league.js'
const $=id=>document.getElementById(id)
const badge='<svg class="agentBadge" viewBox="0 0 80 80" aria-hidden="true"><path d="M40 4 72 15V42Q70 63 40 76Q10 63 8 42V15Z" fill="#ffd042" stroke="#fff6c7" stroke-width="4"/><path d="M40 11 65 20V41Q64 58 40 69Q17 58 15 41V20Z" fill="#184458" stroke="#e49017" stroke-width="2"/><path fill="#42debf" stroke="#91ffe5" d="M22 48V34Q22 24 32 24H48Q58 24 58 34V48Z"/><rect x="18" y="34" width="44" height="18" rx="9" fill="#0b273e" stroke="#061e30"/><g fill="#fffdeb" stroke="none"><ellipse cx="32" cy="42" rx="6" ry="8"/><ellipse cx="47" cy="42" rx="6" ry="8"/></g><path d="M34 42V44M49 42V44" stroke="#0b273e" stroke-width="5"/><path d="M36 55Q40 60 44 55" stroke="#fff9e8"/></svg>'
export function passScreen(node,league,back,go){
 const saved=league.saved
 let unit=league.profile.unit,grade=+unit[1],list=null,info=null,revision=0,student=null,loading=false
 node.innerHTML='<main class="passWrap"><nav><button class="pill" id="passBack">'+icon('back')+'Menu</button><h1>Hunt pass</h1><button id="syncWins" hidden></button></nav>'+
 '<section class="passCard"><div class="passLeft"><h2>'+icon('book')+'Choose your grade</h2><div id="yearRow">'+[5,6,7,8].map(g=>'<button data-grade="'+g+'" aria-label="Grade '+g+'">'+g+'</button>').join('')+'</div>'+
 '<h2 id="whichUnit"></h2><div id="unitRow"></div></div>'+
 '<div class="passRight"><div class="passTop">'+badge+'<div><b>ENGLISH LEAGUE</b><h2>Choose who you are</h2></div></div>'+
 '<div class="passFields"><select id="classPick" aria-label="Class"></select><select id="studentPick" aria-label="Choose who you are"></select></div>'+
 '<div id="teamStrip"><span id="whoStatus" role="status"></span><button id="retryPass" hidden>Retry</button></div>'+
 '<div class="passRule"><b id="rewardLine"></b><div>'+rules+'</div></div>'+
 '<button class="go" id="startPass">'+icon('play')+'<span id="goLabel">Play as guest</span></button></div></section>'+
 '<div id="lastReceipt" aria-live="polite"></div></main>'
 const root=$('startPass'),classes=$('classPick'),names=$('studentPick')
 const current=()=>root.isConnected
 $('passBack').onclick=back
 $('syncWins').onclick=league.retry
 const label=()=>grade<=6?'Theme':'Unit'
 function status(){
  const has=!!student&&info?.active(student)
  const total=student&&info?.points(student)
  const bonus=info?.boost(unit)||1
  $('retryPass').hidden=loading||!!(list?.length&&info)
  $('whoStatus').textContent=student?teams[student.team]+(Number.isFinite(total)?' · '+total+' Ulti':''):
    loading?'Connecting to the League…':!list?.length?'Roster unavailable · Guest play is ready':!info?'League offline · Guest play is ready':
    !info.enabled?'Ulti is off for Prop Panic':'Pick your name for team points.'
  let reward='How to earn Ulti'
  if(student&&!has)reward='Ulti unavailable · Select Guest to play'
  else if(info?.enabled)reward=(bonus>1?'×'+bonus+' bonus · ':'')+'Up to '+info.base*bonus+' Ulti'
  $('rewardLine').textContent=reward
  root.disabled=!!student&&!has
  $('goLabel').textContent=student?has?'Start hunt':'Choose Guest':'Play as guest'
  classes.disabled=!list?.length
  names.disabled=!list?.length
 }
 function tiles(){
  const theme=label()
  for(const item of node.querySelectorAll('[data-grade]'))item.setAttribute('aria-pressed',+item.dataset.grade===grade)
  $('whichUnit').innerHTML=icon('key')+theme+' '+unit.slice(3)
  const ids=unitIds.filter(id=>+id[1]===grade)
  const grid=$('unitRow')
  grid.style.setProperty('--cols',ids.length/2)
  if(grid.dataset.grade!==String(grade)){
   grid.dataset.grade=grade
   grid.innerHTML=ids.map(id=>'<button data-unit="'+id+'">'+id.slice(3)+'<small hidden></small></button>').join('')
   for(const tile of grid.children)tile.onclick=()=>{unit=tile.dataset.unit;tiles()}
  }
  for(const tile of grid.children){
   const id=tile.dataset.unit,m=info?.boost(id)||1
   tile.setAttribute('aria-pressed',id===unit)
   tile.setAttribute('aria-label',theme+' '+id.slice(3)+(m>1?' · ×'+m+' Ulti':''))
   tile.classList.toggle('featured',m>1)
   tile.firstElementChild.hidden=m<=1
   tile.firstElementChild.textContent='×'+m
  }
  status()
 }
 function renderNames(selected=''){
  const group=(list||[]).filter(p=>p.className===classes.value)
  names.replaceChildren(new Option('Guest',''))
  for(const p of group){
   const same=group.filter(s=>s.name===p.name)
   const extra=same.length<2?'':' · '+teams[p.team]+(same.filter(s=>s.team===p.team).length>1?' · '+p.id.split(':').pop():'')
   names.add(new Option(p.name+extra,p.id))
  }
  student=group.find(p=>p.id===selected)||null
  names.value=student?.id||''
  status()
 }
 function expireAt(r,ms){
  if(!current()||r!==revision)return
  if(ms<=0){tiles();return}
  const until=Date.now()+ms
  setTimeout(()=>expireAt(r,until-Date.now()),Math.min(ms+100,60000))
 }
 async function load(){
  const r=++revision
  loading=true;student=list=info=null
  classes.replaceChildren(new Option('Class',''))
  renderNames();tiles()
  const [roster,data]=await Promise.all([students(grade),pools(grade)])
  if(!current()||revision!==r)return
  loading=false;list=roster;info=data
  const prior=list?.find(s=>s.id===saved?.id&&info?.active(s))
  const available=[...new Set(list?.map(p=>p.className))].sort()
  if(available.length){
   classes.replaceChildren(...available.map(c=>new Option(c,c)))
   classes.value=prior?.className||available[0]
  }
  renderNames(prior?.id);tiles()
  if(data?.expires)expireAt(r,data.expires)
 }
 for(const item of node.querySelectorAll('[data-grade]'))item.onclick=()=>{
  const next=+item.dataset.grade
  if(next===grade)return
  grade=next;unit=+league.profile.unit[1]===grade?league.profile.unit:'g'+grade+'u1';load()
 }
 classes.onchange=()=>renderNames()
 names.onchange=()=>{student=list?.find(p=>p.id===names.value&&p.className===classes.value)||null;status()}
 $('retryPass').onclick=load
 root.onclick=()=>{
  if(student&&!info?.active(student))return
  league.choose(unit,student);go()
 }
 load();league.refresh()
}
export function leagueUI(r,count,busy,latest){
 const resend=$('syncWins')
 if(resend){
  resend.hidden=!count;resend.disabled=!!busy
  resend.textContent=busy?'Sending…':'Retry ('+count+')'
  $('lastReceipt').textContent=latest?'Last win · '+latest:''
 }
 const badge=$('ultiMeter')
 badge.hidden=!r?.student
 if(!r)return
 const {record:q,unit,student:p}=r
 badge.textContent=r.ticket?(q.eligible?'✓':q.types.size>=2?q.accuracy+'%':q.types.size+'/2'):r.pending?'…':'!'
 badge.classList.toggle('ready',q.eligible&&!!r.ticket)
 badge.title=r.message||q.summary
 if($('leagueReport')){
  $('reportUnit').textContent=unitLabel(unit)+(p?' · '+p.className+' · '+p.name:'')
  $('reportStats').textContent=q.summary
  $('reportMessage').textContent=r.message||rules
  $('reportRetry').hidden=!count||!!busy
 }
}
export function resultCard(league){
 const host=$('leagueReport')
 if(!host)return
 host.innerHTML=icon('medal')+'<div><small id="reportUnit"></small><div id="reportStats"></div><b id="reportMessage" role="status"></b></div><button hidden id="reportRetry">Retry</button>'
 $('reportRetry').onclick=league.retry
 league.refresh()
}
