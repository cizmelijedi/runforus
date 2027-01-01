import {headlamp} from './night.js'
import * as T from './vendor/three.module.min.js'
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js'
import {makeSeeker} from './seeker.mjs'
import {extract} from './player.js'
import {buildSight,buildPaths} from './paths.js'
import {signals} from './signals.js'
import {route} from './patrol.js'
import {ground as elevation,zone,doors} from './plan.js'
import {makeArt,makeSigns} from './art.js'
import {build,W,D,H} from './room.js'
const v=new T.Vector3(),v2=new T.Vector3()
export const offline=!!INLINE
const decode=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let j=0;j<s.length;j++)u[j]=s.charCodeAt(j);return u}
async function data(path,raw){
 if(raw)return decode(raw)
 const r=await fetch(path);if(!r.ok)throw Error('Loading '+path+' failed');return new Uint8Array(await r.arrayBuffer())
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function ease(t){let k=clamp(t);return k*k*(3-2*k)}
function shadow(scene,w,h,opacity){
 let c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),d=g.createRadialGradient(48,48,0,48,48,48)
 d.addColorStop(0,'rgba(42,22,28,.9)');d.addColorStop(.51,'rgba(49,27,36,.5)');d.addColorStop(1,'rgba(63,35,43,0)')
 g.fillStyle=d;g.fillRect(0,0,96,96)
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity,depthWrite:false}));m.rotation.x=-Math.PI/2;scene.add(m);return m
}
function dust(scene){
 let p=[],seed=3
 for(let i=0;i<430;i++){seed=seed*16807%2147483647;p.push(-4.71+seed%550/100,(i*247%319)*.01+.21,(i*541%1010)*.01-4.87)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const pts=new T.Points(geo,new T.PointsMaterial({size:.010,color:0xfff4bb,opacity:.215,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 scene.add(pts);return pts
}
const PI=Math.PI,half=PI/2
export async function world(canvas,light){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.027,68)
 const r=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:!!window.film})
 scene.background=new T.Color(0x79d5ff);scene.fog=new T.FogExp2(0xfff3e4,.015)
 const hemi=new T.HemisphereLight(0xfff8f1,0xffdaaf,1.41);scene.add(hemi)
 for(let [col,k,x,y,z] of [[0xffefcb,2.26,-4,4,2.45],[0xd9efff,.89,3.6,3,3],[0xffe8b1,1.93,1,3,-4.5]]){
  const l=new T.DirectionalLight(col,k);l.position.set(x,y,z);scene.add(l)
 }
 const colors=data('room.rgb',BAKED),texture=new T.TextureLoader().loadAsync(FLOOR?'data:image/webp;base64,'+FLOOR:'floor.webp')
 const modelFiles=[BIG,SMALL],loaded=[]
 async function loadModel(k){
  if(loaded[k])return loaded[k]
  const raw=await data('Mr-Saymaz'+(k?'-Light':'')+'.glb',modelFiles[k])
  const gltf=await new GLTFLoader().parseAsync(raw.buffer,'')
  const x=makeSeeker(T,gltf);x.object.getObjectByName('Mr_Saymaz').frustumCulled=false
  return loaded[k]=x
 }
 const who=loadModel(light)
 const {V,I,maps,far:distal,solid,parts,cards,targets,copies}=build(false, (await colors).length/3)
 const rgb=await colors
 if(rgb.length!==V.length)throw Error('Mismatched lighting')
 const lut=Array.from({length:256},(_,i)=>new T.Color(i/255,i/255,i/255).convertSRGBToLinear().r)
 let cols=new Float32Array(rgb.length)
 for(let i=0;i<rgb.length;i++)cols[i]=lut[rgb[i]]
 const models=extract(V,I,cols,targets,copies)
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const room=[],base=new T.BufferAttribute(V,3),c=new T.BufferAttribute(cols,3)
 // Batch by zone. Shared buffers keep the same vertex and lighting data for all zones.
 let first=0
 const staticFrustum=new T.Frustum(),vp=new T.Matrix4()
 for(const part of parts){
  const buckets=new Map()
  for(let i=part.from;i<part.to;i+=3){
   const at=I[i]*3
   const id=part.name==='Horizon'?Math.floor((V[at]+5)/22)+'/'+Math.floor((V[at+2]+6)/22):part.name==='Shell'?(V[at+1]>3.746?'ceiling':Math.abs(V[at])>4.55?(V[at]>0?'east':'west'):(V[at+2]>0?'south':'north')):(V[at]>3.21&&V[at]<4.9?'westTrim':V[at]>10.3&&V[at]<12.05?'eastTrim':Math.floor((V[at]+5)/4.94))+'/'+Math.floor((V[at+2]+6)/5.62)
   if(!buckets.has(id))buckets.set(id,{id,ids:[],ix:[],bounds:new T.Box3()})
   const b=buckets.get(id);b.ids.push(i)
   for(let k=0;k<3;k++){let a=I[i+k];b.ix.push(a);b.bounds.expandByPoint(v.fromArray(V,3*a))}
  }
  for(const b of buckets.values()){
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',base);geo.setAttribute('color',c);geo.setIndex(b.ix)
   geo.boundingBox=b.bounds;geo.boundingSphere=b.bounds.getBoundingSphere(new T.Sphere())
   function simplify(map){
   let coarse=[],ids=[]
   for(let j=0;j<b.ix.length;j+=3){
    const a=map[b.ix[j]],k=map[b.ix[j+1]],l=map[b.ix[j+2]]
    if(a!==k&&k!==l&&l!==a){coarse.push(a,k,l);ids.push(b.ids[j/3])}
   }
   const mobile=new T.BufferGeometry()
   mobile.setAttribute('position',base);mobile.setAttribute('color',c);mobile.setIndex(coarse)
   mobile.boundingBox=geo.boundingBox;mobile.boundingSphere=geo.boundingSphere
   return [mobile,Uint32Array.from(ids)]
   }
   const m=new T.Mesh(geo,mat);m.userData.area=part.name==='Lab'?1:part.name==='Library'?2:part.name==='Studio'?3:part.name==='Hall'?4:part.name==='Garden'?5:part.name==='Court'?7:part.name==='Thresholds'?-1:part.name==='Horizon'?-2:0
   m.userData.faces=Uint32Array.from(b.ids);m.userData.full=[geo,m.userData.faces];m.userData.lite=simplify(maps);m.userData.far=simplify(distal);m.userData.id=b.id;room.push(m)
  }
 }
 // Each area has one GPU draw, with the individual buckets retained for culling and picking.
 const batches=[]
 for(let area=-2;area<=7;area++){
  const meshes=room.filter(m=>m.userData.area===area)
  if(!meshes.length)continue
  const length=meshes.reduce((sum,m)=>sum+m.geometry.index.count,0)
  const index=new T.BufferAttribute(new Uint32Array(length),1).setUsage(T.DynamicDrawUsage)
  const geo=new T.BufferGeometry();geo.setAttribute('position',base);geo.setAttribute('color',c);geo.setIndex(index)
  const batch=new T.Mesh(geo,mat);batch.frustumCulled=false;scene.add(batch)
  batches.push({batch,index,meshes})
 }
 function refreshBatches(){
  for(const {batch,index,meshes} of batches){
   let changed=false
   for(const m of meshes){
    const which=m.visible?m.geometry:null
    if(m.userData.prev!==which){m.userData.prev=which;changed=true}
   }
   if(!changed)continue
   let end=0
   for(const m of meshes)if(m.visible){
    const ix=m.geometry.index;index.array.set(ix.array,end);end+=ix.count
   }
   batch.visible=end!==0;batch.geometry.setDrawRange(0,end)
   if(end){
    index.clearUpdateRanges();index.addUpdateRange(0,end);index.needsUpdate=true
   }
  }
 }
 const art=makeArt(cards.filter(c=>c.id[0]!=='@')),signs=makeSigns(cards.filter(c=>c.id[0]==='@'))
 scene.add(art,signs)
 const floor=await texture;floor.colorSpace=T.SRGBColorSpace;floor.anisotropy=4
 const tile=new T.Mesh(new T.PlaneGeometry(W*2,D*2),new T.MeshBasicMaterial({map:floor}));tile.rotation.x=-half;scene.add(tile)
 const particles=dust(scene)
 let actor=await who,foot=[shadow(scene,.31,.474,.69),shadow(scene,.31,.474,.69)],shade=shadow(scene,1.33,.657,.38),ground=shadow(scene,1.09,.88,.39)
 let n=0,time=0,clock=0,react=0,request=0,current=light,hold=false
 scene.add(actor.object);actor.play('Think',0);actor.update(1.475);time=1.475
 const paths=buildPaths(solid),ray=buildSight(V,I,parts),paint=signals(scene)
 const night=headlamp(scene,[mat,tile.material,art.material,signs.material],ray)
 let driver=null,serial=-1,wanted='',clipTime=0
 const eye1=new T.Vector3(),eye2=new T.Vector3()
 function eyes(){
  const root=actor.object
  eye1.setFromMatrixPosition(root.getObjectByName('EyeL').matrixWorld)
  eye2.setFromMatrixPosition(root.getObjectByName('EyeR').matrixWorld)
  const h=Math.atan2(eye2.z-eye1.z,eye1.x-eye2.x)
  return {x:(eye1.x+eye2.x)*.5,y:(eye1.y+eye2.y)*.5,z:(eye1.z+eye2.z)*.5,h}
 }
 function setDriver(d){
  const previous=driver
  driver=d;serial=-1;react=0
  if(d)drive(0,true)
  else if(previous)setCue(0,.3)
 }
 function drive(dt,reset=false){
  if(reset||serial!==driver.serial||wanted!==driver.clip){
   wanted=driver.clip;serial=driver.serial;clipTime=0
   actor.play(wanted,reset?0:.155,'Idle',true)
  }
  const delta=dt*driver.rate
  clipTime+=delta;actor.update(delta||.0001);arrange()
 }
 const sec={SuspiciousBrow:2.48,MoustacheStroke:3.6,DoubleTake:1.8,VictoryLaugh:2.68,FalseAccusation:3.56,Surrender:2.84}
 function reaction(name){
  if(driver||react>.01)return false
  hold=false;react=sec[name]||1.8;actor.play(name,.176,'Idle',true);return true
 }
 function arrange(){
  const [length,clip,z1,z2,angle,turn,x1,x2]=route[n],u=clamp(time/length)
  const root=actor.object
  if(driver)root.position.set(driver.x,0,driver.z);else root.position.set(x1+(x2-x1)*u,0,z1+(z2-z1)*u);const height=elevation(root.position.x,root.position.z);root.position.y=height;root.rotation.y=driver?driver.h:angle+(turn-angle)*ease(u)
  root.updateMatrixWorld(true)
  shade.position.set(root.position.x+.244,height+.004,root.position.z+.1);shade.rotation.z=-.36
  ground.position.set(root.position.x,height+.002,root.position.z)
  for(let j=0;j<2;j++){
   const f=root.getObjectByName(j?'FootR':'FootL')
   f.localToWorld(v.set(0,-.082,.068))
   foot[j].position.set(v.x,height+.005,v.z);foot[j].rotation.z=-root.rotation.y
   foot[j].material.opacity=.74*clamp(1-4*(v.y-height))
  }
 }
 function tick(dt,listener=cam.position){
  clock+=dt
  particles.position.y=.116*Math.sin(clock*.416);particles.position.x=.137*Math.sin(clock*.519);particles.rotation.y=.031*Math.cos(clock*.295)
  if(driver){drive(dt);return}
  if(react>0){
   react-=dt
   if(react<=0){
    if(route[n][2]===route[n][3]&&route[n][6]===route[n][7]&&route[n][4]===route[n][5]){n=(n+1)%route.length;time=0}
    actor.play(route[n][1],.18,'Idle',true)
   }
  }else{
   const trip=route[n],dx=trip[7]-trip[6],dz=trip[3]-trip[2],l=Math.hypot(dx,dz)
   if(!window.film&&l>0){
    const a=listener.x-actor.object.position.x,b=listener.z-actor.object.position.z,gap=(a*dx+b*dz)/l
    let stop=gap>0&&gap<1.11&&Math.abs(a*dz-b*dx)/l<.52
    if(stop!==hold){hold=stop;actor.play(hold?'SuspiciousBrow':trip[1],.17,'Idle',true)}
    if(hold){actor.update(dt);arrange();return}
   }
   time+=dt
   if(time>=route[n][0]){time-=route[n][0];n=(n+1)%route.length;hold=false;actor.play(route[n][1],.16)}
  }
  actor.update(dt);arrange()
 }
 function setCue(i,t){
  n=i;time=t;react=0;hold=false;actor.play(route[i][1],0,'Idle',true);actor.update(t||.0001);arrange()
 }
 async function detail(k){
  const id=++request
  if(k!==current){
   const other=await loadModel(k);if(id!==request)return
   scene.remove(actor.object);actor=other;current=k;scene.add(actor.object)
   if(driver){const progress=clipTime;drive(0,true);actor.update(progress);clipTime=progress;arrange()}else setCue(n,time)
  }
  for(const mesh of room){
   const variant=k?mesh.userData.lite:mesh.userData.full
   mesh.geometry=variant[0];mesh.userData.faces=variant[1]
  }
  particles.visible=!k
 }
 const gate=(x,z,w,d,h=2.88)=>new T.Box3(new T.Vector3(x-w,-.17,z-d),new T.Vector3(x+w,h,z+d))
 const entries=doors.map((row,i)=>row.map(z=>gate(i%2?10.3:4.9,z,.19,1.071)))
 const gardenDoor=gate(-3.15,18.8,1.16,.21),stair=gate(7.6,18.8,2.26,.18,3.45)
 const slot=[gate(-4.02,6.6,.656,1.2,.86),gate(19.05,6.6,.656,1.2,.86)]
 const visible=b=>staticFrustum.intersectsBox(b)
 const roomInView=entries.map(gs=>()=>gs.some(visible))
 // Clip room batches against the horizontal interval visible through each doorway.
 function cone(t,lo,hi,dist,c,r,l,h){
  if(dist<.08)return true
  const a=(c-r-t)/dist,b=(c+r-t)/dist
  return hi>=t+Math.min(a*l,a*h)&&lo<=t+Math.max(b*l,b*h)
 }
 function through(i,b,x,z,here){
  if(i<0||i>=4||here===i)return true
  if(here<4&&i%2!==here%2&&!doors[here].some(center=>{
   const side=here%2?-1:1
   return cone(z,b.min.z,b.max.z,side*((here%2?10.3:4.9)-x),center,1.065,side*(b.min.x-x),side*(b.max.x-x))
  }))return false
  if(here>=5&&here<=7){
   // Exterior skins and the retaining wall hide rooms on either side of the stairs.
   if(i===2&&cone(x,b.min.x,b.max.x,z-18.8,-3.15,1.14,z-b.max.z,z-b.min.z))return true
   if(!cone(x,b.min.x,b.max.x,z-18.8,7.6,2.26,z-b.max.z,z-b.min.z))return false
  }
  if(here<4&&here%2===i%2&&cam.position.y>1.16&&Math.abs(z-6.6)<1.95)return false
  if((here<4||here>=8)&&here%2===i%2){
   const side=i<2?-1:1,plane=i<2?5.6:7.6
   return cone(x,b.min.x,b.max.x,side*(plane-z),i%2?19.05:-4.02,.635,side*(b.min.z-z),side*(b.max.z-z))
  }
  const side=i%2?1:-1,distance=side*((i%2?10.3:4.9)-x)
  return doors[i].some(center=>cone(z,b.min.z,b.max.z,distance,center,1.065,side*(b.min.x-x),side*(b.max.x-x)))
 }
 const personBounds=new T.Box3()
 function view(x,y,z,yaw,pitch,fov,focused=false){
  cam.fov=fov;cam.updateProjectionMatrix()
  cam.rotation.order='YXZ';cam.rotation.set(pitch,-yaw,0);cam.position.set(x,y,z)
  cam.updateMatrixWorld()
  staticFrustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const here=zone(x,z),out=here>=5&&here<=7,duct=here>=8
  const ramp=visible(gardenDoor),steps=visible(stair)
  const hall=here===4||here<4&&roomInView[here]()||out&&steps
  const draw=roomInView.map((test,i)=>here===i||hall&&test()||out&&i===2&&ramp||
   (duct&&i%2===here%2)||(here<4&&here%2===i%2&&visible(slot[i%2])))
  draw[6]=out;draw[4]=hall||duct
  draw[5]=draw[7]=out||hall&&steps||draw[2]&&ramp
  tile.visible=draw[0]
  for(const m of room){
   const a=m.userData.area
   const bb=m.geometry.boundingBox
   m.visible=(a<0||draw[a])&&visible(bb)&&through(a,bb,x,z,here)
   if(!m.visible)continue
   const dist=bb.distanceToPoint(cam.position)
   const away=a>=0&&a<4&&here!==a && (here>=4&&here<8||here%2!==a%2)
   const choice=current&&(dist>7.2||away&&dist>2.2)?m.userData.far:dist>9.8||current?m.userData.lite:m.userData.full
   m.geometry=choice[0];m.userData.faces=choice[1]
  }
  const a=actor.object.position
  personBounds.min.set(a.x-.72,a.y-.17,a.z-.72);personBounds.max.set(a.x+.72,a.y+2.4,a.z+.72)
  actor.object.visible=!focused&&!!draw[zone(a.x,a.z)]&&visible(personBounds)&&through(zone(a.x,a.z),personBounds,x,z,here)
  for(let m of [...foot,shade,ground])m.visible=actor.object.visible
  const eye=driver?eyes():null
  night(driver,eye,clock,current,actor.object.visible)
  paint(driver,eye,clock,actor.object.visible)
  refreshBatches();r.render(scene,cam)
 }
 function size(w,h,scale){
  cam.aspect=w/h;cam.updateProjectionMatrix();r.setPixelRatio(scale);r.setSize(w,h,false)
 }
 function hit(a,b,includePerson=true){
  const rc=new T.Raycaster()
  rc.setFromCamera({x:a,y:b},cam)
  const hits=rc.intersectObjects(room.filter(m=>m.visible),false)
  const h=hits[0];let idx=h?h.object.userData.faces[h.faceIndex]:-1
  let item=targets.find(t=>t.begin<=idx&&t.end>idx)||copies.find(t=>t.begin<=idx&&t.end>idx)
  const root=actor.object
  if(includePerson&&root.visible&&cam.position.distanceTo(root.position)>1.1){
   const mid=root.getObjectByName('Head').getWorldPosition(v)
   const d=rc.ray.intersectBox(new T.Box3(new T.Vector3(mid.x-.268,root.position.y,mid.z-.236),new T.Vector3(mid.x+.268,mid.y+.359,mid.z+.236)),v2)
   if(d&&cam.position.distanceTo(d)<(h?.distance||20))return {person:true,dist:cam.position.distanceTo(d)}
  }
  return {item,dist:h?.distance||70}
 }
 function project(t){const pt=v.fromArray(t.at).project(cam);return {x:pt.x,y:pt.y,z:pt.z}}
 function info(){return {calls:r.info.render.calls,tri:r.info.render.triangles,clip:actor.clip,actor:actor.object.position.toArray(),quality:current}}
 detail(light);arrange()
 return {get actor(){return actor.object},get light(){return current},setDriver,paths,eyes,ray,scene,cam,r,models,copies,tick,view,size,targets,solid,hit,project,info,setCue,detail,reaction}
}
