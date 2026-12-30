import {startSky,skyInput,stepSky} from './sky.js';
import {startCity,cityInput,stepCity} from './city.js';
import {height,ease,clamp01} from './climb.js';
const {sin,cos,PI,min,max}=Math;
const mix=(x,y,f)=>x+(y-x)*f;
function mode(a,m){a.mode=m;a.time=0;a.focus=-1;a.drag=null;a.bad=-1;a.msg='';a.clock=0}
export function beginAction(s,fx=()=>{}){
 s.phase='action';s.rush=0;s.boost=0;s.x=0;s.y=0;s.lane=0;s.lean=0;
 s.vy=0;s.jumped=false;s.tether=0;s.rollAt=s.vaultAt=s.launchAt=undefined;
 const a=s.act={fx,slots:s.task.pieces.map(()=>-1),marked:new Set(),assist:false,held:false,turn:0,caught:0,hits:[],flash:0,burst:null,arc:0};
 mode(a,({hook:'aim',train:'build',smash:'find',magnet:'ready'})[s.task.type]);
 if(s.task.city)startCity(s);
 if(s.task.sky)startSky(s);
 a.period=s.challenge?2.18:2.87;
 a.pace=s.challenge?1.92:2.38;
 fx('ready')
}
function mark(s,k,good){
 const a=s.act;if(a.marked.has(k))return;
 const st=s.task.steps[k];
 a.marked.add(k);s.total++;
 if(good){s.gems+=2;s.charge=min(5,s.charge+1);s.right++}
 else{s.charge=max(0,s.charge-1);s.task.wrong=true;s.misses.push({step:st,note:s.task.note})}
}
function notice(a,text,t,ok=false){
 a.msg=text;a.clock=t;a.good=ok
}
function reject(a,id,text){
 a.bad=id;a.shake=.4;a.fx('miss');notice(a,text,1.7)
}
function takeoff(s,bonus=false){
 const a=s.act;
 mode(a,'cross');a.from=[s.x,s.ground,s.z,s.y];
 a.duration=({train:1.24,smash:1.1,hook:1.15})[s.task.type];
 a.bonus=bonus;
 if(bonus)s.gems+=3;
 a.fx(bonus?'bonus':'jump')
}
export function swingWindow(a){return a.mode==='swing'&&a.arc>=.59&&a.out}
export function interact(s,op,i=-1,slot=-1){
 const a=s.act,t=s.task;
 if(!a||s.phase!=='action')return;
 if(t.sky)return skyInput(s,op,i,slot,mark);
 if(t.city)return cityInput(s,op,i,mark);
 const st=t.steps[0];
 if(op==='release'){a.held=false;return}
 if(a.mode==='swing'){
  if(op==='go'){
   if(swingWindow(a)){takeoff(s,true)}
   else{notice(a,'Wait for the green zone',.7);a.fx('click')}
  }
  return
 }
 if(a.mode==='ready'||a.mode==='pull'){
  if(op==='start'||op==='hold'||op==='pass'){
   if(a.mode==='ready'){
    mode(a,'pull');a.fx('start');a.time=0;a.resolved=false
   }
   if(!a.held&&op==='hold')a.fx('magnet');
   a.held=op==='hold'
  }
  return
 }
 if(op==='undo'&&a.mode==='build'){
  const n=i>=0?i:a.slots.findLastIndex(x=>x!==-1);
  if(n>=0){a.slots[n]=-1;a.focus=-1;a.fx('click')}
  return
 }
 if(op!=='pick'||i<0||!Number.isInteger(i))return;
 if(a.mode==='aim'&&i<st.choices.length){
  const correct=st.choices[i]===st.answer;
  mark(s,0,correct);mode(a,'fire');a.goal=i;a.attached=correct;
  a.dir=(i-(st.choices.length-1)/2)*2/(st.choices.length-1);a.fx('hook')
 }else if(a.mode==='build'&&i<a.slots.length){
  const k=slot<0?a.slots.indexOf(-1):slot;
  if(k<0||k>=a.slots.length||a.slots[k]===i)return;
  let prev=a.slots.indexOf(i);
  if(prev!==-1)a.slots[prev]=a.slots[k];
  a.slots[k]=i;a.fx('click');a.snap=k;a.flash=.27;a.focus=-1;
  if(a.slots.every(j=>j>=0)){
   const ok=a.slots.map(j=>t.pieces[j]).join(' ')===t.summary;
   mark(s,0,ok);
   if(ok){mode(a,'depart');a.fx('steam')}
   else{
    mode(a,'uncouple');a.fx('miss');
    a.first=a.slots.findIndex((j,n)=>t.order[n]!==t.pieces[j]);
    notice(a,'Check the word order',1.45)
   }
  }
 }else if(a.mode==='find'&&i<t.pieces.length){
  mark(s,0,i===t.target);
  if(i!==t.target){a.assist=true;reject(a,i,'Look at the glowing brick');return}
  mode(a,'crack');a.fx('crack');a.assist=false
 }else if(a.mode==='repair'&&i<t.steps[1].choices.length){
  const st=t.steps[1],good=st.choices[i]===st.answer;
  mark(s,1,good);
  if(!good){a.assist=true;reject(a,i,'Try the glowing brick');return}
  mode(a,'fixed');a.fx('click');a.assist=false
 }
}
// First-attempt English marks and movement timing are independent. Even a
// missed swing gets an assisted launch at the next forward apex.
export function stepAction(s,dt){
 const a=s.act,q=s.track,t=s.task,next=s.course.tracks[s.idx+1];
 a.time+=dt;const time=a.time;
 a.flash=max(0,a.flash-dt);a.shake=max(0,(a.shake||0)-dt);
 a.clock=max(0,a.clock-dt);
 if(t.sky)return stepSky(s,dt);
 if(t.city){
  if(a.mode==='dash'&&a.buffer!=null&&a.part>.18){
   const key=a.buffer;a.buffer=null;cityInput(s,'move',key,mark)
  }
  return stepCity(s,dt,height)
 }
 if(a.mode==='fire'&&time>=.42){
  if(!a.attached){
   mode(a,'aim');a.assist=true;reject(a,a.goal,'Try the glowing hook')
  }else{mode(a,'swing');a.fx('lock')}
 }else if(a.mode==='swing'){
  const ang=time*2*PI/a.period;
  a.arc=(1-cos(ang))*.5;a.out=sin(ang)>=0;
  // A retracting cable pulls the runner through a rising circular arc.
  const theta=mix(-.75,.75,a.arc);
  s.z=q.end+6.45*(sin(theta)/sin(.75)+1);
  s.x=a.dir*2.84*sin(PI*a.arc*.69);s.lean=-a.dir*.47;
  s.ground=q.top+3.63*a.arc;
  s.y=max(0,2.92*sin(PI*a.arc)-4.4*(cos(theta)-cos(.75)));
  if(ang>=2.82*PI)takeoff(s)
 }else if(a.mode==='uncouple'&&time>=1.3){
  for(let i=a.first;i<a.slots.length;i++)a.slots[i]=-1;
  mode(a,'build');a.assist=true
 }else if(a.mode==='depart'&&time>=1.45){takeoff(s)}
 else if(a.mode==='crack'&&time>=.51){mode(a,'repair')}
 else if(a.mode==='fixed'&&time>=1.04){mode(a,'break');a.fx('break')}
 else if(a.mode==='break'&&time>=.67){takeoff(s)}
 else if(a.mode==='pull'){
  const dur=a.pace,progress=clamp01(time/dur);
  const step=t.steps[a.turn];
  s.z=q.end+q.travel*(a.turn+progress)/t.steps.length;
  s.stride+=dt*12/dur*1.86;s.ground=height(q,s.z);
  if(progress>=.76&&!a.resolved){
   const take=a.held,ok=take===(step.answer==='Catch');
   step.passed=ok;a.resolved=true;a.taken=take;a.correct=ok;mark(s,a.turn,ok);
   if(ok&&take){a.caught++;s.tether=a.caught;s.gems+=1}
   notice(a,ok?(take?'Caught!':'Good pass!'):step.answer+' · '+step.label,.9,ok);
   a.fx(ok?(take?'catch':'click'):'miss')
  }
  if(progress===1){
   if(a.turn+1===t.steps.length){a.held=false;return true}
   a.turn++;a.resolved=false;a.time=0
  }
 }else if(a.mode==='cross'){
  const u=clamp01(time/a.duration),k=ease(u),[x,y,z,air]=a.from;
  s.x=mix(x,0,k);s.ground=mix(y,next.base,k);s.z=mix(z,next.start,u);
  s.y=air*(1-u)+(a.bonus?3.1:2.11)*sin(PI*u);
  s.lean*=1-min(1,dt*6);
  if(u===1)return true
 }
 return false
}
export function actionSound(ctx,what){
 if(!ctx)return;
 const now=ctx.currentTime;
 function chirp(from,to,d,vol,wave='sine',delay=0){
  const o=ctx.createOscillator(),v=ctx.createGain(),t=now+delay;
  o.type=wave;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+d+.02)
 }
 function noise(d,hz,gain,delay=0){
  const src=ctx.createBufferSource(),audio=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate);
  const x=audio.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**2;
  const bp=ctx.createBiquadFilter(),v=ctx.createGain();
  bp.type='lowpass';bp.frequency.value=hz;v.gain.value=gain;
  src.buffer=audio;src.connect(bp);bp.connect(v);v.connect(ctx.destination);src.start(now+delay)
 }
 switch(what){
 case 'twang':chirp(114,1050,.2,.12,'triangle');noise(.26,3900,.14);break;
 case 'wire':noise(.12,6500,.16);chirp(128,755,.23,.055,'square');chirp(1630,1610,.32,.05,'sine',.12);break;
 case 'wind':noise(.88,2600,.11);chirp(370,928,.49,.046);break;
 case 'lift':noise(2.8,760,.21);chirp(89,194,2.67,.068,'triangle');chirp(1175,1169,.68,.078,'sine',2.65);break;
 case 'vortex':for(let i=0;i<6;i++){noise(.96,1400+i*600,.16,i*.43);chirp(145+i*71,544+i*96,.9,.028,'triangle',i*.43)}break;
 case 'hook':noise(.27,4500,.17);chirp(1850,470,.29,.042);break;
 case 'lock':chirp(1100,720,.21,.093,'triangle');noise(.05,4600,.2);break;
 case 'magnet':chirp(110,490,.32,.042,'triangle');break;
 case 'steam':noise(.78,3700,.13);chirp(680,885,.58,.06,'triangle',.12);chirp(908,1174,.57,.038,'sine',.12);
  for(let i=0;i<6;i++)noise(.145,760,.26,.45+.14*i);break;
 case 'break':case 'crack':noise(.36,3200,.33);chirp(224,53,.33,.14,'triangle');
  for(let i=0;i<(what==='break'?12:5);i++)noise(.132,1300+i*234,.147,.026*i);break;
 case 'miss':chirp(320,115,.27,.07,'triangle');break;
 case 'jump':noise(.39,2900,.12);chirp(216,745,.28,.05);break;
 case 'catch':case 'bonus':chirp(720,1850,.28,.082);chirp(1320,2350,.15,.035,'sine',.11);break;
 default:chirp(470,195,.083,.08,'triangle');chirp(1400,975,.124,.028,'sine',.04)
 }
}
