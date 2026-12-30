import {skyDeck} from './sky.js';
import {hands} from './city.js';
import {siding,frame,visibleRows,height,objectState,widthAt} from './climb.js';
import {face} from './signs.js';
import {makePortrait} from './portrait.js';
// Software renderer using the same course geometry and physics as the 3D renderer.
export function createView(canvas){
 const c=canvas.getContext('2d'),{sin,cos,PI,min,max,abs}=Math;
 let w,h,F,camX,camY,camZ,horizon,t,s;
 const ink='#0e2844',cream='#fff0cc',yellow='#ffd252',teal='#0395a5',red='#dc4024',wood='#8d4021';
 function poly(color,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=color;c.fill()}
 function line(color,width,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function circle(color,x,y,a,b=a,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,PI*2);c.fillStyle=color;c.fill()}
 function rect(color,x,y,a,b,r=0){c.fillStyle=color;if(!r||!c.roundRect)c.fillRect(x,y,a,b);else{c.beginPath();c.roundRect(x,y,a,b,r);c.fill()}}
 function grad(x,y,a,b,...colors){let g=c.createLinearGradient(x,y,a,b);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 function local(x,y,k,fn){c.save();c.translate(x,y);c.scale(k,k);fn();c.restore()}
 function pt(x,y,z){const scale=F/max(.15,z-camZ);return [w/2+(x-camX)*scale,horizon+(camY-y)*scale,scale]}
 function on(x,y,z,fn){if(z-camZ<1.45)return;const [a,b,k]=pt(x,y,z);local(a,b,k,fn)}
 function top(color,x1,x2,z1,z2,y=0){
 if(z2<=camZ+1.1)return;z1=max(z1,camZ+1.1);
 let [l,b]=pt(x1,y,z1),[r]=pt(x2,y,z1),[L,u]=pt(x1,y,z2),[R]=pt(x2,y,z2);
 poly(color,l,b,r,b,R,u,L,u)
 }
 function tile(q,z1,z2,j){
  const tram=q.kind==='tram',rail=q.kind==='rail',bridge=q.kind==='bridge',tower=q.kind==='tower';
  const A=widthAt(q,z1),B=widthAt(q,z2),y1=height(q,z1),y2=height(q,z2);
  function strip(color,l,r,u=0,v=1,dy=0){
   const a=z1+u*(z2-z1),b=z1+v*(z2-z1),ya=y1+u*(y2-y1)+dy,yb=y1+v*(y2-y1)+dy;
   const w1=A+u*(B-A),w2=A+v*(B-A);
   const [x,y]=pt(l*w1,ya,a),[X]=pt(r*w1,ya,a),[p,d]=pt(l*w2,yb,b),[P]=pt(r*w2,yb,b);
   poly(color,x,y+.5,X,y+.5,P,d,p,d)
  }
  const base=tram?'#ac3025':rail?'#1b4463':bridge?'#975321':tower?'#c77747':'#b84728';
  strip(base,-1,1);
  if(tram){
   strip('#e84427',-.93,.93);strip('#f66538',-.88,.88,.09,.98);strip('#4e2634',-.72,.72,.13,.97);
   strip(j%4===0?'#303a49':'#5185a1',-.69,.69,.18,.91);
   strip('#addceb88',-.65,-.36,.22,.9);strip('#fffae477',.43,.59,.22,.9);
   strip(ivory,-.91,.91,0,.049)
  }else if(rail){
   strip('#536e7d',-.96,.96,.11,.91);strip('#223543',-.64,.64,.12,.89);
   for(let k of [-1,1]){strip('#e5dac0',k*.77-.07,k*.77+.07);strip('#758492',k*.77-.048,k*.77+.016)}
  }else{
   const n=bridge?3:tower?7:12;
   for(let i=0;i<n;i++){
    let a=-1+i*2/n;
    strip(bridge?(j%2?'#d78b41':'#eda755'):tower?(j%2?'#d79457':'#de9e64'):(i%2?'#dc5a2e':'#e76b38'),a,a+1.965/n,.065,.99);
    strip('#ffdf8877',a+.04/n,a+.35/n,.08,.95)
   }
   strip('#ffdf9277',-1,1,.06,.13);
  }
  for(let d of [-1,1]){
   const a=d*.966;
   strip(yellow,a-.032,a+.032);strip('#fff4aa',a-.009,a+.009);
   if(j%3===1&&A>3.6)strip('#fff1c4',d*.318-.012,d*.318+.012)
  }
  if(j%5===0&&(rail||tram||bridge)&&A>2.5){
   for(let d of [-1,1]){let a=pt(d*.54,y1+.032,z1),b=pt(0,y2+.032,z2);
    line('#fff5ae',max(1,b[2]*.113),a[0],a[1],b[0],b[1])}
  }
 }
 const ivory='#fff6cf';
 function deck(q,z1,z2){
  if(z2<s.z-4||z1>s.z+90)return;
  let limit=max(s.z-4,z1,camZ+1),Z=min(z2,s.z+90);
  if(Z<=limit)return;
  for(let j=Math.floor(Z/1.13);j>=Math.floor(limit/1.13);j--)tile(q,max(limit,j*1.13),min(Z,(j+1)*1.13),j);
  if(z1>s.z-2.3)on(0,height(q,z1),z1,()=>{
   if(tramEnd(q,z1))return;
   rect(wood,-3.78,0,7.56,1.17);rect('#f4bc61',-3.78,0,7.56,.22);rect('#ffedaf',-3.78,0,7.56,.078);
   for(let i=-3;i<=3;i++)rect('#733524',i-.07,.25,.14,.92)
  });
  if(z2<q.end||(q.rows.length||q.event)&&z2===q.end+1.01){
   const y=height(q,z2);
   top(teal,-3.54,3.54,z2-1.43,z2-.06,y);
   on(0,y,z2-.82,()=>{for(let x=-2;x<=2;x+=2)line('#e4ffeb',.082,x-.42,.1,x,-.083,x+.42,.1)})
  }
 }
 function tramEnd(q,z){
  if(q.kind!=='tram')return false;
  rect(ink,-3.72,0,7.44,2.85,.22);rect(red,-3.61,.04,7.22,2.59,.16);
  rect(cream,-3.61,.35,7.22,1.24);
  for(let i=-2;i<=2;i++){
   rect('#21486c',1.37*i-.6,.44,1.2,1.05,.08);
   poly('#4989a5',1.37*i-.55,1.31,1.37*i+.25,.46,1.37*i+.51,.46,1.37*i-.45,1.46)
  }
  rect(yellow,-3.61,1.73,7.22,.083);
  for(let i of [-1,1]){circle(ink,i*2.97,2.13,.34);circle(yellow,i*2.97,2.13,.256);circle(cream,i*2.97,2.13,.204)}
  return true
 }
 function edges(q,from,to){
  const tall=q.kind==='bridge'||q.kind==='rail';
  const step=tall?7.2:11;
  for(let d of [-1,1])for(let j=to-3.3;j>from;j-=step){
   if(j<s.z-2||j>s.z+58||j>q.end-4)continue;
   let x=d*(widthAt(q,j)+.09),y=height(q,j),h=tall?2.36:1.01;
   if(j+step<=to){
    for(let y0 of (tall?[.53,1.84]:[.81])){
     const a=pt(x,y+y0,j),b=pt(d*(widthAt(q,j+step)+.09),height(q,j+step)+y0,j+step);
     line(tall?'#073958':'#643518',max(1,a[2]*.045),a[0],a[1],b[0],b[1]);
     for(let i=1;i<6&&y0!==.53;i++){
      const x0=(1-i/6)*a[0]+i*b[0]/6,y1=(1-i/6)*a[1]+i*b[1]/6,r=(1-i/6)*a[2]+i*b[2]/6;
      if(tall)circle('#ffe17a',x0,y1,.082*r);
      else poly([red,teal,yellow,cream][i%4],x0-r*.19,y1,x0+r*.19,y1,x0,y1+.32*r)
     }
    }
   }
   on(x,y,j,()=>{
    rect(tall?ink:wood,-.058,-h,.116,h+.34);rect(yellow,-.1,-h,.2,.18);
    circle('#815021',0,-h-.04,.134);circle('#ffdd5f',0,-h-.066,.112);circle(white,-.028,-h-.12,.042)
   })
  }
 }
 const white='#fffbe7';
 function city(){
  // The upper air stays clear while the city and the lowest clouds fall away.
  const G=s.ground;
  if(G>14){
   for(let j=Math.floor(s.z/17)+6;j>=Math.floor(s.z/17);j--){
    const z=j*17+7;if(z<=camZ+3)continue;
    const y=14+Math.floor(z/54)*16;let x=12*sin(j*31.81);
    if(y>G-3||y<G-47)continue;
    on(x,y,z,()=>{
     c.globalAlpha=.63;
     for(let i=0;i<6;i++)circle(i%2?'#e3f7ff':'#fffdf2',i*1.71,cos(i*5)*.8,2.86+i*.164,1.47+.62*sin(i*4));
     c.globalAlpha=1
    })
   }
  }
 }
 function landing(o){
  const state=objectState(s,o),{y,z,front,hit,drop,extension}=state;
  if(front<camZ+1.07)return;
  const x=o.x,r=o.w*.5,end=z+o.depth*.5;
  const key=o.kind;
  if(['halves','tram','spell','listen','fork'].includes(key)){
   for(let d of [-1,1]){
    const a=pt(x+d*r*.87,y-1.43,z),b=pt(x+d*r*.87,y-10,z+17);
    line('#113657',max(a[2]*.04,1),a[0],a[1],b[0],b[1])
   }
  }
  if(key==='wall'||key==='repair'){
   on(x,y,z+.72,()=>{rect('#bc6c45',-r+.1,0,r*2-.2,16);
    for(let j=1;j<13;j++){rect('#f8bb76',-r+.1,j*1.3,r*2-.2,.08);rect('#9f502f',j%2?.71:-.92,j*1.3,.04,1.3)}})
  }
  top(key==='tram'||key==='fork'?'#cd3327':'#b8602c',x-r,x+r,front,end,y);
  for(let j=0;j<7;j++){
   let a=front+o.depth*j/7;
   top(key==='tram'||key==='fork'?'#ef6132':'#ffb75e',x-r+.095,x+r-.095,a,a+o.depth/7-.036,y)
  }
  const trim=hit?(drop?'#ff4332':'#32ffae'):yellow;
  for(let d of [-1,1])top(trim,x+d*(r-.068)-.06,x+d*(r-.068)+.06,front,end,y);
  const [px,py,k]=pt(x,y,front);
  if(front>s.z-2.6){
   if(!faces.has(o))faces.set(o,face(o));
   c.drawImage(faces.get(o),px-r*k,py-1,k*o.w,k*o.h);
   if(hit){c.strokeStyle=trim;c.lineWidth=max(2,.076*k);c.strokeRect(px-r*k+2,py,k*o.w-4,k*o.h*.63)}
  }
  if(extension>0){
   for(let j=0;j<12*extension;j++){
    const a=pt(x-r*.66,y-.47*j*.46,front-j*.37),b=pt(x+r*.66,y-.47*j*.46,front-j*.37);
    line(j%2?'#ce7426':'#ffaf42',a[2]*.19,a[0],a[1],b[0],b[1])
   }
  }
 }

 function balloon(x,y,k){
 local(x,y,k,()=>{
 c.rotate(sin(t*.77)*.055);
 for(let j of [-1,1])line(wood,1.6,16*j,-40,26*j,1);
 circle('#f99d28',0,-71,36,40);circle('#fff2ca',0,-72,28,41);circle('#e37129',0,-72,15,41);
 rect(ink,-10,-35,20,6,2);
 rect('#942222',-33,-1,66,36,5);rect('#e5331a',-32,7,64,22,3);rect(cream,-32,0,64,19,2);
 for(let m=-2;m<=2;m++)rect('#224565',m*12-4.65,3,9.3,13,1.2);
 rect(ink,-36,-3,72,5,2);rect('#ffdc83',-32,26,64,2);
 for(let j of [-1,1])circle(ink,j*20,34,6)
 })
 }
 function scenery(){
 balloon(w*.225+sin(.3*t)*w*.065,h*.267+sin(t*.72)*h*.025,min(h,w)*.00129);
 for(let j=0;j<6;j++){let x=w*(.66+.18*sin(t*.22+j*.32)),y=h*(.24+sin(t*.56+j)*.047+j*.014);
 local(x,y,min(w,h)/720,()=>{for(let k of [-1,1]){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(5*k,-12,17*k,-5-4*sin(t*4+j));c.quadraticCurveTo(9*k,-7,0,4);c.fillStyle='#fffcf0';c.fill()}})}
 }
 function obstacle(o,q){
 if(o.kind==='skip')return;
 on(o.lane*2.35,height(q,o.z),o.z,()=>{
 circle('#56253d55',0,.07,o.kind==='box'?1.25:3.54,.22);
 if(o.kind==='box'){
 rect('#842e14',-.935,-1.42,1.87,1.44,.05);
 for(let j=0;j<5;j++)rect(j%2?'#c3571f':'#e7702f',-.81+.334*j,-1.27,.295,1.14);
 for(let d of [-1,1]){line(wood,.204,d*.79,-1.23,-d*.79,-.088);line('#f8a444',.142,d*.79,-1.29,-d*.79,-.142)}
 rect(yellow,-.934,-1.45,1.868,.139,.02);rect('#ffee9d',-.934,-1.46,1.868,.058);
 }else{
 let low=o.kind==='rail',h=low?.86:1.83;
 for(let k of [-1,1]){rect(ink,k*3.43-.083,-h-.4,.166,h+.4);circle(yellow,k*3.43,-h-.41,.146)}
 rect(low?'#b71c20':'#005979',-3.46,-h-.18,6.92,low?.4:.78,.066);
 rect(low?red:teal,-3.46,-h-.18,6.92,.323,.066);
 for(let k=-8;k<=8;k++){let x=.39*k;poly(cream,x-.182,-h+.13,x-.013,-h+.13,x+.18,-h-.151,x,-h-.151)}
 if(!low)rect(yellow,-3.46,-h+.475,6.92,.102);
 }
 })
 }
 const actor=makePortrait();
 let faces=new Map();
 function hero(){
  let [x,y,k]=pt(s.x,s.y+s.ground,s.z);
  const win=s.phase==='win';
  if(win){x=w*.5;y=h*.86;k=min(h*.278,w*.32)}
  if(!['hop','miss','join'].includes(s.phase)&&!['glide','step','deliver','swing','cross','soar','swoop','vortex'].includes(s.act?.mode)&&!(s.act?.mode==='tie'&&s.act.count)&&!(s.phase==='action'&&s.task?.type==='storm'))circle('#31143562',x,win?y:pt(0,s.ground,s.z)[1],k*.59/(1+.17*s.y),k*.108);
  actor.draw(c,s,x,y,k,win?3.39:-s.x*.045,win?.074:.172,false,s.lowPower?.72:1)
 }
 function draw(state){
  s=state;t=s.t;w=innerWidth;h=innerHeight;
  const ratio=s.lowPower?min(1,Math.sqrt(600000/w/h)):min(devicePixelRatio,1.65);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  c.setTransform(ratio,0,0,ratio,0,0);c.lineJoin=c.lineCap='round';c.clearRect(0,0,w,h);
  const cam=frame(s,w,h);
  F=cam.f;camX=cam.x;camY=cam.y;camZ=cam.z;horizon=cam.horizon;
  scenery();city();
  const pass=visibleRows(s);
  for(let o of faces.keys())if(o.z<s.z-14)faces.delete(o);
  for(let i=Math.min(s.course.tracks.length-1,s.idx+1);i>=max(0,s.idx-1);i--){
   const q=s.course.tracks[i];
   if(q.start>s.z+88||q.end+(q.travel||0)+52<s.z)continue;

   const shift=siding(s,q);
   if(shift<-74.9)continue;
   for(const row of pass.filter(r=>r.task===i).reverse())for(const obj of row.parts)landing(obj);
   if(i<s.idx)continue;
   camX=cam.x-shift;
   for(let j=q.runs.length-1;j>=0;j--){const [a,b]=q.runs[j];deck(q,a,b);edges(q,a,b)}
   if(!q.rows.length&&!q.event)on(0,q.top,q.end+2,()=>{
    for(let d of [-1,1])rect(cream,d*3.2-.12,-4.65,.24,4.65);
    for(let j=0;j<12;j++)for(let u=0;u<2;u++)rect((j+u)%2?ink:cream,-3.3+.55*j,-4.65+u*.55,.55,.55);
   });
   if(q.event==='dial'&&q===s.track&&s.act&&['chime','ledge','step'].includes(s.act.mode)){
    for(let j of [1,0]){
     const [X,z,y]=hands(q)[j],k=j?1:-1;
     if(z<s.z-2.6)continue;
     const angle=s.act.mode==='chime'?1.38*max(0,1-s.act.time)**2:0;
     const [cx,cy]=pt(0,y,z);c.save();c.translate(cx,cy);c.rotate(-k*angle);c.translate(-cx,-cy);
     const l=j?-1.42:-4.07,r=j?4.07:1.42;
     on(l,y,z-1.2,()=>{rect(ink,0,0,r-l,.58);rect(j?teal:red,0,0,r-l,.43);rect(yellow,0,0,r-l,.11)});
     top(j?teal:red,l,r,z-1.2,z+1.2,y);
     top(yellow,l,r,z+1.02,z+1.2,y);
     on(0,y,z,()=>{
      for(let m of [-1,1])poly(yellow,k*3.39,0,k*3.83,m*.39,k*4.83,0,k*3.83,m*.21);
      rect(ink,-.7,0,1.4,.86,.21);
      circle(yellow,0,0,.73,.37);circle(cream,0,0,.52,.26);circle(ink,0,0,.35,.17);
      for(let m=0;m<6;m++)rect(cream,k*(.9+m*.43),.15,.086,m%2?.18:.11);
      line(cream,.11,X-.46,.08,X,-.1,X+.46,.08)
     });
     c.restore()
    }
   }
   const sprites=[];
   if(q.event==='radio')for(let j=1;j<=q.travel/12;j++){
    const z=q.end+j*12-2;if(z<s.z-1||z>s.z+43)continue;
    sprites.push([z,()=>on(0,height(q,z),z,()=>{
     for(let i of [-1,1]){
      rect(ink,i*3.62-.16,-4.77,.32,4.77);
      for(let k=0;k<4;k++)rect(k%2?teal:cream,i*3.62-.1,-.97-k*.91,.2,.74);
      circle(yellow,i*3.62,-4.54,.22)
     }
     rect(teal,-3.78,-4.94,7.56,.29);rect(yellow,-3.75,-4.65,7.5,.09)
    })])
   }
   for(let item of q.coins)if(!item.taken&&item.z>s.z-.3&&item.z<s.z+50)sprites.push([item.z,()=>on(item.x,height(q,item.z)+item.y+.053*sin(4*t+item.z),item.z,()=>{
    poly('#fff8da',-.275,0,0,-.36,.275,0,0,.36);poly('#ffad05',-.234,0,0,-.306,.234,0,0,.306);poly('#fff589',-.234,0,0,-.306,.234,0);poly('#fff',-.234,0,0,-.306,-.08,0)
   })]);
   for(const o of q.items)if(o.z>s.z-.09&&o.z<s.z+53)sprites.push([o.z,()=>obstacle(o,q)]);
   sprites.sort((a,b)=>b[0]-a[0]).forEach(v=>v[1]())
  }
  camX=cam.x;
  skyDeck(s,(j,y,z,d,dy,lift)=>{
   const a=lift?2.32:1.94;
   const point=(x,l,v=0)=>pt(x,y+dy*l+v,z+d*l).slice(0,2);
   const strip=(clr,l,r)=>poly(clr,...point(l,-.49),...point(r,-.49),...point(r,.49),...point(l,.49));
   const k=pt(0,y,z)[2];
   poly(ink,...point(-a,-.49),...point(a,-.49),...point(a,-.49,-.42),...point(-a,-.49,-.42));
   strip(lift?teal:j%2?'#c06631':'#e08437',-a,a);
   line(cream,k*.07,...point(-.61,-.18),...point(0,.13),...point(.61,-.18));
   for(let dir of [-1,1]){
    const x=a*dir;strip(yellow,x-dir*.29,x-dir*.05);
    if(lift){
     for(const l of [-.42,.42]){
      line(ink,.06*k,...point(x,l),...point(x,l,33));
      line(yellow,.14*k,...point(x,l),...point(x,l,2.15));circle(cream,...point(x,l,2.15),.14*k)
     }
     line(ink,.21*k,...point(x,-.47,1.1),...point(x,.47,1.1));
     line(yellow,.09*k,...point(x,-.47,1.14),...point(x,.47,1.14))
    }else if(j%3===1){
     line(teal,.17*k,...point(x,0),...point(x,0,1));circle(yellow,...point(x,0,1),.142*k)
    }
   }
  });
  hero();
  if(s.rush&&s.phase==='run'||s.phase==='win')for(let j=0;j<(s.phase==='win'?70:30);j++){
   let u=(j*.145+t*.83)%1,[x,y,k]=pt(s.x+(j%2?1:-1)*(.32+u*.71),s.ground+s.y+.3+.26*sin(u*9+j),s.z-u*2);
   if(s.phase==='win'){x=w*(.5+.47*sin(1023*j));y=h*u;k=185}
   circle(j%2?s.color:'#ffe659',x,y,k*.041,k*.072,u*5)
  }
 }
 return {draw,reset(){actor.reset();faces=new Map()}}
}
