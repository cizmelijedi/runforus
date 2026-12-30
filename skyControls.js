import {interact} from './actions.js';
export function skyPointer(s,d,dest){
 const a=s.act;
 if(d.mode!==a.mode)return;
 if(a.mode==='tie'||a.mode==='wire'){
  if(d.op==='source'&&dest?.op==='pick')interact(s,'pick',dest.i,d.i);
  else if(d.op==='pick'&&dest?.op==='source')interact(s,'pick',d.i,dest.i);
  else if(!d.moved&&dest?.op===d.op&&dest?.i===d.i)interact(s,d.op,d.i);
 }else if(a.mode==='load'&&d.op==='pick'){
  if(!d.moved||d.y>d.start[1]+9||dest?.i===d.i||dest?.op==='band')interact(s,'pick',d.i)
 }else if(a.mode==='steer'){
  if(dest?.op==='pick')interact(s,'pick',dest.i);
  else if(d.moved){
   const dx=d.x-d.start[0],dy=d.y-d.start[1];
   if(Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy))interact(s,'steer',Math.max(0,Math.min(2,a.steer+Math.sign(dx))));
   else if(dy<-24)interact(s,'pick',a.steer)
  }else if(dest?.op==='fly')interact(s,'pick',a.steer)
 }
}
export function skyKey(s,e){
 const a=s.act,k=e.code;
 if(/^[1-3]$/.test(e.key))interact(s,'pick',+e.key-1);
 else if(['ArrowLeft','ArrowRight','KeyA','KeyD','ArrowDown','ArrowUp','KeyW','KeyS'].includes(k)){
  const dir=['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(k)?-1:1;
  if(a.mode==='steer')interact(s,'steer',Math.max(0,Math.min(2,a.steer+dir)));
  else if(['tie','wire'].includes(a.mode)&&['ArrowUp','ArrowDown','KeyW','KeyS'].includes(k)){
   let j=a.turn;do{j=(j+dir+3)%3}while(a.links[j]>=0);interact(s,'source',j)
  }else{
   const ids=a.hits.map((z,i)=>z.op==='pick'?i:-1).filter(i=>i>=0),at=ids.indexOf(a.focus);
   if(ids.length)a.focus=ids[at===-1?dir===1?0:ids.length-1:(at+dir+ids.length)%ids.length]
  }
 }else if(k==='Enter'||k==='Space'){
  if(a.mode==='steer')interact(s,'pick',a.steer);
  else if(a.hits[a.focus]?.op==='pick')interact(s,'pick',a.hits[a.focus].i);
  else a.focus=a.hits.findIndex(z=>z.op==='pick')
 }else return false;
 e.preventDefault();return true
}
