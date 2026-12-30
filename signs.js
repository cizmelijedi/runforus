// Front elevations of the interactive objects. The same artwork is a world
// texture in WebGL and a perspective-scaled canvas surface on older devices.
const {sin,cos,PI,min,max}=Math;
const navy='#092642',ivory='#fff1c7',gold='#ffbb28',white='#fffef6',brass='#ac5719',red='#cf2623',ink='#062138';
const palette=['#007986','#c13525','#463990','#106897'];
export function face(obj){
 const canvas=document.createElement('canvas'),ratio=obj.h/obj.w;
 canvas.width=704;canvas.height=Math.round(704*ratio);
 const g=canvas.getContext('2d'),W=640,H=640*ratio;
 g.scale(1.1,1.1);g.lineJoin=g.lineCap='round';
 function rect(c,x,y,w,h,r=0){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
 }
 function oval(c,x,y,rx,ry=rx){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,PI*2);g.fill()}
 function path(c,p,w=0){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function grad(y,h,...cols){
  const a=g.createLinearGradient(0,y,0,y+h);
  cols.forEach((c,i)=>a.addColorStop(i/(cols.length-1),c));return a
 }
 const top=grad(0,44,'#ffef91','#f5a222','#994310'),trim=grad(0,H,ivory,gold,brass);
 const c=palette[obj.i%4],k=obj.kind;
 const tram=['tram','fork','halves'].includes(k),ferry=k==='listen',wall=k==='wall',box=k==='delivery',market=k==='sort',span=k==='gap',gear=k==='repair',balloon=k==='spell';
 const plank=grad(0,H,'#be5e29','#7a2f19','#471a15');
 const glass=grad(.62*H,.24*H,'#052344','#2d6681','#64bed0');
 const bolt=(x,y,r=11)=>{oval('#321e27',x,y+2,r+2);oval(gold,x,y,r);oval('#fff4b8',x-2,y-2,r*.53)};
 const posts=()=>{for(let x of [42,598]){rect(plank,x-16,H*.13,32,H*.78);rect(gold,x-19,H*.68,38,16)}};
 let topY=H*.075,bot=H*.613;
 const wheel=(x,y,r)=>{oval(ink,x,y,r);oval('#455070',x,y,r*.78);oval(ink,x,y,r*.49);bolt(x,y,r*.25)};
 if(tram){
  const car=k==='halves'?c:red;
  for(let x of [126,514])wheel(x,H*.89,H*.101);
  rect(navy,19,13,602,H*.916,H*.063);
  rect(car,29,16,582,H*.87,H*.046);
  rect(ivory,29,H*.55,582,H*.257);
  rect('#08203b',39,H*.607,562,H*.187,12);
  for(let i=0;i<5;i++){
   let x=44+i*112;
   rect(glass,x,H*.613,105,H*.178,8);
   path('#bce8ff59',[x+9,H*.72,x+57,H*.62,x+80,H*.62,x+23,H*.761]);
   rect(ivory,x+103,H*.601,10,H*.205);
  }
  rect(gold,32,H*.821,576,H*.018);rect(ink,9,H*.89,622,H*.048,12);
  for(let x of [87,553]){oval(brass,x,H*.869,H*.057);oval(gold,x,H*.864,H*.049);oval('#fffbc2',x,H*.86,H*.036)}
  for(let i=-2;i<=2;i++)rect(ink,313+i*24,H*.842,14,H*.043,5);
  rect(navy,0,0,640,29,14);rect(top,4,2,632,16,9);
  if(k==='halves')for(let i=0;i<3;i++)rect(ivory,255+i*46,H*.856,30,8);
 }else if(ferry){
  rect(navy,30,14,580,.8*H,34);rect(ivory,39,22,562,.79*H,28);
  path(navy,[0,H*.71,640,H*.71,553,H*.912,318,H,91,H*.906]);
  path('#b92725',[53,H*.847,318,H*.932,587,H*.847,550,H*.924,318,H,84,H*.92]);
  path(white,[6,H*.716,320,H*.777,637,H*.716,624,H*.756,320,H*.811,25,H*.756]);
  for(let i=0;i<6;i++){let x=82+i*95;oval(brass,x,H*.66,.054*H);oval(glass,x,H*.66,.046*H);oval('#fff5',x-4,H*.65,H*.018)}
  for(let x of [92,548]){oval('#fcf1d5',x,H*.807,H*.064);oval('#e33226',x,H*.807,H*.05);oval(navy,x,H*.807,H*.031)}
  rect(navy,0,0,640,25,11);rect('#f64a31',7,5,626,10,5);bot=.588*H
 }else if(wall){
  rect('#75351e',17,6,606,H*.78,19);rect('#cf7239',26,12,588,H*.75,17);
  for(let i=0;i<6;i++){
   const x=45+i*95;
   rect('#542d28',x,.54*H,77,.22*H,32);rect(glass,x+7,.54*H+7,63,.211*H,28);
   rect(ivory,x+34,.55*H,9,H*.21);rect(ivory,x+4,.656*H,70,9)
  }
  rect(ink,0,.75*H,640,H*.034,9);rect(trim,4,H*.76,632,H*.017);
  for(let x of [94,546]){path(plank,[x-56,H*.78,x+56,H*.78,x+19,H*.968,x-17,H*.968]);bolt(x,H*.848,17)}
  rect(top,0,0,640,42,8);
  for(let i=0;i<14;i++)rect(white,11+i*45,16,24,10,4)
 }else if(span||box){
  rect(navy,8,10,624,H*.85,27);
  for(let i=0;i<10;i++)rect(box?(i%2?'#e24832':'#d1312c'):plank,16+i*61,15,58,H*.823,10);
  for(let x of [38,602]){rect(ink,x-13,16,26,H*.823);for(let y of [41,H*.733])bolt(x,y)}
  if(span){
   for(let i=0;i<2;i++)path(gold,[41+i*280,.66*H,180+i*280,.807*H,319+i*280,.66*H],17);
   rect(gold,4,H*.825,632,H*.025)
  }else{
   rect(ink,151,.672*H,338,.074*H,14);rect(ivory,151,.672*H,338,.022*H,8);
   for(let j of [-1,1])path(gold,[320+j*206,.66*H,320+j*247,.707*H,320+j*206,.766*H],12)
  }
  rect(top,0,0,640,31,10)
 }else if(market){
  posts();rect('#862e1b',18,9,604,H*.617,19);
  for(let i=0;i<9;i++){
   const x=i*(640/9);
   rect(i%2?ivory:c,x,H*.56,71.4,H*.21,31);
   oval('#fff6',x+23,H*.701,10)
  }
  rect(woodColor(),27,H*.91,586,H*.072,12);
  for(let i=0;i<13;i++){
   const x=86+i*39;oval(i%3?'#f24820':gold,x,H*.906,22,24);
   oval('#a6ce3c',x-8,H*.857,14,6)
  }
  rect(top,0,0,640,27,10)
 }else if(gear){
  const r=H*.326,y=H*.652;
  for(let i=0;i<16;i++){g.save();g.translate(320,y);g.rotate(PI*i/8);rect('#8c4416',-21,-r,42,78,6);rect(gold,-15,-r+4,30,75);g.restore()}
  oval(navy,320,y,r*.885);oval(gold,320,y,r*.832);oval(ivory,320,y,r*.734);
  for(let i=0;i<12;i++)oval(navy,320+r*.62*sin(i*PI/6),y+r*.62*cos(i*PI/6),6);
  path(ink,[271,y+46,320,y,381,y+15],13);bolt(320,y,13);
  posts();rect(top,0,0,640,31,10);bot=H*.587
 }else{
  // Inflated silk canopies, hand-painted stripes and sewn ribs.
  const cy=.568*H;
  oval(ink,320,cy,303,.39*H);oval(c,320,cy,294,.371*H);
  for(let n=4;n>0;n--)oval(n%2?c:ivory,320,cy,57*n,.369*H);
  rect(brass,254,.91*H,132,.067*H,12);rect(gold,270,.919*H,100,.022*H,8);
  rect(plank,33,12,574,H*.373,13);rect(top,0,0,640,33,12);
  if(balloon)bot=.64*H
 }
 function woodColor(){return '#7f3318'}
 // Enamel board fitted into the vehicle body or projecting over the parapet.
 topY=max(25,topY);
 const x0=tram||ferry?36:22,sw=W-2*x0,sh=bot-topY;
 rect('#33222a',x0-4,topY-3,sw+8,sh+11,25);
 rect(grad(topY,sh,'#fff5c3','#ffc145','#ae590f'),x0,topY,sw,sh,23);
 rect(grad(topY,sh,tram?'#183751':'#124c5d','#081e38'),x0+9,topY+9,sw-18,sh-18,15);
 for(let x of [x0+22,W-x0-22])for(let y of [topY+21,bot-21])bolt(x,y,6);
 const text=obj.label;
 const font=n=>{g.font='900 '+n+'px Nunito, sans-serif'};
 const limit=sw-62;
 function fit(size){
  font(size);let lines=[''];
  for(const word of text.split(' ')){
   let v=lines.at(-1),p=v?v+' '+word:word;
   if(g.measureText(p).width<=limit)lines[lines.length-1]=p;
   else if(g.measureText(word).width<=limit)lines.push(word);
   else return null
  }
  return lines.length*size*1.065<sh-33?lines:null
 }
 let size=balloon?219:114,lines;
 while(size>16&&!(lines=fit(size)))size-=2;
 g.textAlign='center';g.textBaseline='middle';font(size);g.fillStyle=white;
 (lines||[text]).forEach((v,i)=>g.fillText(v,W/2,(topY+bot)/2+(i-((lines?.length||1)-1)*.5)*size*1.065+size*.028,limit));
 // A permanent route number makes keyboard choices unambiguous.
 const r=min(40,H*.084),y=bot+r*.41;
 oval(navy,80,y,r+5);oval(gold,80,y,r);oval('#ffe28a',80,y-3,r-5);
 g.fillStyle=navy;g.font=(r*1.52)+'px Lilita';g.fillText(''+(obj.i+1),80,y+3);
 return canvas
}
