import * as T from './vendor/three.module.min.js'
import {group,mesh,oval,box,merge,wedge} from './recess-art.js'
import {zone} from './plan.js'
const {sin,cos,PI,min,max,hypot}=Math
// Ambient details share the school camera and depth buffer. No independent loops.
export function schoolLife(g){
 const root=group(g.scene),inside=group(root),outside=group(root)
 const wheels=[]
 const colours=[0xff4558,0xffc432,0x16ccb5,0x428eff]
 for(let i=0;i<3;i++){
  const wheel=group(inside)
  for(let j=0;j<4;j++){
   const pt=(x,y,z)=>[x*cos(j*PI/2)-y*sin(j*PI/2),y*cos(j*PI/2)+x*sin(j*PI/2),z]
   wedge(wheel,colours[j],[0,0,0],pt(.252,.083,0),pt(.119,.251,.047))
   wedge(wheel,0xffe2a1,[0,0,.006],pt(.119,.251,.047),pt(.061,.135,.092))
  }
  oval(wheel,0xffd134,0,0,.058,.058)
  merge(wheel);wheels.push(wheel)
 }
 const air=group(root)
 const cloud=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshPhongMaterial({shininess:52,transparent:true,depthWrite:false,opacity:.63}),22)
 cloud.frustumCulled=false;air.add(cloud)
 const point=new T.Object3D(),colour=new T.Color()
 const wings=[]
 for(let i=0;i<4;i++){
  const b=group(outside)
  for(let s of [-1,1]){
   const wing=group(b)
   for(let j=0;j<2;j++){
    const x=(j?.062:.084)*s,y=j?-.044:.043,r=j?.055:.08
    oval(wing,0x12294b,x,y,0,r,r*.94,.013)
    oval(wing,colours[i],x,y,0,r*.82,.75*r,.018)
    oval(wing,0xfff7da,x+s*.026,y+.014,0,r*.205,.21*r,.021)
   }
   merge(wing)
  }
  oval(b,0x17253c,0,0,0,.013,.083,.012)
  wings.push(b)
 }
 function show(p,t){
  const k=zone(p.x,p.z)
  root.visible=true
  outside.visible=k===7
  inside.visible=k===4||k===3||k===0
  air.visible=k===1||k===2
  if(inside.visible)wheels.forEach((w,i)=>{
   const x=k===4?(i===1?5.315:9.875):k===0?i*1.51-1.51:15.2+(i-1)*1.11
   const z=k===4?[1.905,12.26,8.951][i]:k===0?-5.249:7.971
   const d=hypot(p.x-x,p.z-z)
   w.visible=d<(g.light?6:10)
   if(!w.visible)return
   w.position.set(x,k===4?2.403:k===0?3.116:3.188,z)
   w.rotation.set(0,k===4?(i===1?1:-1)*PI/2:0,t*(1.529+i*.32)+.69*sin(t*1.72+i),'YXZ')
  })
  if(air.visible){
   const lab=k===1,n=g.light?10:22
   cloud.count=n
   for(let i=0;i<n;i++){
    const u=(i*.619+t*(.54+.047*(i%4)))%1,a=i*5.27+t*2
    const x=lab?15.06+(i%2?-2.106:2.106)+(i%3-1)*.272:-1.48
    const z=lab?(i%4<2?-1.233:1.914):13.11
    point.position.set(x+sin(a)*u*.122+(lab?0:.28*u),lab?1.373+u*.927:.96+.79*u,z+u*.093*cos(a))
    point.scale.setScalar((lab?.058:.078)*sin(PI*u)*(.83+.12*sin(i*67)))
    point.updateMatrix();cloud.setMatrixAt(i,point.matrix);cloud.setColorAt(i,colour.set(lab?[0xff6eaa,0x3abfee,0xffbd26][i%3]:0xfffce1))
   }
   cloud.instanceMatrix.needsUpdate=cloud.instanceColor.needsUpdate=true
  }
  if(outside.visible)wings.forEach((b,i)=>{
   const [x,z]=[[2.981,25.302],[17.84,25.927],[.301,38.064],[17.391,38.3]][i]
   const d=hypot(p.x-x,p.z-z)
   b.visible=d<(g.light?6.7:10)
   if(!b.visible)return
   const a=t*1.55+i,flee=max(0,min(1,3.52-d))
   b.position.set(x+1.37*cos(a),-1.432+.196*sin(t*4)+.867*flee,z+1.37*sin(a))
   b.rotation.set(.15*sin(a),-a,.3*cos(t*2.75))
   b.children[0].rotation.y=sin(t*21)*.95;b.children[1].rotation.y=-sin(t*21)*.95
  })
 }
 return {show,reset(){root.visible=false}}
}
