import {passScreen} from './pass.js'
import {logo,icon} from './identity.js'
import {perches} from './miso.js'
import {styles,medals} from './progress.js'
import {forms} from './forms.js'
import {makeShow} from './show.js'
const $=id=>document.getElementById(id)
const btn=(id,c,t,hint='')=>'<button type="button" id="'+id+'" class="'+c+'" '+(hint?'aria-label="'+hint+'" title="'+hint+'"':'')+'>'+t+'</button>'
const modeInfo=[['hide','Hide & blend','Solve five clues without a chase.','mask'],['free','Free play','Explore the school in any disguise.','games'],['search','Object hunt','Find five hidden school objects.','look']]
export function createFront(g,player,profile,api){
 const stage=makeShow(g,player),node=$('front'),quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let screen='',time=0,prev=0,choice=0,grab=null,staticFrame=false
 const amount=list=>list.reduce((n,m)=>n+Number(profile.earned(m)),0)
 const count=list=>amount(list)+' / '+list.length
 const storage=()=>profile.saved?'Saved in this browser':'Session only · Storage unavailable'
 const back=()=>btn('back','pill',icon('back')+'Menu')
 const newItem=m=>profile.latest.includes(m)?'<i class="newFlag">New</i>':''
 const start=view=>{
  if(!screen)api.enter()
  time=prev=0;grab=null;screen=view;staticFrame=false
  document.body.classList.add('showing')
  node.hidden=false;node.className=view
  node.replaceChildren()
 }
 function focus(button){
  node.scrollTop=0
  if(button)$(button)?.focus({preventScroll:true})
 }
 function home(){
  start('home')
  stage.begin('home')
  node.innerHTML='<div id="topControls">'+btn('movie','roundTool',icon('replay'),'Replay opening')+btn('soundBtn','roundTool',icon(api.sound()?'sound':'mute'),'Toggle sound')+'</div>'+
   '<main class="deck">'+logo+'<div class="mainKeys">'+
   btn('huntNow','go',icon('play')+'Play hunt')+
   '<div class="pair">'+btn('myLocker','tile',icon('locker')+'<span>Locker<small>'+count(styles)+'</small></span>')+btn('myBadges','tile',icon('medal')+'<span>Badges<small>'+count(medals)+'</small></span>')+'</div>'+
   btn('otherModes','pill practiceKey',icon('games')+'Practice modes')+'</div></main>'
  $('huntNow').onclick=()=>{
   start('enrol');paint(0)
   passScreen(node,api.league,home,()=>launch('hunt'))
  }
  $('myLocker').onclick=()=>locker()
  $('myBadges').onclick=badges
  $('otherModes').onclick=practice
  $('movie').onclick=intro
  $('soundBtn').onclick=()=>{api.changeSound();updateSound()}
  function updateSound(){
   $('soundBtn').innerHTML=icon(api.sound()?'sound':'mute')
   $('soundBtn').setAttribute('aria-pressed',api.sound())
  }
  updateSound();paint(0);focus('huntNow')
 }
 function intro(){
  start('intro')
  stage.begin('intro')
  node.innerHTML='<div class="matte"></div><div id="storyCaption"></div>'+btn('skip','pill','Skip '+icon('next'))
  $('skip').onclick=()=>{profile.seen();home()}
  paint(0);focus('skip')
 }
 function practice(){
  start('practiceMenu')
  stage.begin('home')
  node.innerHTML=back()+'<section class="modePanel"><h1>Practice modes</h1>'+modeInfo.map(([id,name,txt,img])=>btn('mode'+id,'tile',icon(img)+'<span>'+name+'<small>'+txt+'</small></span>'+icon('next'))).join('')+'</section>'
  $('back').onclick=home;for(const [id] of modeInfo)$('mode'+id).onclick=()=>launch(id)
  paint(0);focus('modehide')
 }
 function locker(i=choice){
  start('lockerMenu')
  choice=i
  const m=styles[i],owned=profile.earned(m),worn=profile.wearing(m.id)
  stage.begin('locker',[m.id])
  const gallery=styles.map((v,k)=>'<button data-look="'+k+'" aria-label="'+v.style+'" aria-pressed="'+(i===k)+'"><img alt="" src="'+player.custom[v.id]+'">'+
   (profile.earned(v)?profile.wearing(v.id)?'<i>'+icon('yes')+'</i>':newItem(v):'<i class="locked">'+icon('lock')+'</i>')+'</button>').join('')
  node.innerHTML=back()+'<div class="lockerTurn" aria-label="Drag to turn the disguise"></div>'+
   '<section class="lockerBox"><div class="collectionLine"><span>My locker</span><b>'+count(styles)+'</b></div><h1>'+m.style+'</h1><p class="kind">'+forms[m.id].name+' disguise</p>'+
   '<div class="rack">'+gallery+'</div>'+
   '<div class="condition">'+icon(owned?'yes':'lock')+'<span>'+(owned?'Earned · '+m.name:m.task)+(m.n>1&&!owned?' '+profile.count(m)+'/'+m.n:'')+'</span></div>'+
   btn('equip','go',owned?worn?'Use original':'Wear disguise':'Locked')+
   '<div class="private">'+storage()+'</div></section>'
  $('back').onclick=home
  for(let el of node.querySelectorAll('[data-look]'))el.onclick=()=>{api.tap();locker(+el.dataset.look)}
  $('equip').disabled=!owned
  $('equip').onclick=()=>{
   if(profile.toggle(m.id)){
    player.dress();api.tap();locker(i);focus('equip')
   }
  }
  const handle=node.querySelector('.lockerTurn')
  handle.onpointerdown=e=>{grab=e.clientX;handle.setPointerCapture(e.pointerId)}
  handle.onpointermove=e=>{
   if(grab==null)return
   stage.spin((e.clientX-grab)*.018);grab=e.clientX;paint(0)
  }
  handle.onpointerup=handle.onpointercancel=()=>{grab=null}
  paint(0);node.querySelector('[data-look="'+i+'"]').focus({preventScroll:true})
 }
 function badges(){
  start('badgeMenu')
  node.innerHTML=back()+'<section class="medalsPanel"><div class="badgeHeading"><h1>My badges</h1><b>'+count(medals)+'</b></div><div class="medals">'+medals.map(m=>{
   const on=profile.earned(m)
   const detail=m.key!=='miso'?m.task:on?'Miso wears a little gold crown!':'Find the cat in '+perches.find(s=>!(profile.entries.miso & 1<<s.id)).name+'. Help in all six rooms.'
   return '<article class="'+(on?'got':'')+'"><div class="medallion">'+icon(m.icon)+'</div><div><h2>'+m.name+'</h2><p>'+detail+'</p>'+
    (m.style?'<button data-prize="'+m.index+'">'+icon(on?'locker':'lock')+m.style+' ›</button>':'')+'</div><b>'+(on?icon('yes'):profile.count(m)+'/'+m.n)+'</b></article>'
  }).join('')+'</div><div class="private">'+storage()+'</div></section>'
  $('back').onclick=home
  node.querySelectorAll('[data-prize]').forEach(el=>el.onclick=()=>locker(+el.dataset.prize))
  focus('back')
 }
 let upright=false,queued=null
 function launch(id){
  if(!upright&&innerHeight>innerWidth&&matchMedia('(pointer:coarse)').matches){
   queued=id;start('turnPhone')
   node.innerHTML=back()+'<section class="turnCard">'+
    '<svg class="device" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" fill="#113952" stroke="#77ffdd" stroke-opacity=".31" stroke-width="2"/>'+
    '<path d="M137 29Q168 34 173 61L160 53M173 61l6-15M63 171Q32 166 27 139L40 147M27 139l-6 15" stroke="#ffce37" stroke-width="5"/>'+
    '<g class="mobileArt"><rect x="62" y="31" width="76" height="138" rx="14" fill="#091e37" stroke-width="5"/><rect x="69" y="39" width="62" height="122" rx="9" fill="#2da8af" stroke="none"/><path d="M91 45h18" stroke="#09283c" stroke-width="5"/>'+
    '<g stroke="#09283c" stroke-width="3" fill="#fff8dd"><ellipse cx="88" cy="102" rx="12" ry="18"/><ellipse cx="112" cy="102" rx="12" ry="18"/></g><g fill="#09283c" stroke="none"><ellipse cx="90" cy="103" rx="6" ry="10"/><ellipse cx="114" cy="103" rx="6" ry="10"/></g></g></svg>'+
    '<h1>Turn your screen</h1><p>Play sideways for a wider view.<br>The game starts when you turn.</p>'+
    btn('upright','pill','Play in portrait '+icon('next'))+'</section>'
   $('back').onclick=home
   $('upright').onclick=()=>{upright=true;launch(id)}
   focus('upright');return
  }
  exit();api.launch(id)
 }
 function orient(){
  if(screen==='turnPhone'&&innerWidth>innerHeight)launch(queued)
  else paint(0)
 }

 function exit(){
  node.hidden=true;node.replaceChildren();screen='';stage.end();document.body.classList.remove('showing')
 }
 function paint(dt){
  if(screen==='enrol'){if(!dt)stage.draw(.7,0);return}
  if(screen==='badgeMenu'||screen==='turnPhone'||!screen)return
  if(screen==='intro'){
   const cap=time<1.87?'Just an ordinary backpack…':time<3.83?'“Did that bag just blink?”':'“Come back here!”'
   if($('storyCaption').textContent!==cap)$('storyCaption').textContent=cap
  }
  stage.draw(quiet.matches&&screen!=='intro'?.67:time,dt)
 }
 function tick(dt,force=false){
  time+=dt
  if(screen==='intro'&&time>=5.82){profile.seen();home();return}
  if(!force&&(screen==='badgeMenu'||quiet.matches&&screen!=='intro'&&staticFrame||time-prev<1/(g.light?16:30)))return
  const delta=time-prev;prev=time;paint(delta);staticFrame=true
 }
 function key(e){
  if(!screen)return false
  if(e.key==='Escape'){
   if(screen==='intro')$('skip').click()
   else if(screen!=='home')home()
   e.preventDefault()
  }else if(screen==='lockerMenu'&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();locker((choice+(e.key==='ArrowLeft'?-1:1)+styles.length)%styles.length)
  }else if(e.code==='Space'&&e.target===document.body){e.preventDefault();node.querySelector('button')?.click()}
  return true
 }
 let won=false
 function podium(items){
  won=true
  stage.begin('victory',items)
  $('finale').hidden=false
  document.body.classList.add('awards')
 }
 function finish(){if(!won)return;won=false;stage.end();document.body.classList.remove('awards');$('finale').hidden=true}
 return {orient,home,intro,locker,badges,launch,exit,key,tick,paint,finish,podium,
  open(){if(profile.opened||quiet.matches)home();else intro()},
  celebrate(t){stage.draw(quiet.matches?1.21:t)},
  get active(){return screen},get victory(){return won},get time(){return time}}
}
