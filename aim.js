import {frame,activeRow,boardBounds} from './climb.js';
// Project the trajectory from the actual runner to the sign under the pointer.
export function aimLine(s,canvas,index,cursor){
 const w=innerWidth,h=innerHeight,f=frame(s,w,h);
 const d=Math.min(1.75,devicePixelRatio),scale=Math.max(.7,Math.min(w,h)/700);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 const c=canvas.getContext('2d');
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 const [x,y]=f.project(s.x,s.ground+1.28,s.z);
 const cargo=['delivery','repair','sort'].includes(s.task.type);
 const held=cargo&&!cursor&&index<0;
 if(held)cursor=[x+(x>w/2?-1:1)*Math.min(68*scale,w*.128),y+43*scale];
 let [X,Y]=cursor||[x,y];
 if(index>=0){
  const obj=activeRow(s).parts[index];if(!obj)return;
  const b=boardBounds(s,obj,f);
  X=b.x+b.w*.5;Y=b.y+b.h*.79
 }
 const hue=index<0?'#f6fcff':'#ffdf46',curve=Math.min(100*scale,w*.19);
 const cx=(x+X)*.5+(x>X?1:-1)*curve,cy=Math.min(y,Y)+3;
 c.lineCap='round';
 if(!held){
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,X,Y);
 c.strokeStyle='#072d56c9';c.lineWidth=8*scale;c.stroke();
 c.lineWidth=3.8*scale;c.setLineDash([5*scale,9*scale]);c.strokeStyle=hue;c.stroke();c.setLineDash([]);
 c.fillStyle='#052751';c.beginPath();c.arc(X,Y,13*scale,0,Math.PI*2);c.fill();c.strokeStyle=hue;c.stroke();
 c.fillStyle=hue;c.beginPath();c.arc(X,Y,6*scale,0,Math.PI*2);c.fill();
 }
 if(cursor&&cargo){
  c.save();c.translate(...cursor);c.scale(scale,scale);c.rotate(-.116);c.translate(0,-32);
  if(held){
   c.fillStyle='#062448e8';c.beginPath();c.arc(0,0,38,0,Math.PI*2);c.fill();
   c.strokeStyle='#ffde51';c.lineWidth=3;c.stroke()
  }
  c.strokeStyle='#562c10';c.lineWidth=3;
  if(s.task.type==='repair'){
   c.fillStyle='#ffd660';
   for(let i=0;i<10;i++){c.rotate(Math.PI/5);c.fillRect(-5,-24,10,11)}
   c.beginPath();c.arc(0,0,18,0,Math.PI*2);c.fill();c.stroke();
   c.fillStyle='#8e4717';c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.fill()
  }else{
   const mail=s.task.type==='delivery';
   c.fillStyle=mail?'#fff0c6':'#df8737';c.beginPath();c.roundRect(-27,-19,54,38,5);c.fill();c.stroke();
   if(mail){c.beginPath();c.moveTo(-25,-16);c.lineTo(0,4);c.lineTo(25,-16);c.stroke();c.fillStyle='#f2462a';c.beginPath();c.arc(0,4,6,0,Math.PI*2);c.fill()}
   else{c.fillStyle='#ffcf61';c.fillRect(-4,-19,8,38);c.fillRect(-26,-4,52,8)}
  }
  c.restore()
 }
 canvas.hidden=false
}
