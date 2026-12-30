import {section} from './tasks.js';
const {min,max,sin,cos,PI}=Math;
export const clamp01=x=>min(1,max(0,x)),ease=x=>(x=clamp01(x),x*x*(3-2*x));
const lerp=(a,b,x)=>a+(b-a)*x;
export const interactions={
 kite:['Kite Routing'],sling:['Slingshot Spelling'],lift:['Broken Elevator'],storm:['Wordstorm'],
 photo:['Istanbul Photo Hunt'],bazaar:['Shopping Rush'],dial:['Galata Clock Tower'],radio:['Radio Runner'],
 hook:['Grappling Hook'],train:['Sentence Express'],smash:['Grammar Smash'],magnet:['Magnetic Scarf'],
 fork:['Rooftop trams','Jump onto the tram with the English word.'],
 listen:['Ferry call','Listen, then board the ferry with the Turkish meaning.'],
 wall:['Galata climb','Climb the balconies in sentence order.'],
 gap:['Bridge repair','Extend the span with the missing word.'],
 spell:['Balloon climb','Jump from balloon to balloon to spell the word.'],
 sort:['Grand Bazaar','Drag the parcel to a word in this group, or tap the stall.'],
 halves:['Cable crossing','Catch the cable car that finishes the sentence.'],
 tram:['Greet the passengers','Board the tram with the right reply.'],
 clue:['Lantern trail','Leap to the lantern that matches the clue.'],
 repair:['Clock tower','Drag a gear to the correction, or tap to start the lift.'],
 delivery:['Air mail','Drag a letter to the right reply, or tap the postbox.']
};
export const runNames={roof:'Galata rooftops',tram:'Tram roof ascent',bridge:'Suspension climb',tower:'Tower ridge',rail:'Sky rails'};
// All coordinates are in one uninterrupted world. Successive runs share the
// exact endpoint of the last transfer. Only failed jumps retrace the route.
export function buildCourse(s){
 const tracks=[],rows=[],objects=[],kinds=[['roof','tram','bridge','tower','rail','tram','bridge'],['tram','bridge','rail','tram','tower','tram','bridge','rail'],['bridge','tower','tram','rail','bridge','tower','tram','rail','tower']][s.level];
 let z=0,y=0;
 for(let i=0;i<=s.tasks.length;i++){
  const task=s.tasks[i],q=section(i,s.level,s.baseSpeed,!task,task?.action);
  q.event=task?.action?task.type:'';
  const prev=s.tasks[i-1];
  const len=q.end;
  q.start=z;q.end=z+len;q.base=y;q.kind=prev?.type==='train'?'tram':i<4?(s.level===2?['bridge','tower','tram','rail']:['roof','bridge','tower','rail'])[i]:kinds[(i-4)%kinds.length];q.rows=[];
  q.rise=({roof:8.3,tram:19.4,bridge:14.6,tower:22,rail:16.4})[q.kind]*(len/48)**.74;
  q.top=y+q.rise;
  q.items.forEach(v=>v.z+=z);q.coins.forEach(v=>v.z+=z);q.gaps=q.gaps.map(g=>g.map(d=>d+z));
  q.runs=[];let a=z-(i?1.56:10);
  for(const [start,end] of q.gaps){q.runs.push([a,start]);a=end}
  q.runs.push([a,q.end+(task?1.01:8)]);
  tracks.push(q);z=q.end;y=q.top;
  if(!task)break;
  if(q.event){
   q.travel={kite:24,sling:20,lift:8,storm:task.steps.length*8+18,photo:32,bazaar:10,dial:16.8,radio:task.steps.length*12,hook:18,train:8.25,smash:7.5,magnet:task.steps.length*12}[q.event];
   q.lift={kite:18,sling:5.2,lift:21,storm:35,photo:13.5,bazaar:5.6,dial:10.2,radio:q.travel*.24,hook:5.25,train:4.3,smash:2.7,magnet:q.travel*.265}[q.event];
   z+=q.travel;y+=q.lift;
   if(q.event==='magnet'||q.event==='radio')q.runs[q.runs.length-1]=[a,z-1.48];
   continue
  }
  for(let j=0;j<task.steps.length;j++){
   const st=task.steps[j],n=st.choices.length,kind=task.type,depth=3.65;
   const width=n===1?5.8:n===2?6.27:n===3?4.62:3.52,pitch=width+.44;
   const rise=kind==='wall'?4.34:kind==='spell'?3.88:kind==='gap'?2.65:3.43;
   const boost=({listen:3.8,repair:5.5,spell:1.23,halves:4.65,tram:1.37,delivery:2.25})[kind]||0;
   const long=Math.max(...st.choices.map(x=>x.length));
   const row={kind,id:rows.length,z:z+7.35,y:y+rise,rise,boost,front:7.35-depth*.5,parts:[],task:i,step:j,span:pitch*n};
   for(let k=0;k<n;k++){
    const obj={row,kind,x:(k-(n-1)/2)*pitch,z:row.z,y:row.y,depth,w:width,h:long>32?5.5:long>16?4.65:kind==='spell'?3.54:4.01,label:st.choices[k],i:k,selected:false};
    row.parts.push(obj);objects.push(obj)
   }
   q.rows.push(row);rows.push(row);z=row.z;y=row.y+boost
  }
  z+=7.32;y+=2.81
 }
 return {tracks,rows,objects,end:z,top:y}
}
// Six metre easements at either end of an incline blend flat landings with the slope.
export function height(q,z){
 if((q.event==='magnet'||q.event==='radio')&&z>=q.end)return q.top+q.lift*ease((z-q.end)/q.travel);
 const len=q.end-q.start,x=max(0,min(len,z-q.start)),r=6;
 const d=x<r?x*x/(2*r):x>len-r?len-r-(len-x)**2/(2*r):x-r/2;
 return q.base+q.rise*d/(len-r)
}
// The express pulls into the gap only after its carriages are coupled.
export function siding(s,q){
 if(s.track.event!=='train'||q!==s.course.tracks[s.idx+1])return 0;
 if(s.act?.mode==='cross')return 0;
 return -75*(1-(s.act?.mode==='depart'?ease((s.act.time-.38)/1.04):0))
}
export function widthAt(q,z){
 if(q.kind!=='rail'&&q.kind!=='bridge')return 3.72;
 return 3.72-(q.kind==='rail'?2.82:1.74)*ease((z-q.start-1)/3.8)*ease((q.start+14-z)/4.3)
}
export function rampMode(s){
 if(s.phase==='action'&&s.task.sky)return 1-ease(((s.z-s.track.end)/s.track.travel-.68)/.32);
 if(s.phase==='action'&&s.task.city)return 1-ease((s.z-s.track.end)/s.track.travel);
 if(s.phase==='action')return s.act.mode==='cross'?1-ease(s.act.time/s.act.duration):s.act.mode==='pull'?1-ease((s.z-s.track.end)/s.track.travel):1;
 return !s.task?0:s.phase==='run'||s.phase==='fail'||s.phase==='ready'?ease((s.z-s.track.end+12)/11):s.phase==='join'?1-ease(s.timer/s.length):1}
