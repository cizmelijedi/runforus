import * as T from './vendor/three.module.min.js'
export function makeArt(cards){
 const can=document.createElement('canvas'),w=2048
 can.width=can.height=w
 let g=can.getContext('2d');g.lineCap='round';g.lineJoin='round'
 const atlas={screen:[2,2,1024,576],left:[1030,2,374,576],right:[1410,2,374,576],flag:[2,584,463,310],clock:[1788,2,256,256],door:[1788,284,256,173],abc:[471,584,428,554],map:[905,584,740,464],space:[2,900,420,616],fish:[905,1055,410,250],art:[1324,1055,415,302],reading:[2,1522,1100,484],numbers:[1110,1380,524,627]}
 let W,H
 function rect(c,x,y,w,h,r=0){g.fillStyle=c;g.beginPath();if(r&&g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}
 function draw(c,pts,f=0){
  g.beginPath();for(let j=0;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1])
  if(f){g.lineWidth=f;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.closePath();g.fill()}
 }
 function dot(c,x,y,d,r=d){g.fillStyle=c;g.beginPath();g.ellipse(x,y,d,r,0,0,Math.PI*2);g.fill()}
 const yellow='#ffcf4a',ink='#0e3942',white='#fff7e2',red='#e44f39',leaf='#93c75a',blue='#3c88b9',teal='#368f8c',colors=[teal,red,blue,'#f79937','#86559b',leaf]
 function txt(s,x,y,size,c=white,stroke=0,font='Arial'){
  g.textAlign='center';g.textBaseline='middle';g.font='1000 '+size+'px '+font
  if(stroke){g.lineWidth=stroke;g.strokeStyle=ink;g.strokeText(s,x,y)}
  g.fillStyle=c;g.fillText(s,x,y)
 }
 function star(x,y,r,c,angle=-Math.PI/2){
  let t=[];for(let i=0;i<10;i++){
   let u=angle+i*Math.PI/5,l=i%2?r*.445:r;t.push(x+l*Math.cos(u),y+l*Math.sin(u))
  }draw(c,t)
 }
 function eye(x,y,r,dx=.27){
  dot(white,x,y,r,r*1.265);dot(ink,x+dx*r,y+r*.12,.523*r,.678*r);dot(white,x+r*.06,y-r*.107,.124*r)
 }
 function board(id,c,code){
  const [x,y,a,b]=atlas[id];W=a;H=b;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,a,b);g.clip();rect(c,0,0,W,H)
  code();g.restore()
 }
 function plane(x,y,r){
  g.save();g.translate(x,y);g.scale(r,r);draw(white,[-65,12,64,-47,0,51,-9,20]);draw('#9bd1da',[-21,20,64,-47,-6,25,3,51]);g.restore()
 }
 board('screen','#157e82',()=>{
  let grad=g.createLinearGradient(0,0,W,H)
  grad.addColorStop(0,'#0b6469');grad.addColorStop(.6,'#168a90');grad.addColorStop(1,'#0c5c70');rect(grad,0,0,W,H)
  for(let i=-42;i<1050;i+=43)draw('#ffffff10',[i,0,i,H],2)
  for(let i=0;i<600;i+=43)draw('#ffffff10',[0,i,W,i],2)
  for(let [x,y,r] of [[124,116,36],[902,444,27],[807,65,14],[949,199,35],[229,373,19],[404,477,18]])star(x,y,r,yellow)
  g.save();g.translate(502,268);g.rotate(-.083)
  for(let [s,y,c] of [['PROP',-73,white],['PANIC',80,yellow]]){
   g.save();g.transform(1,0,-.074,1,0,0)
   txt(s,0,y+12,194,ink,26);txt(s,0,y,194,c,19)
   g.restore()
  }
  g.restore()
  eye(581,195,39);eye(648,188,37)
  plane(872,120,1.09);plane(138,408,1.04)
  g.setLineDash([15,14]);g.strokeStyle=white;g.lineWidth=5;g.beginPath();g.moveTo(64,545);g.bezierCurveTo(191,468,-58,529,92,436);g.stroke();g.setLineDash([])
  rect(ink,316,482,403,58,24);txt('ENGLISH   •   6-C',518,514,33)
 })
 board('left','#185e59',()=>{
  txt('Today',184,81,65,white);draw(yellow,[61,131,214,125,310,129],6)
  txt('Find',189,216,64);txt('five',182,300,84,yellow);txt('objects!',186,387,66)
  plane(236,489,1.22);star(82,496,34,yellow)
 })
 board('right','#185e59',()=>{
  txt('Where',174,76,69);txt('is it?',186,155,66,yellow)
  for(let i=0;i<3;i++){
   let y=268+i*110
   draw(white,[26,y,109,y,109,y+27,26,y+27,26,y],4)
   dot(yellow,69,y+[-20,48,14][i],14)
   txt(['on','under','in'][i],245,y+10,54)
  }
 })
 board('flag','#e30a17',()=>{dot(white,174,155,97);dot('#e30a17',198,155,77);star(295,155,46,white,Math.PI)})
 board('clock','rgba(0,0,0,0)',()=>{dot(white,128,128,127);
  for(let j=1;j<=12;j++)txt(j,128+102*Math.sin(j*Math.PI/6),128-102*Math.cos(j*Math.PI/6),28,ink)
  draw(ink,[67,95,128,128,192,68],12);draw(red,[128,128,158,201],4);dot(red,128,128,11)
 })
 board('abc',white,()=>{
  rect(teal,0,0,W,78);txt('OUR ALPHABET',214,42,41)
  for(let j=0;j<26;j++)txt(String.fromCharCode(65+j,97+j),53+81*(j%5),126+76*Math.floor(j/5),43,colors[j%6])
  for(let j=0;j<4;j++)star(134+j*81,505,25,[red,yellow,leaf,blue][j])
 })
 board('door',ink,()=>{txt('6-C',128,68,89,yellow);txt('ENGLISH',128,132,28)})
 board('reading','#2c6e73',()=>{
  for(let j=0;j<15;j++){
   let x=j*74,h=49+(j*947)%93;rect([red,blue,yellow,'#f59f47',leaf][j%5],x,H-h,67,h,8);rect(white,x+12,H-h+16,43,9)
  }
  txt('READING',545,132,126,white);txt('CORNER',545,270,126,yellow)
  for(let x of [118,987]){star(x,175,55,yellow);star(x-35,265,21,white)}
 })
 board('numbers',white,()=>{
  rect(red,0,0,W,85);txt('COUNT WITH ME',263,46,49)
  ;['one','two','three','four','five','six','seven','eight','nine','ten'].forEach((s,i)=>{
   const x=i%2*258,y=157+102*Math.floor(i/2)
   dot(colors[i%6],x+61,y,37);txt(i+1,x+61,y,37);txt(s,x+168,y,44,ink)
  })
 })
 board('map','#76cfe3',()=>{
  for(let j=0;j<9;j++)draw('#fffaff52',[0,j*56,750,j*56],2)
  for(let j=0;j<15;j++)draw('#ffffff42',[j*56,0,j*56,467],2)
  draw(leaf,[18,104,141,84,216,110,238,142,177,180,161,215,126,196,94,142])
  draw('#f0bd4e',[163,221,220,225,282,265,219,335,210,392,180,357,200,311,154,258])
  draw('#ed7945',[310,202,406,188,460,233,399,353,361,333,350,285,297,249])
  draw(leaf,[344,140,394,86,446,119,505,76,699,93,611,161,561,236,522,196,486,244,461,175,416,198,354,166,312,186])
  draw(yellow,[534,306,608,271,652,307,629,348,555,348])
  dot(red,414,176,12);rect(ink,156,15,427,56,19);txt('OUR WORLD',369,44,42)
  plane(320,372,.67)
 })
 board('art','#7ed5e7',()=>{
  dot(yellow,321,67,38);draw('#478a94',[0,196,94,56,239,193,298,112,421,222,419,302,0,302])
  draw(white,[57,111,94,56,145,118,91,98])
  dot(leaf,306,306,364,111);dot(teal,37,319,261,117)
  rect(white,197,154,78,79);rect(ink,223,190,24,43);draw(red,[173,163,234,119,300,163])
 })
 board('fish','#448fc1',()=>{
  for(let x of [66,158,353])dot('#7bd6df',x,39,18)
  draw(yellow,[292,125,386,64,386,198]);dot('#ff8f3c',197,132,122,68);eye(134,122,25,-.23);star(57,203,28,yellow)
 })
 board('space','#2b356a',()=>{
  txt('SPACE',210,82,82);for(let i=0;i<14;i++)star(i*133%W,129+i*239%471,7+i%4*3,white)
  dot('#e77b5c',185,316,115);g.save();g.translate(185,322);g.rotate(-.34);g.lineWidth=14;g.strokeStyle=yellow;g.beginPath();g.ellipse(0,0,169,36,0,0,Math.PI*2);g.stroke();g.restore()
  dot(yellow,311,482,37)
 })
 let pos=[],uv=[],idx=[]
 cards.forEach(({id,corners},i)=>{
  const [x,y,a,b]=atlas[id],u=x/w,k=(w-y-b)/w,dx=(x+a)/w,dy=(w-y)/w
  pos.push(...corners);uv.push(u,k,dx,k,dx,dy,u,dy);let n=i*4
  idx.push(n,n+1,n+2,n,n+2,n+3)
 })
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.32}))
}

export function makeSigns(cards){
 let pos=[],uv=[],idx=[]
 const can=document.createElement('canvas'),w=1024,ids=[...new Set(cards.map(c=>c.id))]
 can.width=w;can.height=2**Math.ceil(Math.log2(Math.ceil(ids.length/2)*120))
 let g=can.getContext('2d')
 ids.forEach((id,i)=>{
  let x=(i%2)*512,y=Math.floor(i/2)*120
  g.fillStyle='#'+id.slice(1,7);g.fillRect(x,y,512,120)
  g.fillStyle='#fff6dc';g.textAlign='center';g.textBaseline='middle';g.font='900 74px Arial'
  g.fillText(id.slice(7),x+256,y+64,474)
 })
 cards.forEach(({id,corners},i)=>{
  let j=ids.indexOf(id),x=(j%2)*512,y=Math.floor(j/2)*120
  let u=(x+3)/w,v=(x+509)/w,a=1-(y+3)/can.height,b=1-(y+117)/can.height
  pos.push(...corners);uv.push(u,b,v,b,v,a,u,a);let n=i*4
  idx.push(n,n+1,n+2,n,n+2,n+3)
 })
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
}

