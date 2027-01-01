import * as T from './vendor/three.module.min.js'
import {faces} from './reaction-faces.js'
import {bells} from './recess.js'
import {ground,zone} from './plan.js'
const {min,max,sin,cos,abs,PI}=Math
const ink=0x112d44,gold=0xffc936,ice=0xfffbee,red=0xe03c41,mint=0x56ffe5
const cap=x=>max(0,min(1,x))
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
function group(p,x,y,z){return add(p,new T.Group(),x,y,z)}
const lit=c=>new T.MeshPhongMaterial({color:c,shininess:24})
const flat=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide})
function mesh(p,g,c,x,y,z){return add(p,new T.Mesh(g,c.isMaterial?c:lit(c)),x,y,z)}
const ball=new T.SphereGeometry(1,14,10),fine=new T.SphereGeometry(1,24,16)
function oval(p,c,x,y,z,a,b=a,d=a){
 const o=mesh(p,ball,c,x,y,z);o.scale.set(a,b,d);return o
}
const hoop=(p,c,r,s,x=0,y=0,z=0)=>mesh(p,new T.TorusGeometry(r,s,5,32),c,x,y,z)
const box=(p,c,w,h,d,x=0,y=0,z=0)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
function merge(p){
 const P=[],N=[],C=[]
 for(const m of [...p.children]){
  if(!m.isMesh||m.material.map||m.material.transparent||!m.material.isMeshPhongMaterial)continue
  m.updateMatrix()
  const geo=m.geometry.clone().applyMatrix4(m.matrix)
  if(!geo.attributes.normal)geo.computeVertexNormals()
  const {position:v,normal:n}=geo.attributes,index=geo.index?.array,c=m.material.color
  for(let i=0;i<(index?index.length:v.count);i++){
   const k=index?index[i]:i
   P.push(v.getX(k),v.getY(k),v.getZ(k));N.push(n.getX(k),n.getY(k),n.getZ(k));C.push(c.r,c.g,c.b)
  }
  p.remove(m);geo.dispose()
 }
 if(!P.length)return
 const g=new T.BufferGeometry()
 for(const [name,a] of [['position',P],['normal',N],['color',C]])g.setAttribute(name,new T.Float32BufferAttribute(a,3))
 return mesh(p,g,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:16}))
}
function wedge(p,c,...coords){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3));g.computeVertexNormals()
 return mesh(p,g,c)
}
function airplane(p,variant){
 const o=group(p),tip=[.53,.04,0],coat=variant?0xff3241:0x1471e9
 for(const s of [-1,1]){
  const a=[-.4,.04,.067*s],b=[-.475,.04,.457*s]
  wedge(o,coat,tip,a,b)
  wedge(o,variant?0x962440:0x1040a3,tip,a,[-.34,-.122,0])
  wedge(o,ice,tip,[-.4,.047,.058*s],[-.4,.04,0])
  if(variant){
   for(let x of [-.35,-.215]){
    const h=x<-.3?.381:.317
    const A=[x,.048,.073*s],B=[x+.065,.048,.073*s],C=[x+.065,.048,h*s],D=[x,.048,(h+.026)*s]
    wedge(o,ice,A,B,C);wedge(o,ice,C,D,A)
   }
  }else{
   const pt=j=>[-.228+cos(j*PI/5)*(j%2?.064:.14),.05,s*(.209+sin(j*PI/5)*(j%2?.064:.14))]
   for(let j=0;j<10;j++)wedge(o,gold,[-.228,.05,.209*s],pt(j),pt(j+1))
  }
 }
 merge(o);return o
}
// A thin iridescent rim keeps the fish visible in the bubble.
const film=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'varying vec3 n; varying vec3 d; void main(){ n=normalMatrix*normal; vec4 p=modelViewMatrix*vec4(position,1.); d=-p.xyz; gl_Position=projectionMatrix*p;}',
 fragmentShader:`varying vec3 n; varying vec3 d;
 void main(){
  vec3 u=normalize(n);float r=1.-max(0.,dot(u,normalize(d)));
  float line=smoothstep(.54,.83,r);
  vec3 pastel=.59+.4*cos(vec3(2.1,.4,4.5)+u.y*4.7+u.x*2.1+r*2.7);
  float shine=smoothstep(.944,.954,dot(u,normalize(vec3(-.54,.59,.65))));
  float glint=smoothstep(.987,.992,dot(u,normalize(vec3(.39,.62,.78))));
  float w=max(max(shine,glint),line);
  vec3 hue=mix(vec3(.043,.66,.99),pastel,smoothstep(.025,.55,r));
  gl_FragColor=vec4(mix(hue,vec3(1.),w),clamp(.28+.89*r+w,0.,1.));
  #include <colorspace_fragment>
 }`})
