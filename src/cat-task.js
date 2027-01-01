import {CatTrail,bitCount} from './miso.js'
import {catArt} from './miso-art.js'
import {icon} from './identity.js'
const $=id=>document.getElementById(id)
export function catTask(g,profile,api){
 const trail=new CatTrail(),art=catArt(g,trail)
 const panel=document.createElement('section')
 panel.id='miso';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','mPrompt')
 panel.innerHTML='<div class="mCard"><b id="mTitle"></b><strong id="mPrompt" aria-live="polite"></strong></div><button id="mLeave" aria-label="Leave Miso">×</button><button class="mPick"><span>1</span></button><button class="mPick"><span>2</span></button><div id="mFeet"></div>'
 document.body.appendChild(panel)
 const choices=[...panel.querySelectorAll('.mPick')]
 const status=(text,type='')=>{panel.dataset.state=type;$('mFeet').textContent=text}
 function start(s){
  if(!trail.open(s))return false
  api.pause()
  panel.hidden=false;document.body.classList.add('catVisit')
  $('mTitle').innerHTML=icon('paw')+'Miso · '+s.title
  $('mPrompt').textContent=trail.active.text
  choices.forEach((el,i)=>{el.setAttribute('aria-label',s.toys[trail.active.order[i]]);el.disabled=false})
  status('Tap an object for Miso')
  art.stage();$('mLeave').focus({preventScroll:true})
  api.fx('meow');return true
 }
 function close(){
  if(!trail.active)return
  const solved=trail.close(),helped=solved&&trail.distract(api.hunter(),solved)
  panel.hidden=true;document.body.classList.remove('catVisit')
  api.resume(solved,helped)
 }
 function choose(i){
  const q=trail.active,r=trail.choose(i)
  if(r==='retry'){
   status('Try the other one!','wrong');api.fx('no');return
  }
  if(r!=='solved')return
  choices.forEach(el=>el.disabled=true)
  const prize=profile.mark('miso',q.site.id).length
  $('mPrompt').textContent=q.site.toys[q.answer]+'!'
  status(prize?'Miso’s friend • Crown unlocked!':'Purrfect!   '+bitCount(profile.entries.miso)+' / 6 rooms','win')
  api.fx('yes')
 }
 function step(dt,render=true){
  trail.tick(dt)
  if(trail.win>=0&&trail.age-trail.win>1.815){close();return}
  if(render)art.stage()
 }
 function key(e){
  if(!trail.active)return false
  if(e.key==='Tab'){
   const opts=[$('mLeave'),...choices.filter(c=>!c.disabled)]
   opts[(opts.indexOf(document.activeElement)+(e.shiftKey?-1:1)+opts.length)%opts.length].focus({preventScroll:true})
   e.preventDefault()
  }else if(e.key==='Escape'){e.preventDefault();close()}
  else if(!e.repeat&&(e.key==='1'||e.key==='2'))choose(Number(e.key)-1)
  return true
 }
 choices.forEach((el,i)=>{el.onclick=()=>choose(i)})
 $('mLeave').onclick=close
 return {trail,art,step,key,close,reset(){trail.begin();art.hide()},
  get active(){return !!trail.active},
  resize(){if(trail.active){art.stage()}},
  show(p,t){art.show(p,t,profile.entries.miso===63)},
  pick(x,y,p){
   const s=art.pick(x,y)
   if(!s)return false
   if(trail.done&1<<s.id)api.notice('Miso is resting. Look in another room.',1.7)
   else if(Math.hypot(s.x-p.x,s.z-p.z)>5.65)api.notice('Get closer to Miso.',1.68)
   else start(s)
   return true
  }}
}
