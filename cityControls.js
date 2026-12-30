import {images,loadArt} from './cityArt.js';
import {interact as use} from './actions.js';
const valid=n=>n!=null&&n>=0;
function angle(d,x,y){return (12+Math.round(6*Math.atan2(x-d.x,d.y-y)/Math.PI))%12}
function near(a,x,y){
 const d=a.dial;if(!d)return false;
 const r=Math.hypot(x-d.x,y-d.y);return r<d.r*1.17&&r>d.r*.12
}
export function pointer(s,e,stage,r){
 const a=s.act,x=e.clientX,y=e.clientY,d=a.drag;
 if(stage==='down'){
  if(r?.op==='aim')use(s,'aim',r.i);
  if(a.mode==='set'&&near(a,x,y)){
   const h=a.dial;
   const dist=(v,k)=>Math.hypot(x-h.x-h.r*k*Math.sin(v*Math.PI/6),y-h.y+h.r*k*Math.cos(v*Math.PI/6));
   const short=dist(a.hour+a.minute/60,.456),long=dist(a.minute/5,.693);
   if(Math.min(short,long)<Math.max(16,h.r*.144)){
    use(s,'hand',+(long<short));d.handle=true
   }
   d.onDial=true
  }
 }else if(stage==='move'){
  if(d.op==='aim'&&r?.op==='aim'&&a.aim!==r.i)use(s,'aim',r.i);
  if(d.onDial&&d.moved&&near(a,x,y))use(s,'set',angle(a.dial,x,y))
 }else{
  if(r?.op==='reload'){delete images[s.task.type==='photo'?'harbour':'market'];loadArt();return}
  if(d.onDial){
   if(near(a,x,y)&&(!d.handle||d.moved))use(s,'set',angle(a.dial,x,y));
   return
  }
  if(d.op==='fruit'&&d.moved&&a.tray&&y>a.tray)use(s,'fruit',d.i);
  else if((a.mode==='dash'||a.mode==='perform')&&d.moved){
   const dx=x-d.start[0],dy=y-d.start[1];
   if(Math.hypot(dx,dy)>16)use(s,'move',Math.abs(dx)>Math.abs(dy)?+(dx>0):dy>0?3:2)
  }else if(r&&r.op===d.op&&r.i===d.i)use(s,r.op,r.i);
  else if(a.mode==='ledge')use(s,'go')
 }
}
export function cityKey(s,e){
 const a=s.act,c=e.code;
 if(c==='Escape'||c==='KeyP')return false;
 const m=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(c),j=m<0?['KeyA','KeyD','KeyW','KeyS'].indexOf(c):m;
 if(c==='KeyR'&&s.task.script)use(s,'listen');
 else if(c==='KeyC'&&s.task.script)use(s,'caption');
 else if(c==='Space'||c==='Enter'){
  if(a.mode==='dash'||a.mode==='perform')use(s,'move',2);
  else use(s,'go')
 }else if(j!==-1){
  if(a.mode==='dash'||a.mode==='perform')use(s,'move',j);
  if(a.mode==='set'){
   if(j>1)use(s,'hand',j-2);else use(s,'spin',j?1:-1)
  }
  if(a.mode==='lens'){
   const i=a.aim;
   use(s,'aim',i<0?0:j>1?(i+3)%6:i-i%3+(i+(j?1:2))%3)
  }
 }else if(c==='Backspace'||c==='Delete')use(s,'remove');
 else if(/^[1-6]$/.test(e.key))use(s,a.mode==='lens'?'aim':'fruit',Number(e.key)-1);
 else return false;
 e.preventDefault();return true
}
