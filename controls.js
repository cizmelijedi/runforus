import {skyPointer,skyKey} from './skyControls.js';
import {pointer,cityKey} from './cityControls.js';
import {interact} from './actions.js';
import {makeProps} from './props.js';
export function setup(canvas,alt,current){
 let props,key='';
 const live=()=>{const s=current();return s?.phase==='action'?s:null};
 function reset(){const s=live();if(!s)return;s.act.drag=null;interact(s,'release')}
 function get(a,x,y){return a.hits.findIndex(r=>x>=r.x&&x<=r.x+r.b&&y>=r.y&&y<=r.y+r.d)}
 function hover(a,e){return get(a,e.clientX,e.clientY)}
 canvas.onpointerdown=e=>{
  const s=live();
  if(!s||e.button!==0||s.act.drag)return;
  e.preventDefault();canvas.setPointerCapture?.(e.pointerId);
  const a=s.act,x=e.clientX,y=e.clientY,j=hover(a,e),r=a.hits[j];
  if(a.mode==='pull')interact(s,'hold');
  if(a.mode==='swing'){interact(s,'go');return}
  a.drag={id:e.pointerId,start:[x,y],x,y,op:r?.op,i:r?.i,over:j,moved:false,mode:a.mode};
  if(s.task.city)pointer(s,e,'down',r)
 };
 canvas.onpointermove=e=>{
  const s=live();if(!s)return;let a=s.act,d=a.drag,j=hover(a,e);
  if(!d){if(e.pointerType==='mouse')a.focus=j;return}
  if(d.id!==e.pointerId)return;
  d.x=e.clientX;d.y=e.clientY;d.over=j;
  if(Math.hypot(d.x-d.start[0],d.y-d.start[1])>7)d.moved=true;
  if(s.task.city)pointer(s,e,'move',a.hits[j])
 };
 canvas.onpointerup=e=>{
  const s=live();if(!s)return;
  const a=s.act,d=a.drag;if(!d||d.id!==e.pointerId)return;
  if(s.task.city){
   if(d.mode===a.mode)pointer(s,e,'up',a.hits[hover(a,e)]);
   a.drag=null;a.focus=-1;return
  }
  a.drag=null;a.focus=-1;
  const dest=a.hits[hover(a,e)];
  if(s.task.sky)return skyPointer(s,d,dest);
  if(d.mode!==a.mode)return;
  if(a.mode==='pull'){interact(s,'release');return}
  if(a.mode==='ready'){if(dest?.op==='start')interact(s,'start');return}
  if(a.mode==='aim'){if(dest)interact(s,'pick',dest.i);return}
  if(d.op==='seat'){
   if(!d.moved)interact(s,'undo',d.i);
   else if(dest?.op==='seat'&&a.slots[d.i]>=0)interact(s,'pick',a.slots[d.i],dest.i);
   return
  }
  if(d.op!=='pick')return;
  if(!d.moved&&dest?.op==='pick')interact(s,'pick',d.i);
  else if(dest?.op==='seat')interact(s,'pick',d.i,dest.i);
  else if(dest?.op==='socket')interact(s,'pick',d.i);
  else if(dest?.op==='pick'&&dest.i===d.i)interact(s,'pick',d.i)
 };
 canvas.onpointercancel=reset;
 canvas.oncontextmenu=e=>e.preventDefault();
 function keydown(e){
  const s=live();if(!s)return false;
  const a=s.act,code=e.code,go=['Space','Enter','ArrowUp','KeyW'].includes(code);
  if(code==='KeyP'||code==='Escape')return false;
  if(a.drag){e.preventDefault();return true}
  if(s.task.sky)return skyKey(s,e);
  if(s.task.city)return cityKey(s,e);
  if(go){
   if(a.mode==='swing')interact(s,'go');
   else if(a.mode==='ready')interact(s,'start');
   else if(a.mode==='pull')interact(s,'hold');
   else{
    const r=a.hits[a.focus];
    if(r?.op==='pick')interact(s,'pick',r.i);
    else a.focus=a.hits.findIndex(r=>r.op==='pick')
   }
  }else if(/^[1-4]$/.test(e.key))interact(s,'pick',+e.key-1);
  else if(code==='Backspace'||code==='Delete')interact(s,'undo');
  else if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(code)){
   const dir=code==='ArrowLeft'||code==='KeyA'?-1:1;
   const ids=a.hits.map((r,i)=>r.op==='pick'?i:-1).filter(i=>i!==-1);
   const n=ids.indexOf(a.focus);
   if(ids.length)a.focus=ids[n<0?(dir<0?0:ids.length-1):(n+dir+ids.length)%ids.length]
  }else return false;
  e.preventDefault();return true
 }
 window.addEventListener('keyup',e=>{
  const s=live();if(!s)return;
  if(['Space','Enter','ArrowUp','KeyW'].includes(e.code))interact(s,'release')
 });
 window.addEventListener('blur',reset);
 function draw(s){
  if(!s.task?.action||!['run','action'].includes(s.phase)){
   canvas.hidden=true;if(key){key='';alt.textContent=''}return
  }
  if(!props)props=makeProps(canvas);
  props.draw(s);
  const active=s.phase==='action';canvas.style.pointerEvents=active?'auto':'none';
  if(active){
   const a=s.act,step=s.task.steps[a.turn],id=[s.idx,a.mode,a.turn,a.slots,a.assist,a.aim,a.bag,a.minute,a.hour,a.caption,a.steer].join('/');
   if(key!==id){
    key=id;
    const labels=a.hits.filter(z=>s.task.city||z.op==='pick').map(z=>(z.i+1)+'. '+z.label).join('  ');
    const prompt=s.task.city&&s.task.script?(a.caption?s.task.script:s.task.note):a.mode==='find'?s.task.pieces.join(' '):a.mode==='repair'?s.task.steps[1].prompt:step.prompt;
    alt.textContent=s.task.title+'. '+prompt+' '+(s.task.sky?(step.built||'')+' '+s.task.note+' '+(a.mode==='steer'?'Lane '+(a.steer+1)+'. ':''):'')+labels
   }
  }
 }
 return {keydown,reset,draw}
}
