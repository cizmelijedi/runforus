import * as T from './vendor/three.module.min.js'
const {PI,abs,sin,cos,max,min,atan2,hypot}=Math
const clamp=x=>max(0,min(1,x))
const pop=t=>1-(1-clamp(t))**3
const material=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
function add(parent,o,x=0,y=0,z=0){parent.add(o);o.position.set(x,y,z);return o}
function disk(p,r,y,c){
 const m=add(p,new T.Mesh(new T.CircleGeometry(r,64),material(c)),0,y)
 m.rotation.x=-PI/2;return m
}
function round(p,r,h,y,c){
 return add(p,new T.Mesh(new T.CylinderGeometry(r,r,h,56),material(c)),0,y)
}
function plinth(color){
 const p=new T.Group()
 round(p,.924,.055,.036,0x081e37)
 round(p,.885,.21,.152,0x112d4b)
 round(p,.892,.032,.122,color)
 round(p,.907,.036,.262,0xfff8d9)
 round(p,.927,.07,.309,color)
 disk(p,.859,.348,0x225073)
 disk(p,.762,.35,0x367799)
 for(let i=0;i<12;i++){
  const u=i*PI/6
  add(p,new T.Mesh(new T.SphereGeometry(.022,7,5),material(0xfffccc)),.8*sin(u),.358,.8*cos(u))
 }
 return p
}
export function makeShow(g,player){
 const cast=add(g.scene,new T.Group())
 cast.visible=false
 const actor={x:7.57,z:.16,h:PI,phase:'show',blind:true,clip:'Think',serial:1,time:0,rate:1}
 const modelCache=new Map()
 function display(id,rare){
  const key=id+'-'+rare
  if(!modelCache.has(key))modelCache.set(key,player.display(id,rare))
  return modelCache.get(key).clone()
 }
 const cam=(x,y,z,u,v,w,f)=>g.view(x,y,z,atan2(u-x,z-w),atan2(v-y,hypot(u-x,w-z)),f)
 const studio=new T.Scene(),camera=new T.OrthographicCamera(-2,2,1,-1,.1,80)
 const stage=add(studio,new T.Group()),objects=add(studio,new T.Group())
 // A small radial backdrop fills any aspect without a texture download.
 const space=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthTest:false,depthWrite:false,uniforms:{ratio:{value:1},center:{value:.5},time:{value:0},win:{value:0}},
  vertexShader:'varying vec2 s;void main(){s=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 s;uniform float ratio,center,time,win;void main(){
   vec2 p=(s-vec2(center,.53))*vec2(ratio,1.);
   float d=length(p);
   float beams=smoothstep(.08,.14,sin(atan(p.y,p.x)*16.+time*.28));
   vec3 c=mix(vec3(.05,.115,.216),vec3(.06,.56,.63),max(0.,1.-d*1.42));
   c+=mix(.08,.15,win)*beams*max(.0,1.-d*1.5);
   c+=.038*step(.93,cos(s.x*ratio*226.)*cos(s.y*226.));
   gl_FragColor=vec4(c,1.);
  }`
 }))
 space.frustumCulled=false;space.renderOrder=-100;studio.add(space)
 const podium=plinth(0xffbc35),small=plinth(0x46d4be)
 const paper=[]
 for(let i=0;i<65;i++){
  const a=add(studio,new T.Mesh(new T.PlaneGeometry(.045,.109),material([0xffbf38,0xf95758,0x6cfff8,0xfff6e0,0x8c91ff][i%5])))
  paper.push(a)
 }
 const shades=[0x0d2a43,0xffa536,0x154165]
 const dark=new T.MeshBasicMaterial({color:shades[0],transparent:true,opacity:.42,depthWrite:false})
 const shadowGeo=new T.CircleGeometry(1,26)
 function character(p,id,special){
  const base=add(p,new T.Group()),body=add(base,display(id,special))
  const a=body.userData.dims
  const shade=add(base,new T.Mesh(shadowGeo,dark),0,.012)
  shade.rotation.x=-PI/2;shade.scale.set(a.x*.56,a.z*.45,1)
  return {base,body,shade,size:max(a.x,a.y,a.z),id}
 }
 let seq=[],last='',angle=0
 const fit=i=>!!(player.custom[i]&&player.icons[i]===player.custom[i])
 function play(name,newClip=false){
  if(actor.clip!==name||newClip){actor.serial++;actor.clip=name;actor.time=0}
 }
 function begin(type,items=[]){
  last=type;angle=0
  player.root.visible=false
  cast.clear();objects.clear();stage.clear()
  cast.visible=type==='intro'||type==='home'
  if(cast.visible){
   actor.x=7.5;actor.z=.16;actor.h=PI-.08
   play(type==='home'?'Think':'Sneak',true)
   g.setDriver(actor)
   seq=[0,1,4].map(id=>character(cast,id,fit(id)))
  }else{
   const win=type==='victory'
   seq=items.map((id,i)=>{
    const m=character(objects,id,win?fit(id):true)
    const stand=add(stage,win&&i!==2?small.clone():podium)
    m.stand=stand
    return m
   })
  }
 }
 function room(dt,t,aspect){
  const tall=aspect<.91
  let [bag,ball,bot]=seq
  const shot=(...v)=>{if(last==="home"){actor.z+=1.45;for(const o of seq)o.base.position.z+=1.45;v[2]+=1.45;v[5]+=1.45}g.tick(dt);cam(...v)}
  const pose=(a,x,z,ry,k=1,hop=0)=>{
   a.base.position.set(x,.013,z);a.base.rotation.y=ry;a.base.scale.setScalar(k)
   a.body.position.y=hop;a.body.rotation.z=.039*sin(3.55*t+a.id)

   a.shade.scale.set(.18*(1-hop),.156*(1-hop),1)
   const eyes=a.body.children[0].children.find(o=>o.isGroup)
   if(eyes)eyes.scale.y=1-.94*max(0,cos(3.57*t+a.id*1.7))**99
  }
  actor.time+=dt;actor.rate=1
  if(last==='home'){
   let u=t%11
   play(u<3.2?'Think':u<5.6?'SuspiciousBrow':u<9?'MoustacheStroke':'DoubleTake')
   actor.h=PI+.04+.134*sin(t*.92);actor.x=7.55;actor.z=.06
   pose(bag,8.176,-1.24,PI+.23+.17*sin(t*1.4),1.21,.019+.022*sin(t*4.7))
   pose(ball,7.455,-1.38,PI-.35+.24*sin(t),1.1,.22*abs(sin(t*2.7)))
   pose(bot,6.606,-.47,PI-.58,.82,.017+.018*sin(t*4))
   if(tall){
    pose(bag,7.92,-.85,PI+.26,1.09,.029+.021*sin(t*5))
    pose(ball,7.17,-.85,PI-.2,1.06,.147*abs(sin(t*2.7)))
    bot.base.visible=false
    shot(7.53,1.11,-3.90,7.52,.652,.15,65)
   }else{
    bot.base.visible=aspect>1.55
    if(!bot.base.visible){
     pose(bag,7.55+.30*aspect,-1.045,PI+.23+.16*sin(t*1.4),1.045,.026+.022*sin(t*4.7))
     pose(ball,7.55-.195*aspect,-1.01,PI-.31+.17*sin(t),1.02,.19*abs(sin(t*2.7)))
    }
    const dx=aspect*1.235
    shot(7.70+.056*sin(t*.5),.74,-3.62,7.52+dx*.54,.92,.06,50)
   }
  }else{
   ball.base.visible=bot.base.visible=false
   if(t<1.87){
    play('Sneak')
    actor.x=7.65;actor.z=.61-t*.38;actor.h=PI
    const q=t/1.87
    pose(bag,7.78-.332*q,-3.29-.58*q,PI+.35*sin(t*6),1,.102*abs(sin(t*9)))
    shot(7.53+.09*q,.261,-4.49-.414*q,7.51,.41,-3.17,tall?70:54)
   }else if(t<3.83){
    play('SuspiciousBrow')
    actor.x=7.62;actor.z=-.21;actor.h=PI+.052
    const q=(t-1.87)/1.96
    pose(bag,7.46,-3.85,PI)
    shot(7.84-.27*q,1.587,-1.47+.25*q,7.62,1.57,-.29,tall?50:36)
   }else{
    play('Run');actor.rate=1
    const q=t-3.83
    actor.x=7.59;actor.z=3.91-3.38*q;actor.h=PI
    const z=actor.z-1.77-.22*sin(q*3)
    pose(bag,7.61+.23*cos(q*3),z,PI+.077*sin(q*8),1.05,.116*abs(sin(q*11)))
    bag.body.rotation.z=.155*sin(q*11)
    shot(7.66+.16*cos(q*3),.607,z-1.29,7.6,.542,z+.83,tall?69:61)
   }
  }
 }
 function exhibit(t,aspect){
  const win=last==='victory',tall=aspect<.91
  const w=win?max(6.22,aspect*3.56):tall?3.68:5.68
  const h=w/aspect
  const u=space.material.uniforms
  u.center.value=win||tall?.5:.263;u.ratio.value=aspect;u.time.value=t;u.win.value=+win
  camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.position.set(0,2.22,10)
  camera.lookAt(0,0,0);camera.updateProjectionMatrix()
  for(let i=0;i<seq.length;i++){
   const m=seq[i],cx=win?(i-2)*1.18:tall?0:-w*.237
   const size=win?i===2?.8:.57:min(1.1,h*.314,tall?h*.152:1.1)
   const scale=size*1.53/m.size
   const progress=win?pop((t-.102*Math.abs(i-2))*2.3):1
   const bottom=win?-1.01+(i===2?.088:0):tall?h*.075:-.861*size
   m.stand.position.set(cx,bottom,0)
   m.stand.scale.set(size,size*(win&&i===2?1.52:1),size).multiplyScalar(progress)
   m.base.scale.setScalar(scale*progress)
   m.base.position.set(cx,bottom+size*(win&&i===2?.549:.359),0)
   const jump=win?.24*abs(sin(t*5+i*1.3)):.037+.037*sin(t*2.96)
   m.body.position.y=(jump+(1-progress)*.73)/scale
   m.body.rotation.y=win?.31*sin(3.2*t+i):-.339+.515*sin(t*.89)+angle
   m.body.rotation.x=[2,9].includes(m.id)?.52:0
   if(m.id===2)m.body.position.y+=.16
   m.body.rotation.z=win?.112*sin(t*4+i):.037*cos(t*2)
  }
  for(let [i,o] of paper.entries()){
   o.visible=win?(!g.light||i<41):i<18
   if(!o.visible)continue
   const px=((i*.61803399)%1-.5)*w,py=((1+i*.31981-(t*(win?.283:.048)%1))%1-.5)*h
   o.position.set(px,py,.67*sin(i*3.7));o.rotation.set(i+t*4,i+t*3,i+t*5)
   o.scale.setScalar(win?1.1:.61)
  }
  g.r.render(studio,camera)
 }
 function draw(t,dt=0){
  if(!last)return
  const a=g.cam.aspect
  if(cast.visible)room(dt,t,a);else exhibit(t,a)
 }
 return {begin,draw,spin(dx){angle+=dx},end(){last='';cast.visible=false;cast.clear();stage.clear();objects.clear()}}
}
