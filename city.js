// Living Istanbul. The captions, answer keys and clip IDs stay together.
const lines=[
 "One apple and one pear, please.",
 "Two bananas and one orange, please.",
 "One lemon and two apples, please.",
 "Two pears and a strawberry, please.",
 "One banana and two lemons, please.",
 "Two oranges and one strawberry, please.",
 "Two apples, a pear and a lemon, please.",
 "One orange, two strawberries and a banana, please.",
 "One pear, two bananas and an apple, please.",
 "Two lemons, an orange and a strawberry, please.",
 "Two pears, a banana and an orange, please.",
 "One apple, two strawberries and a lemon, please.",
 "It's three o'clock.",
 "It's half past six.",
 "It's nine o'clock.",
 "It's half past two.",
 "It's a quarter past four.",
 "It's a quarter to eight.",
 "It's a quarter past eleven.",
 "It's a quarter to two.",
 "It's ten past seven.",
 "It's twenty to five.",
 "It's five to twelve.",
 "It's twenty-five past eight.",
 "Go left, then jump!",
 "Go right, then slide!",
 "Jump, then go right!",
 "Slide, then go left!",
 "Go right, then jump!",
 "Go left, then slide!",
 "Jump, go left, then slide!",
 "Slide, go right, then jump!",
 "Go left, jump, then slide!",
 "Go right, slide, then jump!",
 "Slide, jump, then go left!",
 "Jump, slide, then go right!"
];
export const moves=['left','right','jump','slide'];
export const fruits=['apple','banana','orange','lemon','pear','strawberry'];
const bags=['04','112','300','445','133','225','0043','2551','4110','3325','4412','0553'];
const times=[[3,0],[6,30],[9,0],[2,30],[4,15],[7,45],[11,15],[1,45],[7,10],[4,40],[11,55],[8,25]];
const sequences=['02','13','21','30','12','03','203','312','023','132','320','231'];
export const landmarks=[
 ['Galata Tower','Look for the stone tower with a pointed roof.','Find the round landmark above the red roofs.','Its roof is shaped like a cone. It overlooks the city.'],
 ['suspension bridge','Find the bridge over the water.','It carries cars between two shores.','Cables support the road that links the two shores.'],
 ['hot-air balloon','Find the red and yellow balloon.','Look for a basket high above the water.','Its passengers rise as the air inside it heats up.'],
 ['sailboat','Find the boat with white sails.','Look for two triangles that catch the wind.','Its tall mast supports sails instead of a funnel.'],
 ['ferry','Find the ferry with a yellow funnel.','It carries many passengers across the water.','Two rows of windows look out over its foamy wake.'],
 ['lighthouse','Look for the red and white lighthouse.','A striped tower shines a light for ships.','Standing on a rocky point, its lamp guides ships after dark.']
];
export const cityMoves=[
 ['photo','Istanbul Photo Hunt','Aim the camera and ride the updraft'],
 ['bazaar','Grand Bazaar Shopping Rush','Listen, pack the order and deliver it'],
 ['dial','Galata Clock Tower','Set the time and jump up the hands'],
 ['radio','Radio Runner','Hear the directions and run the sequence']
];
const choose=a=>a[Math.floor(Math.random()*a.length)];
const fmt=(h,m)=>h+':'+String(m).padStart(2,'0');
export const timeText=a=>fmt(a.hour||12,a.minute);
const bagText=bag=>fruits.map((v,i)=>{let n=bag.filter(x=>x===i).length;return !n?'':n+' '+(n===1?v:v==='strawberry'?'strawberries':v+'s')}).filter(Boolean).join(', ');
export function cityTask(type,level,grade=5,challenge=false,override){
 const [,title,note]=cityMoves.find(m=>m[0]===type);
 const task={type,title,note,city:true,action:true,wrong:false,pieces:[],steps:[]};
 const hard=challenge||level===2||grade>=7;
 const id=override??(type==='photo'?choose([0,1,2,3,4,5]):type==='dial'?choose(hard?[4,5,6,7,8,9,10,11]:[0,1,2,3,4,5]):choose(hard?[6,7,8,9,10,11]:[0,1,2,3,4,5]));
 function add(prompt,answer,choices){
  task.steps.push({prompt,answer,choices:[...new Set([answer,...choices])],clip:task.clip,script:task.script})
 }
 if(type==='photo'){
  task.target=id;const target=landmarks[id];
  const clue=target[hard?choose([2,3]):grade===6?choose([1,2]):1];
  task.summary='Captured · '+target[0];
  add(clue,target[0],[landmarks[(id+2)%6][0],landmarks[(id+4)%6][0]]);
  return task
 }
 task.clip=id+({bazaar:0,dial:12,radio:24})[type];
 task.script=lines[task.clip];
 if(type==='bazaar'){
  task.order=Array.from(bags[id],Number);
  const text=bagText(task.order);
  task.summary='Delivered · '+text;
  const alt=task.order.slice();alt[0]=(alt[0]+1)%6;
  add('Which basket did the customer order?',text,[bagText(alt),bagText(task.order.slice(1))])
 }else if(type==='dial'){
  [task.hour,task.minute]=times[id];
  const correct=fmt(task.hour,task.minute);
  task.summary=correct+'  ·  '+task.script;
  add('What time did you hear?',correct,[fmt(task.hour%12+1,task.minute),fmt(task.hour,(task.minute+15)%60)])
 }else{
  task.order=Array.from(sequences[id],Number);
  task.summary=task.script;
  task.order.forEach((n,j)=>add('Which move came '+['first','second','third'][j]+'?',moves[n],moves))
 }
 return task
}
export function startCity(s){
 const a=s.act,t=s.task;
 Object.assign(a,{mode:({photo:'lens',bazaar:'basket',dial:'set',radio:'brief'})[t.type],bag:[],hour:0,minute:0,hand:0,aim:-1,
  caption:false,played:false,voiceActive:false,progress:0,part:0,gate:0,climb:0,rest:0,side:0});
}
const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>(n=clamp(n),n*n*(3-2*n));
function switchTo(a,mode){a.time=0;a.mode=mode;a.drag=null;a.clock=0;a.focus=-1;a.hits=[]}
function message(a,text,good=false,len=1.65){a.clock=len;a.msg=text;a.good=good}
function sorted(list){return list.slice().sort().join('')}
export function cityInput(s,op,i,mark){
 const a=s.act,t=s.task;
 if(a.mode==='perform'&&op==='move'&&a.time>.22&&a.turn+1<t.order.length){
  if(a.buffer==null)a.buffer=i;
  return
 }
 if((op==='listen'||op==='caption')&&(!t.script||!['basket','brief','set','dash','perform','recover'].includes(a.mode)))return;
 if(op==='listen'){a.played=true;a.listen?.();return}
 if(op==='caption'){a.caption=!a.caption;a.played=true;return}
 if(op==='release')return;
 const fail=msg=>{a.fx('miss');a.assist=true;message(a,msg, false,2.4)};
 const launch=(mode,sound)=>{a.stop?.();switchTo(a,mode);a.fx(sound);a.assist=false};
 if(a.mode==='lens'){
  if(op==='aim'&&i>=0&&i<6){if(a.aim!==i)a.fx('click');a.aim=i}
  if(op!=='go')return;
  if(a.aim<0){message(a,'Aim at an object first');return}
  const ok=a.aim===t.target;
  mark(s,0,ok);a.flash=.25;
  if(ok)launch('print','hook');
  else fail('Try the glowing outline')
 }else if(a.mode==='basket'){
  if(op==='fruit'&&i>=0&&i<6){
   if(a.bag.length>=t.order.length){message(a,'Tap a packed item to remove it');return}
   a.bag.push(i);a.snap=i;a.flash=.28;a.fx('click');a.clock=0
  }
  if(op==='remove'&&a.bag.length){a.bag.splice(i<0?a.bag.length-1:i,1);a.fx('click');a.clock=0}
  if(op!=='go')return;
  if(a.bag.length<t.order.length){message(a,'Fill the empty slots first');return}
  const ok=sorted(a.bag)===sorted(t.order);
  mark(s,0,ok);
  if(ok)launch('deliver','bonus');
  else{fail('Remove the red items and try again');a.caption=true}
 }else if(a.mode==='set'){
  if(op==='hand'){a.hand=i;return}
  if(op==='set'||op==='spin'){
   const key=a.hand?'minute':'hour',value=a[key];
   a[key]=((op==='spin'?value/(a.hand?5:1)+i:i)+12)%12*(a.hand?5:1);
   if(a[key]!==value)a.fx('click');a.clock=0;return
  }
  if(op!=='go')return;
  const ok=(a.hour||12)===t.hour&&a.minute===t.minute;
  mark(s,0,ok);
  if(ok)launch('chime','lock');
  else{
   a.hand=+(a.hour===t.hour);fail(a.hand?'Check the long minute hand':'Check the short hour hand');a.caption=true
  }
 }else if(a.mode==='ledge'&&op==='go'){
  switchTo(a,'step');a.fx('jump');a.from=[s.x,s.z,s.ground]
 }else if(a.mode==='brief'&&op==='go'){
  if(!a.played){a.played=true;a.listen?.();return}
  switchTo(a,'dash');a.fx('start')
 }else if(a.mode==='dash'&&op==='move'&&i>=0&&i<4){
  const ok=i===t.order[a.turn];
  mark(s,a.turn,ok);
  a.choice=i;a.from=[s.x,s.z,s.ground];a.before=a.part;
  switchTo(a,ok?'perform':'recover');
  if(!ok)fail('Try again · '+moves[t.order[a.turn]]);
  else{a.assist=false;a.fx(i===2?'jump':'catch')}
 }
}
// These are world-space landing points, shared by the 3D and lightweight views.
export function hands(q){
 return [[-1.88,q.end+5.6,q.top+3.4],[1.88,q.end+11.2,q.top+6.8],[0,q.end+q.travel,q.top+q.lift]]
}
export function stepCity(s,dt,height){
 const a=s.act,q=s.track,t=s.task,tm=a.time;
 const pos=(frac,lift)=>{s.z=q.end+q.travel*frac;s.ground=q.top+q.lift*lift};
 if(a.mode==='print'&&tm>=1.16){switchTo(a,'glide');a.fx('jump')}
 if(a.mode==='glide'){
  const f=a.progress=clamp(a.time/3.72);
  pos(f,ease(f));s.x=2.25*Math.sin(f*Math.PI*2)*Math.sin(f*Math.PI);s.lean=-.4*Math.sin(f*2*Math.PI);
  s.y=1.65*Math.sin(f*Math.PI);if(f===1){s.x=s.lean=s.y=0;return true}
 }
 if(a.mode==='deliver'){
  const f=a.progress=clamp((tm-.78)/1.45);
  pos(f,ease(f));s.y=3.1*Math.sin(f*Math.PI);
  if(f&& !a.lifted){a.lifted=true;a.fx('jump')}
  if(f===1)return true
 }
 if(a.mode==='chime'&&tm>=1.06){switchTo(a,'ledge')}
 if(a.mode==='step'){
  const u=a.progress=clamp(tm/.92),k=ease(u),[x,z,y]=a.from,[X,Z,Y]=hands(q)[a.climb];
  s.x=x+(X-x)*k;s.z=z+(Z-z)*u;s.ground=y+(Y-y)*k;s.y=1.66*Math.sin(u*Math.PI);s.lean=.063*(X-x)*Math.sin(u*Math.PI);
  if(u===1){s.landedAt=s.t;a.fx('catch');if(++a.climb===3)return true;switchTo(a,'ledge')}
 }
 if(t.type==='radio'&&a.mode!=='brief'){
  const n=t.order.length;
  if(a.mode==='dash'){
   const last=a.part;
   a.part=Math.min(.59,a.part+dt/(s.challenge?1.88:2.98));s.z=q.end+(a.turn+a.part)*q.travel/n;
   s.stride+=(a.part-last)*q.travel/n*1.86;
   if(a.part===.59&&!a.assist){a.rest+=dt;if(a.rest>2.5){a.assist=true;message(a,'Replay the call or show the words',true,2.1)}}
  }else{
   const pass=a.mode==='perform',f=a.progress=clamp(tm/(pass?.94:.82)),k=ease(f),i=a.choice;
   let [x,z]=a.from;
   let offset=(i===0?-2.32:i===1?2.32:0);
   const rise=Math.sin(Math.PI*f);
   s.x=pass?x+((offset||x)-x)*k: x+((offset||x)-x)*rise;
   if(pass&&a.turn===n-1)s.x*=1-ease((f-.65)/.35);
   s.lean=(offset-x)*rise*.18;
   s.y=i===2?rise*1.96:0;s.slide=i===3?(1-f)*.88:0;
   if(pass){
    a.part=a.before+(1-a.before)*f;
    const nz=q.end+(a.turn+a.part)*q.travel/n;
    s.stride+=(nz-s.z)*1.86;s.z=nz
   }
   if(f===1){
    s.lean=0;s.slide=0;s.y=0;
    if(pass){
     s.ground=height(q,s.z);
     if(a.turn===n-1){s.x=0;return true};
     a.turn++;a.part=0;a.rest=0
    }else s.x=x;
    switchTo(a,'dash');
    if(!pass)message(a,'Try again · '+moves[t.order[a.turn]],false,2.6)
   }
  }
  s.ground=height(q,s.z)
 }
 return false
}
