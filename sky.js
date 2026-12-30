// Sky Adventures. Pairing, launch and flight state is independent of the renderer.
export const skyMoves=[
 ['kite','Kite Routing','Tie English reels to Turkish kites'],
 ['sling','Slingshot Spelling','Launch letters to build a bridge'],
 ['lift','Broken Elevator','Wire questions to their replies'],
 ['storm','Wordstorm','Steer through letters to summon a tornado']
];
const pick=xs=>xs[Math.floor(Math.random()*xs.length)];
function shuffled(xs){
 const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
const norm=s=>s.trim().toLocaleLowerCase('tr').replace(/[.!?,]/g,'');
export function skyTask(d,type,level,grade,challenge,used){
 const [,title,note]=skyMoves.find(r=>r[0]===type);
 const task={sky:true,action:true,wrong:false,pieces:[],type,title,note,steps:[]};
 const hard=challenge||level>0||grade>6;
 if(type==='kite'||type==='lift'){
  let pairs=[];
  if(type==='kite'){
   const words=shuffled(d.words.filter(([a,b])=>a.length<=10&&b.length<=11)).sort((a,b)=>used.has(a[0])-used.has(b[0]));
   for(const [en,tr] of words){
    if(pairs.some(([a,b])=>a.toLowerCase()===en.toLowerCase()||norm(b)===norm(tr)||d.words.some(([x,y])=>x===en&&norm(y)===norm(b)||x===a&&norm(y)===norm(tr))))continue;
    pairs.push([en,tr]);used.add(en);if(pairs.length===3)break
   }
  }else{
   // Keep the bank's disambiguated conversation groups together.
   const bank=new Map(d.questionMatches.map(q=>[q.id,q]));
   const groups=d.questionMatchGroups.map(ids=>ids.map(id=>bank.get(id))).filter(g=>g.length===3&&g.every(q=>q&&Math.max(q.prompt.length,q.answer.length)<=40)&&new Set(g.map(q=>norm(q.answer))).size===3);
   pairs=shuffled(pick(groups)).map(q=>[q.prompt,q.answer])
  }
  const answers=shuffled(pairs.map(r=>r[1]));
  if(pairs.every((r,i)=>r[1]===answers[i]))answers.push(answers.shift());
  task.answers=answers;
  task.steps=pairs.map(([prompt,answer])=>({prompt,answer,choices:answers}));
  task.summary=pairs.map(r=>r.join(type==='kite'?' · ':' ')).join('   /   ');
  task.landing=type==='kite'?'Kites connected!':'Elevator online!';
 }else{
  const fresh=d.words.filter(([a,b])=>/^[A-Za-z]{3,6}$/.test(a)&&b.length<=22&&!used.has(a)&&!d.words.some(([x,y])=>x!==a&&norm(y)===norm(b)));
  const pool=fresh.filter(([w])=>hard?w.length>=5:w.length<=4);
  const [en,tr]=pick(pool.length?pool:fresh);
  used.add(en);
  const word=en.toUpperCase(),letters=[...word];
  const missing=type==='sling'?shuffled(letters.map((_,i)=>i)).slice(0,hard&&word.length>=5?3:2).sort((a,b)=>a-b):letters.map((_,i)=>i);
  const mask=letters.map((l,i)=>missing.includes(i)?'_':l);
  task.word=word;task.clue=tr;task.summary=en+' · '+tr;
  task.steps=missing.map(i=>{
   const answer=word[i],built=mask.join('');mask[i]=answer;
   const near=shuffled(letters.filter(x=>x!==answer)),alphabet=shuffled('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(x=>x!==answer));
   const choices=shuffled([answer,...[...new Set([...(type==='storm'?near:[]),...alphabet])].slice(0,2)]);
   return {prompt:tr,built,answer,choices,spelling:true,slot:i}
  })
 }
 return task
}
function change(a,mode){
 a.mode=mode;a.time=0;a.progress=0;a.focus=-1;a.drag=null;a.hits=[];a.bad=-1;a.clock=0;
}
export function startSky(s){
 const a=s.act;
 Object.assign(a,{links:[-1,-1,-1],count:0,completed:0,planks:0,steer:1,fromX:0,showHint:new Set()});
 change(a,({kite:'tie',lift:'wire',sling:'load',storm:'steer'})[s.task.type]);
}
const {min,max,sin,cos,PI}=Math;
const limit=x=>min(1,max(0,x)),smooth=x=>(x=limit(x),x*x*(3-2*x));
const mix=(a,b,u)=>a+(b-a)*u;
function latch(s,i,j){
 const a=s.act;
 a.turn=i;a.links[i]=j;a.count++;a.assist=false;a.fromX=s.x;
 change(a,s.task.type==='kite'?'soar':'spark');
 a.fx(s.task.type==='kite'?'wind':'wire')
}
export function skyInput(s,op,i,slot,mark){
 const a=s.act,t=s.task;
 if(!Number.isInteger(i)||i<0||i>2)return;
 if(a.mode==='tie'||a.mode==='wire'){
  if(op==='source'){
   if(a.links[i]<0){a.turn=i;a.assist=a.showHint.has(i);a.clock=0;a.focus=-1;a.fx('click')}
   return
  }
  if(op!=='pick'||a.links.includes(i))return;
  const from=slot<0?a.turn:slot;
  if(a.links[from]!==-1)return;
  a.turn=from;
  const good=t.steps[from].answer===t.answers[i];
  mark(s,from,good);
  if(good)latch(s,from,i);
  else{a.showHint.add(from);a.assist=true;a.shake=.41;a.bad=i;a.clock=1.6;a.fx('miss')}
  return
 }
 if(a.mode!=='load'&&a.mode!=='steer')return;
 if(a.mode==='steer'&&op==='steer'){a.steer=i;a.fx('click');return}
 if(op!=='pick')return;
 const st=t.steps[a.turn];
 a.choice=i;a.good=st.choices[i]===st.answer;
 mark(s,a.turn,a.good);a.fromX=s.x;a.steer=i;
 change(a,t.type==='sling'?'fireball':'swoop');a.fx(t.type==='sling'?'twang':'wind')
}
function nextPair(s){
 const a=s.act,t=s.task;
 if(a.count===3){
  if(t.type==='lift'){change(a,'elevate');a.fx('lift');return false}
  return true
 }
 a.turn=a.links.indexOf(-1);
 // The last remaining pair closes by itself. No free accuracy point.
 if(a.count===2){
  const step=t.steps[a.turn];
  if(!a.marked.has(a.turn))step.choices=[step.answer];
  latch(s,a.turn,t.answers.indexOf(step.answer))
 }else{
  change(a,t.type==='kite'?'tie':'wire');a.assist=a.showHint.has(a.turn)
 }
 return false
}
export function stepSky(s,dt){
 const a=s.act,q=s.track,t=s.task,n=t.steps.length;
 const u=d=>a.progress=limit(a.time/d);
 function travel(z,y){
  s.z=q.end+q.travel*z;s.ground=q.top+q.lift*y
 }
 function land(){
  travel(1,1);s.y=0;s.x=0;s.lean=0;s.landedAt=s.t;return true
 }
 switch(a.mode){
 case 'tie':
  if(a.count){s.y=.16*sin(3*s.t);s.lean=.07*sin(s.t*3)}
  break;
 case 'soar':{
  const p=u(1.45),k=smooth(p),v=(a.count-1+k)/3;
  travel(v,v);s.x=mix(a.fromX,a.count===3?0:(a.links[a.turn]-1)*1.58,k);
  s.y=sin(PI*p)*1.4+.16*sin(3*s.t)*(a.count===3?1-k:a.count===1?k:1);
  s.lean=(a.links[a.turn]-1)*.42*sin(PI*p);
  if(p===1&&nextPair(s))return land();
  break
 }
 case 'spark':if(u(.83)===1)nextPair(s);break;
 case 'elevate':{
  const p=u(3.85),leap=limit((p-.73)/.27);
  travel(.69*smooth(p/.87)+.31*smooth(leap),smooth(p/.89));
  s.y=1.57*sin(PI*leap);if(p===1)return land();
  break
 }
 case 'fireball':case 'swoop':{
  const flight=a.mode==='swoop',p=u(flight?.86:.58),k=smooth(p);
  if(flight){
   const dz=a.good?k:0;
   travel((a.turn+dz)*8/q.travel,(a.turn+dz)*.32/n);
   const lane=(a.choice-1)*2.45;
   s.x=mix(a.fromX,lane,k);
   s.y=sin(PI*p)*.81;s.lean=(lane-a.fromX)*.13*sin(p*PI)
  }
  if(p<1)break;
  s.y=s.lean=0;
  if(!a.good){
   change(a,flight?'steer':'load');a.bad=a.choice;a.shake=.45;a.clock=1.5;a.assist=true;a.fx('miss')
  }else{
   a.assist=false;a.completed++;change(a,'collect');a.fx(flight?'catch':'lock')
  }
  break
 }
 case 'collect':{
  const p=u(t.type==='storm'?.46:.68);
  if(t.type==='sling')a.planks=(a.completed-1+smooth(p))/n;
  if(p===1){
   if(a.completed<n){
    a.turn++;a.steer=1;change(a,t.type==='sling'?'load':'steer')
   }else{
    a.fromX=s.x;change(a,t.type==='sling'?'sprint':'vortex');a.fx(t.type==='sling'?'bonus':'vortex')
   }
  }
  break
 }
 case 'sprint':{
  const p=u(2.72),k=limit((p-.14)/.86);
  travel(k,k);s.stride+=dt*(k?15:2);
  if(p===1)return land();break
 }
 case 'steer':
  s.x+=((a.steer-1)*2.45-s.x)*(1-Math.exp(-dt*7));
  s.lean=((a.steer-1)*2.45-s.x)*.11;
  break;
 case 'vortex':{
  const p=u(3.48),k=smooth(p),wave=sin(PI*p);
  travel(mix(n*8/q.travel,1,k),mix(.32,1,k));
  s.x=a.fromX*(1-k)+wave*sin(4*PI*p)*2.14;
  s.y=wave*1.8;s.lean=wave*cos(4*PI*p)*.52;
  if(p===1)return land();break
 }
 }
 return false
}
// Physical surfaces shared by both rendering paths. Elevator deck and slats
// are positioned in the same coordinates as the runner and the landing.
export function skyDeck(s,draw){
 const q=s.track,a=s.act;
 if(!a||!s.task?.sky||s.phase!=='action')return;
 if(q.event==='sling'){
  for(let j=15;j>=0;j--){
   const amount=smooth(a.planks*17-j);if(!amount)continue;
   const k=(j+.5)/16,z=q.end+q.travel*k;
   if(z<s.z-7)continue;
   draw(j,q.top+q.lift*k-4*(1-amount),z,q.travel/16,q.lift/16,false)
  }
 }
 if(q.event==='lift'&&a.mode==='elevate'&&a.progress<.98){
  const y=q.top+q.lift*smooth(a.progress/.89);
  draw(16,y,q.end+q.travel*.69*smooth(a.progress/.87),3.36,0,true)
 }
}
