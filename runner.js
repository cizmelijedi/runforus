// The runner and cloth share one articulated rig in the game and the studio.
// Metres, Y up. The local forward direction is -Z.
import * as T from './three.module.min.js';
import {teams} from './tasks.js';
const {sin,cos,min,max,abs,pow,PI,exp}=Math, tau=2*PI;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>(x=sat(x),x*x*(3-2*x));
const vec=(...p)=>new T.Vector3(...p);
function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
const dyes=teams.map(t=>new T.Color(t[1])), teamDye=-1, pale=-2;
const ivory=0xfff6df,ink=0x192039,slate=0x2d3858,blueGrey=0x435377,boot=0xff7b12,amber=0xffb40e,
 gold=0xffd348, tan=0xaa4611,peach=0xffb678,ear=0xf58854,brow=0x351c24,lip=0x8d392e;
const spark=[0xffc244,0xfffaac,0xaff850,0x75faff].map(x=>new T.Color(x));
const shapes=new Map();
function orbGeometry(n){
 if(!shapes.has(n))shapes.set(n,new T.SphereGeometry(1,n,Math.max(5,n*.66|0)));
 return shapes.get(n)
}
// Non-circular cross sections create the cut of the jacket, soles and face.
function profile(rows,n=14,curve=1){
 const p=[],idx=[],q=v=>Math.sign(v)*pow(abs(v),curve);
 for(let j=0;j<rows.length;j++){
  const [y,x,z=x,dz=0,dx=0]=rows[j];
  for(let i=0;i<n;i++){
   p.push(dx+x*q(sin(i*tau/n)),y,dz-z*q(cos(i*tau/n)));
   if(j){let a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;idx.push(a,a+n,b,b,a+n,b+n)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g
}
// Bake the decorative parts of each bone to a single indexed draw call.
function tailor(root){
 const objects=new Map(),batches=[];
 function part(parent,geo,dye,x,y,z,a=1,b=1,c=1,rx=0,ry=0,rz=0){
  if(!objects.has(parent))objects.set(parent,[]);
  const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(a,b,c);o.rotation.set(rx,ry,rz);
  objects.get(parent).push({geo,dye,o});return o
 }
 function orb(p,c,x,y,z,a,b=a,d=a,rx=0,ry=0,rz=0,n=10){return part(p,orbGeometry(n),c,x,y,z,a,b,d,rx,ry,rz)}
 function form(p,c,rows,n,k){return part(p,profile(rows,n,k),c,0,0,0)}
 function line(p,c,pts,r=.01,sides=5){
  // Tapered piping and stitching follow the surface.
  const curve=new T.CatmullRomCurve3(pts.map(x=>vec(...x)));
  part(p,new T.TubeGeometry(curve,2*pts.length,r,sides,false),c,0,0,0)
 }
 const material=new T.MeshLambertMaterial({vertexColors:true});
 function sew(){
  for(const [parent,list] of objects){
   const geo=new T.BufferGeometry(),pos=[],norm=[],rgb=[],ids=[],patches=[],v=vec(),mat=new T.Matrix3();
   for(const {geo:g,dye,o} of list){
    o.updateMatrix();mat.getNormalMatrix(o.matrix);
    const off=pos.length/3,attr=g.attributes,len=attr.position.count;
    const col=dye<0?dyes[0]:new T.Color(dye);
    if(dye<0)patches.push([off,off+len,dye]);
    for(let j=0;j<len;j++){
     v.fromBufferAttribute(attr.position,j).applyMatrix4(o.matrix);pos.push(v.x,v.y,v.z);
     v.fromBufferAttribute(attr.normal,j).applyNormalMatrix(mat);norm.push(v.x,v.y,v.z);
     rgb.push(col.r,col.g,col.b)
    }
    for(let i of g.index.array)ids.push(i+off)
   }
   for(const [k,a] of Object.entries({position:pos,color:rgb,normal:norm}))geo.setAttribute(k,new T.Float32BufferAttribute(a,3));
   geo.setIndex(ids);const m=new T.Mesh(geo,material);parent.add(m);
   if(patches.length)batches.push([geo.attributes.color,patches])
  }
  objects.clear()
 }
 function dye(team){
  for(const [attr,patches] of batches){
   for(const [first,end,d] of patches){
    let c=dyes[team].clone();if(d===pale)c.lerp(new T.Color(0xffffff),.31);
    for(let i=first;i<end;i++)attr.setXYZ(i,c.r,c.g,c.b)
   }
   attr.needsUpdate=true
  }
 }
 return {part,orb,form,line,sew,dye}
}
function makeModel(root,ada){
 const kit=tailor(root),{orb,form,line,part}=kit;
 const jacket=ada?0x8d41ce:0x0798a8,shade=ada?0x4d2180:0x075276,lit=ada?0xc581f4:0x37d8cf;
 const hair=ada?0x4d2530:0x291e2b,curl=ada?0x6f352d:0x432633,glint=ada?0xad5636:0x754237;
 const pivot=group(root),hips=group(pivot),spine=group(hips,0,.012),head=group(spine,0,.656,-.024);
 const blink=group(head,0,.197),pack=group(spine,0,.345,.211),pony=group(head,.052,.563,.272);
 const knot=group(spine,-.184,.613,.192),limbs=[];
 // Cheeks narrow into a soft jaw. Eyes, lids and eyebrows are separate animated pieces.
 form(head,peach,[[-.047,0,0,-.103],[-.033,.112,.132,-.114],[.014,.211,.217,-.083],[.091,.29,.266,-.044],[.17,.31,.281,-.029],[.299,.318,.295,-.007],[.42,.307,.284],[.545,.21,.202],[.58,0]],24,.86);
 orb(head,ear,0,.124,-.313,.033,.022,.028,0,0,0,12);
 orb(head,peach,0,.135,-.319,.029,.022,.026);
 line(head,lip,[[-.082,.068,-.298],[-.036,.048,-.299],[.021,.045,-.299],[.067,.055,-.297],[.096,.079,-.295]],.009);
 for(const side of [-1,1]){
  const k=side;
  orb(head,peach,k*.31,.145,-.001,.064,.085,.05,0,0,-.19*k);
  orb(head,ear,k*.34,.145,-.038,.026,.049,.018);
  const eye=group(blink,k*.13,0,-.292);eye.rotation.y=-.27*k;
  orb(eye,brow,0,.009,0,.082,.102,.026,0,0,k*.055,16);
  orb(eye,0xfffbef,0,0,-.005,.079,.096,.026,0,0,k*.055,16);
  orb(eye,0x241624,-.007*k,-.003,-.023,.062,.083,.019,0,0,0,16);
  orb(eye,0xa74c16,-.007*k,-.009,-.028,.055,.072,.018,0,0,0,16);
  orb(eye,0x271525,-.008*k,.006,-.041,.046,.062,.012,0,0,0,14);
  orb(eye,0xffffff,.013-k*.008,.038,-.054,.0175,.022,.007);
  orb(eye,0xffd86e,-.025-k*.008,-.029,-.05,.009,.01,.005);
  if(ada)line(eye,brow,[[k*.02,.103,-.008],[k*.066,.079,-.009],[k*.095,.091,-.004]],.009);
  line(head,brow,[[k*.046,.315,-.306],[k*.122,.346,-.288],[k*.194,.347,-.262],[k*.224,.332,-.237]],.015,7);
  for(let j=0;j<3;j++)orb(head,0xc4663c,k*(.142+j*.031),.097+.021*(j%2),-.284+.011*j,.008,.008,.007,0,0,0,7);
 }
 orb(head,hair,0,.32,.085,.36,.352,.33,0,0,0,18);
 for(let i=0;i<10;i++){
  const a=(i-4.5)*.43;
  orb(head,i%3?hair:curl,.269*sin(a),.286+.087*abs(a)-.08*cos(a),.273*cos(a)+.044,.103+.02*sin(i),.204,.115,.18*sin(a),a,-.33*sin(a),12)
 }
 // Swept front locks leave the eyes clear from three-quarter angles.
 for(let i=0;i<7;i++){
  const x=(i-3)*.094,y=.514-.014*(i-3)**2+.025*cos(i*2.1);
  orb(head,i%3===1?curl:hair,x,y,-.225+.013*(i-3)**2,.117,.138+(i%2)*.025,.149,.08,0,x>0?-.64:.67,14);
  if(i===2||i===4||i===5)orb(head,glint,x-.013,y+.044,-.362+.013*(i-3)**2,.016,.046,.012,0,0,x>0?-.55:.6);
 }
 for(let i=0;i<5;i++)orb(head,i%2?curl:hair,(i-2)*.118,.578-.026*(i-2)**2,-.017,.16,.119+.025*sin(i),.208,.06,0,-.32,12);
 if(ada){
  orb(pony,amber,0,.059,.052,.163,.135,.142);
  for(const k of [-1,1]){
   orb(pony,amber,.141*k,.084,.077,.145,.074,.062,0,0,.44*k,14);
   orb(pony,gold,.154*k,.095,.095,.104,.05,.058,0,0,.44*k,12);
   line(pony,amber,[[.056*k,.061,.123],[.174*k,.047,.247],[.193*k,-.015,.356],[.262*k,-.085,.376]],.024,6)
  }
  for(let i=0;i<5;i++)orb(pony,i%2?curl:hair,.052*sin(i*2)+i*.045,.163-i*.061,.186+.1*i,.175-i*.013,.165,.195,.22+.05*i,0,.2*i,13);
  orb(pony,curl,.128,-.127,.66,.078,.084,.158,-.37,.2,0,12);
  line(pony,glint,[[.108,.247,.127],[.197,.203,.274],[.246,.092,.425],[.264,.039,.49]],.013);
  const star=group(head,-.255,.4,-.276);star.rotation.y=.53;
  orb(star,gold,0,0,0,.048,.05,.024);
  for(let i=0;i<5;i++){let a=i*tau/5+.21;orb(star,amber,.043*sin(a),.043*cos(a),0,.023,.052,.018,0,0,-a)}
 }else{
  for(let i=0;i<6;i++)orb(head,i%2?hair:curl,.21*cos(i*1.08),.526+.063*sin(i*3),.152*sin(i*1.08)+.09,.162,.165,.134,0,0,.29*i,12);
  orb(head,hair,.079,.624,-.137,.138,.156,.161,-.32,.02,-.86,14)
 }
 // Windbreaker with double stripe sleeves, knitted waistband and zipper.
 orb(hips,slate,0,.005,.008,.25,.149,.186);
 form(spine,jacket,[[-.018,0],[.001,.22,.151],[.05,.242,.17],[.087,.259,.187],[.123,.248,.179],[.18,.266,.188],[.258,.254,.172],[.38,.276,.203],[.465,.293,.189],[.536,.252,.157],[.563,.157,.144],[.57,0]],16,.82);
 orb(spine,shade,0,.019,0,.257,.055,.181);
 orb(spine,ivory,0,.448,-.145,.117,.128,.066);
 for(const k of [-1,1]){
  line(spine,shade,[[.2*k,.264,-.119],[.141*k,.196,-.175],[.096*k,.145,-.174]],.016);
  line(spine,lit,[[.2*k,.249,-.12],[.141*k,.181,-.17],[.096*k,.13,-.176]],.008);
  line(spine,ink,[[k*.195,.185,.095],[k*.242,.283,-.081],[k*.21,.45,-.139],[k*.202,.542,.032],[k*.173,.43,.204]],.04);
  line(spine,amber,[[k*.23,.269,-.101],[k*.207,.457,-.156],[k*.2,.555,0],[k*.173,.459,.199]],.032);
  orb(spine,ink,k*.224,.327,-.134,.05,.026,.03)
 }
 line(spine,gold,[[.004,.039,-.177],[.009,.196,-.2],[0,.382,-.207],[.114,.511,-.172]],.009);
 line(spine,shade,[[-.009,.051,-.184],[-.01,.201,-.201],[-.012,.38,-.206],[-.104,.524,-.169]],.01);
 orb(spine,amber,.009,.352,-.222,.014,.036,.01);
 orb(spine,shade,0,.548,.093,.298,.104,.212);
 orb(spine,teamDye,0,.589,-.013,.316,.103,.262,-.05,.1,.061,18);
 orb(spine,teamDye,0,.636,-.004,.296,.098,.277,.17,.03,-.072,18);
 orb(knot,teamDye,0,0,0,.105,.087,.113);
 // Rounded satchel, front pocket, piping and a stitched lightning badge.
 form(pack,amber,[[-.248,0],[-.242,.166,.104],[-.183,.213,.145],[.139,.21,.147],[.215,.152,.097],[.245,0]],16,.55);
 orb(pack,tan,0,-.068,.137,.19,.149,.054);
 orb(pack,0xff8b09,0,-.067,.149,.185,.137,.059);
 line(pack,ivory,[[-.168,-.024,.168],[0,.006,.199],[.168,-.024,.168]],.01);
 orb(pack,ink,0,-.09,.204,.078,.076,.022);
 orb(pack,teamDye,0,-.09,.215,.066,.064,.016);
 line(pack,ivory,[[.017,-.048,.234],[-.018,-.094,.234],[.016,-.084,.234],[-.015,-.129,.234]],.009);
 line(pack,tan,[[-.211,.022,.056],[-.177,.189,.068],[0,.236,.07],[.177,.189,.068],[.211,.022,.056]],.012);
 for(const k of [-1,1]){
  orb(pack,ink,.166*k,.08,.117,.027,.085,.027,-.19,0,.09*k);
  orb(pack,gold,.166*k,.056,.139,.025,.025,.014)
 }

 for(const k of [-1,1]){
  const thigh=group(hips,.135*k,-.004),calf=group(thigh,0,-.36),foot=group(calf,0,-.359),arm=group(spine,k*.273,.45),elbow=group(arm,0,-.277),hand=group(elbow,0,-.247);
  limbs.push({k,thigh,calf,foot,arm,elbow,hand});
  form(thigh,slate,[[-.438,0],[-.402,.086,.091],[-.335,.118,.117],[-.277,.114,.12],[-.144,.125,.142],[-.049,.13,.155],[.058,.089,.091],[.081,0]],12);
  line(thigh,blueGrey,[[k*.12,-.022,0],[k*.119,-.168,.03],[k*.108,-.316,.033]],.012);
  form(calf,ink,[[-.3,0],[-.285,.098],[-.234,.113],[-.199,.106],[-.168,.121,.132,.01],[-.134,.112,.135,.016],[-.075,.13,.127],[0,.111,.117],[.064,.083],[.075,0]],12);
  orb(calf,blueGrey,0,-.245,0,.111,.047,.121);
  orb(calf,ivory,0,-.304,0,.092,.09,.1);
  orb(calf,teamDye,0,-.311,0,.095,.025,.101);
  // Stacked tread, ivory midsole and orange uppers.
  form(foot,tan,[[-.146,0,0,-.063],[-.142,.102,.186,-.067],[-.119,.12,.211,-.077],[-.09,.11,.199,-.067],[-.088,0]],14,.71);
  form(foot,ivory,[[-.125,0],[-.12,.119,.209,-.079],[-.086,.128,.214,-.082],[-.05,.123,.208,-.078],[-.025,0]],14,.72);
  form(foot,boot,[[-.074,.117,.211,-.077],[-.032,.121,.204,-.074],[.007,.117,.157,-.031],[.073,.106,.112],[.089,.092,.102],[.096,0]],14,.78);
  orb(foot,teamDye,0,.062,.105,.055,.057,.026);
  line(foot,ivory,[[.113*k,.019,.076],[.122*k,-.023,-.003],[.12*k,-.009,-.102]],.016);
  for(let i=0;i<3;i++)line(foot,ivory,[[-.068,.056-i*.03,-.104-i*.04],[.003,.074-i*.03,-.123-i*.04],[.068,.056-i*.03,-.104-i*.04]],.011);
  for(let i=0;i<3;i++)orb(foot,amber,0,-.144,.056-i*.111,.087,.008,.021,0,0,0,7);
  form(arm,jacket,[[-.349,0],[-.322,.074],[-.257,.099],[-.22,.087],[-.153,.109],[-.119,.1],[-.012,.123],[.065,.104],[.107,.061],[.119,0]],12);
  for(let j of [-1,1])line(arm,ivory,[[k*.034,.109,j*.026],[k*.11,.044,j*.026],[k*.109,-.085,j*.026],[k*.091,-.237,j*.026]],.013);
  form(elbow,jacket,[[-.223,0],[-.213,.075],[-.165,.099],[-.127,.092],[-.076,.109],[0,.095],[.052,.064],[.06,0]],12);
  orb(elbow,shade,0,-.19,0,.09,.043,.09);
  orb(elbow,peach,0,-.231,0,.065,.079,.062);
  orb(hand,ink,0,-.084,0,.076,.094,.077);
  orb(hand,teamDye,0,-.037,0,.081,.035,.079);
  orb(hand,gold,k*.069,-.079,0,.012,.031,.033);
  orb(hand,peach,-k*.038,-.099,-.059,.041,.052,.035);
  for(let i=-1;i<=1;i++)orb(hand,peach,k*.002,-.148,-.044*i,.046,.047-i*i*.007,.026,0,0,0,8)
 }
 kit.sew();
 return {pivot,hips,spine,head,blink,pack,pony,knot,limbs,dye:kit.dye}
}


import {animate} from './motion.js';
const N=27,layers=[-1,-.79,-.63,.01,.63,.79,1];
function streamer(parent,secondary){
 const g=new T.BufferGeometry(),count=layers.length,indices=[];
 const pos=new T.Float32BufferAttribute(new Float32Array((N+1)*count*3),3);
 const colors=new T.Float32BufferAttribute(new Float32Array(pos.array.length),3);
 for(let i=0;i<N;i++)for(let j=0;j<count-1;j++){
  let a=i*count+j;indices.push(a,a+count,a+1,a+1,a+count,a+count+1)
 }
 g.setAttribute('position',pos);g.setAttribute('color',colors);g.setIndex(indices);
 const ribbon=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));ribbon.frustumCulled=false;
 parent.add(ribbon);
 const wakeG=new T.BufferGeometry(),wakePos=new T.Float32BufferAttribute(new Float32Array((N+1)*6),3);
 const wakeColor=new T.Float32BufferAttribute(new Float32Array((N+1)*6),3),wakeIDs=[];
 for(let i=0;i<N;i++)wakeIDs.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3);
 wakeG.setIndex(wakeIDs);wakeG.setAttribute('position',wakePos);wakeG.setAttribute('color',wakeColor);
 const wake=new T.Mesh(wakeG,ribbon.material);wake.frustumCulled=false;parent.add(wake);
 const points=Array.from({length:N+1},()=>vec()),vel=points.map(()=>vec()),target=vec(),v=vec(),c=new T.Color(),trim=new T.Color(0xfff4bf);
 let lastVisible=false;
 function update(origin,s,dt,info,level,team){
  const {t}=s,a=secondary?1:-1,wind=info.wind;
  ribbon.visible=!secondary||level>=4;
  wake.visible=ribbon.visible&&level>=3;
  if(!ribbon.visible){lastVisible=false;return}
  const length=(1.32+Math.min(3,s.tether||0)*.19+(level>=2?.42:0)+(level>=5?.26:0)+(s.rush?.26:0))*(secondary?.82:1);
  const init=dt<0||!lastVisible;lastVisible=true;
  points[0].copy(origin);
  for(let i=1;i<=N;i++){
   const u=i/N,phase=t*(6+wind*3)-u*7.7+a*1.18;
   const wobble=.20*sin(phase)+.07*sin(t*4+u*6);
   // A spring along the wind field, gravity and inextensible segment constraints.
   const lateral=.72+.085*sin(4*t-u*6)-.2*wind;
   target.set(origin.x+a*length*u*lateral-.16*(s.lean||0)*u+.1*u*cos(phase),
     origin.y+u*(.03+.08*a+wobble+min(.11,.014*-(s.vy||0)))-u*u*length*(.65/(1+wind*6))+.1*sin(PI*u),
     origin.z+length*u*(.36+.53*min(wind,1.21))+.053*sin(u*PI));
   target.y=max(.16,target.y);
   const p=points[i],speed=vel[i],h=max(0,min(dt,.044));
   if(init){p.copy(target);speed.set(0,0,0)}
   else{
    speed.addScaledVector(v.copy(target).sub(p),h*(1030-u*563));speed.y-=h*1.91*u;
    speed.multiplyScalar(exp(-h*(24-11*u)));p.addScaledVector(speed,h)
   }
   v.copy(p).sub(points[i-1]).clampLength(0,length/N*1.14);p.copy(points[i-1]).add(v);
  }
  for(let i=0;i<=N;i++){
   let u=i/N,p=points[i],wave=sin(t*7-9*u+a),angle=.32*wave+.22*a+u*.39*cos(7*t-u*6);
   const before=points[max(0,i-1)],after=points[min(N,i+1)];
   const slope=(after.y-before.y)/max(.015,Math.hypot(after.x-before.x,after.z-before.z));
   const twist=angle-a*.63*Math.atan(slope);
   const width=(.114+.014*Number(level>=3))*(secondary?.73:1)*(.84+.17*sin(u*PI))*(1-.37*ease((u-.88)/.12));
   for(let j=0;j<count;j++){
    const f=layers[j],n=i*count+j,w=width*f;
    pos.setXYZ(n,p.x+w*sin(twist),p.y+w*cos(twist),p.z+w*.41*wave-.026*f*f+(i===N?.043*f:0));
    c.copy(dyes[team]).multiplyScalar(.85+.34*wave+.17*f);
    if((j===1||j===5)&&level>=1)c.lerp(level>2?spark[team]:trim,.69);
    if(i===N-2||i===N-4)c.copy(trim);
    if(level>=3&&abs(f)>.82)c.lerp(spark[team],.65+.27*sin(t*9-u*9));
    if(level>=5)c.lerp(spark[team],.5*pow(.5+.5*sin(12*t-8*u),5));
    colors.setXYZ(n,c.r,c.g,c.b)
   }
  }
  if(wake.visible){
   
   for(let i=0;i<=N;i++){
    const u=i/N,f=9*u-6*t+a,ii=8+i;
    const p=points[min(ii,N)],extra=max(0,(ii-N)/8),d=sin(PI*u);
    const x=p.x+a*extra*.23+d*.057*sin(f),z=p.z+extra*.54,
     y=p.y+d*(.164+.048*cos(f))*(secondary?-1:1)+extra*(team===0?.22:team===3?-.24:.081*sin(f));
    const thick=(level===5?.025:.012)*d*(1+.32*sin(f*3));
    c.copy(spark[team]).lerp(trim,level===5?.5+.27*cos(f):.18);
    for(let j=0;j<2;j++){
     const k=(j?1:-1)*thick;
     wakePos.setXYZ(i*2+j,x+.56*k,y+k,z-.55*k);
     wakeColor.setXYZ(i*2+j,c.r,c.g,c.b)
    }
   }
   wakePos.needsUpdate=true;wakeColor.needsUpdate=true
  }
  pos.needsUpdate=true;colors.needsUpdate=true
 }
 return {update,points}
}
function embers(parent){
 const geo=new T.BufferGeometry(),num=32,ids=[];
 const pos=new T.Float32BufferAttribute(new Float32Array(num*18),3),rgb=new T.Float32BufferAttribute(new Float32Array(num*18),3);
 for(let i=0;i<num;i++){const j=i*6;for(let h=1;h<5;h++)ids.push(j,j+h,j+h+1)}
 geo.setAttribute('position',pos);geo.setAttribute('color',rgb);geo.setIndex(ids);
 const bits=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 bits.frustumCulled=false;parent.add(bits);
 const mid=vec(),col=new T.Color();
 return (s,level,team,tails)=>{
  bits.visible=level>=2;if(!bits.visible)return;
  const n=[0,0,6,13,21,32][level];
  for(let i=0;i<n;i++){
   const u=(s.t*(.88+.14*(i%3))+i*.3198)%1,angle=i*3.041-s.t*3,tail=tails[level>=4?i%2:0].points;
   const h=.55+.43*u,l=Math.floor(h*N);
   mid.lerpVectors(tail[l],tail[l+1],h*N-l);
   let a=sin(angle),b=cos(angle),r=.035+u*.26;
   mid.x+=a*r;mid.z+=b*r+.43*u;
   mid.y+=team===0?u*.46:team===1?sin(u*11+i)*r:team===2?sin(i+6*u)*.21:-u*u*.49+.13;
   const w=(.022+.023*(level===5))*sin(PI*u)**.6;
   col.copy(dyes[team]).lerp(spark[team],.51+.49*sin(angle*3));
   const factor=[1.91,.52,1.22,1.46][team],spin=team===2?angle:.19*sin(i+s.t*2.2);
   for(let j=0;j<6;j++){
    const arc=j*PI/3,dx=w*cos(arc)*(team===1?2.1:.69),dy=w*sin(arc)*factor;
    pos.setXYZ(i*6+j,mid.x+dx*cos(spin)-dy*sin(spin),mid.y+dy*cos(spin)+dx*sin(spin),mid.z+dx*a+dy*b*.35);
    rgb.setXYZ(i*6+j,col.r,col.g,col.b)
   }
  }
  geo.setDrawRange(0,n*12);pos.needsUpdate=true;rgb.needsUpdate=true
 }
}