export function activeRow(s){return s.track.rows[s.stepIndex]||s.track.rows.at(-1)}
export function frame(s,w,h){
 const close=rampMode(s),portrait=w/h<.88,runD=portrait?8.35:6.8,runF=min(h*.985,w*1.52);
 const row=activeRow(s),rise=row?.rise||3.45,delta=row?.front||5.525;
 const D0=portrait?8.45:9.78,L=D0+delta;
 const focusF=min(1.19*h,L*w*.945/14.95,w*D0*.391/max(1,Math.abs(s.x)));
 const aim=portrait?.431:.347;
 const floor=portrait?.824:.863;
 const focusH=s.track.event?h*.29:(h*aim*L-floor*h*D0+rise*focusF)/delta;
 const q=s.phase==='join'||s.phase==='action'&&s.act.mode==='cross'?s.course.tracks[s.idx+1]:s.track,z=s.z;
 const slope=(height(q,z+4)-height(q,z-1))/5;
 const horizon0=(portrait?.434:.349)*h+min(h*.264,runF*.64*slope);
 const f=lerp(runF*(s.rush&&s.phase==='run'?.935:1),focusF,close),d=lerp(runD,D0,close);
 let horizon=lerp(horizon0,focusH,close);
 const x=s.x*(portrait?.6:.34)*(1-close);
 const above=(h*floor-horizon)*d/f;
 const y=s.ground+above+s.y*(close?.49:.33)+max(0,s.y-1.22)*(close?.34:.5);
 const eye=z-d;
 const project=(X,Y,Z)=>{
  const k=f/max(.1,Z-eye);return [w/2+(X-x)*k,horizon+(y-Y)*k,k]
 };
 return {f,d,x,y,z:eye,horizon,project,close,w,h}
}
export function objectState(s,obj){
 const row=obj.row;
 const pick=s.target===obj;
 const u=pick?clamp01(s.timer/s.length):0;
 let y=obj.y+(obj.selected?row.boost:0),z=obj.z;
 // Lifts rise into reach after takeoff. The unchosen platforms recede below the runner.
 const current=activeRow(s);
 if(current&&row.task===s.idx&&row.id===current.id+1&&s.phase==='hop'){
  y-=13*(1-ease(s.timer/s.length/.84))
 }
 if(!pick&&!obj.selected){
  const passed=row.id<(current?.id??Infinity);
  if(passed||row===current&&['ride','join','hop'].includes(s.phase))
   y-=8.5*(passed||s.phase!=='hop'?1:ease((s.timer/s.length-.06)/.86))
 }
 if(pick&&s.phase==='ride')y+=row.boost*ease(u);
 if(pick&&s.phase==='miss')y-=.96*sin(PI*u)**2;
 const hit=pick&&(s.phase==='hop'||s.phase==='ride'||s.phase==='miss');
 const front=z-obj.depth*.5;
 return {y,z,front,hit,drop:pick&&s.phase==='miss',extension:obj.kind==='gap'&&pick&&!obj.selected&&s.phase==='hop'?ease(u*2):0}
}
export function visibleRows(s){
 if(s.phase==='review'||s.phase==='win')return [];
 if(s.track.event)return [];
 const id=activeRow(s)?.id??s.course.rows.length;
 return s.course.rows.filter(r=>r.z-s.z>-9&&r.z-s.z<60&&(r.id<=id||r.id===id+1&&(r.task!==s.idx||['hop','ride','join'].includes(s.phase))))
}
export function boardBounds(s,o,cam){
 const state=objectState(s,o),[x,y,k]=cam.project(o.x,state.y,state.front);
 return {x:x-o.w*k/2,y,w:k*o.w,h:k*o.h,k}
}
// The only DOM controls here are transparent hit areas. The painted words
// are on the actual object faces in the world, even before a jump.
export function alignTargets(s,cam,el){
 if(s.phase!=='ask'||!el)return;
 const row=activeRow(s);
 for(let i=0;i<row.parts.length;i++){
  const b=el.children[i];if(!b)continue;
  const a=boardBounds(s,row.parts[i],cam);
  const o=row.parts[i],back=cam.project(o.x,o.y,o.z+o.depth/2);
  const above=max(6,a.y-back[1]);
  Object.assign(b.style,{left:a.x+'px',top:(a.y-above)+'px',width:a.w+'px',height:(a.h+above+2)+'px'})
 }
}
export function startLeap(s,j){
 const row=activeRow(s),o=row.parts[j];
 s.target=o;s.startPos=[s.x,s.ground,s.z];s.timer=0;s.y=0;
 s.phase=s.correct?'hop':'miss';s.length=s.correct?(row.kind==='wall'?1.01:.99):1.05;
 s.lean=0;s.lastHop=false
}
export function transit(s,dt){
 const o=s.target,u=clamp01((s.timer+=dt)/s.length),k=ease(u);
 const [x,y,z]=s.startPos;
 if(s.phase==='ride'){
  s.ground=o.y+o.row.boost*k;s.y=0;s.stride+=dt*2;
  if(u===1)o.selected=true
 }else if(s.phase==='miss'){
  const a=sin(PI*u)**2;
  s.x=lerp(x,o.x,.69*a);s.z=z+3.94*a;s.ground=y;
  s.y=1.78*sin(u*PI);s.lean=(o.x-x)*.07*sin(2*PI*u)
 }else{
  const join=s.phase==='join',dst=join?s.course.tracks[s.idx+1]:o;
  // Touch down on the inner part of each roof so the runner and next signs fit together.
  const landing=Math.sign(o.x)*min(Math.abs(o.x),max(3.47,Math.abs(o.x)-o.w*.5+.54));
  s.x=lerp(x,join?0:landing,k);s.z=lerp(z,join?dst.start:o.z,u);
  s.ground=lerp(y,join?dst.base:o.y,k);
  s.y=(o.kind==='gap'&&!join?.78:join?1.93:2.15)*sin(PI*u);
  s.lean=(join?-x:o.x-x)*.05*sin(PI*u)
 }
 if(u<1)return;
 s.lean=0;s.y=0;s.landedAt=s.t;
 if(s.phase==='miss'){
  s.x=x;s.z=z;s.ground=y;return 'retry'
 }
 if(s.phase==='join')return 'run';
 if(s.phase==='hop'&&o.row.boost){
  s.phase='ride';s.timer=0;s.length=.44+.163*o.row.boost;return 'lift'
 }
 o.selected=true;
 if(s.stepIndex+1<s.task.steps.length){
  s.stepIndex++;s.target=null;return 'next'
 }
 s.startPos=[s.x,s.ground,s.z];s.phase='join';s.timer=0;s.length=1.08;s.lastHop=true;
 return 'exit'
}
