// The objects are painted in the same canvas coordinate system as their hit areas.
import {ease} from './climb.js';
const {min,max,sin,cos,PI,abs}=Math,tau=2*PI;
const ink='#08233f',navy='#103862',cream='#fff4cf',lemon='#ffef91',gold='#ffb425',mint='#60ffc0',cyan='#65faff';
const mix=(a,b,u)=>a+(b-a)*u;
const paint=[['#ff7461','#db2042','#790836'],['#20e6eb','#018ac1','#124587'],['#ffbc32','#fc7021','#ab3013']];
export function skyArt({c,rect,line,poly,disc,gradient,at,write,zone,panel,bolt}){
 let w,h,W,U,p,s,a,t,now,hero,preview,m,top,mid,hd,st;
 function spark(x,y,k,fill=cream){
  poly(fill,x-k,y,x-k*.21,y-k*.2,x,y-1.3*k,x+k*.21,y-k*.2,x+k,y,x+k*.2,y+k*.2,x,y+1.3*k,x-k*.21,y+k*.2)
 }
 function burst(x,y,r,f){
  for(let j=0;j<17;j++){
   const l=j*2.4,v=(j%4+4)*r*f/6;
   spark(x+sin(l)*v,y+cos(l)*v,r*.096*(1-f),j%2?cream:gold)
  }
 }
 function prompt(label,copy){
  if(preview)return;
  const b=min(p?w*.94:w<630?w*.467:w*.56,h*1.07),y=top+hd/2;
  panel(m,y,b,hd,'#a9edff');
  write(label,m,y-hd*.206,b*.94,hd*.38,hd*.256,'#ffdb60','Lilita',1);
  write(copy,m,y+hd*.18,b*.94,hd*.5,hd*.321,'white','Nunito',2)
 }
 function tip(text,ok=false){
  if(preview)return;
  const b=min(w*.94,570*U),y=.939*h,d=min(.091*h,48*U);
  panel(m,y,b,d,ok?mint:gold);
  write(text,m,y,b*.938,d*.89,20*U,ok?mint:cream,'Nunito',2)
 }
 function badge(i,x,y,r){
  disc(x,y,r,gold,ink,r*.16);disc(x,y-r*.13,r*.8,lemon);
  write(i+1,x,y,r*1.42,r*1.74,1.35*r,ink,'Lilita')
 }
 function wire(x,y,X,Y,col,k,drop=0){
  for(const [clr,l] of [[ink,k*1.49],[col,k],['#ffffffb0',k*.23]]){
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(mix(x,X,.41),y+drop,mix(x,X,.61),Y+drop,X,Y);
   c.strokeStyle=clr;c.lineWidth=l;c.stroke()
  }
 }
 function gust(amount){
  c.save();c.globalAlpha*=max(0,amount);
  for(let j=0;j<23;j++){
   const t=(j*.613+now*(.57+j%3*.28))%1;
   const x=m+(j%2?1:-1)*w*(.19+(j*.381%1)*.36);
   line(j%2?'#ffffffb8':'#8dfaff88',(1+j%3)*U,x,h*t,x+(x-m)*.04,h*(t+.07))
  }
  c.restore()
 }
 function fabric(x,y,b,d,j,angle){
  const [hi,col,deep]=paint[j];
  at(x,y,()=>{
   const tx=b*.5,ty=d*.45;
   let xx=0,yy=ty;
   for(let k=1;k<=11;k++){
    const v=d*(.45+.039*k),u=sin(now*5+j+.48*k)*b*.018*k;
    line(k%2?col:hi,d*.039,xx,yy,u,v);xx=u;yy=v;
    if(k%4===2)poly(gold,u-b*.057,v-d*.029,u+b*.057,v+d*.039,u+b*.057,v-d*.029,u-b*.057,v+d*.039)
   }
   poly(ink,0,-ty*1.12,tx*1.06,-ty*.14,0,ty*1.09,-tx*1.06,-ty*.14);
   poly(gold,0,-ty*1.066,tx*1.026,-ty*.14,0,ty*1.04,-tx*1.026,-ty*.14);
   poly(col,0,-ty,tx*.973,-ty*.14,0,ty,-tx*.973,-ty*.14);
   poly(hi,0,-ty,0,-ty*.14,-tx*.973,-ty*.14);
   poly(deep,0,ty,0,-ty*.14,tx*.973,-ty*.14);
   line(lemon,d*.014,0,-ty,0,ty);line(lemon,d*.012,-tx*.953,-ty*.14,tx*.953,-ty*.14);
   for(let k of [-1,1]){
    line(gold,d*.022,k*tx*.75,-ty*.15,0,-ty*.81,-k*tx*.75,-ty*.15,0,ty*.76,k*tx*.75,-ty*.15);
    bolt(k*tx,-ty*.14,d*.028)
   }
   spark(0,-ty*.61,d*.082,cream);spark(0,ty*.59,d*.053,lemon);
   bolt(0,ty,d*.031)
  },angle)
 }
 function kites(){
  const stage=a.mode==='soar',u=a.progress||0,d=a.drag,step=W*.327;
  const b=step*.901,r=min(step*.95,h*.3),y=mid+h*(p?.176:.176);
  const reelY=h*(p?.628:.558),reelH=min(.117*h,68*U);
  const kite=t.answers.map((word,i)=>[m+(i-1)*step+U*4*sin(now+i*3),y+h*.015*sin(now*2.6+i*4)-(i===1?.027*h:0)]);
  const spool=t.steps.map((o,i)=>[m+(i-1)*step,reelY]);
  const from=d?.op==='source'?d.i:a.turn;
  let picked=stage?a.links[a.turn]:-1;
  // Lines travel from the runner to the actual connected kites. They stay taut
  // when the next match is made and carry the runner across the last gap.
  if(stage)gust(sin(u*PI));
  for(let i=0;i<3;i++){
   const j=a.links[i];if(j<0)continue;
   const [x,Y]=kite[j],n=stage&&j===picked?ease(u/.57):1;
   const X=mix(spool[i][0],hero[0],n),E=mix(reelY,hero[1],n);
   wire(x,Y,X,E,cream,2.6*U,12*U)
  }
  if(d?.moved&&['pick','source'].includes(d.op)){
   const [x,y]=(d.op==='pick'?kite:spool)[d.i];wire(x,y,d.x,d.y,gold,4*U,11*U)
  }
  for(const [i,[x,v]] of kite.entries()){
   let j=a.links.indexOf(i),ok=j>=0;
   const pull=stage&&picked===i?sin(PI*u):0;
   let X=x+(a.shake&&a.bad===i?a.shake*sin(now*58)*16*U:0);
   const k=1+.093*pull;
   fabric(X,v,b*k,r*k,i,.105*sin(now*2+i*7));
   const ht=min(.098*h,54*U,b*.341),bw=step*.941,glow=a.showHint.has(from)&&t.answers[i]===t.steps[from].answer;
   const edge=ok||glow?mint:lemon;
   rect(X-bw/2,v-ht*.54+3*U,bw,ht,ink,10*U,ink,3*U);
   rect(X-bw/2,v-ht*.54,bw,ht,ok?'#005d5f':ink,10*U,edge,2*U);
   write(t.answers[i],X,v-ht*.05,bw*.934,ht*.89,22*U,ok?mint:'#fff');
   if(!ok)badge(i,X,v-r*.363,13*U);
   else if(i===picked)burst(X,v,r*.71,u);
   if(!stage&&!ok)zone('pick',i,x-bw/2,v-r*.446,bw,r*.84,t.answers[i],glow)
  }
  if(!stage){
   for(const [i,[x,Y]] of spool.entries()){
    const on=i===from,ok=a.links[i]>=0,bw=step*.919,k=reelH*.5;
    if(ok)continue;
    const col=on?gold:'#0c97ad';
    for(let n of [-1,1]){
     rect(x+n*bw*.447-k*.15,Y-k*1.12,k*.31,k*2.24,'#883721',k*.18,ink,2*U);
     rect(x+n*bw*.447-k*.093,Y-k*1.03,k*.18,k*2.06,gold,k*.1)
    }
    rect(x-bw*.423,Y-k,bw*.846,k*2,gradient(Y-k,2*k,cream,on?'#ffcf55':'#bdf7ff'),k*.22,ink,3*U);
    for(let j=0;j<8;j++)line(col,U,x-bw*.39+j*bw*.111,Y+k*.82,x-bw*.34+j*bw*.111,Y+k*.66);
    if(on)poly(gold,x-9*U,Y-k*1.2,x,Y-k*1.51,x+9*U,Y-k*1.2);
    write(t.steps[i].prompt,x,Y-k*.05,bw*.797,k*1.61,21*U,ink);
    zone('source',i,x-bw/2,Y-k*1.1,bw,k*2.2,t.steps[i].prompt)
   }
   prompt('KITE ROUTING',a.assist?'Follow the green outline':'Match the gold reel to a kite');
   tip('Drag a reel, tap a kite or press 1–3')
  }else if(a.count!==3){
   prompt('KITE ROUTING   •   '+a.count+' / 3',t.steps[a.turn].prompt+'   ·   '+t.steps[a.turn].answer)
  }
 }
 function elevator(){
  const flying=a.mode==='elevate',sparkle=a.mode==='spark',u=a.progress;
  if(flying){
   gust(sin(PI*u));
   for(let i of [-1,1]){
    const x=m+i*W*.432;
    for(let j=0;j<6;j++){
     const v=((j/6+u*2.66)%1)*h;
     line('#f7f7d6ce',6*U,x-U*11,v,x,v-U*10,x+U*11,v)
    }
   }
   if(u<.8)prompt('ELEVATOR ONLINE','Climbed  '+Math.round(21*ease(u/.89))+' m');
   if(u>.13)return
  }else prompt('BROKEN ELEVATOR',a.assist?'Try the glowing socket':'Wire each question to its reply');
  const b=min(w*.966,h*(p?1.25:1.55)),y=mid+h*(p?.037:.031),d=h*(p?.428:.417),gap=b*(p?.171:.238),width=(b-gap)/2;
  const plug=min(d*.083,b*.033),ri=d*.307,dg=a.drag,j=dg?.op==='source'?dg.i:a.turn;
  const port=(k,i)=>[m+k*(gap*.5-plug*.3),y+d*.5+(i-1)*ri];
  c.save();if(flying)c.globalAlpha*=1-u/.13;
  const l=m-b/2;
  rect(l,y+5*U,b,d,ink,18*U,ink,4*U);
  rect(l,y,b,d,gradient(y,d,'#fff099','#c16a24','#843822','#fcae41'),18*U,ink,3*U);
  rect(l+4*U,y+5*U,b-8*U,d-10*U,gradient(y,d,'#12414f','#102744','#133054'),14*U,'#883426',2*U);
  for(let k of [-1,1])for(let v of [0,1])bolt(m+k*(b/2-11*U),y+(v?d-10*U:10*U),5*U);
  for(let i=0;i<3;i++){
   const x=m+(i-1)*plug*1.41;
   disc(x,y,plug*.572,ink,gold,2*U);disc(x,y,plug*.371,i<a.count?mint:'#925031');
   if(i<a.count)spark(x,y,plug*.308)
  }
  for(let i=0;i<3;i++){
   const l=a.links[i];if(l<0)continue;
   let [x,Y]=port(-1,i),[X,H]=port(1,l);
   wire(x,Y,X,H,[cyan,gold,'#f99eff'][i],plug*.48);
   let f=(now*1.41+i*.45)%1;
   spark(mix(x,X,f),mix(Y,H,ease(f)),plug*.49)
  }
  for(let k of [-1,1])for(let i=0;i<3;i++){
   const [x,Y]=port(k,i),on=k<0&&i===j,lit=k<0?a.links[i]>=0:a.links.includes(i);
   const hint=k>0&&a.showHint.has(j)&&t.steps[j].answer===t.answers[i];
   const bad=k>0&&a.bad===i&&a.shake;
   const clr=lit||hint?mint:bad?'#ff6a58':on?gold:k>0?cyan:'#c1d8f3';
   const size=width-plug*1.63-9*U,ht=ri*.88,X=x+k*(size*.5+plug*1.19);
   const label=k<0?t.steps[i].prompt:t.answers[i];
   rect(X-size/2,Y-ht/2,size,ht,lit?'#0b544c':on?'#ffdc82':k<0?'#ffeec3':'#155882',9*U,clr,2*U);
   write(label,X,Y,size*.916,ht*.907,min(22*U,ri*.39),lit?mint:k<0?ink:'#fff','Nunito',4);
   disc(x,Y,plug,gradient(Y-plug,2*plug,lemon,'#b9601d'),ink,2*U);
   disc(x,Y,plug*.716,ink);disc(x,Y,plug*.515,clr);
   if(k>0&&!lit)write(i+1,x,Y,plug,plug*1.34,plug*1.04,ink,'Lilita');
   if(!sparkle&&!flying&&!lit)zone(k<0?'source':'pick',i,(k<0?l+5*U:x-plug),Y-ht/2,width+plug*.68,ht,label,!!hint)
  }
  if(dg?.moved&&['source','pick'].includes(dg.op)){
   const [x,Y]=port(dg.op==='source'?-1:1,dg.i);
   wire(x,Y,dg.x,dg.y,gold,plug*.52,9*U);bolt(dg.x,dg.y,plug*.67)
  }
  if(sparkle){let [x,Y]=port(1,a.links[a.turn]);burst(x,Y,plug*4,u)}
  c.restore();
  if(!flying)tip(sparkle?'Circuit connected!':'Drag a wire or choose reply 1, 2 or 3',sparkle)
 }
 function orb(x,y,r,i,letter,tag=false){
  const [hi,col,deep]=paint[i];
  disc(x,y+2*U,r*1.04,deep,ink,.075*r);
  disc(x,y,r,gradient(y-r,2*r,hi,col,deep),tag?mint:lemon,.085*r);
  disc(x,y,r*.83,'#011f3652','#ffffff70',r*.029);
  line('#ffffffb0',r*.075,x-r*.57,y-r*.53,x-r*.39,y-r*.667,x-r*.18,y-r*.74);
  write(letter,x,y+.037*r,1.37*r,1.55*r,r*1.26,'#fff','Lilita')
 }
 function word(){
  const n=t.word.length,side=min(.112*h,W*.861/n),b=side*n;
  const y=mid+side*.78;
  const slots=Array.from(t.word,(_,i)=>[m+(i-(n-1)/2)*side,y]);
  const mask=a.completed===t.steps.length?t.word:t.steps[a.completed].built;
  rect(m-b*.5-side*.082,y-side*.585,b+side*.164,side*1.19,ink,side*.14,gold,2*U);
  for(const [i,[x,y]] of slots.entries()){
   const letter=mask[i],missing=letter==='_',active=st.slot===i&&missing;
   rect(x-side*.452,y-side*.49,side*.905,side*.98,missing?'#143c63':gradient(y-side*.46,side,cream,'#ffcb68'),.12*side,active?mint:ink,side*.052);
   if(missing)line(active?mint:'#74acf7',side*.071,x-side*.231,y+side*.26,x+side*.231,y+side*.26);
   else write(letter,x,y+side*.02,side*.864,side,side*.836,ink,'Lilita')
  }
  if(a.mode==='collect')burst(...slots[st.slot],side*1.6,a.progress);
  return slots[st.slot]
 }
 function sling(){
  if(a.mode==='sprint'){if(a.progress<.45)tip(t.word+'   ·   '+t.clue,true);gust(sin(a.progress*PI)*.48);return}
  prompt('SLINGSHOT SPELLING   •   '+(a.turn+1)+' / '+t.steps.length,t.clue);
  const [tx,ty]=word();
  const r=min(h*.082,W*.078),fork=m-W*.296,fy=h*(p?.655:.607),fw=min(W*.12,h*.13);
  const firing=a.mode==='fireball',pull=a.drag?.op==='pick'?a.drag:null;
  const selected=firing?a.choice:pull?.i,ready=a.mode==='load',f=a.progress;
  const down=pull?min(fw,max(0,pull.y-pull.start[1])):0;
  const px=fork+(pull?max(-fw*.41,min(fw*.41,(pull.x-pull.start[0])*.25)):0),py=fy+fw*.4+down;
  for(let j of [-1,1]){
   const x=fork+j*fw;
   const points=[fork,fy+fw*1.89,fork,fy+fw*.91,x-j*fw*.18,fy+fw*.48,x,fy];
   for(let [color,l] of [[ink,.455],['#923b1d',.394],['#e78031',.289],['#ffcf74',.127]])line(color,fw*l,...points);
   for(let i=0;i<4;i++)line(i%2?gold:'#f02143',fw*.076,x-fw*.19,fy+i*fw*.074,x+fw*.19,fy+i*fw*.074)
  }
  disc(fork,fy+fw*.93,fw*.25,ink,gold,fw*.06);spark(fork,fy+fw*.93,fw*.167,cyan);
  for(let [color,l] of [[ink,.17],['#ba1941',.128],['#ff5d6a',.038]])line(color,fw*l,fork-fw,fy+.074*fw,px,py-(firing?fw*.36:0),fork+fw,fy+.074*fw);
  const bx=m+W*(p?.21:.238),by=h*(p?.556:.577);
  for(let i=0;i<3;i++){
   const x=bx+(i-1)*r*2.29,y=by+(i===1?-r*.61:0);
   const tag=a.assist&&st.choices[i]===st.answer;
   if(i!==selected&&ready){
    orb(x+(a.bad===i&&a.shake?sin(now*48)*a.shake*13*U:0),y,r,i,st.choices[i],tag);
    badge(i,x,y+r*.998,min(13*U,r*.354));
    zone('pick',i,x-r*1.09,y-r*1.1,2.18*r,2.45*r,st.choices[i],tag)
   }
  }
  if(ready)zone('band',0,fork-fw,fy-fw*.35,fw*2,fw*1.95,'Pull down to launch');
  if(selected!=null){
   const arc=u=>[mix(px,tx,u),mix(py,ty,u)-sin(PI*u)*h*.117];
   if(pull)for(let j=1;j<10;j++)disc(...arc(j*.1),2.8*U,cream,ink,U);
   if(firing)for(let j=1;j<=6;j++)disc(...arc(max(0,f-j*.038)),r*(.61-.09*j),lemon);
   orb(...arc(firing?f:0),r*.883,selected,st.choices[selected])
  }
  tip(a.mode==='collect'?'Bridge section built!':a.assist?'Try the letter outlined in green':'Pull down and release, or tap a letter',a.mode==='collect')
 }
 function squall(){
  // Wind bands and letter trails make this a separate air course.
  const v=a.mode==='vortex',f=v?1-ease((a.progress-.47)*1.88):1;
  const g=gradient(0,h,'#33127588','#2855b016','#059cdb21','#5b21ab75');
  c.save();c.globalAlpha*=f;c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<13;i++){
   const u=(i*.618+now*.137)%1,l=i%2?1:-1;
   const x=m+l*w*(.145+u*.516),y=h*(.885-.72*u+.055*sin(i*3+now));
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-w*l*.119,y+.036*h,x-w*l*.112,y+.099*h);
   c.strokeStyle=i%2?'#bdfaff80':'#ffffff8c';c.lineWidth=U*(1+i%3);c.stroke();
   spark(x,y,U*(2+i%4),cyan)
  }
  c.restore()
 }
 function storm(){
  squall();
  if(a.mode==='vortex'){
   const f=a.progress,k=sin(PI*f);
   gust(k);
   c.save();c.globalAlpha*=min(1,k*3);
   for(let j=0;j<16;j++){
    const v=(j/16+now*.456)%1,x=m+sin(v*5+now*5)*k*W*.079,y=h*(1.14-1.26*v);
    const r=(.065+.355*v)*W*k;
    c.beginPath();c.ellipse(x,y,r,max(.5,r*.191),.133*sin(now*4),now*11+v*6,now*11+v*6+4.51);
    c.strokeStyle=['#6cf8ffd9','#ffffffbd','#c692ffad','#08bbffab'][j%4];c.lineWidth=U*(4+11*v)*k;c.stroke();
    spark(x+r*cos(now*11+v*6),y+r*.19*sin(now*11+v*6),8*U,lemon)
   }
   c.restore();if(f<.53)prompt('WORDSTORM   •   +35 m',t.word+'  ·  '+t.clue);
   return
  }
  prompt('WORDSTORM   •   '+(a.turn+1)+' / '+t.steps.length,t.clue);
  const [tx,ty]=word(),flying=a.mode==='swoop',f=a.progress;
  const r=min(W*.107,h*.083),dx=min(W*.321,h*.45);
  const orbs=st.choices.map((letter,i)=>[m+(i-1)*dx+sin(now*1.4+i*5)*r*.145,h*(p?.516:.482)+(i===1?-.013*h:sin(i*4+a.turn*2)*h*.036)+sin(now*1.9+3*i)*r*.172]);
  if(flying)gust(sin(PI*f));
  if(a.turn||flying){
   // A little updraft stays under the runner while the player lines up a flight.
   const [X,Y,k]=hero;
   for(let j=0;j<3;j++){
    c.beginPath();c.ellipse(X,Y+k*(1.23+j*.125),k*(.94-.19*j),.113*k,0,now*4+j,now*4+j+5.31);
    c.strokeStyle=j%2?'#7ae7ffe0':'#ffffffbc';c.lineWidth=U*3;c.stroke()
   }
  }
  for(const [i,[x,y]] of orbs.entries()){
   const on=i===a.steer,tag=st.choices[i]===st.answer&&a.assist;
   if(!flying&&on){
    for(let j=1;j<=7;j++){
     const n=(j/7+now*.44)%1;
     const X=mix(hero[0],x,.21+.66*n),Y=mix(hero[1],y,.21+.66*n);
     line(lemon,3*U,X-5*U,Y+4*U,X,Y,X+5*U,Y+4*U)
    }
   }
   if(flying&&a.choice!==i||a.mode==='collect')continue;
   const u=flying?ease(f/.62):0,k=flying?ease((f-.62)/.38):0;
   const X=mix(mix(x,hero[0],u),tx,k),Y=mix(mix(y,hero[1],u),ty,k);
   const rad=r*(1-.44*k);
   for(let j=0;j<3;j++){
    const v=now*2.2+i*4+j*2.08;
    c.beginPath();c.arc(X,Y,rad*1.21,v,v+1.64);c.lineWidth=rad*.07;c.strokeStyle=on?lemon:'#c3faffbd';c.stroke();
    spark(X+cos(v)*rad*1.21,Y+sin(v)*rad*1.21,rad*.142,j===0?gold:cream)
   }
   // Three wind rings. Only the selected flight path has gold chevrons.
   const spin=now*2+i;
   disc(X,Y,rad*.945,gradient(Y-rad,2*rad,'#27cce6cb','#094481e8','#402083f0'),tag?mint:on?gold:cyan,U*3);
   c.beginPath();c.ellipse(X,Y,rad*1.31,rad*.65,sin(spin)*.64,spin,spin+3.5);c.strokeStyle='#a4f5ffd1';c.lineWidth=U*3;c.stroke();
   for(let j of [1,0]){
    c.font=(rad*1.462)+'px Lilita';c.textAlign='center';c.textBaseline='middle';
    c.strokeStyle=ink;c.lineWidth=rad*.128;
    c.strokeText(st.choices[i],X,Y+rad*(.025+.089*j));
    c.fillStyle=j?'#c05318':gradient(Y-rad*.6,rad*1.2,'#fffdf6','#ffea74','#ffad23');
    c.fillText(st.choices[i],X,Y+rad*(.025+.089*j))
   }
   if(!flying){
    badge(i,X,Y+rad,min(14*U,.354*r));
    zone('pick',i,x-r*1.14,y-r*1.13,r*2.28,r*2.49,st.choices[i],tag)
   }
  }
  if(a.mode==='steer'){
   tip(a.assist?'Try the letter outlined in green':p?'Tap a letter or swipe to steer and up to fly':'Tap a letter or steer with A / D and fly with Space');
   zone('fly',a.steer,hero[0]-r*.95,hero[1]-.47*r,r*1.9,r*1.93,'Fly through '+st.choices[a.steer])
  }
 }
 return state=>{
  ({w,h,p,s,t,a,now,hero,preview}=state);
  if(preview)a={...a,mode:({kite:'tie',lift:'wire',sling:'load',storm:'steer'})[t.type],links:[-1,-1,-1],progress:0,steer:1,completed:0,showHint:new Set(),count:0};
  m=w/2;U=p?max(.71,min(1.52,w/400)):max(.66,min(2,h/520));
  W=min(w*.972,h*1.64);
  top=p?max(65,h*.088):.02*h;hd=min((p?.119:.144)*h,84*U);
  mid=top+hd;
  st=t.steps[a.turn];
  if(t.type==='kite')kites();
  if(t.type==='lift')elevator();
  if(t.type==='sling')sling();
  if(t.type==='storm')storm()
 }
}
