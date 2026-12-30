import {skyDeck} from './sky.js';
import {hands} from './city.js';
import {siding,frame,visibleRows,height,objectState,widthAt} from './climb.js';
import {face} from './signs.js';
import {makeRunner} from './runner.js';
import * as T from './three.module.min.js';
const PI=Math.PI,TAU=2*PI,{sin,cos,abs,max,min}=Math;
const box=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,16,12),pill=new T.CylinderGeometry(.5,.5,1,16),taper=new T.CylinderGeometry(.43,.5,1,14),cone=new T.ConeGeometry(.5,1,12),gem=new T.OctahedronGeometry(.5);
const ivory=0xfff1d3,teal=0x028e9b,navy=0x132a4e,gold=0xffb211,wood=0x9c4122,rust=0xe45227,red=0xd72821;
const mats=new Map();
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
function add(p,n,x=0,y=0,z=0){n.position.set(x,y,z);p.add(n);return n}
function group(p,...args){return add(p,new T.Group(),...args)}
function shape(g,p,c,x,y,z,a,b,d){const m=add(p,new T.Mesh(g,mat(c)),x,y,z);m.scale.set(a,b,d);return m}
const B=(...p)=>shape(box,...p),S=(...p)=>shape(ball,...p),C=(...p)=>shape(pill,...p);
function pole(p,c,a,b,r=.04){
 const start=new T.Vector3(...a),v=new T.Vector3(...b).sub(start);
 const m=C(p,c,...start.addScaledVector(v,.5).toArray(),r,v.length(),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
}
// Batch static geometry so each roof and its decorations share a few draws.
function bake(root){
 const groups=new Map();root.updateMatrixWorld(true);
 const inverse=root.matrixWorld.clone().invert(),white=mat(0xffffff);
 root.traverse(m=>{if(m.isMesh&&!m.material.map&&!m.material.transparent&&!m.isInstancedMesh){
  if(!groups.has(m.geometry))groups.set(m.geometry,[]);groups.get(m.geometry).push(m)}});
 for(const [g,a] of groups){
 if(a.length<2)continue;
 const batch=new T.InstancedMesh(g,white,a.length);
 a.forEach((m,i)=>{batch.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld));batch.setColorAt(i,m.material.color);m.removeFromParent()});
 batch.computeBoundingSphere();root.add(batch)
 }}
