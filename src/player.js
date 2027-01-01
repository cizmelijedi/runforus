import {costumes} from './styles.js'
import * as T from './vendor/three.module.min.js'
import {forms, surface} from './forms.js'
import {zone,ground,passable} from './plan.js'
const {sin,cos,PI,abs,min,max,exp}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const ease=u=>u*u*(3-2*u)
const lerp=(a,b,t)=>a+(b-a)*t
const angle=a=>Math.atan2(sin(a),cos(a))
const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
// Extract once, before batching the building. The player uses the same painted vertices as the scenery.
export function extract(V,I,colors,targets,copies){
 return forms.map(f=>{
  const o=f.src==='Book'?copies.find(t=>t.red&&t.w===.381):f.src==='Plant'?copies.find(t=>t.k===.893):targets[f.src]
  if(!o||o.name!==f.name)throw Error('Object missing '+f.name)
  const refs=new Map(),pos=[],col=[],ix=[]
  for(let i=o.begin;i<o.end;i++){
   const k=I[i]
   if(!refs.has(k)){
    refs.set(k,pos.length/3)
    for(let j=0;j<3;j++){
     pos.push(V[k*3+j]-o.at[j])
     col.push(min(1,colors[k*3+j]*1.097+.003))
    }
   }
   ix.push(refs.get(k))
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setIndex(ix)
  geo.rotateY(({Book:.024,'Pencil case':-1.044,Rocket:PI-.33,'Teddy bear':PI,Football:-PI/2})[f.name]||0)
  geo.computeBoundingBox()
  const b=geo.boundingBox
  const cx=f.name==='Plant'?0:(b.min.x+b.max.x)/2,cz=f.name==='Plant'?0:(b.min.z+b.max.z)/2
  geo.translate(-cx,-b.min.y,-cz)
  geo.computeBoundingBox()
  return geo
 })
}
function mesh(parent,geo,color,x=0,y=0,z=0){
 const o=new T.Mesh(geo,color.isMaterial?color:new T.MeshBasicMaterial({color}))
 o.position.set(x,y,z);parent.add(o);return o
}
function group(root){const g=new T.Group();root.add(g);return g}
const commonBall=new T.SphereGeometry(1,12,8)
function oval(g,c,x,y,z,w,h,d){
 const m=mesh(g,commonBall,c,x,y,z);m.scale.set(w,h,d);return m
}
function makeModel(geo,i){
 const f=forms[i],root=new T.Group(),body=group(root),face=group(body),feet=group(root)
 const size=geo.boundingBox.getSize(new T.Vector3())
 const hull=mesh(body,geo,mat,0,size.y*.5,0)
 hull.geometry=geo.clone().translate(0,-size.y*.5,0)
 if(f.face){
  const [y,z,k]=f.face
  face.position.set(0,y,z)
  for(let s of [-1,1]){
   let x=k*s*.838
   oval(face,0x173e45,x,0,0,k*.836,k*1.12,k*.59)
   oval(face,0xfffdef,x,0,.22*k,k*.745,k*.997,k*.577)
   oval(face,0x182f39,x+.091*k,.022*k,.694*k,k*.427,k*.676,k*.239)
   oval(face,0xffffff,x-.032*k,.339*k,.905*k,k*.137,k*.191,k*.105)
  }
 }
 if(f.step)for(let s of [-1,1]){
  let w=min(.069,f.r*.4)
  let foot=group(feet)
  foot.position.set(s*f.r*.475,0,.03)
  oval(foot,0x203840,0,f.step*.632,0,w*.87,f.step*.682,w*1.17)
  oval(foot,0xffb02e,0,f.step*.516,.009,w,f.step*.463,w*1.299)
 }
 return {root,body,face,hull,feet,f,size}
}
// A single small orthographic pass makes every inventory portrait with no extra downloads.
function portraits(renderer,models){
 const cell=168
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2.5,-2.5,.1,40)
 cam.position.z=10
 for(let i=0;i<models.length;i++){
  const a=models[i],p=group(scene),b=a.body.clone()
  p.position.set(i%4-1.5,2-Math.floor(i/4),0)
  p.add(b);p.rotation.order='XYZ';p.rotation.y=-.36
  p.rotation.x=a.f===forms[2]||a.f===forms[9]?.55:.194
  p.updateMatrixWorld(true)
  const box=new T.Box3().setFromObject(p,true),size=box.getSize(new T.Vector3()),offset=box.getCenter(new T.Vector3()).sub(p.position)
  const k=.798/max(size.y,size.x)
  p.scale.setScalar(k);p.position.addScaledVector(offset,-k)
 }
 // A shared transparent atlas keeps prop cutouts sharp on light and dark panels.
 const w=4*cell,h=5*cell,buffer=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace})
 const old=renderer.getRenderTarget(),clear=renderer.getClearAlpha()
 const pixels=new Uint8Array(w*h*4)
 renderer.setRenderTarget(buffer);renderer.setClearAlpha(0)
 renderer.render(scene,cam)
 renderer.readRenderTargetPixels(buffer,0,0,w,h,pixels)
 renderer.setRenderTarget(old);renderer.setClearAlpha(clear);buffer.dispose()
 const can=document.createElement('canvas');can.width=can.height=cell
 const ctx=can.getContext('2d'),im=ctx.createImageData(cell,cell)
 const urls=models.map((a,i)=>{
  for(let j=0;j<cell;j++){
   const start=((h-1-Math.floor(i/4)*cell-j)*w+i%4*cell)*4
   im.data.set(pixels.subarray(start,start+4*cell),j*4*cell)
  }
  ctx.putImageData(im,0,0)
  return can.toDataURL('image/webp',.89)
 })
 return urls
}
function smudge(){
 const can=document.createElement('canvas');can.width=can.height=96
 const c=can.getContext('2d'),gr=c.createRadialGradient(48,48,0,48,48,48)
 gr.addColorStop(0,'rgba(30,9,19,.76)');gr.addColorStop(.6,'rgba(38,20,28,.24)');gr.addColorStop(1,'rgba(30,9,19,0)')
 c.fillStyle=gr;c.fillRect(0,0,96,96)
 return new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:new T.CanvasTexture(can)})
}
const plane=new T.PlaneGeometry(1,1)
function band(root,c,inner,outer){
 let m=mesh(root,new T.RingGeometry(inner,outer,48),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,depthWrite:false}))
 m.rotation.x=-PI/2;return m
}
function star(){
 const p=new T.Shape()
 for(let j=0;j<10;j++){
  const a=j*Math.PI*.2,r=j%2?.513:1
  p[j?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)
 }
 return new T.ShapeGeometry(p)
}
const starGeo=star()
const floorPlan=passable([])
// Sweep a narrow camera boom backwards from the player. The camera can come forward
// under desks and in a vent without showing the other side of a wall.
function clearance(solid,x,y,z,a,b,c,d){
 let reach=d
 for(let m of solid){
  if(x+abs(a)*d<m[0]-.041||x-abs(a)*d>m[3]+.041||z+abs(c)*d<m[2]-.041||z-abs(c)*d>m[5]+.041)continue
  const ax=(m[0]-.037-x)/a,bx=(m[3]+.037-x)/a
  const ay=(m[1]-.048-y)/b,by=(m[4]+.048-y)/b
  const az=(m[2]-.037-z)/c,bz=(m[5]+.037-z)/c
  let lo=max(min(ax,bx),min(ay,by),min(az,bz)),hi=min(max(ax,bx),max(ay,by),max(az,bz))
  if(lo>=0&&hi>=lo&&lo<reach)reach=max(.02,lo-.031)
 }
 for(let f=.045;f<=reach+.049;f+=.055){
  let u=x+a*f,v=z+c*f,h=y+b*f-ground(u,v)
  if(h<.071||h>3.55&&v<18.8||!floorPlan(u,v,h<.606,.056)){reach=max(.025,f-.067);break}
 }
 return reach
}
export function makePlayer(g,collection){
 const root=group(g.scene),models=g.models.map(makeModel)
 const base=g.models.slice(),special=costumes(base),defaults=models.slice()
 const keys=Object.keys(special).map(Number),bonuses=keys.map(i=>makeModel(special[i],i))
 const atlas=portraits(g.r,models.concat(bonuses)),icons=atlas.slice(0,models.length),plain=icons.slice(),pictures=atlas.slice(models.length)
 const custom=Object.fromEntries(keys.map((id,j)=>[id,pictures[j]]))
 function dress(){
  for(const [j,id] of keys.entries()){
   const on=collection.wearing(id)
   g.models[id]=on?special[id]:base[id]
   models[id]=on?bonuses[j]:defaults[id]
   icons[id]=on?custom[id]:plain[id]
  }
  if(active!==-1&&unit!==models[active])select(active,true)
 }
 function display(id,rare=collection.wearing(id)){
  const m=rare?bonuses[keys.indexOf(id)]:defaults[id],p=new T.Group(),b=m.body.clone(),shoes=m.feet.clone()
  b.position.set(0,m.f.step||0,0);b.scale.setScalar(1);b.rotation.set(0,0,0)
  const h=b.children.find(a=>a.isMesh),face=b.children.find(a=>a.isGroup)
  if(h)h.quaternion.identity()
  if(face){face.visible=true;face.scale.setScalar(1)}
  shoes.visible=true
  shoes.children.forEach(a=>{a.scale.setScalar(1);a.position.y=0;a.position.z=.03})
  p.add(b,shoes)
  const size=new T.Box3().setFromObject(p,true).getSize(new T.Vector3())
  p.userData.dims=size
  return p
 }
 const ring=group(root),target=group(root),effects=group(root)
 const shade=mesh(root,plane,smudge());shade.rotation.x=-PI*.5
 const wave=band(effects,0xffe059,.897,1)
 const ping=band(target,0xffc441,.81,1),border=band(target,0xfffcea,.734,.808)
 const inner=band(ring,0xfffbde,.965,1),dash=band(ring,0xffc63b,.875,.957)
 const starMat=new T.MeshBasicMaterial({color:0xffc333,side:T.DoubleSide})
 const badge=mesh(target,starGeo,starMat);badge.scale.setScalar(.101)
 const sparks=[]
 for(let i=0;i<13;i++){
  const m=mesh(effects,starGeo,new T.MeshBasicMaterial({color:[0xffc52c,0x29e8ba,0xfffcdd,0xff7945][i%4],side:T.DoubleSide}))
  sparks.push(m)
 }
 let closeUp=false
 let manual=0,active=-1,unit,change=99,pulse=99,reach=0,power=0,cycle=0,heading=0,turn=0,slide=0,clock=0,prevX,prevZ,spin=new T.Quaternion(),air=null,hideLevel=0
 let x,y,z,playing=false,footY=0
 const axis=new T.Vector3(),dq=new T.Quaternion(),direction=new T.Vector3()
 function poof(){pulse=0}
 function select(id,quiet=false){
  if(unit)root.remove(unit.root)
  active=id;unit=models[id];root.add(unit.root)
  change=quiet?2:0;spin.identity();hideLevel=0
  if(!quiet)poof()
 }
 function reset(){
  reach=0;closeUp=false;air=null;change=99;pulse=99;power=0;hideLevel=0;prevX=undefined;slide=0
 }
 // The original floor position is retained during a perch. Releasing returns to that valid spot.
 function hop(to,back=false){
  air={to,back,t:0};turn=heading;manual=0
 }
 function camera(yaw,pitch,dt,aspect,peek){
  const f=unit.f,vent=zone(x,z)>=8||abs(z-6.6)<1.47&&(abs(x+4.02)<.67||abs(x-19.05)<.67)
  const low=vent
  const dh=low?min(.362,max(.157,unit.size.y*.59)):min(.87,max(.199,unit.size.y*.61))
  const focus=footY+dh
  const elev=clamp((low?.35:.489)-pitch,low?-.26:-.22,low?.321:1.19)
  const d=(low?.88:1.09)+unit.size.y*1.46+(f.ball?.186:0)+(aspect<.8?.14:0)
  let a=-sin(yaw)*cos(elev)||1e-6,b=sin(elev)||1e-6,c=cos(yaw)*cos(elev)||1e-6
  let distance=clearance(g.solid,x,focus,z,a,b,c,d)
  if(vent)distance=min(distance,.765)
  if(!reach||distance<reach)reach=distance
  else reach=lerp(reach,distance,1-exp(-8*dt))
  const cutoff=max(.27,f.r*1.75,f.h*.717)
  closeUp=reach<cutoff+(closeUp?.078:0)
  const close=peek||closeUp
  unit.root.visible=!close
  ring.visible=ring.visible&&!close;shade.visible=!close
  const fov=aspect<.88?77:aspect>2?63:67
  if(close)return [x,focus,z,yaw,clamp(pitch-.025,-1.05,1.04),fov+7]
  return [x+reach*a,focus+reach*b,z+reach*c,yaw,-elev+min(.225,.208*reach/d),fov+max(0,1-reach/d)*18]
 }
 function update(state,dt){
  const {id,px,pz,locked,spot,yaw}=state
  playing=state.playing;root.visible=playing
  if(!playing)return
  if(id!==active)select(id,prevX==null)
  clock+=dt;change+=dt;pulse+=dt
  const dx=prevX==null?0:px-prevX,dz=prevX==null?0:pz-prevZ
  const dist=Math.hypot(dx,dz),f=unit.f
  prevX=px;prevZ=pz
  const driving=dist>.00001&&dist<.55
  power=lerp(power,driving?1:0,1-exp(-16*dt))
  cycle+=dist*(f.ball?6.5:11.1)
  if(f.ball&&driving){
   axis.set(dz,0,-dx).normalize()
   spin.premultiply(dq.setFromAxisAngle(axis,dist/f.r)).normalize()
  }
  hideLevel=lerp(hideLevel,locked?1:0,1-exp(-16*dt))
  if(hideLevel>.995)hideLevel=1
  heading+=angle((-yaw+(driving?.183*(dx*cos(yaw)+dz*sin(yaw))/dist:0))-heading)*(prevX!==undefined&&clock>.05?1-exp(-15*dt):1)
  if(locked)heading=turn+manual
  let landing=locked?1:0,arch=0
  if(air){
   air.t+=dt
   const u=clamp(air.t/(air.to?.y?.59:.382))
   landing=air.back?1-ease(u):ease(u)
   const k=air.to?.y||0
   arch=(k?.185+k*.413:air.to?.057:0)*4*u*(1-u)
   if(u===1)air=null
  }
  const dest=air?.to||spot
  x=dest?lerp(px,dest.x,landing):px;z=dest?lerp(pz,dest.z,landing):pz
  const base=surface(px,pz),goal=dest?(dest.y||surface(dest.x,dest.z)):base
  if(dest?.y&&landing>.001)footY=lerp(base,goal,landing)+arch
  else footY=surface(x,z)+arch
  y=footY
  if(locked&&dest)heading=turn+angle(dest.angle-turn)*landing+manual
  let awake=1-hideLevel
  const {body,hull,face,feet}=unit
  unit.root.position.set(x,y,z);unit.root.rotation.y=heading
  const k=clamp(change/.388),pop=1+(1-k)*(-.74*cos(k*PI*2.93))
  const step=abs(sin(cycle))*power
  const lift=awake*((f.step||0)+.005*(1+sin(clock*3.1))+(f.ball?.018:.057)*step)
  unit.root.scale.setScalar(pop)
  body.position.y=lift
  body.rotation.z=awake*(.086*power*sin(cycle)+.025*sin(clock*2.87))+.127*sin(PI*k*2)*(1-k)
  body.scale.y=1+awake*.056*power*sin(cycle*2)
  if(f.ball)hull.quaternion.setFromAxisAngle(direction.set(0,1,0),-heading).multiply(spin)
  face.visible=awake>.044;face.scale.set(awake,awake*max(.073,1-Math.pow(max(0,cos(2.576*clock)),125)),awake)
  feet.visible=awake>.044
  feet.children.forEach((o,i)=>{
   o.scale.setScalar(awake);o.position.y=power*.061*max(0,sin(cycle+i*PI))
   o.position.z=.018+.062*power*cos(cycle+i*PI)
  })
  let radius=f.r
  shade.position.set(x,landing>.82&&dest?.y?goal+.002:surface(x,z)+.004,z)
  shade.scale.set(radius*3.51,radius*2.95,1)
  shade.material.opacity=1-.44*min(1,arch*4)
  const stairs=zone(x,z)===5||zone(x,z)===6
  ring.visible=!stairs&&!locked&&landing<.04
  ring.position.set(x,surface(x,z)+.009,z)
  ring.scale.setScalar((f.r+.129)*(1+.032*sin(clock*4.55)))
  inner.material.opacity=.83;dash.material.opacity=.89
  if(stairs){shade.material.opacity=0}
  const mark=state.mark
  target.visible=!!mark&&!locked
  if(target.visible){
   target.position.set(mark.x,(mark.y||surface(mark.x,mark.z))+.022,mark.z)
   const scale=(mark.y?.277:.381)*(1+.068*sin(clock*5.224))
   ping.scale.setScalar(scale);border.scale.setScalar(scale)
   badge.position.y=.201+.043*sin(clock*3.741)
   badge.rotation.set(-.187,-yaw,.119*sin(clock*4),'YXZ')
  }
  effects.visible=pulse<.571
  if(effects.visible){
   let u=clamp(pulse/.571)
   effects.position.set(x,footY+.019,z)
   wave.scale.setScalar((.23+.54*u)*(1+f.h*.395));wave.material.opacity=1-u
   for(let i=0;i<sparks.length;i++){
    let a=2.4*i,r=(.17+.443*u)*(1+.23*sin(i*3))
    const p=sparks[i]
    p.position.set(sin(a)*r,f.h*.352+(.23+.37*(1+sin(i)))*4*u*(1-u)+i%3*.028,cos(a)*r)
    p.rotation.set(.32,-yaw+u*3,a+u*3.6,'YXZ');p.scale.setScalar((.05+.034*cos(i))*sin(PI*u)**.52)
   }
  }
 }
 function enterYaw(yaw){heading=-yaw;turn=heading}
 function rotate(){manual+=PI/4}
 dress()
 return {resetBoom(){reach=0;closeUp=false},display,dress,plain,custom,root,get model(){return unit.root},update,icons,camera,reset,select,hop,rotate,poof,enterYaw,get busy(){return !!air},get pos(){return [x,y,z]},get current(){return active},get visible(){return unit?.root.visible}}
}

