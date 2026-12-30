import {fruits,landmarks,moves,timeText,hands} from './city.js';
const {sin,cos,PI,min,max,round}=Math,TAU=PI*2;
const ink='#051d39',navy='#0d3657',gold='#ffc03c',sun='#ffea9c',mint='#5dffbd',paper='#fff7e2',aqua='#6df2ff',red='#ff674f';
export const images={};
export function loadArt(){
 for(const id of ['harbour','market']){
  if(images[id]||typeof Image==='undefined')continue;
  images[id]=new Image();images[id].onerror=()=>images[id].broken=true;images[id].src=id+'.webp'
 }
}
loadArt();
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
const aims=[[.17,.239,.185,.4],[.50,.289,.403,.232],[.83,.183,.198,.315],[.161,.68,.205,.347],[.5,.665,.337,.26],[.847,.598,.139,.325]];
const fruitAt=[[.216,.264],[.50,.261],[.775,.265],[.197,.676],[.50,.65],[.792,.669]];
export function cityArt(context){
 const {c,rect,line,poly,disc,gradient,at,write,zone,panel,bolt}=context;
 let w,h,u,p,s,t,a,cam,now,preview,top;
 const label=(text,x,y,b,d,size,col=paper,maxLines=2)=>write(text,x,y,b,d,size,col,'Nunito',maxLines);
 const bold=(text,x,y,b,d,size,col=paper)=>write(text,x,y,b,d,size,col,'Lilita',1);
 const outline=(x,y,b,d,col,r,l)=>rect(x-b/2,y-d/2,b,d,null,r,col,l);
 function drawButton(op,i,text,x,y,b,d,active=false,hot=false){
  const tint=active?gold:hot?mint:navy;
  rect(x-b*.5,y-d*.5+3*u,b,d,ink,d*.38);
  rect(x-b*.5,y-d*.5,b,d,gradient(y-d*.5,d,active?'#ffed80':hot?'#a4ffca':'#23618a',tint,active?'#ff9521':hot?'#19c58e':'#0a2548'),d*.38,active?paper:hot?mint:'#a3dff4',1.65*u);
  bold(text,x,y+.7,b-12*u,d*.74,max(14,u*(active?21:18)),active||hot?ink:paper);
  zone(op,i,x-b*.5,y-d*.5,b,d,text)
 }
 function bracket(x,y,b,d,k,col=paper){
  for(let dx of [-1,1])for(let dy of [-1,1]){
   const X=x+dx*b/2,Y=y+dy*d/2,l=min(21*u,b*.18,d*.24);
   for(let j=0;j<2;j++)line(j?col:ink,k+(j?0:2.5*u),X-dx*l,Y,X,Y,X,Y-dy*l)
  }
 }
 function wash(k=.21){
  const grad=gradient(0,h,'#15335515','#0a2f5342','#0015389b');c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(5,26,48,'+k+')';c.fillRect(0,0,w,h)
 }
 function banner(tag,text,measure=false){
  if(preview)return;
  const width=p?min(w-20,620):min(w*.56,h*1.22),d=p?min(88*u,h*.137):max(h*.136,56*u),y=p?max(65,h*.093)+d*.5:h*.023+d*.5;
  top=y+d*.5+max(8,u*10);
  if(measure)return;
  panel(w*.5,y,width,d);
  label(tag.toUpperCase(),w*.5,y-d*.264,width*.93,d*.258,max(13,14.3*u),'#ffda68',1);
  label(text,w*.5,y+d*.139,width*.94,d*.602,max(16,(text.length>39?20:22.4)*u));
 }
 function talk(){
  const width=min(p?w*.78:w*.46,303*u),d=max(33,u*36),y=top+d*.5+1;
  const b=width*.568,l=w/2-width*.5;
  drawButton('listen',0,a.voiceActive?'Playing':'Listen',l+b*.5,y,b,d,false,a.voiceActive);
  drawButton('caption',0,'Words',l+b+(width-b)*.5+3*u,y,width-b-6*u,d,false,a.caption);
  const x=l+16*u;
  for(let j=0;j<4;j++){
   const v=u*(a.voiceActive?3+5*(1+sin(now*19+j*2))/2:[3,6,8,4][j]);
   line(a.voiceActive?ink:aqua,2.35*u,x+j*3.8*u,y-v,x+j*3.8*u,y+v)
  }
  top+=d+11*u
 }
 function sparks(x,y,width,f,col){
  c.save();c.globalAlpha*=1-ease(f);
  for(let j=0;j<29;j++){
   const angle=j*5.645,l=width*(.4+f*(.4+sin(j)*.12));
   at(x+cos(angle)*l,y+sin(angle)*l*.6,()=>rect(-2.5*u,-6*u,5*u,12*u,[paper,col,gold][j%3],u),angle+f*7)
  }c.restore()
 }
 function painted(img,x,y,b,d){
  if(!img?.width)return false;
  c.save();c.beginPath();c.roundRect(x,y,b,d,10*u);c.clip();c.drawImage(img,x,y,b,d);c.restore();
  return true
 }
 function loading(){
  const error=(t.type==='photo'?images.harbour:images.market)?.broken;
  panel(w/2,h/2,min(w*.88,350*u),68*u);
  label(error?'Tap here to reload the scene.':'Loading the scene…',w/2,h/2,min(w*.84,325*u),56*u,18*u);
  if(error)zone('reload',0,0,0,w,h,'Reload')
 }
 function camera(){
  if(a.mode==='glide'){glider();return}
  wash(.12);
  banner('Istanbul Photo Hunt',t.steps[0].prompt,true);
  top+=7*u;
  const d=min(h-top-76*u,p?w*.73:w*.535),b=min(d*1.55,w*.934),l=w/2-b/2,y=top+(h-top-d-74*u)*.47,Y=y+d/2;
  const sky=images.harbour;
  const radius=19*u;
  for(let k of [-1,1]){
   const X=w/2+k*b*.44;
   line(ink,6*u,X,y,w*.5+k*w*.25,-20);
   line(gold,2*u,X,y,w*.5+k*w*.25,-20);
   rect(X-29*u,y-9*u,58*u,12*u,navy,4*u,ink,2*u)
  }
  banner('Istanbul Photo Hunt',t.steps[0].prompt);
  rect(l-10*u,y-8*u,b+20*u,d+18*u,gradient(y,d,'#3b5b71','#09213b','#08182a'),radius,ink,4*u);
  outline(w/2,Y,b+6*u,d+6*u,'#a2d6e8',12*u,2*u);
  if(!painted(sky,l,y,b,d)){loading();return}
  c.save();c.beginPath();c.rect(l,y,b,d);c.clip();
  for(let j=1;j<3;j++){
   line('#ffffff63',1,l+b*j/3,y,l+b*j/3,y+d);
   line('#ffffff63',1,l,y+d*j/3,l+b,y+d*j/3)
  }
  bracket(w/2,Y,b-16*u,d-16*u,3*u);
  for(let i=0;i<6;i++){
   const [X,M,B,D]=aims[i],yy=y+(i<3?0:d*.422);
   const L=l+[0,.28,.72][i%3]*b,W=b*[.28,.44,.28][i%3];
   if(a.mode==='lens')zone('aim',i,L,yy,W,d*(i<3?.422:.578),landmarks[i][0]);
   if(a.aim===i||a.assist&&i===t.target){
    const col=a.assist&&i===t.target||a.mode==='print'?mint:gold;
    bracket(l+b*X,y+d*M,b*B,d*D,4*u,col);
    disc(l+b*X,y+d*M,5*u,col,ink,1.6*u)
   }
  }
  c.restore();
  const cy=y+d+(h-y-d)*.53,rad=min(28*u,(h-y-d)*.4);
  if(a.mode==='print'){
   const f=ease(a.time/.34);
   const [X,M,B,D]=aims[t.target],size=min(b*.52,d*.76);
   c.save();c.globalAlpha*=f;
   at(w*.5,Y,()=>{
    const v=size*.76;
    rect(-size*.54,-v*.57,size*1.08,v*1.36,ink,5*u);
    rect(-size*.54,-v*.61,size*1.08,v*1.36,paper,5*u);
    const ww=min(.35,max(B,D*.94));
    c.drawImage(sky,max(0,min(1-ww,X-ww/2))*sky.width,max(0,min(1-ww,M-ww/2))*sky.height,ww*sky.width,ww*sky.height,-size/2,-v*.56,size,v);
    bold(landmarks[t.target][0],0,v*.59,size*.96,v*.27,22*u,ink)
   },-.071,.6+.4*f);c.restore();
   if(a.flash){c.fillStyle='rgba(255,255,255,'+a.flash*3+')';c.fillRect(0,0,w,h)}
   return
  }
  const wb=min(w*.95,469*u);
  panel(w/2,cy,wb,rad*1.64);
  const copy=a.clock?a.msg:a.aim<0?'Tap to aim':'Aim again';
  label(copy,w*.5-wb*.278,cy,wb*.39,rad*1.52,16*u,a.clock?sun:paper);
  label('Take photo',w*.5+wb*.27,cy,wb*.36,rad*1.42,17*u);
  disc(w*.5,cy,rad+3*u,ink);disc(w*.5,cy,rad,paper);disc(w*.5,cy,rad*.8,a.aim<0?'#7795aa':red,ink,2*u);
  disc(w*.5,cy-2*u,rad*.635,a.aim<0?'#b4c3cc':'#ff9475');
  zone('go',0,w*.5-rad-4,cy-rad-4,wb*.5+rad+4,2*rad+8,'Take photo')
 }
 function glider(){
  const f=a.progress,[x,y,k]=cam.project(s.x,s.ground+s.y+1.35,s.z),size=min(k*2.58,w*.386,h*.267);
  const open=ease(f*5.5)*(1-ease((f-.81)/.19)),H=size*open;
  for(let j=0;j<32;j++){
   const i=j%2?1:-1,X=w*.5+i*w*(.15+.36*(1+sin(j*72))*.5),Y=h*((j*.627+now*.91)%1);
   line(j%3?'#fff9dba8':'#96fffa',u*(1+j%3),X,Y,X+i*6*u,Y+(8+j%6*8)*u)
  }
  if(open<.01)return;
  at(x,y,()=>{
   for(const i of [-1,1]){
    for(let j of [.22,.57,.89])line(ink,1.48*u,i*k*.24,0,i*H*j,-H*(1.07-.47*j*j));
    line(gold,2.3*u,i*k*.24,0,i*H*.54,-H*.933)
   }
   for(let i=0;i<14;i++){
    const l=H*(i/7-1),r=l+H/7,Y=x=>H*(-1.28+.47*(x/H)**2);
    c.beginPath();c.moveTo(l,Y(l));c.quadraticCurveTo((l+r)/2,Y((l+r)/2)-H*.04,r,Y(r));
    c.lineTo(r,Y(r)+.29*H);c.quadraticCurveTo((l+r)/2,Y((l+r)/2)+.24*H,l,Y(l)+.29*H);c.closePath();
    c.fillStyle=i%4===1||i%4===0?gradient(Y(l),H*.31,'#fffee8',gold,'#ff721a'):gradient(Y(l),H*.3,paper,s.color,navy);c.fill();c.strokeStyle=ink;c.lineWidth=1.35*u;c.stroke()
   }
  },s.lean*.34)
 }
 function packIcon(i,x,y,k){
  const img=images.market,[X,Y]=fruitAt[i];
  disc(x,y,k,ink,paper,1.5*u);
  c.save();c.beginPath();c.arc(x,y,k*.9,0,TAU);c.clip();
  if(img?.width)c.drawImage(img,(X-.096)*img.width,(Y-.14)*img.height,.192*img.width,.28*img.height,x-k,y-k,k*2,k*2);
  c.restore()
 }
 function market(){
  if(a.mode==='deliver'&&a.time>.78){
   if(a.time<1.62)sparks(w/2,h*.54,h*.74,(a.time-.78)/.84,mint);return
  }
  c.save();if(a.mode==='deliver'){const f=ease(a.time/.79);c.translate(0,-f*h*.47);c.globalAlpha*=1-f}
  wash(.14);banner('Grand Bazaar · Shopping Rush',a.caption?t.script:'Listen and pack the order.');
  talk();
  let d=min(h-top-78*u,w*.615),b=min(d*1.56,w*.934),l=(w-b)/2,y=top+(h-top-d-76*u)*.46;
  rect(l-6*u,y-5*u,b+12*u,d+12*u,'#7a3419',13*u,gold,3*u);
  if(!painted(images.market,l,y,b,d)){loading();c.restore();return}
  for(let i=0;i<6;i++){
   const X=l+b*(.085+i%3*.281),Y=y+d*(i<3?.095:.5),W=b*.276,D=d*.374;
   if(!p&&w>680){
    disc(X+W*.13,Y+D*.84,10*u,ink,gold,1.6*u);
    bold(i+1,X+W*.13,Y+D*.84,17*u,18*u,14.6*u)
   }
   zone('fruit',i,X,Y,W,D,fruits[i])
  }
  const n=t.order.length,k=min(22*u,w*.062),pitch=2*k+6*u,wc=min(w*.34,143*u),b2=n*pitch+wc+34*u,cy=y+d+(h-y-d)*.52,x=(w-b2)*.5+12*u;
  a.tray=cy-k-7*u;
  panel(w*.5,cy,b2,k*2+16*u,gold);
  const wanted=[...t.order];
  for(let j=0;j<n;j++){
   const X=x+pitch*(j+.5),i=a.bag?.[j];
   if(i!=null){
    const index=wanted.indexOf(i);if(index>=0)wanted.splice(index,1);
    const bad=a.assist&&index<0;
    packIcon(i,X,cy,k);
    if(bad){outline(X,cy,2*k+4,2*k+4,red,13*u,3*u);line(red,4*u,X-k*.65,cy+k*.65,X+k*.65,cy-k*.65)}
    zone('remove',j,X-k,cy-k,2*k,2*k,'Remove '+fruits[i])
   }else{disc(X,cy,k*.97,ink,'#68a7bd',1.5*u);bold('+',X,cy,k*1.5,k*1.4,k,aqua)}
  }
  drawButton('go',0,'Deliver',w*.5+b2*.5-wc*.5-9*u,cy,wc,2*k,true);
  if(a.clock||a.bag?.length&&a.mode==='basket'){
   const b3=min(w*.94,360*u);
   panel(w*.5,y+d-.6*u,b3,31*u);
   label(a.clock?a.msg:'Tap a packed item to remove it',w*.5,y+d,b3-12*u,28*u,16*u,sun)
  }
  if(a.drag?.op==='fruit'&&a.drag.moved)packIcon(a.drag.i,a.drag.x,a.drag.y,27*u);
  if(a.mode==='deliver')sparks(w*.5,cy,w*.48,a.time/.8,mint);
  c.restore()
 }
 function cog(x,y,r,spin){
  at(x,y,()=>{
   for(let j=0;j<14;j++)at(0,0,()=>rect(-r*.094,-r*1.1,r*.19,r*.35,gold,r*.026,ink,u),j*TAU/14);
   disc(0,0,r*.9,'#ce7327',ink,2*u);disc(0,0,r*.74,navy,sun,2*u);
   for(let j=0;j<6;j++)at(0,0,()=>rect(-r*.067,-r*.76,r*.134,r*.76,gold),j*TAU/6);
   disc(0,0,r*.22,sun,ink,2*u)
  },spin)
 }
 function clock(){
  if(a.mode==='ledge'||a.mode==='step'){
   if(a.mode==='ledge'){
    const i=a.climb,land=hands(s.track)[i],v=cam.project(land[0],land[2]+.64,land[1]);
    const X=v[0],Y=v[1]+4*u*sin(now*4);
    for(let j=0;j<2;j++)line(j?ink:gold,(j?3:8)*u,X-11*u,Y-9*u,X,Y,X+11*u,Y-9*u);
    drawButton('go',0,i===2?'Jump to the roof':'Jump · '+(i+1)+' / 3',w/2,h-37*u,min(w*.75,255*u),49*u,true)
   }
   return
  }
  c.save();if(a.mode==='chime'){const f=ease(a.time/1.04);c.globalAlpha*=1-f;c.translate(w*.5,h*.5);c.scale(1+f,1+f);c.translate(-w*.5,-h*.5)}
  wash(.15);
  banner('Galata Clock Tower',a.caption?t.script:'Set the hands to the time you hear.');
  talk();
  const r=min((h-top-75*u)/2.13,w*.395,230*u),x=w*.5,y=top+(h-top-70*u)*.5;
  a.dial={x,y,r};const K=r*.01;
  for(let k of [-1,1]){
   cog(x+k*r*.865,y+r*.33,r*.32,k*now*.2);
   cog(x+k*r*.77,y-r*.48,r*.22,-k*now*.31)
  }
  disc(x,y,r*1.04,ink);disc(x,y,r*1.01,gradient(y-r,2*r,sun,gold,'#7b3615','#ffd273'));
  disc(x,y,r*.95,navy,ink,1.5*u);disc(x,y,r*.903,gradient(y-r*.9,r*1.8,'#ffa949','#fff1b3','#fff5d3','#ffcb68'),gold,3*K);
  disc(x,y,r*.62,'#ffedbb','#d38f37',K);
  for(let j=0;j<60;j++){
   const angle=j*TAU/60,dx=sin(angle),dy=-cos(angle),big=j%5===0;
   line(big?ink:'#ae6b32',big?1.9*K:.83*K,x+dx*r*.876,y+dy*r*.876,x+dx*r*(big?.821:.846),y+dy*r*(big?.821:.846));
   if(big){
    const num=j/5||12;
    bold(num,x+dx*r*.725,y+dy*r*.725,r*.25,r*.213,17.5*K,ink);
    if(a.hand===1&&r>125)label(String(j).padStart(2,0),x+dx*r*.553,y+dy*r*.553,r*.166,r*.105,8.3*K,'#885328');
    disc(x+dx*r*.968,y+dy*r*.968,K*1.65,ink,sun,K*.62)
   }
  }
  for(const id of [1-a.hand,a.hand]){
   const len=r*(id?.693:.456),clr=id?'#0098b4':'#e44123',angle=(id?a.minute/5:a.hour+a.minute/60)*TAU/12;
   at(x,y,()=>{
    if(id===a.hand){
     c.shadowColor=clr;c.shadowBlur=12*K;
     line(paper,9*K,0,0,0,-len);c.shadowBlur=0
    }
    line(ink,id?5.3*K:7.1*K,0,8*K,0,-len);
    line(clr,id?3.5*K:5.25*K,0,8*K,0,-len);
    disc(0,-len,6.4*K,clr,ink,1.25*K);
    disc(0,-len,2.4*K,paper)
   },angle)
  }
  disc(x,y,7*K,ink);disc(x,y,5.1*K,gold);disc(x-1.5*K,y-1.5*K,1.9*K,paper);
  const b=min(w*.964,456*u),d=max(36,45*u),cy=h-36*u;
  const X=w*.5;
  drawButton('hand',0,'Hour',X-b*.5+b*.137,cy,b*.263,d,a.hand===0);
  drawButton('hand',1,'Minutes',X-b*.065,cy,b*.305,d,a.hand===1);
  drawButton('go',0,'Check',X+b*.304,cy,b*.367,d,false,true);
  disc(X-b*.465,cy,.062*d,'#ff4a28',paper,u);
  disc(X-b*.181,cy,.062*d,'#05beef',paper,u);
  const yy=y+r*.30;
  if(a.clock){
   panel(x,y-r*.89,min(w*.93,344*u),37*u);
   label(a.msg,x,y-r*.89,min(w*.88,331*u),34*u,16*u,sun)
  }
  const readX=p?x:x+r*1.46,readY=p?y+r+max(21*u,(cy-d/2-y-r)/2):yy-.43*r;
  if((!p&&x+r*1.9<w)||p&&cy-d/2-y-r>41*u){
   const W=min(106*u,r*.86);
   panel(readX,readY,W,37*u,gold);
   bold(timeText(a),readX,readY,W*.87,30*u,23*u)
  }
  c.restore()
 }
 function radio(){
  const n=t.order.length,ready=a.mode==='brief';
  if(ready)wash(.07);
  banner('Radio Runner',a.caption?t.script:ready?'Listen. Repeat the moves in order.':'Move '+(a.turn+1)+' of '+n);
  talk();
  if(ready){
   const b=min(w*.84,315*u),y=top+(h-top)*.235;
   panel(w/2,y,b,78*u);
   for(let i=0;i<33;i++){
    const X=w*.5+(i-16)*b*.025,v=4*u+(a.voiceActive?1:.27)*u*(10+sin(i*4+now*9)*9+sin(i*31-now*5)*8);
    line(i%4?mint:gold,3.8*u,X,y-v,X,y+v)
   }
   drawButton('go',0,'Start running',w/2,h-46*u,min(w*.82,259*u),50*u,true);
   return
  }
  const y=top+16*u;
  for(let i=0;i<n;i++){
   const X=w*.5+(i-(n-1)/2)*36*u;
   disc(X,y,14*u,i<a.turn?mint:i===a.turn?gold:ink,ink,2*u);
   bold(i+1,X,y,24*u,27*u,18*u,i<=a.turn?ink:paper)
  }
  const k=min(w*.097,max(22,30*u)),pad=max(12*u,w*.034);
  const Y=h-max(k+19*u,h*.088);
  for(let j=0;j<4;j++){
   const i=[0,1,3,2][j],X=j<2?pad+k+j*(k*2.42):w-pad-k-(3-j)*(k*2.42),focus=a.assist&&i===t.order[a.turn];
   disc(X,Y+3*u,k+2,ink);disc(X,Y,k,focus?mint:i===2?'#087fa0':navy,focus?ink:paper,2.4*u);
   at(X,Y,()=>{
    line(focus?ink:paper,k*.16,0,-k*.48,0,k*.48);
    line(focus?ink:paper,k*.16,-k*.385,-k*.097,0,-k*.48,k*.385,-k*.097)
   },[-PI/2,PI/2,0,PI][i]);
   zone('move',i,X-k,Y-k,k*2,k*2,moves[i])
  }
  if(a.clock){
   const b=min(w*.93,358*u);panel(w*.5,y+43*u,b,35*u);
   label(a.msg,w*.5,y+43*u,b-12*u,30*u,17*u,sun)
  }
 }
 return state=>{
  ({w,h,p,s,t,a,cam,now,preview}=state);
  u=p?max(.8,min(1.64,w/416,h/652)):max(.73,min(1.95,h/561));
  top=preview?h*.15:0;
  if(preview){a.hour=0;a.minute=0;a.hand=0;a.aim=-1;a.bag=[];a.mode={photo:'lens',bazaar:'basket',dial:'set',radio:'brief'}[t.type]}
  if(t.type==='photo')camera();
  if(t.type==='bazaar')market();
  if(t.type==='dial')clock();
  if(t.type==='radio')radio()
 }
}
