import {forms,fitsDuct} from './forms.js'
const $=id=>document.getElementById(id)
const {sin,cos,PI}=Math
export function wheel({player,outfit,task,pick,close,grid,allowed}){
 let index=outfit,drag=null,slots=[]
 const root=$('wheel')
 const at=i=>[50+39*sin(i*PI/6),50-39*cos(i*PI/6)]
 const label=i=>forms[i].name
 const art=i=>'<img alt="" draggable="false" src="'+player.icons[i]+'">'
 const star='<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l3 7 7 .6-5.5 5 1.5 7-6-4-6 4 1.5-7-5.5-5L9 9Z"/></svg>'
 const clue=task?$('target').textContent:'Choose any prop.'
 root.hidden=false
 document.body.classList.add('choosing')
 root.innerHTML='<button id="wheelClose" aria-label="Close disguises"><svg viewBox="0 0 24 24"><path d="M6 6L18 18M6 18L18 6"/></svg></button>'+
 '<button id="gridView"><svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>Grid</button>'+
 '<aside class="objective"><small>'+star+(task?'Your clue':'Free play')+'</small><strong>'+clue+'</strong></aside>'+
 '<div class="dial">'+
 '<div class="tics"></div>'+forms.map((f,i)=>{
  const [x,y]=at(i)
  return '<button class="slot'+(i===task?.form?' clue':'')+'" data-form="'+i+'" aria-label="'+f.name+(i===task?.form?', matches clue':'')+(fitsDuct(f)?', fits vents':'')+'" aria-pressed="'+(outfit===i)+'" style="left:'+x+'%;top:'+y+'%">'+art(i)+(i===task?.form?'<i>'+star+'</i>':'')+(i===outfit?'<b>✓</b>':'')+'</button>'
 }).join('')+
 '<button id="hub" aria-label="Use highlighted prop"><small>Disguises</small><img id="viewProp" alt=""><strong id="propName"></strong><span id="propSize"></span></button></div>'+
 '<aside class="wheelTip">Tap a prop<br>or drag to choose</aside>'
 const dial=root.querySelector('.dial')
 slots=[...dial.querySelectorAll('.slot')]
 function light(i){
  index=i
  slots.forEach((e,j)=>e.classList.toggle('lit',i===j))
  $('propName').textContent=label(i)
  $('viewProp').src=player.icons[i]
  $('propSize').textContent=!allowed(i)?'Too big here':fitsDuct(forms[i])?'Fits vents':'Doors only'
  $('hub').classList.toggle('tooBig',!allowed(i))
 }
 function follow(e){
  const a=dial.getBoundingClientRect(),x=e.clientX-a.left-a.width/2,y=e.clientY-a.top-a.height/2
  const r=Math.hypot(x,y)/a.width
  if(r<.185||r>.64)return -1
  return (Math.round(Math.atan2(x,-y)*6/PI)+12)%12
 }
 function choose(i){close();if(i!==outfit)pick(i)}
 for(const [i,el] of slots.entries()){
  el.onfocus=()=>light(i)
  el.onpointerenter=e=>{if(!drag&&e.pointerType==='mouse')light(i)}
  el.onclick=e=>{if(!e.detail)choose(i)}
 }
 $('hub').onclick=e=>{if(!e.detail)choose(index)}
 dial.onpointerdown=e=>{
  if(drag||e.button!==0)return
  dial.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,hub:!!e.target.closest('#hub')}
  const i=follow(e)
  if(i>=0)light(i)
 }
 dial.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  let i=follow(e)
  if(i>=0&&i!==index)light(i)
 }
 dial.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return
  const i=follow(e),hold=drag.hub&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<7
  drag=null
  if(i>=0)choose(i)
  else if(hold)choose(index)
 }
 dial.onpointercancel=dial.onlostpointercapture=()=>{drag=null}
 $('wheelClose').onclick=close
 $('gridView').onclick=()=>{close();grid()}
 root.onclick=e=>{if(e.target===root)close()}
 root.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
   const next=(index+(['ArrowLeft','ArrowUp'].includes(e.key)?11:1))%12
   slots[next].focus({preventScroll:true});e.preventDefault()
  }else if(e.code==='KeyC'){e.preventDefault();e.stopPropagation();close()}
  else if(e.key==='Tab'){
   const list=[...root.querySelectorAll('button')],i=list.indexOf(document.activeElement)
   list[(i+(e.shiftKey?-1:1)+list.length)%list.length].focus({preventScroll:true});e.preventDefault()
  }
 }
 light(index)
 slots[index].focus({preventScroll:true})
}
export function closeWheel(){
 const root=$('wheel')
 if(root.hidden)return
 root.hidden=true;root.replaceChildren();root.onkeydown=root.onclick=null;document.body.classList.remove('choosing')
}