function canvasTex(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const shade=new T.MeshBasicMaterial({map:canvasTex(80,80,c=>{let g=c.createRadialGradient(40,40,0,40,40,40);g.addColorStop(0,'#110d30bd');g.addColorStop(.72,'#1413358a');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,80,80)}),transparent:true,depthWrite:false});
function shadow(p,x,y,z,w,h){let m=shape(plane,p,shade,x,y,z,w,h,1);m.rotation.x=-PI/2;return m}
const plane=new T.PlaneGeometry(1,1);
function bloom(p,x,y,z,n){
 B(p,wood,x,y,z,.41,.3,1.8);B(p,rust,x,y+.145,z,.47,.115,1.89);
 for(let j=0;j<7;j++){let dz=z-.72+j*.24;S(p,0x4e933c,x,y+.31,dz,.58,.44,.42);S(p,n%2?0xe52645:0xf3819e,x+.16*cos(j),y+.525+.08*sin(j*7),dz,.23,.23,.19);S(p,0xffbd34,x+.194*cos(j),y+.58+.08*sin(j*7),dz+.06,.109,.11,.113)}
}
function tram(p){
 const o=group(p);
 S(o,0xffb138,0,4.8,0,4.42,5,4.42);S(o,0xffefcb,0,4.86,0,3.7,5.27,4.55);
 for(let i of [-1,1]){
 pole(o,wood,[i*1.61,1,0],[i*.84,2.84,0],.048);
 for(let k of [-1,1])C(o,navy,i*1.32,-.757,k*.68,.465,.25,.465).rotation.x=PI/2;
 }
 B(o,0xba2128,0,-.274,0,4,.97,1.5);B(o,0xffe3ad,0,.51,0,4,.84,1.5);B(o,0x452328,0,1,0,4.25,.16,1.75);
 B(o,0x182f45,0,-.741,0,4.16,.127,1.63);B(o,0xffdf8e,0,-.461,.78,4,.058,.056);
 for(let i=-2;i<=2;i++)B(o,0x235075,.765*i,.542,.764,.622,.68,.053);
 for(let i of [-1,1])B(o,navy,2.01*i,.54,0,.059,.65,1.26);
 bake(o);return o;
}
export function createView(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.055,135);
 scene.fog=new T.FogExp2(0xbfe6ff,.0135);
 scene.add(new T.HemisphereLight(0xfffaff,0xffc6a4,1.72));
 const sun=add(scene,new T.DirectionalLight(0xfff4cf,2.15),-8,12,6);
 const fill=add(scene,new T.DirectionalLight(0x99cfff,1.25),6,5,-7);
 const actor=makeRunner(scene),contact=shadow(scene,0,.023,0,1.22,.77);
 const car=tram(scene);
 const decks=Array.from({length:17},(_,j)=>{
  const g=group(scene),lift=j===16,x=lift?2.32:1.94,d=lift?3.36:1.25;
  B(g,navy,0,-.31,0,x*2+.12,.52,d-.01);
  B(g,lift?teal:j%2?0xc06631:0xe08437,0,-.114,0,x*2,.21,d-.026);
  for(const k of [-1,1]){
   B(g,gold,k*(x-.18),.018,0,.19,.09,d);
   B(g,ivory,k*.49,.009,0,.63,.04,.12).rotation.y=-k*.58;
   if(lift){
    B(g,navy,k*x,.53,0,.14,1.11,d);B(g,gold,k*x,1.11,0,.17,.11,d);
    for(let n of [-1,1]){
     B(g,gold,k*x,1,n*1.38,.18,2.5,.18);
     B(g,navy,k*x,17,n*1.38,.084,31,.084);
     S(g,0x4ffffc,k*x,2.14,n*1.38,.32,.32,.32)
    }
   }else if(j%3===1){
    B(g,teal,k*x,.49,0,.17,1.05,.18);S(g,gold,k*x,1.03,0,.31,.31,.31)
   }
  }
  bake(g);g.visible=false;return g
 });
 const handSet=[-1,1].map(k=>{
  const h=group(scene),color=k===1?teal:rust;
  B(h,navy,k*1.26,-.28,0,5.54,.59,2.34);
  B(h,color,k*1.32,-.22,0,5.48,.44,2.45);
  for(let z of [-1,1])B(h,gold,k*1.42,-.11,z*1.16,5.7,.33,.16);
  C(h,navy,0,-.74,0,1.52,1.46,1.52);
  C(h,gold,0,-.37,0,1.39,.79,1.39);
  C(h,ivory,0,.035,0,1.02,.08,1.02);
  C(h,navy,0,.08,0,.71,.09,.71);
  for(let j=0;j<2;j++)B(h,gold,k*3.91,-.23,j?-.52:.52,1.68,.5,.48).rotation.y=k*(j?-.68:.68);
  for(let j=0;j<6;j++)B(h,ivory,k*(.75+j*.44),.013,.8,.12,.043,j%2?.46:.31);
  mark(h,k*1.88,.014,0,1.18,.14,ivory);
  return h
 });
 let course=null;
 const routeGroups=[],platforms=new Map(),owned=[],dummy=new T.Object3D(),glow=0xffcf45;
 const pathSurface={roof:0xd95b36,rail:0x2d6689,tram:0xe8341e,bridge:0xc48143,tower:0xda9157};
 function release(){
  if(!course)return;
  course.traverse(o=>{if(o.isInstancedMesh)o.dispose()});course.removeFromParent();
  for(const m of owned){m.map?.dispose();m.dispose()}
  owned.length=0;routeGroups.length=0;platforms.clear()
 }
 function mark(p,x,y,z,w,d,col){
  for(const k of [-1,1])B(p,col,x+k*w*.24,y+.031,z,w*.61,.038,d).rotation.y=-k*.47
 }
 function buildRoad(q,s){
  const g=group(course),fixed=group(g),type=q.kind,tram=type==='tram',rail=type==='rail',tower=type==='tower',bridge=type==='bridge';
  const end=q.end;
  // Local rotated frames put trim, sleepers and glass on the same slope.
  for(const [a,b] of q.runs){
   for(let j=a;j<b-.005;j+=1.34){
    const e=min(b,j+1.34),h0=height(q,j),h1=height(q,e),d=Math.hypot(h1-h0,e-j),w=widthAt(q,(j+e)*.5);
    const o=group(fixed,0,(h0+h1)*.5,-(j+e)*.5);o.rotation.x=Math.atan2(h1-h0,e-j);
    B(o,rail?navy:wood,0,-.222,0,w*2,.379,d+.024);
    B(o,pathSurface[type],0,-.056,0,w*2,.107,d-.012);
    if(tram){
     B(o,0x521b2b,0,.004,0,w*1.46,.046,d*.9);
     B(o,0x315577,0,.027,0,w*1.411,.032,d*.816);
     for(let k of [-1,1])B(o,0x83c3d7,k*1.71,.048,0,.38,.013,d*.79)
    }else if(rail){
     B(o,0x162e43,0,.008,0,w*1.37,.036,d*.84);
     for(let k of [-1,1])B(o,0xd6e4e9,k*w*.78,.039,0,.164,.099,d+.032)
    }else{
     for(let r=0;r<(bridge?4:10);r++){
      const n=bridge?4:10;
      B(o,(r%2?0xffb869:0xffd08a),((r+.5)/n-.5)*w*2,.001,0,.059,.014,d-.061)
     }
     B(o,tower?0xf1b570:bridge?0xe9b372:0xfa8855,0,.003,d*.43,w*1.94,.02,.075)
    }
    for(const k of [-1,1]){
     B(o,gold,k*(w-.072),.021,0,.14,.1,d+.031);
     B(o,ivory,k*(w-.099),.071,0,.058,.013,d+.031);
     if(w>3.44&&Math.floor((j-a)/1.34+.003)%2===0)B(o,ivory,k*1.16,.058,0,.062,.019,.78)
    }
    if((rail||tram||bridge)&&Math.floor((j-a)/1.34+.003)%4===1)mark(o,0,.055,0,min(1.26,w),.14,ivory);
    if(tram){
     for(const k of [-1,1]){
      B(o,0xce281c,k*(w-.16),-1.17,0,.27,2.23,d+.012);
      B(o,ivory,k*w,-.88,0,.079,1.07,d+.01);B(o,navy,k*(w+.06),-.87,0,.061,.86,d*.86);
      B(o,gold,k*w,-1.88,0,.068,.126,d+.02)
     }
    }
   }
   const front=height(q,a);
   if(tram){
    B(fixed,red,0,front-1.23,-a,7.3,2.46,.25);
    B(fixed,ivory,0,front-.94,-a+.13,7.31,1.13,.08);
    for(let i=-2;i<3;i++)B(fixed,navy,i*1.36,front-.91,-a+.191,1.17,.92,.083);
    for(let k of [-1,1])S(fixed,0xffdf89,k*2.94,front-1.938,-a+.18,.56,.56,.29);
    B(fixed,navy,0,front-2.25,-a+.12,7.41,.23,.38)
   }
   if(b<=end+1.05){
    const o=group(fixed,0,height(q,b-.79)+.106,-b+.79);o.rotation.x=Math.atan2(height(q,b)-height(q,b-1.6),1.6);
    B(o,teal,0,0,0,7.15,.062,1.5);for(let x of [-2,0,2])mark(o,x,.044,.11,1,.14,ivory)
   }
   for(const k of [-1,1]){
    let last;
    for(let z=a+.6;z<min(b-2.2,end-4);z+=bridge||rail?6.38:8.4){
     const h=height(q,z),x=k*(widthAt(q,z)+.02),post=rail||bridge?1.92:1.18;
     C(fixed,rail||bridge?navy:wood,x,h+post/2,-z,.133,post+.34,.133);
     S(fixed,glow,x,h+post+.095,-z,.303,.303,.303);
     if(last){
      pole(fixed,navy,last,[x,h+post,-z],.058);
      if(bridge||rail)pole(fixed,ivory,[last[0],last[1]-1.14,last[2]],[x,h+post-1.14,-z],.05);
      for(let j=1;j<7;j++){
       const u=j/7;
       if(rail||bridge)S(fixed,0xffdf88,x*u+last[0]*(1-u),(h+post)*u+last[1]*(1-u),-z*u+last[2]*(1-u),.134,.134,.134);
       else shape(cone,fixed,[red,ivory,teal,glow][j%4],x,(h+post)*u+last[1]*(1-u)-.216,-z*u+last[2]*(1-u),.27,.46,.58).rotation.z=PI
      }
     }
     if(type==='roof'&&z<end-7)bloom(fixed,x,h,-z,k>0?1:0);
     last=[x,h+post,-z]
    }
    if(rail||bridge||tram)pole(fixed,0x2c4665,[k*2.83,front-1.64,-a],[k*2.83,height(q,b)-1.64,-b],.19)
   }
  }
  if(q.event==='radio')for(let n=1;n<=q.travel/12;n++){
   const z=q.end+n*12-2,y=height(q,z);
   for(let i of [-1,1]){
    C(fixed,navy,i*3.62,y+2.36,-z,.29,4.76,.29);
    C(fixed,gold,i*3.62,y+4.5,-z,.44,.39,.44);
    for(let j=0;j<4;j++)B(fixed,j%2?teal:ivory,i*3.62,y+.6+j*.91,-z+.16,.18,.74,.098)
   }
   B(fixed,teal,0,y+4.8,-z,7.55,.29,.38);
   B(fixed,gold,0,y+4.62,-z,7.5,.08,.44)
  }
  for(const item of q.items){
   const p=group(fixed,0,height(q,item.z),-item.z),x=item.lane*2.35;
   if(item.kind==='box'){
    B(p,0xb74317,x,.659,0,1.82,1.317,1.45);
    for(let i=-2;i<3;i++)B(p,i%2?0xdc6631:0xec7531,x+i*.331,.66,.74,.316,1.2,.065);
    for(let i of [-1,1]){
     B(p,0x733429,x+i*.856,.657,.795,.113,1.36,.11);
     B(p,0xffb134,x,.695,.815,1.883,.136,.066).rotation.z=i*.597}
    B(p,gold,x,1.32,0,1.9,.117,1.54)
   }
   if(item.kind==='rail'||item.kind==='arch'){
    const low=item.kind==='rail',h=low?.82:1.73;
    for(let i of [-1,1]){B(p,navy,i*3.43,h*.54,0,.16,h*1.14,.39);S(p,gold,i*3.43,h+.19,0,.35,.35,.35)}
    B(p,low?red:teal,0,h,0,7.04,low?.31:1,.33);
    for(let i=-8;i<=8;i++)B(p,ivory,i*.399,h+.006,.181,.17,low?.33:.28,.048).rotation.z=-.42;
    if(!low)B(p,gold,0,1.235,0,6.99,.112,.37)
   }
  }
  for(let j=q.start;j<end;j+=11.7){
   const h=min(q.base*.29,21)-4+sin(j)*2.7;
   if(h<q.base-43)break;
   for(let k of [-1,1]){
    const x=k*(12+2.4*sin(j+14*k));
    B(fixed,0xedb376,x,h-7,-j,6.1,14,8);
    for(let d of [-1,1]){
     B(fixed,rust,x+d*1.57,h+.64,-j,3.66,.19,8.38).rotation.z=-d*.427;
     for(let n=1;n<5;n++){B(fixed,0x31556e,x+d*1.22,h-n*2.06+1,-j+4.03,1,1.1,.151);B(fixed,ivory,x+d*1.22,h-n*2.06+.35,-j+4.03,1.25,.165,.248)}
    }
   }
  }
  if(!q.rows.length&&!q.event){
   for(let k of [-1,1]){
    C(fixed,ivory,k*3.17,q.top+2.85,-end-2,.43,5.7,.43);
    S(fixed,gold,k*3.17,q.top+5.8,-end-2,.72,.72,.72);
    for(let i=0;i<4;i++)C(fixed,Number('0x'+s.color.slice(1)),k*3.17,q.top+i*1.24+.8,-end-2,.47,.51,.47)
   }
   for(let i=0;i<12;i++)for(let j=0;j<2;j++)B(fixed,(i+j)%2?navy:ivory,-2.75+i*.5,q.top+4.62+.48*j,-end-2,.5,.5,.19)
  }
  bake(fixed);fixed.children.slice().forEach(o=>{if(!o.isMesh)o.removeFromParent()});
  const gemMat=new T.MeshPhongMaterial({color:0xffae10,emissive:0xe57c12,emissiveIntensity:.4,flatShading:true});
  owned.push(gemMat);const gems=new T.InstancedMesh(gem,gemMat,q.coins.length);gems.frustumCulled=false;g.add(gems);
  return {g,gems,q}
 }
 function createObject(o){
  const m=group(course,o.x,o.y,-o.z),w=o.w,d=o.depth,kind=o.kind;
  const tex=new T.CanvasTexture(face(o));tex.colorSpace=T.SRGBColorSpace;
  const paper=new T.MeshBasicMaterial({map:tex,alphaTest:.34,fog:false});
  owned.push(paper);
  shape(plane,m,paper,0,-o.h/2,d*.5,w,o.h,1);
  B(m,0x793c22,0,-.137,0,w,.235,d-.044);
  for(let j=0;j<7;j++)B(m,kind==='fork'||kind==='tram'?red:j%2?0xf3a14d:0xe08a3e,0,-.032,d*(j-3)/7,w-.08,.064,d/7-.017);
  if(kind==='wall'||kind==='repair'){
   B(m,0xb05a31,0,-8,-.4,w-.5,15.89,2.28);
   for(let j=1;j<=12;j++)B(m,0xe89155,0,-j*1.2,.86,w-.45,.081,.18)
  }else if(kind==='spell'||kind==='clue'){
   S(m,o.i%2?teal:red,0,-o.h*.53,-.11,w*.91,o.h*.83,d*.92);
   for(const k of [-1,1])pole(m,wood,[k*w*.41,-.16,.68],[k*w*.161,-o.h,.73],.061)
  }else if(kind==='sort'||kind==='gap'){
   for(let k of [-1,1])B(m,wood,k*(w*.41),-2,0,.27,3.9,2.91)
  }else{
   B(m,kind==='listen'?navy:red,0,-o.h*.44,-.08,w*.88,o.h*.79,d-.325);
   for(let k of [-1,1]){
    B(m,ivory,k*w*.441,-o.h*.644,0,.058,.77,d-.29);
    for(let j=-1;j<=1;j++)B(m,navy,k*w*.45,-o.h*.644,j, .064,.62,.81);
    pole(m,navy,[k*w*.33,-o.h*.88,1],[k*w*.33,-o.h*.88-4,-17],.066)
   }
  }
  const rails=[-1,1].map(k=>B(m,gold,k*(w*.5-.051),.018,0,.135,.104,d));
  const bridge=kind==='gap'?group(m,0,-.05,d/2):null;
  if(bridge){
   bridge.rotation.x=.49;
   for(let j=0;j<12;j++)B(bridge,j%2?0xffab43:0xc05f21,0,0,(j+.5)*.38,2.85,.17,.36)
  }
  const g={m,rails,bridge,paper};platforms.set(o,g);return g
 }
 function reset(s){
  release();actor.reset();course=group(scene);
  routeGroups.length=s.course.tracks.length;
  routeGroups[0]=buildRoad(s.course.tracks[0],s);
 }
 const trail=Array.from({length:28},()=>shape(gem,scene,new T.MeshBasicMaterial(),0,0,0,.1,.1,.1));
 let priorWidth,priorHeight,priorMode;
 function draw(s){
  const w=innerWidth,h=innerHeight,cam=frame(s,w,h),z=-s.z,t=s.t;
  if(priorWidth!==w||priorHeight!==h||priorMode!==s.lowPower){priorWidth=w;priorHeight=h;priorMode=s.lowPower;renderer.setPixelRatio(min(devicePixelRatio,s.lowPower?1:1.6,Math.sqrt((s.lowPower?480000:2400000)/w/h)));renderer.setSize(w,h,false);camera.aspect=w/h}
  camera.fov=2*Math.atan(h*.5/cam.f)*180/PI;
  camera.position.set(cam.x,cam.y,-cam.z);camera.rotation.set(0,0,0);
  if(s.phase==='win'){camera.fov=54;camera.position.set(0,s.ground+1.68,z-3.55);camera.lookAt(0,s.ground+1.26,z)}
  camera.updateProjectionMatrix();
  if(s.phase!=='win')camera.projectionMatrix.elements[9]=2*cam.horizon/h-1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  actor.pose(s);actor.root.position.y+=s.ground;
  contact.position.set(s.x,s.ground+.097,z);contact.scale.x=1.38/(1+s.y*.24);
  contact.visible=!['hop','join','miss'].includes(s.phase)&&!['glide','step','deliver','swing','cross','soar','swoop','vortex'].includes(s.act?.mode)&&!(s.act?.mode==='tie'&&s.act.count)&&!(s.phase==='action'&&s.task?.type==='storm');
  for(const d of decks)d.visible=false;
  skyDeck(s,(i,Y,Z,d,dy)=>{
   const g=decks[i];g.visible=true;g.position.set(0,Y,-Z);
   g.rotation.x=Math.atan2(dy,d);g.scale.z=Math.hypot(dy,d)/d
  });
  car.position.set(-9+2*sin(t*.35),s.ground+5+sin(t*.87),z-19-5*cos(.23*t));car.rotation.y=.42+sin(.44*t)*.14;car.rotation.z=sin(t)*.045;
  for(let j=0;j<handSet.length;j++){
   const o=handSet[j];o.visible=s.phase==='action'&&s.track.event==='dial'&&['chime','ledge','step'].includes(s.act.mode);
   if(o.visible){
    const [x,Z,Y]=hands(s.track)[j];
    o.position.set(0,Y,-Z);o.visible=Z>s.z-3;
    o.rotation.z=(j?-1:1)*(s.act.mode==='chime'?1.38*Math.max(0,1-s.act.time)**2:0)
   }
  }
  const pass=visibleRows(s);
  for(const [o,{m,paper}] of platforms){
   m.visible=false;
   if(o.z<s.z-14){
    m.removeFromParent();paper.map.dispose();paper.dispose();
    owned.splice(owned.indexOf(paper),1);platforms.delete(o)
   }
  }
  for(const row of pass)for(const o of row.parts){
   const {m,rails,bridge}=platforms.get(o)||createObject(o);
   const state=objectState(s,o);
   m.visible=true;m.position.y=state.y;
   for(let rail of rails)rail.material=mat(state.hit?state.drop?red:0x3dff99:gold);
   if(bridge){bridge.visible=state.extension>0;bridge.scale.z=state.extension}
  }
  const next=s.idx+1;
  if(s.course.tracks[next]&&!routeGroups[next]&&s.z>s.track.start+5)routeGroups[next]=buildRoad(s.course.tracks[next],s);
  routeGroups.forEach(({g,q,gems},i)=>{
   g.position.x=siding(s,q);
   g.visible=i===s.idx||i===next&&q.start-s.z<85&&g.position.x>-74.9;
   if(!g.visible)return;
   let n=0;
   for(const item of q.coins)if(!item.taken&&item.z>s.z-1.21&&item.z<s.z+55){
    dummy.position.set(item.x,height(q,item.z)+item.y+.063*sin(4*t+item.z),-item.z);dummy.rotation.set(.26,2*t+item.z*.31,.06);dummy.scale.set(.58,.722,.58);dummy.updateMatrix();gems.setMatrixAt(n++,dummy.matrix)
   }
   gems.count=n;gems.instanceMatrix.needsUpdate=true
  });
  for(let i=0;i<trail.length;i++){
   const a=trail[i],k=i%2?1:-1,u=(i/28+t*.79)%1,party=s.phase==='win';a.visible=party||s.rush>0&&s.phase==='run';
   if(!a.visible)continue;
   a.material.color.set(i%3?s.color:gold);
   if(party){a.position.set(2.1*sin(i*32),s.ground+4.1-5*u,z+cos(i*4));a.scale.set(.12,.21,.07)}
   else{a.position.set(s.x+k*(.32+u*.83),s.ground+s.y+.44+sin(7*u+i)*.26,z+.4+u*2.3);a.scale.setScalar((1-u)*.24)}
   a.rotation.set(t*4,i*5,t*2)
  }
  renderer.render(scene,camera)
 }
 return {reset,draw,dispose(){release();renderer.dispose();renderer.forceContextLoss?.()}}
}
