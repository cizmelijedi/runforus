import * as T from './vendor/three.module.min.js'
import {group,mesh,oval,box,hoop,merge,flat} from './recess-art.js'
import {rounded} from './machines.js'
import {zone,ground} from './plan.js'
import {perches} from './miso.js'
const {sin,cos,PI,abs,min,max}=Math
const gold=0xffba1a,mango=0xff8d1e,rust=0xb93810,rose=0xff737d,navy=0x10263f,milk=0xfff5d6,teal=0x00bcb0,red=0xf42545,blue=0x2361cf
const cap=x=>min(1,max(0,x)),ease=x=>cap(x)**2*(3-2*cap(x))
const block=(p,c,w,h,d,r,x,y,z)=>mesh(p,rounded(w,h,d,r),c,x,y,z)
const cone=(p,c,r,h,a,x,y,z,n=16)=>mesh(p,new T.CylinderGeometry(a,r,h,n),c,x,y,z)
function line(p,c,r,a,b){
 const d=new T.Vector3(...b).sub(new T.Vector3(...a))
 const m=cone(p,c,r,d.length(),r,...a,7)
 m.position.addScaledVector(d,.5)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
 return m
}
function emblem(p,c,x,y,z,r){
 oval(p,c,x,y-r*.17,z,r*.55,r*.42,r*.145)
 for(let i=-1;i<=1;i++)oval(p,c,x+i*r*.475,y+r*(.51-.18*abs(i)),z,r*.204,r*.241,r*.13).rotation.z=-.3*i
}
function kitty(p){
 const tail=group(p,.261,.134,-.13)
 for(let i=0;i<14;i++){
  const v=i/13
  oval(tail,i>10?milk:i%5<2?rust:mango,.184*sin(PI*v*.94),v*.546,-.03*v,.054)
 }
 merge(tail)
 const crate=group(p)
 block(crate,navy,.74,.33,.474,.046,0,.171,0)
 block(crate,teal,.756,.279,.49,.035,0,.181,0)
 block(crate,0x03566e,.795,.085,.542,.028,0,.317,0)
 block(crate,0x21d3bc,.792,.056,.548,.023,0,.341,0)
 for(const i of [-1,1]){
  block(crate,0xffab16,.057,.293,.505,.018,i*.261,.168,0)
  oval(crate,milk,i*.261,.239,.252,.016,.016,.011)
 }
 block(crate,navy,.295,.192,.056,.02,0,.154,.251)
 block(crate,gold,.271,.165,.042,.017,0,.154,.272)
 emblem(crate,navy,0,.149,.297,.094)
 merge(crate)
 const cat=group(p),head=group(cat,0,.64,.029)
 const body=group(cat)
 oval(body,mango,0,.384,0,.213,.208,.17)
 oval(body,milk,0,.388,.097,.154,.193,.098)
 oval(body,red,0,.463,.052,.192,.049,.161)
 oval(body,gold,0,.407,.231,.054)
 oval(body,navy,0,.395,.276,.013)
 merge(body)
 const eyes=group(head),ear=group(head)
 oval(head,mango,0,0,0,.324,.251,.236)
 oval(head,milk,0,-.075,.119,.244,.146,.116)
 for(let i=-1;i<=1;i++)oval(head,rust,i*.072,.178,.134,.021,i?.055:.079,.024).rotation.x=-.61
 for(const i of [-1,1]){
  const tip=cone(ear,mango,.139,.236,.026,i*.219,.207,.004,4);tip.rotation.z=-i*.39;tip.rotation.y=PI/4
  const inner=cone(ear,rose,.082,.145,.009,i*.231,.226,.063,4);inner.rotation.z=-i*.39;inner.rotation.y=PI/4
  oval(eyes,navy,i*.129,.014,.213,.057,.068,.032)
  oval(eyes,0xffffff,i*.129-.015,.036,.243,.017,.018,.009)
  oval(eyes,0x79ebe2,i*.129+.009,-.021,.239,.013,.008,.006)
  oval(head,0xff9491,i*.213,-.055,.18,.041,.022,.018)
  oval(head,milk,i*.053,-.071,.211,.069,.053,.045)
  for(let j=0;j<2;j++){
   line(head,0x7e321c,.005,[i*.19,-.1-j*.024,.194],[i*.358,-.082-j*.075,.202])
   oval(head,rust,i*.259,.068-.064*j,.135,.047,.015,.016).rotation.y=i*.81
  }
 }
 oval(head,navy,0,-.096,.225,.054,.048,.023)
 oval(head,rose,0,-.121,.238,.029,.017,.013)
 oval(head,0x79263a,0,-.041,.256,.033,.022,.018)
 merge(head);merge(eyes);merge(ear)
 const paws=[-1,1].map(i=>{
  const m=group(cat,i*.189,.351,.247)
  oval(m,milk,0,0,0,.08,.068,.08)
  emblem(m,rose,0,-.004,.074,.048);merge(m);return m
 })
 const shadow=oval(crate,0x282139,0,.009,0,.411,.01,.253)
 shadow.material.transparent=true;shadow.material.opacity=.47;shadow.material.depthWrite=false
 return (t,wave,win,shake,yaw)=>{
  const pop=win<0?0:sin(PI*cap(win/.81))
  cat.position.y=.012*sin(t*3.4)+pop*.076
  head.rotation.set(.038*cos(t*3.4)-pop*.22,.093*sin(t*2.1)+yaw,.09*sin(t*2.5)+shake*.176)
  tail.rotation.z=-.25+.31*sin(t*4.2)
  ear.rotation.x=.05*sin(t*5.1)
  eyes.scale.y=1-.965*max(0,cos(2.64*t))**104
  paws.forEach((m,i)=>{
   m.position.y=.361+(i?wave*.134:0)+pop*.146
   m.rotation.z=(i?1:-1)*(.176+pop*.5)+wave*.48*sin(t*13)
  })
 }
}
function toy(p,id,v,g){
 const a=group(p)
 if(id===0){
  if(!v){
   oval(a,red,0,.019,0,.269,.211,.253)
   oval(a,rust,0,-.079,.154,.28,.033,.248)
   oval(a,red,0,-.061,.157,.278,.031,.25)
   oval(a,gold,0,.226,0,.04,.027,.04)
   emblem(a,milk,0,.054,.255,.089)
  }else{
   cone(a,blue,.197,.383,.23,0,.041,0,28)
   cone(a,navy,.301,.049,.301,0,-.162,0,28)
   cone(a,gold,.208,.086,.214,0,-.084,0,28)
  }
 }else if(id===1){
  if(!v){
   for(const i of [-1,1])oval(a,red,i*.067,-.027,0,.178,.218,.195).rotation.z=-i*.17
   line(a,rust,.017,[0,.11,0],[.033,.267,.006])
   oval(a,0x51ac28,-.057,.219,0,.095,.042,.038).rotation.z=-.46
   oval(a,0xffdad2,-.116,.065,.174,.026,.05,.011).rotation.z=-.49
  }else{
   hoop(a,0xe07320,.192,.099)
   hoop(a,0xff5498,.193,.091,0,0,.033)
   for(let j=0;j<19;j++)box(a,[gold,teal,milk][j%3],.047,.017,.016,.193*cos(j*2.65),.193*sin(j*2.65),.123).rotation.z=j*.9
  }
 }else if(id===2){
  if(!v){
   oval(a,milk,0,0,0,.134,.275,.134)
   cone(a,red,.104,.151,.016,0,.234,0)
   hoop(a,navy,.066,.017,0,.041,.127)
   oval(a,teal,0,.04,.127,.063,.063,.015)
   for(const s of [-1,1])oval(a,red,s*.133,-.15,0,.045,.146,.046).rotation.z=s*.45
   cone(a,gold,.011,.156,.052,0,-.284,0)
  }else{
   oval(a,0x6930d1,0,0,0,.195)
   for(let j=0;j<3;j++)hoop(a,[gold,0xff7f54,0xffd966][j],.247+j*.034,.017).rotation.set(1.2,0,0)
   oval(a,0xcca3ff,-.027,.084,.158,.049,.021,.014)
  }
 }else if(id===3){
  if(!v){
   block(a,milk,.375,.443,.116,.014,.016,0,0)
   for(const s of [-1,1])block(a,blue,.397,.481,.026,.012,0,0,s*.073)
   block(a,0x283878,.067,.481,.164,.02,-.175,0,0)
   block(a,gold,.128,.12,.021,.008,.015,.056,.095).rotation.z=.785
   box(a,red,.066,.122,.017,.091,-.213,.02)
  }else{
   hoop(a,gold,.103,.04,0,.169,0)
   block(a,gold,.068,.348,.072,.018,0,-.089,0)
   for(let j=0;j<2;j++)box(a,gold,.119,.053,.071,.06,-.228+j*.089,0)
   box(a,0xeb7b18,.117,.033,.089,0,.019,0)
  }
 }else if(id===4){
  if(!v){
   cone(a,blue,.026,.346,.049,0,-.136,0)
   cone(a,gold,.065,.119,.077,0,.065,0)
   oval(a,0x752d28,0,.183,0,.084,.128,.079)
   oval(a,teal,0,.244,0,.079,.106,.079)
  }else{
   const shape=new T.Shape()
   shape.absellipse(0,0,.285,.226,0,PI*2,false,0)
   const hole=new T.Path();hole.absarc(.12,-.051,.068,0,PI*2,true);shape.holes.push(hole)
   mesh(a,new T.ExtrudeGeometry(shape,{depth:.032,bevelSize:.009,bevelThickness:.009,bevelSegments:1,curveSegments:12}),0xf8bc77)
   for(let j=0;j<5;j++)oval(a,[red,blue,gold,teal,0xad39e8][j],.201*cos(.51+j*.954),.153*sin(.51+j*.954),.048,.043,.042,.02)
  }
 }else{
  const model=g.models[v?7:1],r=model.boundingBox.max.y*.5
  const b=mesh(a,model,new T.MeshBasicMaterial({vertexColors:true}),0,-.256,0)
  b.scale.setScalar(.256/r)
 }
 merge(a);return a
}