export function makeRunner(parent){
 const root=group(parent),models=[],tails=[streamer(root,false),streamer(root,true)],particles=embers(root);
 const p=vec(),shoe=vec();let last=-1,lastRunner=-1,lastTeam=-1;
 function reset(){last=-1}
 function pose(s){
  const runner=Number(s.runner===1),team=s.team??max(0,teams.findIndex(v=>v[1]===s.color));
  if(!models[runner]){
   const rig=group(root);models[runner]={rig,...makeModel(rig,runner===1)}
  }
  const r=models[runner],level=s.rush?5:s.charge||0;
  if(lastRunner!==runner){
   if(models[lastRunner])models[lastRunner].rig.visible=false;
   lastRunner=runner;lastTeam=-1;last=-1;r.rig.visible=true
  }
  if(lastTeam!==team){r.dye(team);lastTeam=team}
  const dt=last<0||s.t-last>.18||s.t<last?-1:s.t-last;last=s.t;
  root.position.set(s.x,s.y,-s.z);
  const info=animate(r,s,dt);
  r.rig.position.y=0;
  // Ground contact is cosmetic. Never move the course collision volume.
  if(!['Jump','Sky spin','Sky Rush','Swing','Vault','Wall run','Climb'].includes(info.move)){
   let lowest=Infinity;
   for(const {foot,hand} of r.limbs){
    foot.updateWorldMatrix(true,false);
    for(const z of [-.218,.115])lowest=min(lowest,shoe.set(0,-.144,z).applyMatrix4(foot.matrixWorld).y);
    if(info.move==='Slide'||info.move==='Roll'||info.move==='Recovery'){
     hand.updateWorldMatrix(true,false);lowest=min(lowest,shoe.set(0,-.156,0).applyMatrix4(hand.matrixWorld).y)
    }
   }
   if(info.move==='Roll'){
    r.head.updateWorldMatrix(true,false);
    lowest=min(lowest,shoe.set(0,.318,0).applyMatrix4(r.head.matrixWorld).y-.385)
   }
   r.rig.position.y=max(-.009,min(info.move==='Roll'?.43:.2,s.y-lowest))
  }
  r.knot.updateWorldMatrix(true,false);p.setFromMatrixPosition(r.knot.matrixWorld).sub(root.position);
  for(const tail of tails)tail.update(p,s,dt,info,level,team);particles(s,level,team,tails);
  return info
 }
 return {root,pose,reset}
}

