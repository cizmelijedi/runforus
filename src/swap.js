import {icon} from './identity.js'
import {forms} from './forms.js'
import {names} from './plan.js'
const $=id=>document.getElementById(id)
export function offerSwap(route,index,task,player,confirm,close){
 const other=route.offer(index)
 if(!other)return
 const root=$('wheel'),btn=document.createElement('button')
 btn.id='seeSwap';btn.innerHTML=icon('replay')+'Swap clue <b>'+route.credits+'</b>'
 root.appendChild(btn)
 btn.onclick=()=>{
  const section=document.createElement('div')
  const card=(j,label)=>'<div class="choiceCard"><small>'+label+'</small><img alt="" src="'+player.icons[j.form]+'"><b>'+names[j.area]+'</b><div>Hide a '+forms[j.form].name.toLowerCase()+' '+j.clue+'.</div></div>'
  section.id='trade';section.innerHTML='<div class="swapBox"><h2>Swap your clue?</h2>'+
   '<div class="twoClues">'+card(task,'Current clue')+card(other,'New clue')+icon('replay')+'</div>'+
   '<p>One swap per clue. Earn more at different stations.</p>'+
   '<div class="swapActions"><button id="keepClue">Keep clue</button><button id="acceptSwap">'+icon('yes')+'Swap &amp; guide</button></div></div>'
  root.appendChild(section)
  const wheelKeys=root.onkeydown
  const back=()=>{section.remove();root.onkeydown=wheelKeys;btn.focus({preventScroll:true})}
  $('keepClue').onclick=back
  $('acceptSwap').onclick=()=>{
   if(!route.swap(index,other))return
   close();confirm(other)
  }
  root.onkeydown=e=>{
   if(e.key==='Escape'){e.stopPropagation();e.preventDefault();back()}
   if(e.key==='Tab'){e.preventDefault();$(document.activeElement===$('keepClue')?'acceptSwap':'keepClue').focus({preventScroll:true})}
  }
  $('keepClue').focus({preventScroll:true})
 }
}
