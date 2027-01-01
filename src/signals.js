import * as T from './vendor/three.module.min.js'
import {surface} from './forms.js'
import {zone} from './plan.js'

// Two draws at most. Depth testing hides the cue behind the same school geometry as the actor.
export function signals(scene){
 const labels={}
 function bubble(text,tint){
  const c=document.createElement('canvas');c.width=128;c.height=148
  const a=c.getContext('2d')
  a.fillStyle='#143838';a.beginPath();a.moveTo(36,99);a.lineTo(54,146);a.lineTo(94,100);a.fill()
  for(const [r,color] of [[62,'#143838'],[56,'#fffee4'],[50,tint]]){
   a.fillStyle=color;a.beginPath();a.arc(64,64,r,0,Math.PI*2);a.fill()
  }
  a.font=text==='?!'?'italic 900 66px Arial':'italic 900 84px Arial';a.fillStyle=tint==='#f34a3d'?'#fffdee':'#163934';a.textAlign='center';a.fillText(text,61,94)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
 }
 for(const text of ['?','!','…','?!'])labels[text]=bubble(text,text==='!'?'#f34a3d':text==='?'?'#ffcb43':'#69e6c2')
 const icon=new T.Sprite(new T.SpriteMaterial({map:labels['?'],depthWrite:false}))
 const n=24,P=[],C=[],I=[]
 for(let j=0;j<=n;j++)for(let k=0;k<4;k++){
  const v=[.89,.31,.94,.94][k]*(j===0||j===n?1.2:1)
  P.push(0,0,0);C.push(v,v,v)
  if(j&&k<3){
   const t=j*4+k;I.push(t-4,t-3,t,t,t-3,t+1)
  }
 }
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(P,3)
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I)
 const fan=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffbd3d,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.315}))
 fan.frustumCulled=false;icon.visible=fan.visible=false;scene.add(icon,fan)
 let next=0
 return function paint(d,eye,clock,show){
  icon.visible=fan.visible=false
  if(!d||!show)return
  const alert=d.phase==='guard'||d.phase==='alert'||d.phase==='search',danger=d.chasing||d.phase==='caught'
  const key=d.phase==='bait'?'?!':d.phase==='listen'?'…':d.phase==='sweep'?'?':danger?'!':alert?'?':d.phase==='count'?'…':''
  if(key){
   icon.visible=true;icon.material.map=labels[key]
   const s=(danger?.44:.375)*(1+.08*Math.sin(10*clock)+.32*Math.exp(-d.time*9))
   icon.scale.set(s,s*1.16,1)
   icon.position.set(eye.x,eye.y+.532+.039*Math.sin(clock*5),eye.z)
  }
  if(d.blind||zone(d.x,d.z)===5)return
  fan.visible=true
  fan.material.color.set(danger?0xff3b23:alert?0xff8e04:0xffd243)
  if(clock<next)return
  next=clock+.056
  const wide=d.dark?.52:danger?1.15:.967
  for(let j=0;j<=n;j++){
   const r=eye.h+wide*(2*j/n-1),dx=Math.sin(r),dz=Math.cos(r)
   let l=.17
   for(;l<2.26;l+=.131)if(!d.nav.fit(d.x+l*dx,d.z+l*dz,false,.013,1.1))break
   l-=.12
   for(let k=0;k<4;k++){
    const m=k===0?.09:k===1?.61*l:k===2?Math.max(.05,l-.048):l
    const x=d.x+dx*m,z=d.z+dz*m
    pos.setXYZ(4*j+k,x,surface(x,z)+.014,z)
   }
  }
  pos.needsUpdate=true
 }
}
