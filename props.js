import {skyArt} from './skyArt.js';
import {cityArt} from "./cityArt.js";
// Moving scenery shares the game camera. The painted surfaces also define
// the pointer hit regions for the two world renderers.
import {frame,clamp01,ease} from './climb.js';
import {swingWindow} from './actions.js';
const {sin,cos,PI,min,max,abs,round}=Math;
const ink='#092745',deep='#061c35',gold='#ffc132',lemon='#fff095',paper='#fff5d8',green='#49f5a0',aqua='#57efff',coral='#ff7556';
const paint=['#15779f','#cc3535','#008b74','#8246b1'];
export function makeProps(canvas){
 const c=canvas.getContext('2d');
 let w,h,p,unit,upper,span,s,a,t,st,cam,hero,now,zones,preview;
 const fontCache=new Map();
 function rect(x,y,b,d,fill,radius=0,stroke='',weight=1){
  if(b<=0||d<=0)return;
  c.beginPath();c.roundRect(x,y,b,d,min(radius,b/2,d/2));
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
 }
 function line(col,l,...pts){
  c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.strokeStyle=col;c.lineWidth=l;c.stroke()
 }
 function poly(fill,...points){c.fillStyle=fill;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fill()}
 function disc(x,y,k,fill,stroke='',thick=1){
  c.beginPath();c.arc(x,y,k,0,2*PI);c.fillStyle=fill;c.fill();
  if(stroke){c.lineWidth=thick;c.strokeStyle=stroke;c.stroke()}
 }
 function gradient(y,d,...colors){
  const g=c.createLinearGradient(0,y,0,y+d);
  colors.forEach((clr,i)=>g.addColorStop(i/(colors.length-1),clr));return g
 }
 function at(x,y,draw,angle=0,k=1){c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);draw();c.restore()}
 function write(text,x,y,b,d,size,color='#fff',face='Nunito',maxLines=3){
  text=String(text);
  const key=[text,round(b),round(d),round(size),face,maxLines].join('|');
  let layout=fontCache.get(key);
  if(!layout){
   let lines,n,style;
   for(n=round(size);n>=8;n--){
    style=(face==='Nunito'?'900 ':'')+n+'px '+face+',sans-serif';c.font=style;
    let wide=false;lines=[''];
    for(const item of text.split(' ')){
     const str=lines.at(-1),both=str?str+' '+item:item;
     if(c.measureText(both).width<=b)lines[lines.length-1]=both;
     else if(str){lines.push(item);if(c.measureText(item).width>b)wide=true}
     else{wide=true;lines[0]=item}
    }
    if(!wide&&lines.length<=maxLines&&lines.length*n*1.07<=d)break
   }
   layout={lines,n,style};if(fontCache.size>700)fontCache.clear();fontCache.set(key,layout)
  }
  c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';c.font=layout.style;
  layout.lines.forEach((s,i)=>c.fillText(s,x,y+(i-(layout.lines.length-1)*.5)*layout.n*1.07,b))
 }
 function bolt(x,y,k){
  disc(x,y,k,ink);disc(x,y,k*.78,gold);disc(x-k*.16,y-k*.17,k*.38,lemon)
 }
 function zone(op,i,x,y,b,d,label,tag=false){
  if(preview)return;
  const n=zones.length;zones.push({op,i,x,y,b,d,label});
  const hover=a.drag?.over===n||a.focus===n;
  if(hover||tag){
   c.save();c.shadowColor=tag?green:gold;c.shadowBlur=16*unit;
   rect(x,y,b,d,null,10*unit,tag?green:lemon,4*unit);c.restore()
  }
 }
 function number(n,x,y){
  const k=12*unit;
  disc(x,y,k,gold,ink,k*.17);disc(x,y-k*.1,k*.75,lemon);
  write(n,x,y+1,2*k,k*1.65,k*1.32,ink,'Lilita')
 }
 function panel(x,y,b,d,edge='#a8dfff'){
  rect(x-b/2,y-d/2+4*unit,b,d,deep,16*unit);
  rect(x-b/2,y-d/2,b,d,gradient(y-d/2,d,'#164776','#062349'),16*unit,edge,2*unit)
 }
 function title(tag,words){
  if(preview)return;
  const b=p?w*.915:min(w*.56,h*1.19),d=p?min(h*.143,w*.27):h*.148;
  const y=p?max(66,h*.09)+d*.5:h*.02+d*.5;
  panel(w*.5,y,b,d);
  write(tag.toUpperCase(),w*.5,y-d*.258,b*.92,d*.29,15*unit,'#ffdd64','Nunito',1);
  write(words,w*.5,y+d*.126,b*.93,d*.617,max(17,25*unit))
 }
 function hint(msg){
  if(preview)return;
  const size=max(13,17.5*unit);
  c.font='900 '+size+'px Nunito';
  const b=min(w*.95,c.measureText(msg).width+42*unit),d=(b===w*.95?2.59:1.91)*size;
  const y=h-(p?.047:.025)*h-d/2;
  panel(w/2,y,b,d,'#e8f6ff');
  write(msg,w*.5,y,b-18,d-3,size)
 }
 function feedback(){
  if(!a.clock)return;
  const msg=a.msg;
  const b=min(w*.87,max(202,(msg.length*10+28)*unit)),d=37*unit,y=h*(p?.648:.678);
  panel(w*.5,y,b,d,a.good?green:coral);
  write(msg,w*.5,y,b-12,d*.89,18*unit,a.good?green:'#ffdf89')
 }
 function cable(x,y,X,Y,k,col){
  line(ink,7*unit,x,y,X,Y);line(col,3.4*unit,x,y,X,Y);
  disc(X,Y,6*unit,gold,deep,2*unit);
  if(k)disc(x,y,4*unit,'#fff')
 }
 function truss(x,y,b,d){
  rect(x,y,b,d,'#6d421ad9',3*unit,ink,2*unit);
  let n=Math.max(1,Math.ceil(b/(1.07*d)));
  for(let j=0;j<n;j++)line('#ffba18',.173*d,x+(j+.03)*b/n,y+d*(j%2?.14:.86),x+(j+.97)*b/n,y+d*(j%2?.86:.14));
  for(const k of [0,.852]){
   rect(x,y+d*k,b,d*.156,gold,3);rect(x,y+d*k,b,d*.043,paper)
  }
 }
 function crane(x,y,k,active){
  at(x,y,()=>{
   rect(-21,-21,42,25,ink,5);
   for(let i=-1;i<=1;i++)poly(gold,i*12-8,-18,i*12-1,-18,i*12+8,0,i*12+1,0);
   line(ink,8,0,0,0,6);
   for(const [col,d] of [[ink,11],[active?green:'#ffbe2f',6]]){
    c.strokeStyle=col;c.lineWidth=d;
    c.beginPath();c.arc(0,14,10,-PI*.5,PI*.03,true);c.stroke()
   }
  },0,k)
 }
 function hook(){
  const swing=a.mode==='swing',u=a.arc,shoot=a.mode==='fire';
  const n=st.choices.length,step=span/n,b=step*.933;
  const y=upper+h*.054,d=p?min(h*.153,w*.298):h*.187;
  const top=y-.048*h;
  const base=w/2-span/2;
  function center(i){return base+step*(i+.5)}
  const hand=cam.project(s.x+(swing?0:.27),s.ground+s.y+(swing?2.17:1.28),s.z);
  if(swing){
   const anchor=cam.project(a.dir*3.1,s.track.top+10.7,s.track.end+8.7);
   const X=anchor[0],Y=anchor[1];
   const bx=w/2+Math.sign(a.dir||1)*w*.49;
   truss(min(X,bx)-17*unit,Y-64*unit,abs(X-bx)+34*unit,25*unit);
   line(ink,5*unit,X,Y-40*unit,X,Y);
   cable(hand[0],hand[1],X,Y+14*unit,1,gold);
   crane(X,Y,unit,true);
   const bar=min(w*.81,435*unit),l=(w-bar)/2,y=h*(p?.242:.239);
   title('Grappling Hook',st.answer);
   rect(l-5,y-6*unit,bar+10,30*unit,ink,15*unit,'#fff',1.5);
   rect(l,y,bar,18*unit,'#325477',11*unit);
   rect(l+.59*bar,y,.405*bar,18*unit,a.out?green:'#386883',12*unit);
   disc(l+bar*u,y+9*unit,12.6*unit,'white',deep,3*unit);
   const good=swingWindow(a);
   const b=min(300*unit,w*.8),d=51*unit,btnY=h*.912;
   rect(w/2-b/2,btnY-d/2,b,d,good?green:ink,26*unit,good?paper:gold,3*unit);
   write(good?'RELEASE!  +3':a.out?'Tap in the green zone':'Swinging back…',w/2,btnY,b*.93,d*.82,21*unit,good?deep:paper,'Lilita');
   zone('go',0,w/2-b/2,btnY-d/2,b,d,'Release hook');return
  }
  const shift=shoot&&a.attached?ease((a.time-.22)/.2):0;
  c.save();c.translate(0,-shift*h*.38);c.globalAlpha*=1-shift*.73;
  const D=min(28*unit,h*.046);
  for(let side of [-1,1]){
   const x=w/2+side*(span*.5-D*.35);
   at(x,top+D*.58,()=>truss(0,0,h*.31,D*.92),PI/2);
   for(let q of [-1,1])line('#344661',3*unit,x,top+D*.55,x+q*D*1.35,top+D*.55+abs(q)*D*1.62)
  }
  truss(base-D*.2,top,span+D*.4,D);
  for(let i=0;i<n;i++){
   const x=center(i),Y=y+(p?.041:.058)*h;
   const accent=a.assist&&st.choices[i]===st.answer;
   line(ink,4*unit,x,top+D,x,Y-20*unit);
   disc(x,top+D*.54,12*unit,ink);bolt(x,top+D*.54,7*unit);
   crane(x,Y-17*unit,.81*unit,accent);
   at(x,Y+9*unit,()=>{
    const b0=b*.98;
    rect(-b0/2,0,b0,d,'#75441b',10*unit,ink,3*unit);
    rect(-b0/2+2,1,b0-4,d-6,gradient(0,d,'#ffe295','#ed9220'),9*unit);
    rect(-b0/2+6,6,b0-12,d-16,gradient(0,d,'#15486c','#061c37'),7*unit);
    for(const k of [-1,1])bolt(k*(b0/2-10),10,4.5*unit);
    write(st.choices[i],0,d*.46,b0-23,d*.76,p?20:26*unit);
    number(i+1,0,d-1);
   },!shoot?.017*sin(now*2.75+i):0);
   if(!shoot)zone('pick',i,x-b/2,Y-28*unit,b,d+44*unit,st.choices[i],accent)
  }
  c.restore();
  if(shoot){
   let f=clamp01(a.time/.22);if(!a.attached&&a.time>.25)f=clamp01((.42-a.time)/.17);
   const X=center(a.goal),Y=y+(p?.041:.058)*h-shift*h*.38;
   cable(hand[0],hand[1],hand[0]+(X-hand[0])*f,hand[1]+(Y-hand[1])*f,1,a.attached?gold:coral)
  }else if(a.drag){
   const hit=zones[a.drag.over];
   const X=hit?hit.x+hit.b/2:a.drag.x,Y=hit?hit.y+22*unit:a.drag.y;
   c.save();c.setLineDash([7*unit,8*unit]);cable(hand[0],hand[1],X,Y,1,lemon);c.restore()
  }
  title(t.title,st.prompt);
  hint('Aim at the ending and let go, or tap its hook.')
 }
 function wheel(x,y,k,angle){
  disc(x,y,k,deep,'#451916',2);
  disc(x,y,k*.76,'#365571',gold,k*.104);
  for(let j=0;j<4;j++){
   const v=j*PI/4+angle;
   line('#97afba',k*.115,x+k*.67*cos(v),y+k*.67*sin(v),x-k*.67*cos(v),y-k*.67*sin(v))
  }
  bolt(x,y,k*.38)
 }
 function car(x,y,b,d,i,letter,ghost=false){
  const col=paint[i%4];
  at(x,y,()=>{
   const edge=min(5*unit,b*.047),left=-b/2;
   for(let k of [-1,1]){
    rect(k*b*.51-4,d*.64,8,d*.18,ink,2);
    wheel(k*b*.306,d*.878,d*.144,a.mode==='depart'?now*13:0)
   }
   rect(left,0,b,d*.806,col,edge,ink,edge*.57);
   rect(left+edge,d*.112,b-edge*2,d*.535,'#072540',4,lemon,edge*.36);
   rect(left,d*.71,b,d*.041,gold);rect(left*.96,-edge*.24,b*.96,d*.09,gradient(0,d*.09,paper,'#72859f'),3);
   for(let j of [-1,1])rect(j*(b/2-edge*.75)-edge*.44,d*.68,edge,d*.08,lemon);
   write(letter,0,d*.38,b-3*edge,d*.5,p?18:23*unit);
   if(!ghost)number(i+1,0,d*.821)
  })
 }
 function engine(x,y,b,d){
  at(x,y,()=>{
   for(let i=0;i<3;i++){
    let u=(now*.68+i/3)%1;
    c.save();c.globalAlpha*=1-u;
    disc(72-u*23,-20-u*41,5+10*u,'#fff8e5');disc(79-u*23,-17-u*41,4+9*u,'#c3deee');c.restore()
   }
   rect(65,-9,16,34,ink,3);rect(61,-16,24,10,gold,4);
   rect(5,0,42,56,'#dd3528',5,ink,3);rect(11,7,26,23,'#134362',3,lemon,3);
   rect(0,-3,51,8,ink,3);rect(42,21,51,31,ink,8);
   for(const x of [49,71,86])rect(x,21,5,30,gold);
   rect(1,51,98,10,'#e3462f',4,deep,3);
   disc(92,28,6,lemon,ink,2);
   for(let x of [20,49,80])wheel(x,63,13,a.mode==='depart'?now*17:0);
   line(gold,4,20,63,77,63)
  },0,min(d/76,b/100))
 }
 function train(){
  const n=t.pieces.length,depart=a.mode==='depart',off=a.mode==='uncouple';
  const l=(w-span)*.5,sz=span/(n+.87),b=sz*.923,d=min(h*(p?.114:.157),b*.86);
  const y=upper+(p?.036:-.012)*h,step2=span/n,y2=y+d+h*(p?.07:.044),B=step2*.937,D=min(h*(p?.124:.168),B*.82);
  const travel=depart?ease((a.time-.41)/1.04):0;
  const help=a.assist?t.pieces.indexOf(t.order[a.slots.indexOf(-1)]):-1;
  function rail(x,Y,width){
   rect(x,Y,width,9*unit,'#172c40',3);
   for(let j=0;j<width;j+=19*unit)rect(x+j,Y+5*unit,12*unit,9*unit,'#783922',2);
   rect(x,Y,width,3*unit,'#c3e7e5')
  }
  c.save();c.globalAlpha*=1-travel*.94;
  for(let side of [-1,1]){
   let x=w*.5+side*span*.47;
   line(ink,3*unit,x,y+d,x+side*span*.081,-25);
   bolt(x,y+d,7*unit)
  }
  rail(l-6,y+d,span+12);
  if(!depart)rail(l,y2+D,span);
  c.translate(w*travel,-h*travel*.18);
  for(let i=0;i<n;i++){
   const x=l+sz*(i+.5),k=a.slots[i];
   if(k===-1){
    rect(x-b/2,y,b,d,'#0b2c4dba',7*unit);
    c.save();c.setLineDash([6*unit,4*unit]);
    rect(x-b/2,y,b,d,null,7*unit,lemon,2*unit);c.restore();
    write(''+(i+1),x,y+d*.5,b*.8,d*.68,28*unit,lemon,'Lilita')
   }else car(x,y+(off&&i>=a.first?4*sin(a.time*32):a.snap===i?-6*sin(a.flash*PI/.27):0),b,d,k,t.pieces[k],true);
   if(!off&&!depart)zone('seat',i,x-b/2,y,b,d,k>=0?'Uncouple '+t.pieces[k]:'Place '+(i+1),off&&i===a.first)
  }
  engine(l+sz*n,y+d-min(d,sz*.82*.76),sz*.82,d);
  c.restore();
  if(!depart)for(let i=0;i<n;i++){
   const x=l+step2*(i+.5);
   if(a.slots.includes(i))continue;
   if(a.drag?.i!==i||!a.drag.moved)car(x,y2,B,D,i,t.pieces[i]);
   if(!off)zone('pick',i,x-B/2,y2,B,D,t.pieces[i],i===help)
  }
  if(a.drag?.moved&&a.drag.op==='pick')car(a.drag.x,a.drag.y-D*.55,B,D,a.drag.i,t.pieces[a.drag.i]);
  title(t.title,depart?t.summary:st.prompt);
  hint(depart?'All aboard!':'Drag cars to the upper rail in order, or tap to couple.')
 }

 function masonry(x,y,b,d,col='#c44c26',edge='#702719'){
  rect(x,y,b,d,gradient(y,d,col,'#9c341c'),4*unit,edge,2*unit);
  rect(x+3,y+2,b-6,4*unit,'#ffaf6a',2);
  rect(x+2,y+d-6*unit,b-4,4*unit,'#7d2717',2)
 }
 function debris(x,y,b,d,age,num){
  for(let j=0;j<num;j++){
   let v=(sin(5.64*j)*.5+.5),side=cos(j*28.4),u=age;
   const X=x+b*.84*side*u,Y=y+d*(v-.5)-u*h*(.13+v*.84)+1.52*h*u*u;
   at(X,Y,()=>{
    const a=(.45+v)*unit;
    rect(-9*a,-7*a,18*a,14*a,j%2?'#903621':'#e4612c',2,'#581f14',1.2);
    rect(-9*a,-7*a,17*a,4*a,'#fea859',1)
   },u*side*22)
  }
 }
 function smash(){
  const n=t.pieces.length,repair=a.mode==='repair',fixed=a.mode==='fixed'||a.mode==='break',shatter=a.mode==='break';
  const B=span*.962,L=(w-B)*.5,Y=upper+h*(p?.027:.017),D=p?min(h*.142,w*.253):h*.156;
  const terms=t.pieces.map((v,i)=>i===t.target&&fixed?t.steps[1].answer:v);
  const widths=terms.map(v=>Math.min(11,Math.max(4,Math.pow(v.length,.82)*1.45)));
  const sum=widths.reduce((a,b)=>a+b);
  let left=L,hole;
  c.save();
  if(a.shake)c.translate(10*unit*sin(a.shake*73)*a.shake*2,0);
  if(shatter)c.globalAlpha*=1-ease((a.time-.02)/.39);
  const bh=D*.305;
  for(let j=0;j<2;j++){
   const count=8+j;
   for(let i=0;i<count;i++)masonry(L+i*B/count,Y+(j?D:-bh),B/count,bh,i%2?'#e97a42':'#db5d2e')
  }
  for(let i of [-1,1]){
   const x=w*.5+i*(B*.5+3*unit);
   rect(x-9*unit,Y-bh,18*unit,D+bh*2,ink,4);
   rect(x-10*unit,Y+6,20*unit,8*unit,gold);
   bolt(x,Y-bh+7,7*unit);bolt(x,Y+D+bh-7,7*unit)
  }
  for(let i=0;i<n;i++){
   const b=B*widths[i]/sum,x=left+b/2,y=Y+D/2;
   const pick=i===t.target,hollow=(a.mode==='crack'||repair)&&pick;
   if(pick)hole={x,y,b};
   if(hollow){
    rect(left+1,Y,b-2,D,'#052343d9',6*unit,lemon,2*unit);
    write('?',x,y,b*.86,D*.9,37*unit,lemon,'Lilita')
   }else{
    masonry(left,Y,b,D,fixColor());
    if(fixed&&pick)rect(left+3,Y+3,b-6,D-6,'#006064',5*unit,green,3*unit);
    write(terms[i],x,y,b-max(6,unit*13),D*.78,p?19:26*unit,paper);
    if(!fixed&&!repair&&a.mode!=='crack')number(i+1,x,Y+D)
   }
   if(a.mode==='find')zone('pick',i,left,Y,b,D,terms[i],a.assist&&pick);
   function fixColor(){return a.bad===i&&a.shake>0?'#ff1b15':'#dc5527'}
   left+=b
  }
  c.restore();
  if(shatter)debris(w/2,Y+D/2,B*1.2,D*1.4,a.time,76);
  if(a.mode==='crack'&&a.time<.42){
   const v=clamp01(a.time/.42);
   c.save();c.globalAlpha*=1-v;
   at(hole.x,hole.y,()=>{
    for(let i=0;i<11;i++){
     c.rotate(PI*2/11);
     poly(lemon,0,10,-5,32,0,49+16*sin(i*12),5,32)
    }
    rect(-5,2,10,64,'#7f3816',4,ink,2);
    rect(-2,4,5,61,gold,2);
    rect(-26,-13,52,27,gradient(-13,27,'#ecfdff','#41638a'),6,deep,3);
    for(const k of [-1,1])rect(k*22-5,-17,10,34,gold,4,ink,2)
   },-.63+v*1.9,unit*(1+v*.57));c.restore()
  }
  if(a.mode==='crack')debris(hole.x,hole.y,hole.b*2,D,a.time,19);
  if(repair){
   const opts=t.steps[1].choices,step=min(B/opts.length,220*unit),d=D*.73,y=Y+D+bh+h*.046;
   zone('socket',0,hole.x-hole.b/2,Y,hole.b,D,'Brick opening');
   function tile(x,y,i){
    const b=step*.922;
    rect(x-b*.5,y,b,d,gradient(y,d,'#238bb4','#073d69'),9*unit,ink,3*unit);
    rect(x-b*.5+2*unit,y+2*unit,b-4*unit,d-4*unit,null,8*unit,gold,2*unit);
    write(opts[i],x,y+d*.5,b-12,d*.77,23*unit);number(i+1,x,y+d)
   }
   opts.forEach((v,i)=>{
    let x=w*.5+(i-(opts.length-1)/2)*step;
    if(a.drag?.i!==i||!a.drag.moved)tile(x,y,i);
    zone('pick',i,x-step*.47,y,step*.94,d,opts[i],a.assist&&v===t.steps[1].answer)
   });
   if(a.drag?.moved&&a.drag.op==='pick')tile(a.drag.x,a.drag.y-d*.5,a.drag.i)
  }
  title(t.title,fixed?'Wall repaired!':repair?'Fit the missing brick':'Smash the mistake');
  hint(fixed?t.summary:repair?'Drag the correct brick into the gap, or tap it.':'Tap the part of the sentence that is wrong.')
 }
 function wings(x,y,b,d,word,time,angle,k){
  at(x,y,()=>{
   for(const side of [-1,1]){
    at(side*b*.45,0,()=>{
     for(let i=0;i<3;i++){
      const e=d*(.76-i*.13)*side;
      const y=-d*.54+d*i*.27;
      poly('#16405c',0,y+8,e,y-d*.21,e*.73,y+d*.17,0,y+d*.32);
      poly(paper,0,y+3,e*.96,y-d*.23,e*.713,y+d*.13,0,y+d*.245)
     }
    },side*.16*sin(time*14))
   }
   rect(-b*.5,-d*.51,b,d,gradient(-d*.5,d,'#fff0ae','#e38a25','#a14316'),.135*d,ink,3*unit);
   for(let side of [-1,1]){
    rect(side*b*.31-.066*d,-d*.55,.132*d,d*1.06,ink,3*unit);
    bolt(side*b*.31,d*.413,5*unit)
   }
   rect(-b*.479,-d*.346,b*.958,d*.708,gradient(-d*.35,d*.73,'#15456f',deep),7*unit,lemon,2*unit);
   write(word,0,0,b*.887,d*.608,30*unit)
  },angle,k)
 }
 function magnet(){
  const ready=a.mode==='ready',u=ready?0:clamp01(a.time/a.pace),step=t.steps[a.turn];
  const x0=hero[0],y0=hero[1],f=clamp01(u/.76),v=ease((u-.76)/.24);
  const side=a.turn%2?1:-1,B=min(253*unit,w*.57),D=min(h*.158,B*.434);
  const X=w*.5+side*min(w*.17,136*unit)*(1-.58*f);
  const ball=6.4*unit,gy=h*(p?max(.254,(max(66,h*.09)+min(h*.143,w*.27)+16)/h):.205);
  const Y=max(h*(p?.367:.327),gy+9*unit+D*.55)+h*.133*f;
  const col=s.color;
  title(t.title,step.group);
  for(let i=0;i<t.steps.length;i++){
   const x=w*.5+(i-(t.steps.length-1)*.5)*ball*3.5;
   disc(x,gy,ball,step===t.steps[i]?gold:t.steps[i].passed===undefined?ink:t.steps[i].passed?green:coral,paper,1.7*unit)
  }
  if(a.held){
   for(let i=0;i<3;i++){
    const z=(now*1.92+i/3)%1;
    c.save();c.globalAlpha*=1-z;
    c.strokeStyle=i%2?col:lemon;c.lineWidth=6*unit;
    c.beginPath();c.ellipse(x0,y0,24*unit+102*z*unit,18*unit+66*z*unit,0,0,PI*2);c.stroke();
    c.restore()
   }
   if(!a.resolved||a.taken){
    for(let j of [-1,1]){
     c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+j*104*unit,y0-34*unit,X,Y);
     c.strokeStyle=col;c.lineWidth=7*unit;c.stroke();c.strokeStyle=paper;c.lineWidth=2*unit;c.stroke()
    }
   }
  }
  if(a.resolved){
   c.save();c.globalAlpha*=1-v;
   if(a.taken)wings(X+(x0-X)*v,Y+(y0-Y)*v,B,D,step.label,now,v*1.16,1-v*.86);
   else wings(X+side*v*w*.8,Y-v*h*.28,B,D,step.label,now,v*.6,1-v*.33);
   c.restore()
  }else wings(X,Y,B,D,step.label,now,.04*sin(3*now),ready?1:.78+f*.25);
  if(!ready){
   const b=B*.85,y=Y+D*.6;
   rect(X-b/2,y,b,9*unit,ink,5*unit,paper,1*unit);
   rect(X-b/2+2,y+2,(b-4)*f,9*unit-4,a.held?green:gold,4*unit)
  }
  if(ready){
   hint('Hold for a match. Let go to pass other words.');
   const b=min(w*.72,302*unit),d=53*unit,y=h*(p?.593:.544);
   rect(w/2-b/2,y-d/2,b,d,gold,26*unit,ink,3*unit);
   write('Start the cargo run',w/2,y,b-12,d*.8,22*unit,deep,'Lilita');
   zone('start',0,w/2-b/2,y-d/2,b,d,'Start the cargo run')
  }else{
   const b=min(w*.9,400*unit),d=53*unit,y=h*.919;
   rect(w/2-b/2,y-d/2,b,d,a.held?green:ink,26*unit,paper,2*unit);
   write(a.held?'Catching   ·   Release to pass':'Passing   ·   Hold to catch',w/2,y,b-20,d*.8,21*unit,a.held?ink:paper,'Lilita');
   zone('hold',0,w/2-b/2,y-d/2,b,d,'Hold to catch, release to pass')
  }
 }
 const sky=skyArt({c,rect,line,poly,disc,gradient,at,write,zone,panel,bolt});
 const city=cityArt({c,rect,line,poly,disc,gradient,at,write,zone,panel,bolt});
 function draw(state,W=innerWidth,H=innerHeight,dpr=min(1.6,devicePixelRatio)){
  s=state;t=s.task;if(s.lowPower)dpr=min(dpr,1,max(.68,Math.sqrt(800000/W/H)));
  const live=s.phase==='action';
  const approach=t?.action&&s.phase==='run'&&s.track.end-s.z<12;
  if(!live&&!approach){canvas.hidden=true;return}
  w=W;h=H;p=w/h<.9;now=s.t;preview=!live;
  canvas.hidden=false;
  if(canvas.width!==round(w*dpr)||canvas.height!==round(h*dpr)){canvas.width=round(w*dpr);canvas.height=round(h*dpr)}
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  c.lineCap=c.lineJoin='round';
  cam=frame(s,w,h);hero=cam.project(s.x,s.ground+s.y+1.23,s.z);
  a=live?s.act:{mode:({hook:'aim',train:'build',smash:'find',magnet:'ready'})[t.type],slots:t.pieces.map(()=>-1),turn:0};
  zones=[];st=t.steps[0];
  if(a.mode==='cross'){a.hits=[];canvas.hidden=true;return}
  unit=p?max(.78,min(1.4,w/435)):max(.73,min(1.8,h/552));
  upper=p?max(h*.291,147):.218*h;
  span=min(w*(p?.96:.897),h*1.55);
  c.save();
  if(preview){
   const u=ease(1-(s.track.end-s.z)/12),scale=.27+.73*u;
   c.translate(w*.5,h*.432);c.scale(scale,scale);c.translate(-w*.5,-h*.432);c.globalAlpha=u
  }
  if(t.type==='hook')hook();
  if(t.type==='train')train();
  if(t.type==='smash')smash();
  if(t.type==='magnet')magnet();
  if(t.sky)sky({w,h,p,s,t,a,cam,now,preview,hero});else if(t.city)city({w,h,p,s,t,a,cam,now,preview});else feedback();c.restore();
  if(live)a.hits=zones
 }
 return {draw}
}
