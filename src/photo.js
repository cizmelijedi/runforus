import * as T from './vendor/three.module.min.js'
import {rounded} from './machines.js'
const {PI,sin,cos,max,min}=Math
const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
// A pocket-sized instant camera rendered with an orthographic lens in the corner
// of the game. Its print uses the in-game prop portrait, including worn outfits.
function makePhoto(){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,60)
 cam.position.z=20
 const body=new T.Group(),paper=new T.Group(),lens=new T.Group()
 scene.add(body);body.add(paper,lens)
 const key=new T.DirectionalLight(0xfff1d9,2.13);key.position.set(-4,7,5)
 const rim=new T.DirectionalLight(0xffd686,1.42);rim.position.set(4,3,-2)
 scene.add(key,rim,new T.HemisphereLight(0xe1ffff,0xd6b5fe,2.05))
 const cream=0xfff4d4,blue=0x152941,coral=0xff5457,gold=0xffb329,teal=0x1abdb4
 function add(g,geo,tint,x,y,z){
  const m=new T.Mesh(geo,tint.isMaterial?tint:new T.MeshPhongMaterial({color:tint,shininess:46}))
  m.position.set(x,y,z);g.add(m);return m
 }
 const box=(g,c,w,h,d,r,x,y,z)=>add(g,rounded(w,h,d,r),c,x,y,z)
 function circle(g,c,r,h,x,y,z){
  const m=add(g,new T.CylinderGeometry(r,r,h,32),c,x,y,z);m.rotation.x=PI/2;return m
 }
 box(body,blue,2.71,1.98,1.04,.29,0,0,0)
 box(body,coral,2.63,1.82,.94,.23,0,.013,.179)
 box(body,cream,2.63,1.34,.54,.21,0,.29,.46)
 box(body,blue,2.24,.16,.08,.04,0,-.667,.652)
 box(body,teal,1.19,.51,.79,.12,0,1,.045)
 const flash=box(body,new T.MeshBasicMaterial({color:0xfff4d5}),.93,.29,.09,.04,0,1,.457)
 for(let i=-3;i<=3;i++)box(body,0xffce8d,.023,.24,.023,.009,i*.118,1,.513)
 box(body,coral,.45,.2,.39,.075,-.941,.993,.15)
 circle(body,blue,.205,.064,-.931,.516,.731);circle(body,gold,.138,.096,-.931,.515,.762)
 for(let i=0;i<3;i++)box(body,[teal,gold,coral][i],.092,.655,.024,.01,.84+i*.1,-.039,.735)
 const led=circle(body,new T.MeshBasicMaterial({color:0x24f098}),.112,.03,.929,.558,.75)
 lens.position.set(-.078,.05,.72)
 for(const [r,c,z] of [[.805,blue,.01],[.717,teal,.136],[.624,blue,.225],[.518,0x205574,.307],[.411,0x0c1834,.36],[.297,0x255fa2,.394]]){
  circle(lens,c,r,.158,0,0,z)
 }
 circle(lens,new T.MeshBasicMaterial({color:0xf5ffff}),.124,.021,-.166,.149,.507)
 circle(lens,new T.MeshBasicMaterial({color:0x99eaff}),.049,.021,.185,-.18,.507)
 box(paper,cream,1.818,1.972,.042,.02,0,0,0)
 const backing=box(paper,0x88fbe0,1.6,1.535,.04,.018,0,.097,.031)
 const print=add(paper,new T.PlaneGeometry(1.45,1.45),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),0,.096,.062)
 for(let i=-1;i<=1;i++)box(paper,teal,.145,.078,.044,.016,.236*i,-.821,.043)
 paper.position.z=.529
 const textures=new Map()
 return function draw(r,ev,player){
  const t=ev.age,a=innerWidth/innerHeight,ok=ev.result==='shield',n=t-5,still=ev.still
  const show=smooth(t/.49)*(1-smooth((t-7.22)/.43))
  const portrait=a<1
  cam.left=-a;cam.right=a;cam.updateProjectionMatrix()
  const k=min(portrait?.194:.184,a*.178,113/innerHeight)
  body.position.set(a-2.06*k+(1-show)*4*k,portrait?.124:.455,0)
  body.rotation.set(-.1+.072*sin(t*3),-.256+.16*sin(t*2.56),.122+.062*cos(t*4)+(1-show)*1.35)
  body.scale.setScalar(k*show*(1+.095*Math.exp(-Math.abs(n)*10)))
  led.material.color.set(still>.95?0x30f889:0xf12848)
  flash.material.color.set(n>=0&&n<.27?0xffffff:0xffdc8a)
  lens.position.z=.694+.045*sin(t*5)+.122*smooth(t-3.9)*(1-smooth(n/.29))
  paper.visible=n>0
  if(t>3.4){
   const src=player.icons[ev.result?ev.photo:player.current]
   if(src&&!textures.has(src)){
    const map=new T.TextureLoader().load(src)
    map.colorSpace=T.SRGBColorSpace;textures.set(src,map)
   }
   if(src&&print.material.map!==textures.get(src)){
    print.material.map=textures.get(src);print.material.needsUpdate=true
   }
   backing.material.color.set(ok?0x60f6ca:0xffb584)
   paper.position.y=-1.875*smooth(n/.61)
   paper.rotation.z=-.08*smooth(n/.6)
  }
  const auto=r.autoClear
  r.autoClear=false;r.clearDepth();r.render(scene,cam);r.autoClear=auto
 }
}
export function photoCamera(g,player){
 let render
 return ev=>{render??=makePhoto();render(g.r,ev,player)}
}