function bubble(p,size){
 const b=mesh(p,fine,film);b.scale.setScalar(size);return b
}
function fish(parent){
 const f=group(parent)
 oval(f,0xff7629,0,0,0,.18,.128,.089)
 for(const s of [-1,1]){
  oval(f,0xf86714,-.189,s*.043,0,.081,.057,.03).rotation.z=-s*.55
  oval(f,ice,.093,.036,s*.073,.053,.058,.023)
  oval(f,ink,.109,.039,s*.096,.027,.032,.012)
  oval(f,0xffbe26,-.046,-.024,s*.079,.082,.044,.025).rotation.z=.34
 }
 oval(f,0xf66111,0,.127,0,.072,.04,.019)
 merge(f);return f
}
function badge(text,tag=false){
 const canvas=document.createElement('canvas')
 canvas.width=tag?344:656;canvas.height=162
 const a=canvas.getContext('2d')
 a.lineWidth=8;a.strokeStyle='#172e3e';a.fillStyle=tag?'#173643':'#fffbe5'
 a.beginPath()
 if(a.roundRect)a.roundRect(6,6,canvas.width-12,tag?150:122,tag?31:49)
 else a.rect(6,6,canvas.width-12,122)
 a.fill();a.stroke()
 if(!tag){
  a.beginPath();a.moveTo(288,120);a.lineTo(311,154);a.lineTo(359,120);a.fill();a.stroke()
 }
 a.fillStyle=tag?'#ffdc68':'#193742';a.font='900 '+(tag?94:57)+'px Arial';a.textAlign='center';a.textBaseline='middle'
 a.fillText(text,canvas.width/2,tag?85:71,canvas.width-57)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map
}
function schoolBell(p,b){
 const root=group(p,...b.at);root.rotation.y=b.side*PI/2
 const backing=group(root)
 oval(backing,ink,0,0,0,.405,.405,.055)
 oval(backing,red,0,0,.029,.37,.37,.066)
 hoop(backing,0xffe16a,.344,.019,0,0,.073)
 merge(backing)
 const gong=group(root,0,0,.088),brass=0xffb619
 oval(gong,brass,0,.035,.14,.215,.214,.213)
 mesh(gong,new T.CylinderGeometry(.21,.259,.145,22),brass,0,-.052,.14)
 hoop(gong,0xffde57,.257,.032,0,-.116,.14).rotation.x=PI/2
 oval(gong,0x8e291b,0,-.176,.135,.067)
 hoop(gong,brass,.062,.026,0,.264,.14)
 merge(gong)
 const label=mesh(root,new T.PlaneGeometry(.617,.276),new T.MeshBasicMaterial({map:badge('RING',true),transparent:true}),0,-.497,.105)
 const wave=hoop(root,flat(0xffdd50),.42,.017,0,0,.078)
 return {root,gong,label,wave}
}
function pad(p){
 const root=group(p),floor=group(root)
 for(const [r,s,c] of [[.361,.032,ink],[.355,.022,gold],[.289,.011,ice]]){
  const a=hoop(floor,c,r,s,0,.029,0);a.rotation.x=PI/2
 }
 mesh(floor,new T.CylinderGeometry(.335,.365,.021,26),0x15657c,0,.015,0)
 merge(floor)
 const caret=group(root)
 for(let s of [-1,1]){
  box(caret,ink,.166,.083,.064,s*.056,.006,.003).rotation.z=s*.64
  box(caret,gold,.151,.049,.019,s*.056,.009,.041).rotation.z=s*.64
 }
 merge(caret)
 const light=mesh(root,new T.CylinderGeometry(.392,.298,.61,20,1,true),new T.MeshBasicMaterial({color:0x66ffea,transparent:true,opacity:.105,depthWrite:false}),0,.336,0)
 return {root,floor,caret,light}
}
function setSpeech(root,text){
 const spr=new T.Sprite(new T.SpriteMaterial({map:badge(text),transparent:true,depthWrite:false}))
 add(root,spr)
 return spr
}
export function schoolEffects(g){
 const root=group(g.scene),fixtures=bells.map(b=>schoolBell(root,b))
 const pads=[pad(root),pad(root)]
 const choices=group(root)
 const jets=[airplane(choices,0),airplane(choices,1)]
 const soap=[group(choices),group(choices)],pet=fish(soap[0])
 bubble(soap[0],.398);bubble(soap[1],.237)
 const baked=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const balls=[1,7].map(id=>{
  const o=group(choices),shape=g.models[id],r=shape.boundingBox.max.y*.5
  const s=mesh(o,shape,baked,0,-.307,0);s.scale.setScalar(.307/r)
  return o
 })
 const shapes=[jets,soap,balls]
 const shell=bubble(root,1),sparks=[],stream=[]
 const bits=new T.BoxGeometry(.061,.083,.017)
 for(let i=0;i<12;i++)sparks.push(mesh(root,bits,flat([gold,0xff5154,mint,0xffffff][i%4])))
 for(let i=0;i<7;i++)stream.push(oval(root,flat(i%2?0xff8733:gold),0,0,0,.05))
 const halo=group(root)
 for(let i=0;i<4;i++)box(halo,i%2?ice:gold,.036,.073,.26,.135*(i-1.5),0,0)
 merge(halo)
 const team=group(root),hat=group(team),foam=group(team),ref=group(team)
 const planePack=[0,1,0,1].map(v=>airplane(team,v))
 // Folded paper captain's hat fitted from the animated eyes.
 for(const s of [-1,1]){
  wedge(hat,ice,[-.267,0,.11*s],[.267,0,.11*s],[0,.292,0])
  wedge(hat,0x559aea,[-.267,0,.11*s],[-.267,0,-.11*s],[0,.292,0])
 }
 box(hat,0x1857ae,.522,.086,.238,0,.013,0)
 box(hat,gold,.458,.022,.247,0,.031,0)
 oval(hat,0xff6730,0,.013,.131,.049,.049,.017)
 merge(hat)
 for(let j=0;j<25;j++){
  const u=(j%9-4)/4,r=.037+.017*(j%4)/3
  oval(foam,[0xe7ffff,0xb1e6ff,0xfafaff,0xd0f5ff][j%4],u*.117,-.103-.111*(1-u*u)*(j/25),.043-.056*u*u+.018*sin(j*5),r)
 }
 merge(foam)
 const bubbles=Array.from({length:6},()=>bubble(team,.061))
 box(ref,red,.355,.078,.341,0,.018,0)
 box(ref,ice,.354,.025,.348,0,.047,0)
 oval(ref,red,0,-.007,.158,.196,.023,.17)
 merge(ref)
 const ears=group(team)
 for(const i of [-1,1]){
  const ear=mesh(ears,new T.ConeGeometry(.112,.191,4),0xff781e,i*.132,.203,-.128)
  ear.rotation.set(0,.785,-i*.29)
  mesh(ears,new T.ConeGeometry(.077,.124,4),0xff93a9,i*.14,.207,-.067).rotation.copy(ear.rotation)
  for(let j=0;j<3;j++)box(ears,ice,.162,.009,.012,i*.142,-.09-.028*j,.039).rotation.z=(.175-.162*j)*i
 }
 oval(ears,0xff6d85,0,-.068,.089,.033,.022,.017)
 merge(ears)
 const lines={
  plane:['Did I order a hat?','My homework flies!'],
  bubble:['Is that my beard?','I just shaved!'],
  sport:['No running! Oh…','Where’s my whistle?'],
  bell:['Am I late?!','Who rang that?']
 }
 const speech=setSpeech(team,'Am I late?!')
 const captions=new Map(),anchor=new T.Vector3()
 let previous=null,turn=0
 const reaction=document.getElementById('reaction'),voice=document.getElementById('voice'),portrait=document.getElementById('portrait')
 let caption=false
 // Project the speech after culling. Only one version should be visible.
 // The compact cut-in uses a pre-rendered portrait, never a second live camera.
 g.scene.onBeforeRender=()=>{
  if(window.director)return
  if(!root.visible||!team.visible||!caption){
   reaction.hidden=true;return
  }
  const s=speech.position,c=g.cam.position
  const d=c.distanceTo(s),size=innerHeight*speech.scale.x/(2*d*Math.tan(g.cam.fov*PI/360))
  const u=anchor.copy(s).project(g.cam)
  const top=(1-u.y)*innerHeight*.5
  const fits=g.actor.visible&&size>=183&&top>110+size*.14&&top<innerHeight*.72&&
   Math.abs(u.x)*innerWidth+size<innerWidth*.89&&u.z<1&&u.z>0&&g.ray(c.x,c.y,c.z,s.x,s.y,s.z)
  speech.visible=fits
  if(reaction.hidden!==fits)reaction.hidden=fits
 }
 const trail=[],hot=[]
 function propEffects(h,p,time,visible){
  shell.visible=!!h.shield&&visible&&!p.locked
  if(shell.visible){
   const r=max(.38,p.height*.59+.07)
   shell.position.set(p.x,p.y+max(r*.76,p.height*.5),p.z)
   shell.scale.setScalar(r*(1+.038*sin(time*6)))
  }
  const run=h.sprint>0&&visible&&!p.locked&&p.moving
  if(!run)trail.length=0
  else{
   const foot=[p.x,p.y+.082,p.z]
   if(!trail.length||Math.hypot(p.x-trail[0][0],p.z-trail[0][2])>.074)trail.unshift(foot)
   if(trail.length>8)trail.pop()
  }
  halo.visible=h.sprint>0&&visible&&!p.locked
  if(halo.visible){
   halo.position.set(p.x,p.y+.042,p.z)
   halo.rotation.y=time*4
  }
  stream.forEach((s,i)=>{
   s.visible=run&&i+1<trail.length&&(!g.light||i<4)
   if(s.visible){
    const [x,y,z]=trail[i+1],v=1-i*.12
    s.position.set(x+.105*sin(i*4),y+.065*abs(cos(time*10+i)),z+.082*cos(i*4));s.scale.setScalar(.066*v)
   }
  })
 }
 function performer(h,p){
  team.visible=h.phase==='stunt'
  if(!team.visible){previous=null;return}
  const a=h.time,k=h.gag,eye=g.eyes(),b=ground(h.x,h.z)
  if(previous!==h.serial){
   turn++;previous=h.serial
   const s=k==='miso'?h.bell.line:lines[k][turn%2]
   voice.textContent=s;portrait.hidden=k==='miso';if(!portrait.hidden)portrait.src=faces[k]
   if(!captions.has(s))captions.set(s,badge(s))
   speech.material.map=captions.get(s)
  }
  const height=eye.y-b
  // Eye separation defines the head direction in both levels of detail.
  const sx=sin(eye.h),cz=cos(eye.h)
  const start=cap((a-.35)*4),end=cap((h.limit-a)*3.6)
  ears.visible=k==='miso'
  if(ears.visible){
   ears.position.set(eye.x,eye.y,eye.z);ears.rotation.y=eye.h
   ears.scale.setScalar(end*cap(a*3.3)*(1+.042*sin(a*8)))
  }
  hat.visible=k==='plane'&&a>.65
  if(hat.visible){
   hat.position.set(eye.x-.119*sx,eye.y+.155+.73*(1-cap((a-.65)*1.67))**2,eye.z-.119*cz)
   hat.rotation.set(.046,eye.h,-.115+.064*sin(a*6),'YXZ');hat.scale.setScalar(end)
  }
  planePack.forEach((o,i)=>{
   o.visible=k==='plane'&&(!g.light||i<2)
   if(!o.visible)return
   const u=a*3.45+i*PI*.5,scale=cap((a-.3)*3)*end
   o.position.set(h.x+.687*cos(u),b+1.06+.285*i+.12*sin(u*2.1+i),h.z-.687*sin(u))
   o.rotation.set(.53,u+PI/2,.08+.15*cos(u*2.1),'YXZ')
   o.scale.setScalar(.43*scale)
  })
  ref.visible=k==='sport'
  if(ref.visible){
   ref.position.set(eye.x-.111*sx,eye.y+.128,eye.z-.111*cz)
   ref.rotation.set(-.05,eye.h,.08,'YXZ');ref.scale.setScalar(cap(a*6)*end)
  }
  foam.visible=k==='bubble'
  if(foam.visible){
   foam.position.set(eye.x,eye.y,eye.z);foam.rotation.y=eye.h;foam.scale.setScalar(cap(a*5)*end)
  }
  bubbles.forEach((o,i)=>{
   o.visible=k==='bubble'&&(!g.light||i<3)
   if(!o.visible)return
   const u=(a*.52+i*.37)%1,r=sin(u*PI)*(.046+.034*(i%3))*end
   o.position.set(eye.x+.35*cos(i*2.47+a),eye.y-.22+.87*u,eye.z+.35*sin(i*2.47+a));o.scale.setScalar(r)
  })
  caption=speech.visible=a>(k==='bell'?.45:.29)&&end>.13
  if(speech.visible){
   const s=min(1.91,1.37+Math.hypot(p.x-h.x,p.z-h.z)*.081)*start*end
   speech.position.set(h.x,b+max(2.13,height+(k==='plane'?.795:.59))+.032*sin(a*6),h.z)
   speech.scale.set(s,s*.247,1)
  }
 }
 function show(r,h,p,yaw,playerVisible=true){
  root.visible=!!h
  if(!h){trail.length=hot.length=0;return}
  const t=h.age,q=h.frozen||p.locked||h.occupied?null:r.offer
  hot.length=0
  fixtures.forEach(({root,gong,wave,label},i)=>{
   const b=bells[i],age=26-r.cool[i]
   root.visible=Math.hypot(p.x-b.x,p.z-b.z)<12
   if(!root.visible)return
   const ringing=age<1.86
   gong.rotation.z=ringing?.46*sin(age*25)*cap(2-age):.093*sin(t*3+i)
   gong.children[0].material.color.set(r.cool[i]&&!ringing?0x827b77:0xffffff)
   label.visible=!r.cool[i]
   wave.visible=ringing||!r.cool[i]
   wave.scale.setScalar(ringing?1+1.15*(age*2.35%1):1+.049*sin(t*6))
  })
  for(const rows of shapes)for(const o of rows)o.visible=false
  pads.forEach(({root,caret,light,floor},i)=>{
   root.visible=!!q
   if(!q)return
   const s=q.spots[i],v=i===0?q.left:1-q.left,o=shapes[q.type][v]
   const jolt=q.wrong===i&&q.shake>0,phase=q.age*3.57+i*.41
   const size=min(1,cap(q.age*5.5),cap(q.leftTime*3.6))
   const y=s.y+.654+.049*sin(phase)+(q.type===2?.137*abs(sin(phase))-.082:0)
   const x=s.x+(jolt?.079*q.shake*sin(q.shake*45):0)
   o.visible=true;o.position.set(x,y,s.z);o.scale.setScalar(size)
   o.rotation.set(0,-yaw,0,'YXZ')
   if(q.type===0){
    o.rotation.x=1.01+.102*cos(phase);o.rotation.z=.24+.07*sin(phase);o.scale.setScalar(size*.917)
   }
   if(q.type===1)pet.rotation.z=.146*cos(phase)
   if(q.type===2)o.rotation.y+=q.age*.98
   root.position.set(s.x,s.y+.011,s.z);root.scale.setScalar(size)
   caret.position.y=y-s.y+(q.type===1&&!v?.537:q.type===0?.446:.46)+.031*sin(phase*2)
   caret.rotation.y=-yaw
   floor.children[0].material.color.set(jolt?0xfb442d:0xffffff)
   light.visible=!g.light
   hot.push({id:i,at:[x,y,s.z],radius:q.type===0?.429:q.type===1&&v?.256:.34})
  })
  const f=r.fx
  // The selected plane banks upward to join the flock. A distant takeoff
  // stays local if there is no unobstructed line across this room.
  if(f&&f.type===0&&f.age<.71){
   const u=cap(f.age/.71),jet=jets[f.variant]
   if(!f.dest){
    const y=ground(h.x,h.z)+2.13
    const local=zone(h.x,h.z)===zone(f.x,f.z)&&Math.hypot(h.x-f.x,h.z-f.z)<7.5&&g.ray(f.x,f.y+.67,f.z,h.x,y,h.z)
    f.dest=local?[h.x,y,h.z]:[f.x,f.y+2.72,f.z]
   }
   const [x,y,z]=f.dest
   jet.visible=true
   jet.position.set(f.x+(x-f.x)*u,f.y+.67+(y-f.y-.67)*u+.5*sin(u*PI),f.z+(z-f.z)*u)
   jet.rotation.set(.91-.57*u,Math.atan2(f.z-z,x-f.x),.46+.73*u,'YXZ')
   jet.scale.setScalar(.89*(1-u*u))
  }
  if(f&&f.type===2&&f.age<.65){
   const u=f.age/.65,o=balls[f.variant]
   o.visible=true
   o.position.set(f.x+(p.x-f.x)*u,f.y+.64+u*(1-u)*3.1-.46*u,f.z+(p.z-f.z)*u)
   o.rotation.set(u*6,t*1.05,0)
   o.scale.setScalar(1-u)
  }
  sparks.forEach((o,i)=>{
   o.visible=!!f&&f.age<.79&&(!g.light||i<6)
   if(!o.visible)return
   const u=f.age/.79
   o.position.set(f.x+.77*cos(i*2.4)*u,f.y+.66+u*(1-u)*(2.45+i%4)-u*.43,f.z+.77*sin(i*2.4)*u)
   o.rotation.set(i+u*6,u*4,i*6);o.scale.setScalar(1-u*u)
  })
  propEffects(h,p,t,playerVisible&&!h.frozen)
  performer(h,p)
 }
 function sight(target){
  const c=g.cam.position
  return g.ray(c.x,c.y,c.z,...target.at)
 }
 function visible(s,lax=false){
  const q=g.project(s)
  return q.z<1&&q.z>0&&abs(q.x)<(lax?.97:.79)&&q.y<(lax?.82:.425)&&q.y>(lax?-.85:-.52)&&sight(s)
 }
 function nearest(list,u,v){
  let best=Infinity,choice=-1
  for(const o of list){
   const pt=g.project(o)
   if(pt.z>1||pt.z<0||abs(pt.x)>1||abs(pt.y)>1)continue
   const d=Math.hypot((pt.x-u)*innerWidth/2,(pt.y-v)*innerHeight/2)
   const z=anchor.fromArray(o.at).distanceTo(g.cam.position)
   const width=(o.radius||.55)*innerHeight/(2*z*Math.tan(g.cam.fov*PI/360))
   if(d<max(26,width+8)&&d<best&&sight(o)){choice=o.id;best=d}
  }
  return choice
 }
 return {show,hot,visible,sight,nearest,fixtures,team,speech}
}
export {group,mesh,oval,box,hoop,merge,wedge,lit,flat}
