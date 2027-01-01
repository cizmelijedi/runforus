// Bake lightweight portraits from the animated game actor in the game's renderer.
const {open,launch}=require('./view.cjs'),fs=require('fs')
;(async()=>{
 const b=await launch()
 try{
  const p=await open(b,420,420,true)
  const art=await p.evaluate(async()=>{
   window.director=true;await g.detail(0);g.size(416,416,1)
   const h=playtest,a=h.hunter,r=h.recess,fx=h.schoolFX
   const out={},cam=g.cam,c=document.createElement('canvas')
   c.width=c.height=208
   const pen=c.getContext('2d')
   const scene=g.scene,base=scene.background
   const colors={plane:0xffd157,bubble:0x75f3e7,sport:0xffaa55,bell:0xffdd63}
   for(const [type,steps,span,tilt] of [['plane',30,.96,.14],['bubble',17,.81,-.26],['sport',12,.85,.23],['bell',16,.79,.23]]){
    a.x=7.6;a.z=.86;a.h=Math.PI
    h.pose(7.46,-3.98,3.11,.153,0)
    a.stunt(type,type==='bell'?{x:7.6,z:-.3,stop:{x:7.6,z:.82}}:null)
    g.setDriver(a)
    for(let n=0;n<steps;n++)h.step(.05,false)
    fx.show(r,a,{x:7.46,z:-3.98,y:0,height:.53},3.11)
    const root=fx.fixtures[0].root.parent
    for(const ob of scene.children)ob.visible=ob.isLight||ob===g.actor||ob===root
    for(const ob of root.children)ob.visible=ob===fx.team
    fx.speech.visible=false
    const e=g.eyes(),d=1.67
    const x=e.x-Math.sin(e.h)*.067,y=e.y+(type==='plane'?.058:-.064),z=e.z-Math.cos(e.h)*.067
    cam.position.set(x+Math.sin(e.h+tilt)*d,y+.068,z+Math.cos(e.h+tilt)*d)
    cam.lookAt(x,y,z);cam.aspect=1;cam.fov=360*Math.atan(span/2/d)/Math.PI;cam.updateProjectionMatrix()
    base.set(colors[type]);g.r.render(scene,cam)
    pen.drawImage(g.r.domElement,0,0,208,208)
    out[type]=c.toDataURL('image/webp',.922)
   }
   return out
  })
  for(const [name,url] of Object.entries(art))fs.writeFileSync('icon-'+name+'.webp',Buffer.from(url.split(',')[1],'base64'))
  fs.writeFileSync('src/reaction-faces.js','// Baked by portraits.cjs from the Mr. Saymaz game asset.\nexport const faces='+JSON.stringify(art)+'\n')
 }finally{await b.close()}
})()
