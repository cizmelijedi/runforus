import * as T from './vendor/three.module.min.js'
import {forms,surface} from './forms.js'
const {PI,sin,cos}=Math
// One reusable wind-up mechanism, with the actual prop's baked mesh swapped in.
// This model is independent of the player's current disguise and cloak.
export function makeToy(g){
 const size=new T.Vector3()
 const root=new T.Group(),toy=new T.Group(),key=new T.Group(),mask=new T.Group()
 root.visible=false;g.scene.add(root);root.add(toy);toy.add(key,mask)
 const basic=color=>new T.MeshBasicMaterial({color})
 const add=(parent,geo,mat,x=0,y=0,z=0)=>{
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
 }
 const hull=add(toy,g.models[0],new T.MeshBasicMaterial({vertexColors:true}))
 const orange=new T.MeshPhongMaterial({color:0xff8734}),yellow=new T.MeshPhongMaterial({color:0xffce31})
 const dark=basic(0x182b42),cream=basic(0xfff9db)
 const sphere=new T.SphereGeometry(1,12,8)
 function oval(parent,c,x,y,z,w,h,d){
  const a=add(parent,sphere,c,x,y,z);a.scale.set(w,h,d);return a
 }
 const boots=[]
 for(const s of [-1,1]){
  const boot=oval(toy,orange,s*.071,.034,0,.067,.044,.098);boots.push(boot)
  oval(mask,cream,s*.047,0,.026,.052,.056,.033)
  oval(mask,dark,s*.047,.001,.056,.024,.034,.012)
  const loop=add(key,new T.TorusGeometry(.068,.024,7,20),yellow,s*.07,.147,0)
 }
 oval(mask,dark,0,0,0,.123,.071,.044)
 add(key,new T.CylinderGeometry(.021,.025,.131,10),orange,0,.059,0)
 add(key,new T.CylinderGeometry(.061,.054,.049,12),dark,0,.007,0)
 const glow=add(root,new T.RingGeometry(.298,.325,42),new T.MeshBasicMaterial({color:0xff8d3a,side:T.DoubleSide,transparent:true,opacity:.9}))
 glow.rotation.x=-PI/2
 const shade=add(root,new T.CircleGeometry(.243,20),new T.MeshBasicMaterial({color:0x372043,transparent:true,opacity:.22,depthWrite:false}))
 shade.rotation.x=-PI/2
 const bits=[]
 for(let j=0;j<9;j++)bits.push(add(root,new T.BoxGeometry(.056,.079,.036),basic([0xfd6862,0xffcc38,0x5bffc9][j%3])))
 return function show(c){
  root.visible=!!c
  if(!c)return
  const f=forms[c.id]
  g.models[c.id].boundingBox.getSize(size)
  hull.geometry=g.models[c.id];hull.position.y=.06
  const t=c.age,b=surface(c.x,c.z)
  const scale=Math.max(.002,Math.min(1,t*5,(c.life-t)*3.7))
  root.position.set(c.x,b+.009,c.z)
  toy.position.y=c.hop;toy.scale.setScalar(scale*(1+.04*sin(t*21)))
  toy.rotation.set(.053*cos(t*15),-c.h+.18*sin(t*8),.129*sin(t*17),'YXZ')
  const k=Math.max(.48,Math.min(1.24,6.6*f.r,6*size.y))
  mask.scale.setScalar(k)
  mask.position.set(0,.077+Math.min(.44,size.y*.47),size.z*.465)
  key.position.y=size.y+.045;key.rotation.y=t*6.29
  boots.forEach((m,i)=>{m.position.z=.078*sin(t*18+i*PI);m.position.x=(i-.5)*Math.min(f.r,.19)})
  glow.scale.setScalar((.49+f.r*2.55)*(.97+.076*sin(t*9))*scale)
  shade.scale.setScalar(f.r*4.8*scale*(1-1.71*c.hop))
  const q=Math.min(1,t/.465),v=Math.min(1,(c.life-t)/.45)
  bits.forEach((a,i)=>{
   a.visible=q<1||v<1
   const u=q<1?q:1-v
   a.position.set(.51*u*cos(2.4*i),.072+u*(1-u)*(1.26+.63*(i%3)),.51*u*sin(2.4*i))
   a.rotation.z=i+t*4;a.scale.setScalar(Math.max(.04,1-u))
  })
 }
}
