import {aimLine} from './aim.js';
import {buildCourse,height,startLeap,transit,alignTargets,frame,interactions,runNames,widthAt} from './climb.js';
import {setup} from './controls.js';
import {beginAction,stepAction,actionSound} from './actions.js';
import {routes,teams,makeTasks,reviewStep,events} from './tasks.js';
const $=id=>document.getElementById(id),show=(id,on=true)=>$(id).hidden=!on,icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const safe=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const key='skyRun.mrsaymaz.01';
let profile={team:0,runner:0,unit:'g8u7',level:0,sound:true,challenge:false,records:{}};
try{Object.assign(profile,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(profile))}catch{}}
let toastId;function toast(t){clearTimeout(toastId);$('toast').textContent=t;show('toast');toastId=setTimeout(()=>show('toast',false),2500)}
const lessons=await fetch('lessons.json').then(r=>r.json());
let lesson=()=>lessons.find(([id])=>id===profile.unit),recordKey=(i=profile.level)=>[profile.team,profile.unit,i,+profile.challenge].join('-');
const covers=['courier.webp','ada.webp'].map(src=>{const im=new Image();im.onload=()=>tint();im.src=src;return im});
if(profile.runner!==1)profile.runner=0;
// Only the magenta dye in the scarf is mapped to the active team. Keep fabric shadows and stitching.
function tint(){
 const cover=covers[profile.runner];if(!cover.naturalWidth)return;
 const c=$('cover').getContext('2d',{willReadFrequently:true});c.drawImage(cover,0,0,1672,941);
 const pixels=c.getImageData(992,0,680,390),p=pixels.data;
 const rgb=[[1,.105,.105],[1,.72,.03],[.04,.77,.335],[.09,.523,1]][profile.team];
 for(let i=0;i<p.length;i+=4){
 if(profile.runner){const x=(i/4)%680+992,y=(i/4/680)|0;
 if((x<1015||y>375||x<1155&&y<297&&y<291-Math.abs(1080-x)*.5||x>=1190&&y>302||x>=1300&&y>261))continue}
 const red=p[i],green=p[i+1],blue=p[i+2],sat=Math.min(red-green,(blue-green)*1.6,red-blue*.76);
 if(sat<13)continue;
 const mix=clamp((sat-13)/38,0,1);
 for(let k=0;k<3;k++)p[i+k]=p[i+k]*(1-mix)+(green+(red-green)*rgb[k])*mix;
 }
 c.putImageData(pixels,992,0)
}
let ctx,voice,view,session,paused=false,dialog='',raf,last=0,bank,pending=false,lessonCache={},fxAt=0;
const activity=setup($('actions'),$('speak'),()=>paused||dialog?null:session);
const music=new Audio('run.mp3');music.loop=true;music.preload='none';
function unlock(){try{if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}}
function musicState(){
 $('sound').innerHTML=icon(profile.sound?'sound':'mute');$('sound').setAttribute('aria-label',profile.sound?'Mute music and effects':'Enable music and effects');
 if(!session||paused||!profile.sound||['win','review'].includes(session.phase))music.pause();
 else{music.volume=(session.phase==='ask'||session.phase==='action'&&session.task.city)?.06:.235;music.play().catch(()=>{})}
}
function sound(f=600,d=.09,to=950,vol=.06,type='sine'){
 if(!profile.sound||!ctx)return;
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);
 o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.015)
}
function hear(en){
 if(Number.isInteger(en)){
  voice?.pause();const clip=voice=new Audio('voice/'+en+'.mp3');
  clip.play().catch(()=>{if(voice===clip)toast('Tap Words for the message.')});return
 }
 if(!bank.audio[en])return;
 voice?.pause();voice=new Audio('data:audio/mpeg;base64,'+bank.audio[en]);voice.volume=.98;
 voice.play().catch(e=>{if(e.name!=='AbortError')toast('Tap Listen to replay, or show the word.')})
}
function toggleSound(){unlock();profile.sound=!profile.sound;save();musicState();sound()}
function homeUI(){
 const [name,color]=teams[profile.team];document.documentElement.style.setProperty('--team',color);
 $('teams').innerHTML=teams.map(([n,c,s],i)=>'<button class="crest" style="--t:'+c+'" data-team="'+i+'" aria-label="'+n+'" title="'+n+'" aria-pressed="'+(i===profile.team)+'">'+icon(s)+'</button>').join('');
 $('houseName').textContent=name;
 $('kaya').setAttribute('aria-pressed',profile.runner===0);
 $('ada').setAttribute('aria-pressed',profile.runner===1);
 $('lesson').querySelector('span').innerHTML='<b>Lesson</b>Grade '+lesson()[2]+' · U'+profile.unit.split('u')[1];
 $('route').querySelector('span').innerHTML='<b>'+(profile.challenge?'Challenge':'Relaxed')+'</b>'+routes[profile.level].name;
 musicState();tint();save()
}
$('teams').onclick=e=>{let b=e.target.closest('button');if(!b)return;profile.team=+b.dataset.team;unlock();sound(400+profile.team*100);homeUI()};
$('sound').onclick=toggleSound;
const btn=(action,label,cls='')=>'<button data-do="'+action+'" class="'+cls+'">'+label+'</button>';
function panel(title,body,id,exit=true){
 dialog=id;show('overlay');
 $('panel').innerHTML='<header><h2>'+title+'</h2>'+(exit?'<button class="circle" aria-label="Close" data-do="close">'+icon('close')+'</button>':'')+'</header>'+body;
 $('panel').scrollTop=0
}
function closePanel(){dialog='';show('overlay',false)}
function units(g=lesson()[2]){
 panel('Choose a lesson','<div class="row">'+[5,6,7,8].map(n=>btn('g'+n,'Grade '+n,n===g?'active':'')).join('')+'</div><h3>Grade '+g+' · Unit</h3><div id="unitList">'+lessons.filter(l=>l[2]===g).map(([id,name])=>btn(id,'<em>'+id.split('u')[1]+'</em><span>'+safe(name)+'</span>'+(profile.unit===id?'✓':''),'select '+(profile.unit===id?'active':''))).join('')+'</div>','lesson');
 const active=document.querySelector('#unitList .active');if(active)$('unitList').scrollTop=Math.max(0,active.offsetTop-$('unitList').offsetTop-75)
}
function courses(){
 panel('Choose a route','<div class="row">'+btn('relax','Relaxed',!profile.challenge?'active':'')+btn('fast','Challenge',profile.challenge?'active':'')+'</div><p>'+(profile.challenge?'Faster pace and tighter jumps.':'More time to jump and steer.')+' Read at your own pace before starting each activity. Listen for the city missions. Use Words for captions.</p>'+routes.map((r,i)=>{
 let b=profile.records[recordKey(i)];return btn('level'+i,'<em>'+(i+1)+'</em><span>'+r.name+'<small>'+r.info+(b?'<br>Best · '+b.stars+' ★ · '+b.gems+' gems':'')+'</small></span>'+(i===profile.level?'✓':''),'select '+(i===profile.level?'active':''))}).join(''),'route')
}
let moveGroup=0;
function practiceMenu(group=moveGroup){
 moveGroup=group;
 const tabs=['Sky Adventures','Living Istanbul','Rooftop moves'].map((n,i)=>btn('group-'+i,n,i===group?'active':'')).join('');
 const card=([id,name,caption])=>btn('try-'+id,(group<2?'<i class="mission '+id+'" aria-hidden="true"></i>':'')+'<span>'+name+'<small>'+caption+'</small></span>','select');
 panel('Practice moves','<div class="missions"><nav>'+tabs+'</nav><h3>Grade '+lesson()[2]+' · '+safe(lesson()[1])+'</h3><div class="missionGrid">'+events.slice(group*4,group*4+4).map(card).join('')+'</div>'+btn('full','Start full run','gold')+'</div>','practice')
}
$('practice').onclick=()=>practiceMenu(0);
// One active clip at a time. A rejected play request exposes the matching caption.
function listenCity(a){
 const t=session?.task;if(!t?.city||!t.script||session.act!==a||paused)return;
 a.played=true;
 if(!profile.sound&&!a.manual){a.caption=true;a.voiceActive=false;return}
 voice?.pause();
 const current=voice=new Audio('voice/'+t.clip+'.mp3');
 a.voiceActive=true;
 const failed=()=>{if(voice===current&&session?.act===a){a.caption=true;a.voiceActive=false}};
 current.onended=()=>{if(voice===current)a.voiceActive=false};current.onerror=failed;
 current.play().catch(failed)
}
function startActivity(){
 const s=session;clearHud();s.feedback=0;show('controls',false);
 $('hud').classList.add('asking');
 beginAction(s,kind=>{if(profile.sound)actionSound(ctx,kind)});
 if(s.task.city){
  const a=s.act;
  a.stop=()=>{voice?.pause();voice=null;a.voiceActive=false};
  a.listen=()=>{a.manual=true;listenCity(a);a.manual=false};
  if(s.task.script)listenCity(a);
  musicState()
 }
 stats()
}
function eventTick(s,dt){
 if(s.task.sky&&!['tie','load','wire','steer'].includes(s.act.mode)||s.task.city&&['glide','step','deliver','dash','perform','recover'].includes(s.act.mode)||s.act.mode==='pull'||s.act.mode==='cross'||s.act.mode==='swing')s.elapsed+=dt;
 if(!stepAction(s,dt))return;
 const bonus=s.act.caught,summary=s.task.landing||s.task.summary;
 s.boost=s.task.type==='magnet'?.78*bonus:s.task.wrong?0:1.35;
 if(s.task.city){s.act.stop();s.slide=0}
 s.idx++;s.act=null;s.tether=0;startSection();
 announce(summary,1.33);hint('');
 if(s.practice){
  s.phase='win';s.timer=0;show('controls',false);musicState()
 }
}
function help(){
 panel('How to play','<p>Run automatically. Follow the gems to find a clear path across the rooftops.</p><div class="instructions"><b>A / D or ← →</b><span>Switch lanes</span><b>Space / ↑</b><span>Jump red rails and gaps</span><b>S / ↓</b><span>Slide under teal gates</span><b>1 – 4 or tap</b><span>Jump to an object</span><b>Shift</b><span>Use Sky Rush</span><b>P / Esc</b><span>Pause</span></div><h3>Sky Adventures</h3><p><b>Kite Routing and Broken Elevator</b> · Drag an English reel to a Turkish kite, or a question to its reply. You can also tap the two ends. The gold end is selected. Use up or down to change it and 1–3 to connect. The last pair connects automatically.</p><p><b>Slingshot Spelling</b> · Read the Turkish clue. Pull a letter down and release to complete the English word. Tap or press 1–3 for a quick shot.</p><p><b>Wordstorm</b> · Swipe sideways or use left and right to steer. Swipe up or press Space to fly. You can also tap a letter or use 1–3. Collect the letters in order.</p><h3>Living Istanbul</h3><p>Tap Listen or press R to replay a call. Tap Words or press C to read it.</p><p><b>Istanbul Photo Hunt</b> · Tap or drag to aim. Press the shutter to catch the wind. Use arrows and Space on a keyboard.</p><p><b>Grand Bazaar Shopping Rush</b> · Tap the fruit or press 1–6 to pack. Tap a packed item or use Backspace to remove it. Deliver with Space.</p><p><b>Galata Clock Tower</b> · Drag either hand or select it and tap a number. On a keyboard, use up or down to pick a hand and left or right to turn it. Use Space to check and jump.</p><p><b>Radio Runner</b> · Listen, start and do the moves in order. Use the run controls or swipe once for each move.</p><h3>Rooftop moves</h3><p><b>Grappling Hook</b> · Drag to a hook or tap it. Tap again or press Space when the dot reaches green for three extra gems. The second swing helps you across.</p><p><b>Sentence Express</b> · Drag cars onto the upper rail from left to right. Tap to couple or uncouple. Use numbers and Backspace on a keyboard.</p><p><b>Grammar Smash</b> · Break the wrong brick and fit its replacement. Tap, drag the repair or use numbers.</p><p><b>Magnetic Scarf</b> · Start when ready. Hold the screen or Space as the bar fills to catch a word. Release to let it pass. Catch only words from the group at the top.</p><p>On a phone, use the buttons or swipe. At a ledge, tap an object or drag from your runner to it. On a keyboard, aim with the arrow keys and jump, or press its number. A wrong landing springs you back for another try. Only your first choice counts towards accuracy.</p><p>Each first-try success charges your scarf. The last word on a single balcony completes the sentence and earns a bonus without affecting accuracy. At two, jump again in the air to spin. Five lit segments unlock Sky Rush. Tap <b>Sky Rush</b> to fly for up to 8 seconds until the next ledge. A missed jump costs a retry, never an English point.</p>'+btn('close','Got it','gold'),'help')
}
$('lesson').onclick=()=>units();$('route').onclick=courses;$('help').onclick=help;$('start').onclick=()=>begin();
$('panel').onclick=e=>{
 let b=e.target.closest('button');if(!b)return;const a=b.dataset.do;
 if(a==='close'||a==='resume'){if(paused)resume();else closePanel()}
 else if(a==='restart')begin(session?.practice||'');
 else if(a==='full')begin();
 else if(a==='moves'){back();practiceMenu()}
 else if(a.startsWith('group-'))practiceMenu(+a.slice(6));
 else if(a.startsWith('try-')){moveGroup=Math.floor(events.findIndex(t=>t[0]===a.slice(4))/4);begin(a.slice(4))}
 else if(a==='next'){profile.level=(profile.level+1)%3;save();begin()}
 else if(a==='home')back();
 else if(a==='mute'){toggleSound();pause()}
 else if(a==='help')help();
 else if(/^g[5-8]$/.test(a))units(+a[1]);
 else if(a.includes('u')&&lessons.some(x=>x[0]===a)){profile.unit=a;homeUI();closePanel()}
 else if(a.startsWith('level')){profile.level=+a[5];homeUI();closePanel()}
 else if(a==='relax'||a==='fast'){profile.challenge=a==='fast';homeUI();courses()}
 else if(a==='review'){closePanel();review()}
}
function back(){
 cancelAnimationFrame(raf);session=null;paused=false;closePanel();voice?.pause();show('world',false);show('hud',false);show('home');homeUI()
}
function pause(){
 activity.reset();swipe=null;show('trajectory',false);
 if(!session||session.phase==='win'||dialog==='finish'||pending)return;
 paused=true;musicState();voice?.pause();
 panel('Run paused','<p>'+routes[profile.level].name+' · '+teams[profile.team][0]+'<br>Grade '+lesson()[2]+' · '+safe(lesson()[1])+'</p><div class="row">'+btn('mute',profile.sound?'Sound on':'Sound off')+btn('help','Controls')+'</div>'+btn('resume','Resume','gold')+'<div class="actions">'+btn('restart','Restart')+btn('home','Exit run')+'</div>','pause')
}
function resume(){paused=false;if(session.act?.voiceActive)listenCity(session.act);closePanel();last=performance.now();musicState();if(session.phase==='ask'){fitQuestion();if(session.current.audio)hear(session.current.audio)}}
$('pause').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session&&!paused)pause()});
function clearHud(){swipe=null;for(let el of ['trajectory','quiz','feedback','rush','hint'])show(el,false);$('hud').classList.remove('asking')}
// Keep the existing gestures when moving between WebGL and the Canvas renderer.
async function lightView(){
 const mod=await import('./light.js');
 const old=$('field'),fresh=old.cloneNode(false);
 for(const key of ['onpointerdown','onpointermove','onpointerup','onpointercancel'])fresh[key]=old[key];
 const next=mod.createView(fresh);
 if(session){next.reset(session);session.lastScene=null}
 old.replaceWith(fresh);swipe=null;
 const prior=view;view=next;prior?.dispose?.()
}
async function begin(practice=''){
 if(pending||dialog==='studio')return;
 pending=true;unlock();cancelAnimationFrame(raf);show('actions',false);paused=false;voice?.pause();closePanel();
 const id=profile.unit,level=profile.level;
 $('start').disabled=true;show('home',false);show('world');show('hud',false);toast('Preparing the rooftops…');
 try{
 const [data,mod]=await Promise.all([lessonCache[id]||fetch('bank/'+id+'.json').then(r=>r.json()),import(window.WebGL2RenderingContext&&document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true})?'./view.js':'./light.js')]);bank=lessonCache[id]=data;
 if(!view){
 try{view=mod.createView($('field'))}
 catch(err){console.warn('Using lightweight renderer',err);await lightView()}
 }
 const rotation=profile.records[recordKey()]?.rotation||0;
 const tasks=makeTasks(bank,level,id==='g8u7'&&level===0&&!profile.records[recordKey()],practice,rotation,lesson()[2],profile.challenge);
 session={practice,rotation,challenge:profile.challenge,phase:'ready',team:profile.team,runner:profile.runner,tasks,t:0,stride:0,level,idx:0,color:teams[profile.team][1],charge:0,rush:0,misses:[],gems:0,falls:0,total:0,right:0,reviewed:0,elapsed:0,baseSpeed:(6.55+level*.76)*(profile.challenge?1.22:1),altitude:24,feedback:0};
 clearHud();show('hud');show('toast',false);clearTimeout(toastId);
 session.course=buildCourse(session);startSection();view.reset(session);
 if(practice){
  session.z=session.track.end;session.ground=session.track.top;startActivity()
 }
 musicState();sound(320,.3,900);
 last=performance.now();raf=requestAnimationFrame(loop)
 }catch(err){console.error(err);back();toast('Could not load the route. Please reload and try again.')}
 finally{pending=false;$('start').disabled=false}
}
function startSection(){
 const s=session,q=s.course.tracks[s.idx];
 Object.assign(s,{task:s.tasks[s.idx],track:q,x:0,y:0,z:q.start,ground:q.base,lane:0,lean:0,slide:0,vy:0,stepIndex:0,phase:s.idx?'run':'ready',timer:0,forgive:0,jumped:false,attempts:0,target:null,lock:0,retry:false,launchAt:undefined,rollAt:undefined,vaultAt:undefined});
 s.landedAt=s.idx?s.t:undefined;clearHud();show('controls');
 hint(s.idx===0?['Move left or right to dodge crates','Jump the red rails','Leap across the rooftop gaps'][s.level]:runNames[q.kind]);
 stats();musicState()
}
function hint(t){if($('hint').textContent!==t)$('hint').textContent=t;$('hint').classList.toggle('now',t==='Jump now!'||t==='Slide now!');show('hint',!!t)}
function announce(t,sec=1.35){session.feedback=sec;$('feedback').textContent=t;show('feedback')}
function stats(){
 const s=session;
 $('height').textContent=Math.floor(s.altitude+s.ground+s.y+.0001)+' m';
 $('gems').textContent=s.gems;
 $('progressText').textContent=s.task?'Climb '+(s.idx+1)+' / '+s.tasks.length:'Summit';
 $('pTrack').firstChild.style.width=(100*s.z/s.course.end)+'%';
 Array.from($('charge').children).forEach((e,i)=>e.classList.toggle('lit',i<s.charge));
 show('rush',s.charge===5&&s.phase==='run'&&!s.rush&&s.track.end-s.z>10);
 $('rushFX').classList.toggle('on',s.rush>0&&s.phase==='run')
}
function rush(){const s=session;if(!s||s.phase!=='run'||s.charge<5||s.rush||paused||s.track.end-s.z<=10)return;s.charge=0;s.rush=8;s.slide=0;s.vy=0;s.jumped=false;sound(155,.62,1500,.09,'triangle');stats()}
$('rush').onpointerdown=e=>{e.preventDefault();rush()};
function move(code){
 const s=session;if(!s||paused)return;
 if(s.phase==='ask'||s.phase==='review'){
 if(s.phase==='ask'){
  if(code==='left'||code==='right'){
   const n=s.current.choices.length;
   s.aim=s.aim<0?(code==='left'?0:n-1):(s.aim+(code==='left'?-1:1)+n)%n;
   aimAt(s.aim)
  }
  if(code==='jump'){if(s.aim<0&&s.current.choices.length===1){$('answers').children[0]?.click();return}if(s.aim<0){aimAt(Math.floor((s.current.choices.length-1)/2));return}
   $('answers').children[s.aim]?.click()}
  return
 }
 if(code==='left'||code==='right'){const a=Array.from($('answers').querySelectorAll('button:not(:disabled)'));if(!a.length)return;let j=a.indexOf(document.activeElement);a[(j<0?0:(j+(code==='left'?-1:1)+a.length)%a.length)].focus()}
 if(code==='jump'&&document.activeElement.closest('#answers'))document.activeElement.click();return
 }
 if(!['run','ready'].includes(s.phase))return;
 if(code==='left'||code==='right')s.lane=clamp(s.lane+(code==='left'?-1:1),-1,1);
 if(s.phase!=='run'||s.rush||s.track.end-s.z<3.4)return;
 if(code==='jump'&&(s.y<=.001||s.charge>=2&&!s.jumped&&s.vy<4)){
 if(s.y>0)s.jumped=true;
 const rail=s.track.items.find(o=>o.kind==='rail'&&o.z>=s.z);
 const eta=rail?(rail.z-s.z)/(s.baseSpeed*(s.boost?1.1:1)):Infinity;
 s.launchAt=s.t;s.rollAt=undefined;s.vaultAt=eta>.092&&eta<.73?s.t+eta:undefined;
 s.vy=9.45+(s.charge?.35:0);s.slide=0;sound(220,.2,720,.055,'triangle')
 }
 if(code==='slide'){if(s.y>0)s.vy=-12;s.slide=.88;sound(430,.15,77,.04)}
}
document.querySelectorAll('[data-move]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();move(b.dataset.move)};b.onclick=e=>{if(e.detail===0)move(b.dataset.move)}});
let swipe;
function underPointer(e){
 const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-choice]');
 return b?+b.dataset.choice:-1
}
$('field').onpointerdown=e=>{
 if(!session||paused||swipe)return;
 swipe=[e.clientX,e.clientY,e.pointerId,session.phase];
 e.target.setPointerCapture?.(e.pointerId)
};
$('field').onpointermove=e=>{
 if(!swipe||e.pointerId!==swipe[2]||session.phase!=='ask'||swipe[3]!=='ask'||paused)return;
 if(Math.hypot(e.clientX-swipe[0],e.clientY-swipe[1])<8)return;
 aimAt(underPointer(e),[e.clientX,e.clientY])
};
$('field').onpointercancel=()=>{swipe=null;aimAt(-1)};
$('field').onpointerup=e=>{
 if(!swipe||swipe[2]!==e.pointerId)return;
 const [x,y,,phase]=swipe;swipe=null;
 if(!session||paused||!['ready','run','ask'].includes(session.phase))return;
 if(session.phase==='ask'){
  if(phase!=='ask')return;
  const i=underPointer(e);
  if(i>=0)$('answers').children[i]?.click();else aimAt(-1);
  return
 }
 const dx=e.clientX-x,dy=e.clientY-y;
 move(Math.max(Math.abs(dx),Math.abs(dy))<18?'jump':Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy<0?'jump':'slide'))
};
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 if(dialog==='studio'){if(e.key==='Escape')$('studioClose').click();return}
 if(dialog){if(e.key==='Escape'&&dialog!=='finish'){if(paused)resume();else closePanel()}return}
 if(!session)return;
 if(activity.keydown(e))return;
 const a={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',ArrowDown:'slide',KeyS:'slide'}[e.code];
 if(a){
 if(a==='jump'&&e.target.closest?.('#ask,#answers')&&['Space','Enter'].includes(e.code))return;
 e.preventDefault();move(a)
 }
 if(e.key==='Escape'||e.code==='KeyP')pause();
 if(e.key==='Shift')rush();
 if(/^[1-4]$/.test(e.key)&&!$('quiz').hidden)$('answers').children[+e.key-1]?.click();
});
function aimAt(i,cursor){
 if(session?.phase!=='ask')return;
 session.aim=i;
 if($('trajectory').getContext){
  if(i>=0||cursor||['delivery','repair','sort'].includes(session.task.type))aimLine(session,$('trajectory'),i,cursor);
  else show('trajectory',false)
 }
 Array.from($('answers').children).forEach((b,j)=>b.classList.toggle('aimed',i===j))
}
$('answers').onfocusin=e=>{if(e.target.dataset.choice!==undefined)aimAt(+e.target.dataset.choice)};
function ask(reviewing=false,retry=false){
 const s=session,task=s.task,st=reviewing?reviewStep(s.misses[s.reviewed]):task.steps[s.stepIndex];
 if(reviewing&&st.clip!=null)st.audio=st.clip;
 s.retry=retry;s.aim=-1;s.current=st;s.phase=reviewing?'review':'ask';s.lock=0;s.timer=0;clearHud();show('quiz');show('controls',false);$('hud').classList.add('asking');
 if(!reviewing){
 const [title,instruction]=interactions[task.type];
 $('quiz').className='inWorld';
 $('ask').innerHTML='<div class="stephead">'+title+(task.steps.length>1?' · '+(s.stepIndex+1)+' / '+task.steps.length:'')+'</div>'+safe(st.prompt)+(st.audio!=null?'<div>'+btn('audio',icon('sound')+' Listen')+btn('read',st.script?'Words':'Show word')+'</div>':'')+(st.built?'<small class="'+(st.spelling?'letters':'')+'">'+safe(st.built)+'</small>':'');
 $('answers').innerHTML=st.choices.map((v,i)=>'<button data-choice="'+i+'" class="hit" aria-label="'+(i+1)+'. '+safe(v).replace(/"/g,'&quot;')+'"></button>').join('');
 $('tip').textContent=retry?'Try again · '+st.answer:instruction;
 if(retry)aimAt(st.choices.indexOf(st.answer));
 if(st.audio)hear(st.audio);
 fitQuestion();stats();musicState();return
 }
 const steps=s.misses.length,stepIndex=s.reviewed;
 const long=st.choices.some(c=>c.length>(innerWidth<650?10:21))||st.choices.length>3&&innerWidth<700;
 $('quiz').className=long?'long':'';
 $('ask').innerHTML='<div class="stephead">'+(reviewing?'Second chance':task.title)+(steps>1?' · '+(stepIndex+1)+' / '+steps:'')+'</div>'+safe(st.prompt)+(st.audio!=null?'<div>'+btn('audio',icon('sound')+' Listen')+btn('read',st.script?'Words':'Show word')+'</div>':'')+(st.built?'<small class="'+(st.spelling?'letters':'')+'">'+safe(st.built)+'</small>':'');
 $('answers').innerHTML=st.choices.map((answer,i)=>{
 const done=st.done?.includes(answer);return '<button class="answer '+(done?'done':'')+'" '+(done?'disabled':'')+' data-choice="'+i+'"><em>'+(i+1)+'</em>'+safe(answer)+'</button>'}).join('');
 $('tip').textContent=reviewing?s.misses[s.reviewed].note:task.note;
 if(st.audio!=null&&(!st.script||profile.sound))hear(st.audio);fitQuestion();stats();musicState()
}
$('ask').onclick=e=>{const a=e.target.closest('button')?.dataset.do;if(a==='audio')hear(session.current.audio);if(a==='read'){e.target.closest('button').textContent=session.current.script||session.current.audio;fitQuestion()}};
$('answers').onclick=e=>{
 const b=e.target.closest('button'),s=session;
 if(!b||b.disabled||!s||s.lock||paused||!['ask','review'].includes(s.phase))return;
 let st=s.current,j=+b.dataset.choice,val=st.choices[j],correct=val===st.answer,reviewing=s.phase==='review';
 s.choice=j;s.correct=correct;s.lock=correct?.5:1.7;s.timer=0;voice?.pause();
 if(reviewing){
  for(const [i,node] of Array.from($('answers').children).entries()){
   node.disabled=true;
   if(st.choices[i]===st.answer)node.classList.add('right');else if(i===j)node.classList.add('wrong')
  }
  if(correct){s.gems+=2;s.recovered++}
  $('tip').textContent=correct?'Recovered! +2 gems':'Correct answer · '+st.answer;fitQuestion()
 }else{
  if(!s.retry){
   // A last unopposed landing earns a traversal bonus, never an English mark.
   if(st.choices.length>1){s.total++;if(correct)s.right++}
   if(correct){s.charge=Math.min(5,s.charge+1);s.gems+=2}
   else{s.charge=Math.max(0,s.charge-1);s.task.wrong=true;s.misses.push({step:st,note:s.task.note})}
  }
  clearHud();startLeap(s,j);
  if(!correct)announce('Spring back · Try again',.94);
 }
 sound(correct?660:346,correct?.17:.31,correct?1220:198,.075,'triangle');stats()
};
function fly(s,dt){
 const outcome=transit(s,dt);
 if(outcome==='retry'){ask(false,true);return}
 if(outcome==='lift'){sound(290,.41,730,.04);return}
 if(outcome==='next'){ask();return}
 if(outcome==='exit'){
  announce(s.task.summary,1.32);
  if(!s.task.wrong)sound(267,.44,999,.054,'triangle');
 }
 if(outcome==='run'){s.boost=s.task.wrong?0:1.25;s.idx++;startSection()}
}
function fall(item){
 const s=session;s.phase='fail';s.timer=0;s.falls++;s.attempts++;s.rush=0;s.failAt=item.z;s.failStart=s.z;
 hint('');announce(item.kind==='box'?'Change lanes or jump!':item.kind==='arch'?'Slide under teal gates!':'Jump just before the edge!',1.53);
 sound(250,.27,77,.09,'triangle')
}
function advance(s,dt){
 const prev=s.z;s.elapsed+=dt;s.timer+=dt;
 s.forgive=Math.max(0,s.forgive-dt);
 if(s.rush>0){s.rush=Math.max(0,s.rush-dt);s.y=Math.min(1.86,s.y+dt*8);s.vy=0;if(!s.rush){s.forgive=.83;s.vy=1}}
 else if(s.y>0||s.vy>0){s.vy-=22.4*dt;s.y=Math.max(0,s.y+s.vy*dt);if(s.y===0){
 s.landedAt=s.t;
 if((s.jumped||s.vy<-10.6)&&!s.slide)s.rollAt=s.t;
 s.vy=0;s.jumped=false;s.vaultAt=undefined
 }}
 s.boost=Math.max(0,(s.boost||0)-dt);s.slide=Math.max(0,s.slide-dt);
 const speed=s.baseSpeed*(s.rush?1.37:s.boost?1.1:1);
 s.z=Math.min(s.track.end,s.z+speed*dt);s.stride+=speed*dt*1.86;
 s.ground=height(s.track,s.z);
 const distance=s.track.end-s.z;
 if(distance<4.8){s.lane=0;s.slide=0;s.y=Math.min(s.y,distance*.74)}

 let target=s.lane*Math.min(2.35,widthAt(s.track,s.z)-.48);s.lean=(target-s.x)*.36;s.x+=(target-s.x)*(1-Math.exp(-dt*14));
 let next=null;
 for(const o of s.track.items){
 const dist=o.z-s.z;
 if(dist>0&&!next)next=o;
 if(s.rush||s.forgive>0||o.z<prev-.03||o.z>s.z)continue;
 if(o.kind==='box'&&Math.abs(s.x-o.lane*2.35)<1.03&&s.y<1.23||o.kind==='rail'&&s.y<.78||o.kind==='skip'&&s.y<.34||o.kind==='arch'&&(!s.slide||s.y>.08)){fall(o);return}
 }
 for(const item of s.track.coins)if(!item.taken&&Math.abs(item.z-s.z)<.49&&(s.rush||Math.abs(s.x-item.x)<.96&&Math.abs(s.y+.83-item.y)<1.2)){
 item.taken=true;s.gems++;if(s.t-fxAt>.12||s.t<fxAt){sound(975,.105,1430,.031);fxAt=s.t}}
 if(s.feedback<=0){
 let cue='';
 if(distance<10&&s.task)cue=interactions[s.task.type][0];else if(s.forgive>0)cue='Safety net';else if(s.rush)cue='Sky Rush  ·  '+Math.ceil(s.rush)+'s';
 else if(next&&next.z-s.z<speed*1.65){
  const eta=(next.z-s.z)/speed;
  cue=({skip:'Gap ahead',rail:'Red rail ahead',box:'Dodge the crates',arch:'Low gate ahead'})[next.kind];
  if(eta<.69&&next.kind!=='box')cue=next.kind==='arch'?'Slide now!':'Jump now!';
 }
 else if(s.timer<1.3)cue=s.idx===0?'Follow the gems':!s.task?'Final sprint!':runNames[s.track.kind];
 hint(cue)
 }
 if(s.z>=s.track.end){
 s.z=s.track.end;s.y=0;s.vy=0;s.slide=0;s.lean=0;s.x=0;hint('');
 if(s.task?.action)startActivity();else if(s.task)ask();else{s.phase='win';s.timer=0;clearHud();show('controls',false);s.rush=0;announce('Summit reached!',2);musicState();sound(440,.87,1760,.08,'triangle')}
 }
}
function tick(dt){
 const s=session;s.t+=dt;
 if(s.feedback>0&&(s.feedback-=dt)<=0)show('feedback',false);
 switch(s.phase){
 case 'ready':s.timer+=dt;if(s.timer>1.3){s.timer=0;s.phase='run'}break;
 case 'run':advance(s,dt);break;
 case 'fail':{
 s.timer+=dt;s.z=s.failStart-Math.min(1,s.timer/.69)*1.21*s.baseSpeed;s.ground=height(s.track,s.z);s.y=Math.sin(Math.min(1,s.timer/.69)*Math.PI)*1.3;
 if(s.timer>.86){s.phase='run';s.timer=0;s.y=0;s.vy=0;s.slide=0;s.jumped=false;s.rollAt=undefined;s.vaultAt=undefined;s.landedAt=s.t;s.forgive=s.attempts>=3?1.56:.15;if(s.attempts>=3)announce('Safety net! Keep going.',1.45)}
 break}
 case 'action':eventTick(s,dt);break;
 case 'ask':break;
 case 'review':if(s.lock>0&&(s.lock-=dt)<=0){
  s.reviewed++;if(s.reviewed<s.misses.length)ask(true);else finish()
 }break;
 case 'hop':case 'miss':case 'join':case 'ride':fly(s,dt);break;
 case 'win':if(!dialog&&(s.timer+=dt)>1.75)finish();break;
 }
}
let lastHud=0,slowFrames=0,lowPower=false,severeFrames=0,switched=false;
function paintGame(s){
 // When reading a static scene, only repaint the interactive layer. A turn,
 // perspective change, ledge or resize invalidates the underlying world.
 const staticMode=['lens','set','basket','brief'].includes(s.act?.mode)||
   lowPower&&['wire','load','tie'].includes(s.act?.mode);
 const key=staticMode?[innerWidth,innerHeight,s.idx,s.act.mode,s.act.turn,s.act.count,s.gems,lowPower].join('/'):'';
 s.lowPower=lowPower;
 if(!key||key!==s.lastScene)view.draw(s);
 s.lastScene=key;
 activity.draw(s)
}
function loop(time){
 if(!session)return;
 const interval=time-last;last=time;
 if(!paused&&!dialog&&!lowPower){
  slowFrames=interval>62?slowFrames+1:Math.max(0,slowFrames-1);
  if(slowFrames>=6)lowPower=true
 }
 // Some browsers expose WebGL through a very slow software driver. If
 // reduced resolution still cannot sustain 9 fps, keep playing in Canvas.
 if(lowPower&&view?.dispose&&!switched&&!paused&&!dialog){
  severeFrames=interval>116?severeFrames+1:Math.max(0,severeFrames-1);
  if(severeFrames>=4){
   switched=true;lightView().catch(err=>console.warn('Retaining current renderer',err))
  }
 }
 // Allow wind, the elevator and the victory animation to catch up on
 // slow screens without fast-forwarding obstacles or taking an input away.
 const passive=session.phase==='win'||session.phase==='action'&&session.task.sky&&!['tie','wire','load','steer'].includes(session.act.mode);
 const dt=clamp(interval/1000,0,lowPower?(passive?.32:.135):.094);
 if(!paused&&!dialog){
 const steps=Math.ceil(dt/.017)||1;for(let i=0;i<steps;i++)tick(dt/steps);
 if(time-lastHud>82){stats();lastHud=time}
 const world=$('world');if(session.z!==session.panAt||session.mistAt!==session.ground){session.panAt=session.z;session.mistAt=session.ground;world.style.setProperty("--pan",(10+30*(1-Math.cos(session.z*.008)))+"%");world.style.setProperty("--mist",clamp((session.ground-12)/27,0,1))}
 paintGame(session)
 }
 raf=requestAnimationFrame(loop)
}
function review(){let s=session;s.reviewed=0;s.recovered=0;ask(true)}
function finish(){
 const s=session;
 s.phase='win';clearHud();show('controls',false);
 const acc=Math.round(100*s.right/Math.max(1,s.total)),stars=1+(acc>=70?1:0)+(acc>=90?1:0),best=profile.records[recordKey()]||{};
 if(s.practice){
  const next=events[(events.findIndex(r=>r[0]===s.practice)+1)%events.length];
  const missed=s.misses.length-s.reviewed;
  panel('Practice complete','<div class="stars">'+'★'.repeat(stars)+'<i>'+'★'.repeat(3-stars)+'</i></div><p>'+s.tasks[0].title+' · '+s.right+' / '+s.total+' on the first try</p><p>'+safe(s.tasks[0].summary)+'</p>'+(missed?btn('review','Review missed answers','select'):'')+btn('try-'+next[0],'Try '+next[1],'gold')+'<div class="actions">'+btn('restart','Again')+btn('moves','Moves')+btn('home','Home')+'</div>','finish',false);
  return
 }
 profile.records[recordKey()]={rotation:(s.rotation+1)%4,stars:Math.max(stars,best.stars||0),gems:Math.max(s.gems,best.gems||0),accuracy:Math.max(acc,best.accuracy||0)};save();
 const left=s.misses.length-s.reviewed;
 panel('Summit reached!','<div class="stars">'+'★'.repeat(stars)+'<i>'+'★'.repeat(3-stars)+'</i></div><p>'+routes[s.level].name+' · '+teams[profile.team][0]+'</p><div class="row"><div class="score">'+s.right+'/'+s.total+'<small>English</small></div><div class="score">'+s.gems+'<small>Gems</small></div><div class="score">'+s.falls+'<small>Retries</small></div></div><p>Grade '+lesson()[2]+' · '+safe(lesson()[1])+'<br>'+acc+'% on the first try. Climbed '+Math.round(s.course.top)+' m.'+(s.reviewed?' Recovered '+s.recovered+' of '+s.misses.length+'.':'')+'</p>'+(left?btn('review','Review '+left+' missed '+(left===1?'answer':'answers'),'select'):'')+btn('next',s.level===2?'Back to Galata':'Next route','gold')+'<div class="actions">'+btn('restart','Play again')+btn('home','Home')+'</div>','finish',false)
}
homeUI();

// Keep long bilingual text, choices and feedback separate even when the device rotates.
function fitQuestion(){
 if($('quiz').hidden)return;
 if(session.phase==='ask'){
  alignTargets(session,frame(session,innerWidth,innerHeight),$('answers'));
  aimAt(session.aim);
  const a=$('ask');a.style.fontSize='';
  if(a.getBoundingClientRect){
   let size=parseFloat(getComputedStyle(a).fontSize);
   while(size>13&&a.getBoundingClientRect().bottom>innerHeight*.348){size-=1;a.style.fontSize=size+'px'}
  }
  return
 }
 const st=session.current,portrait=innerWidth<650;
 const stacked=st.choices.some(c=>c.length>(portrait?10:21))||st.choices.length>3&&innerWidth<700;
 $('quiz').className=stacked?'long':'';
 const ask=$('ask'),answers=$('answers'),tip=$('tip');
 answers.style.top='';ask.style.fontSize='';answers.style.gap='';
 if(!ask.getBoundingClientRect)return;
 const gap=stacked?10:23;
 let a=ask.getBoundingClientRect(),b=answers.getBoundingClientRect(),edge=tip.getBoundingClientRect().top-7;
 if(a.bottom+gap+b.height>edge){
  ask.style.fontSize='15px';answers.style.gap='5px';a=ask.getBoundingClientRect();b=answers.getBoundingClientRect();
 }
 answers.style.top=Math.max(a.bottom+gap,Math.min(b.top,edge-b.height))+'px'
}
window.addEventListener('resize',()=>{if(session&&!$('quiz').hidden)fitQuestion()});


function changeRunner(runner){
 profile.runner=runner;unlock();sound(490+runner*140,.12,870);homeUI()
}
$('kaya').onclick=()=>changeRunner(0);
$('ada').onclick=()=>changeRunner(1);
$('studioButton').onclick=async()=>{
 if(dialog||session||pending)return;
 unlock();sound();pending=true;$('home').inert=true;
 try{
  const {studio}=await import('./studio.js');
  studio(profile,choice=>{
   if(choice){Object.assign(profile,choice);sound(490,.19,1280)}
   dialog='';show('home');homeUI();$('studioButton').focus({preventScroll:true})
  },sound);
  show('home',false);dialog='studio'
 }catch(e){console.error(e);show('studio',false);show('home');toast('Could not open the studio. Please reload.')}
 finally{pending=false;$('home').inert=false}
};