// Only the current room gets a live cat. Toy models are built once, on first use.
export function catArt(g,trail){
 const root=group(g.scene),animate=kitty(root),toys=group(root),cache=[]
 const shelf=group(root)
 block(shelf,navy,.99,.095,.45,.026,0,-.051,.053)
 for(const i of [-1,1])line(shelf,gold,.028,[.311*i,-.305,-.105],[.311*i,-.081,.212])
 merge(shelf)
 const tracks=group(root)
 for(let i=0;i<4;i++){
  const x=(i%2?.14:-.14),z=1.91-i*.381
  for(let j=-1;j<=1;j++){
   oval(tracks,0x713d23,x+j*.072,0,z-.082+.034*abs(j),.031,.005,.039)
   oval(tracks,0xffbd30,x+j*.072,.003,z-.082+.034*abs(j),.024,.007,.03)
  }
  oval(tracks,0x713d23,x,0,z+.023,.083,.005,.067)
  oval(tracks,0xffbd30,x,.003,z+.023,.069,.007,.054)
 }
 merge(tracks)
 const glints=group(root)
 for(let i=0;i<5;i++){
  const a=i*1.59,r=i%2?.51:.45
  for(let j=0;j<2;j++)oval(glints,j?milk:gold,r*cos(a),.59+.446*sin(a),.04,j?.054:.019,j?.016:.067,.017)
 }
 merge(glints)
 const pads=[-1,1].map(s=>{
  const m=group(toys,s*.884,.155,.096)
  cone(m,navy,.277,.079,.338,0,-.042,0,30)
  cone(m,gold,.329,.046,.329,0,.006,0,30)
  cone(m,teal,.262,.029,.283,0,.039,0,30)
  merge(m);return m
 })
 const confetti=group(toys)
 for(let j=0;j<20;j++)box(confetti,[red,gold,teal,milk,rose][j%5],.039,.074,.028,1.13*cos(j*2.4),.74*sin(j*2.4),.08*cos(j*4)).rotation.z=j
 merge(confetti)
 const arc=group(toys,0,.436,0)
 for(let j=0;j<5;j++)mesh(arc,new T.TorusGeometry(.633+j*.067,.041,5,28,PI),[blue,teal,gold,mango,red][j])
 merge(arc)
 const ring=group(toys)
 hoop(ring,gold,.588,.018);hoop(ring,milk,.635,.008);ring.rotation.x=1.44
 merge(ring)
 const badge=group(root)
 for(let j=-1;j<=1;j++)cone(badge,gold,.085,j?.109:.165,0,.104*j,.928,0,6)
 block(badge,gold,.321,.048,.177,.014,0,.872,0)
 oval(badge,red,0,.901,.09,.027);merge(badge)
 let site,activeModels,master=false
 const set=(s)=>{
  root.visible=!!s
  if(site===s||!s)return
  site=s;root.position.set(s.x,s.y,s.z);root.rotation.y=s.r
  shelf.visible=s.id===0;tracks.position.y=ground(s.x,s.z)+.016-s.y
 }
 function show(p,t,all){
  const s=perches.find(s=>s.area===zone(p.x,p.z))
  set(s&&Math.hypot(s.x-p.x,s.z-p.z)<(g.light?8.8:11.8)?s:null)
  if(!root.visible)return
  master=all;badge.visible=all
  const done=!!(trail.done&1<<site.id)
  const yaw=Math.atan2(p.x-site.x,p.z-site.z)-site.r
  animate(t,done?0:max(0,sin(t*2.75)), -1,0,Math.atan2(sin(yaw),cos(yaw))*.32)
  toys.visible=false;glints.visible=!done;tracks.visible=!done
  glints.position.y=.05*sin(t*4);glints.rotation.y=.28*sin(t*3)
 }
 function pick(x,y){
  if(!site||!root.visible)return null
  const pt=g.project(site),d=Math.hypot((pt.x-x)*innerWidth*.5,(pt.y-y)*innerHeight*.5)
  const c=g.cam.position,dist=c.distanceTo(new T.Vector3(...site.at)),limit=innerHeight*.451/(2*dist*Math.tan(g.cam.fov*PI/360))
  if(pt.z<=0||pt.z>=1||Math.abs(pt.y)>1||Math.abs(pt.x)>1||d>max(limit,26)||!g.ray(c.x,c.y,c.z,...site.at))return null
  return site
 }
 function stage(){
  const {site:s,order,answer}=trail.active
  set(s)
  if(!activeModels||cache[s.id]!==activeModels){
   if(activeModels)for(const a of activeModels)a.visible=false
   activeModels=cache[s.id]??=[toy(toys,s.id,0,g),toy(toys,s.id,1,g)]
  }
  const t=trail.age,u=trail.win<0?-1:t-trail.win,bad=t-trail.wrong
  const bounce=sin(cap(u/.85)*PI),wobble=sin(25*bad)*max(0,1-bad*2)
  const spin=ease(u/.81)
  animate(t,.33,u,wobble,0)
  glints.visible=tracks.visible=false;badge.visible=master&&!(s.id===0&&u>0)
  toys.visible=true
  const pop=ease(t/.3)*(1+.065*sin(PI*cap(t/.46)))
  for(let i=0;i<2;i++){
   const j=order[i],item=activeModels[j],win=u>=0&&answer===j
   item.visible=true
   const dir=i?1:-1
   const k=pop*(u<0?1:win?1:1-ease(u/.324))
   pads[i].scale.setScalar(pop*(1-ease(u/.24)))
   item.scale.setScalar(k);item.rotation.set(.105, .235*sin(t*1.8+i), (s.id===4&&!j?.47:s.id===2?(j?-.46:.33):s.id===3?.18:.02)+.058*cos(t*2))
   item.position.set(.884*dir+(i===trail.miss?.085*wobble:0),.545+.045*sin(3*t+i),.094)
   if(!win)continue
   const v=item.position
   item.rotation.y+=spin*PI*2
   switch(s.id){
    case 0:
     v.x*=1-spin;v.y+=.434*spin+.405*bounce;v.z+=.03*spin
     item.rotation.z+=spin*.15;item.scale.setScalar(1+.094*spin);break
    case 1:
     v.x*=1-spin;v.y+=.295*bounce;v.z+=.249*spin
     item.scale.setScalar(1-.99*ease((u-.58)/.49));break
    case 2:
     if(!j){v.x-=dir*spin*.29;v.y+=ease(u/1.43)*1.98;item.rotation.z+=spin*dir*.25}
     else {v.x=dir*.91*cos(3.31*u);v.z=.11+.52*sin(3.31*u);v.y+=.29*sin(3.31*u)}
     break
    case 3:
     v.x*=1-.37*spin;v.y+=spin*.156;item.rotation.z+=spin*dir*.48;item.scale.setScalar(1+.31*spin);break
    case 4:
     v.x=dir*.855*cos(PI*spin);v.y+=.636*bounce;v.z=.242
     item.rotation.z+=PI*2*spin;break
    case 5:
     v.x=dir*.884*cos(PI*cap(u/1.51));v.y=.328+.633*abs(sin(PI*u*1.42+.26))
     v.z=.1+.412*spin;item.rotation.x+=u*7;break
   }
  }
  arc.visible=s.id===4&&u>=0;arc.scale.setScalar(spin)
  ring.visible=(s.id===2||s.id===3)&&u>=0
  ring.position.y=.565+.119*sin(u*5);ring.rotation.z=u*4;ring.scale.setScalar(spin)
  confetti.visible=u>0
  if(confetti.visible){
   confetti.scale.setScalar(.26+ease(u/.71)*.839)
   confetti.position.y=.49+.413*sin(u*1.97);confetti.rotation.z=u*.68
  }
  const ratio=innerWidth/innerHeight,span=max(2.275,2.96/ratio),dist=2.015
  g.view(s.x+dist*sin(s.r),s.y+.858,s.z+dist*cos(s.r),-s.r,-.148,2*Math.atan(span/(2*dist))*180/PI,true)
 }
 root.visible=false
 return {show,pick,stage,hide(){root.visible=false},get current(){return root.visible?site:null}}
}
