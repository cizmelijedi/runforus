import * as T from './vendor/three.module.min.js'
import {devices,types} from './stations.js'
const {min,max,sin,cos,PI}=Math
const ink=0x123339,slate=0x22434d,cream=0xfff1ce,white=0xfffcf3,gold=0xffbe3f,mint=0x5cf9b1
const accents=[0xe95d36,0x258f87,0x595eb7,0xc83969,0xb4682c],glow=[0xffb52f,0x70f5d3,0xe0beff,0xffbc75,0xffd667]
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
function mesh(g,geo,material,x,y,z){
 const a=new T.Mesh(geo,material);a.position.set(x,y,z);g.add(a);return a
}
const plastic=color=>new T.MeshPhongMaterial({color,specular:0x3a414a,shininess:28})
const flat=color=>new T.MeshBasicMaterial({color})
export function rounded(w,h,d,r){
 const s=new T.Shape(),b=min(.034,d*.22,r*.34),x=w*.5-b,y=h*.5-b
 r=min(r-b,x,y)
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r)
 s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y)
 s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r)
 s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y)
 return new T.ExtrudeGeometry(s,{depth:d-2*b,curveSegments:4,bevelThickness:b,bevelSize:b,bevelSegments:2}).translate(0,0,-d*.5+b)
}
const box=(g,c,x,y,z,w,h,d,r=0)=>mesh(g,r?rounded(w,h,d,r):new T.BoxGeometry(w,h,d),plastic(c),x,y,z)
function disk(g,c,x,y,z,r,d=.06){
 const a=mesh(g,new T.CylinderGeometry(r,r,d,24),plastic(c),x,y,z)
 a.rotation.x=PI/2;return a
}
function lamp(g,c,x,y,z,r){
 const a=mesh(g,new T.SphereGeometry(r,14,8),flat(c),x,y,z);a.scale.z=.6;return a
}
// Combine fixed plastic parts, leaving pivots separate for the interactive controls.
function batch(g){
 const P=[],N=[],C=[]
 for(const a of [...g.children]){
  if(!a.isMesh||!a.material.isMeshPhongMaterial||a.material.transparent||a.userData.dynamic)continue
  a.updateMatrix();const geo=a.geometry;geo.applyMatrix4(a.matrix)
  const v=geo.attributes.position.array,n=geo.attributes.normal.array,c=a.material.color,ix=geo.index?.array
  for(let i=0;i<(ix?ix.length:v.length/3);i++){
   const k=3*(ix?ix[i]:i)
   P.push(v[k],v[k+1],v[k+2]);N.push(n[k],n[k+1],n[k+2]);C.push(c.r,c.g,c.b)
  }
  g.remove(a);geo.dispose();a.material.dispose()
 }
 if(!P.length)return
 const geo=new T.BufferGeometry()
 for(const [id,arr] of [['position',P],['normal',N],['color',C]])geo.setAttribute(id,new T.Float32BufferAttribute(arr,3))
 const mat=plastic(0xffffff);mat.vertexColors=true
 mesh(g,geo,mat,0,0,0)
}
function texture(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 return {ctx:c.getContext('2d'),t}
}
// The print is a texture on the surface of each part.
function label(g,x,y,z,w,h,text,color='#103238',em=.27,lines=1){
 const W=Math.ceil(w*115),H=Math.ceil(h*115),{ctx:a,t}=texture(W,H)
 const m=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),x,y,z)
 m.renderOrder=5
 let before
 function print(str,c=color){
  if(before===str+c)return
  before=str+c
  a.clearRect(0,0,W,H);a.textAlign='center';a.textBaseline='middle';a.fillStyle=c
  let size=Math.round(em*115),row
  for(;size>=9;size--){
   a.font='900 '+size+'px "Trebuchet MS",Arial,sans-serif'
   row=['']
   for(const word of str.split(' ')){
    const l=row.length-1,r=row[l]?row[l]+' '+word:word
    if(a.measureText(r).width>W-3&&row[l])row.push(word);else row[l]=r
   }
   if(row.length<=lines&&row.length*size*1.12<=H&&row.every(q=>a.measureText(q).width<W-2))break
  }
  row.forEach((q,i)=>a.fillText(q,W/2,H*.515+size*1.08*(i-(row.length-1)/2),W-2));t.needsUpdate=true
 }
 print(text);return {m,print}
}
const ease=k=>{k=min(1,max(0,k));return k*k*(3-2*k)}
function dispose(g){
 g.traverse(a=>{a.geometry?.dispose();a.material?.map?.dispose();a.material?.dispose()});g.removeFromParent()
}
const hex=n=>'#'+n.toString(16).padStart(6,'0')
function badge(type,open){
 const {t,ctx:a}=texture(384,384)
 const hue=hex(glow[type]),fg='#fff9df',bg='#11333b'
 a.lineCap='round';a.lineJoin='round'
 const path=(color,w,...points)=>{a.strokeStyle=color;a.lineWidth=w;a.beginPath();for(let [x,y] of points)a.lineTo(x,y);a.stroke()}
 const circle=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,2*PI);a.fill()}
 for(let j=0;j<4;j++)circle(j%2?352:32,j<2?352:32,7,hue)
 if(type===0){
  for(let d of [-1,1])for(let k of [57,86,115]){
   a.beginPath();a.strokeStyle=hue;a.lineWidth=14
   a.arc(192,135,k,d===1?-.69:PI-.69,d===1?.69:PI+.69);a.stroke()
  }
  circle(192,135,28,fg);path(fg,14,[155,233],[192,136],[229,233]);path(fg,14,[168,208],[218,208])
 }else if(type===1){
  path(hue,23,[138,144],[138,90],[159,63],[222,63],open?[246,79]:[246,144])
  a.fillStyle=fg;a.beginPath();if(a.roundRect)a.roundRect(106,130,172,111,25);else a.rect(106,130,172,111);a.fill()
  circle(192,178,21,bg);path(bg,18,[192,181],[192,210])
 }else if(type===3){
  a.fillStyle=fg;a.fillRect(118,45,148,88)
  a.fillStyle=hue;a.fillRect(80,103,224,103)
  a.fillStyle=bg;a.fillRect(103,155,178,32)
  a.fillStyle=fg;a.fillRect(121,171,142,73);circle(272,127,11,bg)
  path(bg,9,[145,194],[233,194]);path(bg,9,[145,216],[209,216])
 }else if(type===4){
  for(let i=0;i<3;i++){
   a.save();a.translate(126+i*63,219);if(i===2)a.rotate(.193)
   a.fillStyle=i===1?fg:hue;a.fillRect(-24,-158,48,158)
   a.fillStyle=bg;a.fillRect(-18,-140,36,11);a.fillRect(-18,-35,36,8);a.restore()
  }
  path(fg,13,[85,237],[299,237])
 }else{
  path(fg,18,[150,58],[234,58]);path(fg,15,[161,60],[161,114],[102,211],[118,232],[266,232],[282,211],[223,114],[223,60])
  path(hue,27,[141,201],[243,201]);path(hue,22,[158,176],[227,176])
  circle(194,137,13,hue);circle(265,74,17,hue);circle(297,126,11,fg)
 }
 a.fillStyle=fg;a.textAlign='center';a.font='900 40px Arial';a.fillText(open?'TRAVEL':types[type].toUpperCase(),192,303,342)
 a.fillStyle=hue;a.font='900 26px Arial';a.fillText(open?'PASSAGE OPEN':['CALL AWAY','SHORTCUT','CLOAK','DECOYS','QUIET STEPS'][type],192,348)
 t.needsUpdate=true;return t
}
export function mount(g){
 const all=devices.map(d=>{
  const t=d.type,node=group(g.scene,d.x,1.086,d.z)
  node.rotation.y=d.side*PI/2
  box(node,ink,0,0,0,1.24,1.59,.072,.102)
  box(node,accents[t],0,0,.035,1.195,1.54,.087,.098)
  box(node,0x132f39,0,.045,.097,1.076,1.178,.059,.06)
  for(let j=0;j<7;j++)box(node,ink,(j-3)*.12,-.644,.081,.082,.052,.022)
  const face=mesh(node,new T.PlaneGeometry(1.054,1.095),new T.MeshBasicMaterial({map:badge(t,false),transparent:true,depthWrite:false}),0,.046,.13)
  const led=mesh(node,rounded(.55,.064,.027,.03),flat(glow[t]),0,.693,.094)
  const ring=mesh(node,new T.RingGeometry(.414,.457,30),new T.MeshBasicMaterial({color:glow[t],side:T.DoubleSide}),.0,-1.061,.652)
  ring.rotation.x=-PI/2
  batch(node)
  return {node,face,led,ring,open:false}
 })
 function update(s,x,z,time){
  for(let d of devices){
   const obj=all[d.id],{node,face,led,ring}=obj
   node.visible=!!s&&Math.hypot(x-d.x,z-d.z)<14.5
   if(!node.visible)continue
   const open=d.type===1&&s.opened
   if(open!==obj.open){face.material.map.dispose();face.material.map=badge(d.type,open);obj.open=open}
   const c=s.cool[d.type]>.01?0x688392:open?mint:glow[d.type]
   led.material.color.set(c);ring.material.color.set(c);ring.scale.setScalar(1+.06*sin(time*4))
  }
 }
 function hit(u,v){
  const ray=new T.Raycaster();ray.setFromCamera({x:u,y:v},g.cam)
  const h=ray.intersectObjects(all.filter(o=>o.node.visible).map(o=>o.face),false)[0]
  if(!h||h.distance>9)return -1
  const p=g.cam.position,b=h.point
  if(!g.ray(p.x,p.y,p.z,b.x,b.y,b.z))return -1
  return all.findIndex(o=>o.face===h.object)
 }
 return {update,hit}
}

function cord(root,x1,y1,x2,y2,c){
 const steps=[new T.Vector3(x1,y1,.43),new T.Vector3(x1+.056,y1,.76),new T.Vector3(0,(y1+y2)/2-.13,.93),new T.Vector3(x2-.056,y2,.76),new T.Vector3(x2,y2,.43)]
 const loop=mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3(steps),24,.051,8,false),plastic(c),0,0,0)
 for(const [x,y] of [[x1,y1],[x2,y2]]){
  disk(root,ink,x,y,.46,.147,.05);disk(root,c,x,y,.532,.116,.136)
 }
 return loop
}
function bottle(root,c,j){
 // Spun glass with a coloured reagent, a ceramic collar, a rubber stopper and a highlight.
 const lathe=(pts,color,opacity=1)=>{
  const mat=plastic(color)
  if(opacity<1){mat.transparent=true;mat.opacity=opacity;mat.depthWrite=false;mat.side=T.DoubleSide}
  const shape=new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),24)
  return mesh(root,shape,mat,0,0,0)
 }
 const r=[.485,.46,.473][j]
 lathe([[0,-.61],[r*.8,-.61],[r,-.502],[r,-.08],[r*.86,.065],[.202,.32],[.202,.571],[.224,.575],[.222,.618],[.17,.626]],0xccf9ff,.42)
 lathe([[0,-.571],[r*.761,-.571],[r*.913,-.468],[r*.911,-.14],[r*.868,-.057],[0,-.057]],c)
 lathe([[0,.524],[.183,.524],[.192,.698],[.157,.75],[0,.75]],0xc37a40)
 lathe([[.226,.424],[.251,.446],[.251,.54],[.226,.565]],gold)
 const shine=box(root,white,-.291,-.187,.36,.057,.409,.048,.023);shine.rotation.z=-.115
 for(let k=0;k<3;k++)lamp(root,white,.083+.084*(k%2),-.386+k*.14,.427,.031+.013*k)
 batch(root)
}
// The press feeds four misprinted word cards through a pair of rollers.
function pressHardware(stage,p,button,w,top,portrait,parts){
 const paper=0xfff5d7,red=0xc83b55,chrome=0xacc5c3
 const rollerY=top-(portrait?2.472:2.024)
 const bw=(w-1.476)/2,bh=portrait?1.497:1.011
 const y0=portrait?.006:-.235,pitch=portrait?1.857:1.253
 const head=group(stage,0,rollerY,.27)
 box(head,0x461f39,0,0,.033,w-1.02,portrait?1.16:.8,.21,.153)
 box(head,0x94344d,0,.04,.141,w-1.171,portrait?.96:.677,.19,.14)
 box(head,0xffc139,0,.02,.228,w-3,portrait?.87:.533,.102,.104)
 const title=label(head,0,.028,.297,w-3.22,portrait?.743:.455,'','#462034',portrait?.315:.34,2)
 const wheels=[]
 for(const s of [-1,1]){
  const x=s*(w/2-1.036)
  disk(head,0x481e31,x,.023,.271,.309)
  const rotor=group(head,x,.024,.322)
  for(let i=0;i<8;i++){
   let a=i*.7854
   box(rotor,chrome,.21*sin(a),.21*cos(a),0,.113,.143,.094).rotation.z=-a
  }
  disk(rotor,chrome,0,0,0,.218,.124);disk(rotor,0x253a45,0,0,.078,.104)
  box(rotor,cream,0,0,.111,.106,.039,.021)
  batch(rotor);wheels.push(rotor)
 }
 batch(head)
 const trayY=-top+(portrait?1.219:.797)
 box(stage,0x421d31,0,trayY,.186,w-.979,portrait?.644:.38,.202,.123)
 box(stage,0x132a33,0,trayY,.302,w-1.263,.194,.09,.083)
 for(let j=-7;j<=7;j++){
  box(stage,0xffac2e,(w-1.29)*j/16,trayY,.36,.076,.124,.036).rotation.z=-.523
 }
 for(let i=0;i<4;i++){
  const x=(i%2?1:-1)*(bw+.24)/2,y=y0-Math.floor(i/2)*pitch
  box(stage,0x331e34,x,y-.025,.207,bw+.116,bh+.11,.144,.124)
  const part=button(i,x,y,.363,bw+.096,bh+.16),a=part.item
  part.face=box(a,paper,0,0,.034,bw,bh,.099,.087)
  part.face.userData.dynamic=true
  box(a,0xe6b28b,0,-.032,-.038,bw-.022,bh,.073,.093)
  for(let k=0;k<3;k++)disk(a,[0xea7070,0xfab934,0x28acaa][k],(k-1)*.134,-bh*.344,.095,.043,.019)
  const clip=group(a,0,bh*.45,.144)
  box(clip,red,0,0,0,.652,.161,.104,.052)
  box(clip,0xff8b7c,0,.043,.061,.534,.034,.021)
  disk(clip,0xfdd050,0,0,.075,.056,.038)
  batch(clip)
  part.text=label(a,0,.004,.111,bw-.202,bh-.299,'','#1e3540',portrait?.342:.362,2)
 }
 function cards(){
  for(const a of parts){a.text.print(p.label(a.id));a.btn.setAttribute('aria-label',p.label(a.id))}
  title.print(p.done?'Copies ready!':'Keep · '+p.subject)
 }
 let printed=-1
 cards()
 return (slip,last)=>{
  const change=p.used.length&&last>=0
  if(printed!==p.used.length&&(!change||slip>.31)){printed=p.used.length;cards()}
  for(const [i,rotor] of wheels.entries())rotor.rotation.z=(i?1:-1)*PI*(p.used.length-(1-ease(slip/.543)))
  for(const a of parts){
   const u=change?ease(slip/.289):1
   const feed=change?ease((slip-.306)/.316):1
   const eject=a.id===last&&change&&slip<=.31
   a.item.position.y=eject?a.y+(trayY-a.y)*u:a.y+.21*(1-feed)
   a.item.rotation.z=eject?u*.226:0
   a.item.position.z=a.z+(eject?.562*sin(PI*u):0)
   const size=eject?1-u*.97:change&&(slip>.289||!eject)?(p.done?1:.79+.21*feed):1
   a.item.scale.setScalar(Math.max(.01,size))
   if(p.done&&slip>.31)a.face.material.color.set(0x81f4bc)
  }
 }
}
// Hardback spines are physical meshes. A successful sort moves the displayed
// book into the selected bay and leaves a new spine there.
function sorterHardware(stage,p,button,w,top,portrait,parts){
 const wood=0xb15d32,honey=0xe29a4b,bark=0x54322b
 const palette=[0x28a697,0xd25444,0x336a97,0xf0a527,0x8a6296,0x509575]
 const bw=(w-1.23)/2,sy=portrait?1.191:.573,bh=portrait?2.46:1.761
 const marks=[]
 for(let i=0;i<2;i++){
  const x=(i?1:-1)*(bw+.17)/2
  const a=button(i,x,sy,.294,bw+.079,bh+.127)
  box(stage,bark,x,sy,.19,bw+.107,bh+.099,.119,.101)
  box(stage,0x603528,x,sy+.041,.241,bw-.09,bh-.116,.068,.067)
  const sill=sy-bh*.5
  const shelf=group(stage,x,sill,.328)
  box(shelf,wood,0,.046,.114,bw+.091,.188,.57,.036)
  box(shelf,honey,0,.071,.404,bw+.081,.092,.026)
  box(shelf,wood,0,bh-.04,.102,bw+.084,.138,.46,.032)
  for(const side of [-1,1])box(shelf,wood,side*(bw/2-.016),bh/2,.083,.088,bh,.449)
  const labelY=bh*(portrait?.209:.245)
  const bookCount=portrait?5:8
  const spineWidth=(bw-.293)/(bookCount+2)
  const spines=[]
  for(let j=0;j<bookCount+2;j++){
   const height=bh*(.636+((j*193+i*113)%311)*.000704)
   const at=-bw/2+.168+(j+.5)*spineWidth
   const book=j>=bookCount?group(shelf,at,.12,.055):shelf
   const x0=book===shelf?at:0,y0=book===shelf?.12:0,z0=book===shelf?.055:0
   const color=palette[(i*3+j)%palette.length]
   box(book,color,x0,y0+height/2,z0,spineWidth*.943,height,.349,.042)
   for(let v of [.14,.197,.825])box(book,0xffd477,x0,y0+height*v,z0+.18,spineWidth*.827,.036,.017)
   box(book,0xffedc5,x0,y0+height*.64,z0+.189,spineWidth*.65,.176,.023,.021)
   if(j>=bookCount){batch(book);spines.push(book)}
  }
  batch(shelf)
  marks.push(spines)
  const fp=-bh/2+labelY
  a.face=box(a.item,cream,0,fp,.618,bw-.208,portrait?.744:.582,.14,.084)
  for(const sign of [-1,1])disk(a.item,0xb47735,sign*(bw/2-.248),fp,.709,.053,.052)
  label(a.item,0,fp,.7,bw-.662,portrait?.603:.53,p.label(i),'#472a28',.312,2)
 }
 const baseY=portrait?-1.74:-1.31
 const desk=group(stage,0,baseY,.438)
 const ww=portrait?4.86:5.14,hh=portrait?1.966:1.43
 box(desk,bark,0,-.08,0,w-.82,hh+.286,.106,.124)
 for(let j=0;j<4;j++)box(desk,wood,0,-.075+(j-1.5)*(hh+.161)/4,.057,w-.914,(hh+.127)/4,.063,.042)
 batch(desk)
 const cover=group(stage,0,baseY,.798)
 box(cover,0x8a2837,0,-.045,-.158,ww,hh,.083,.098)
 box(cover,cream,.049,-.02,-.051,ww-.246,hh-.115,.194,.062)
 box(cover,0xbd3349,0,.018,.07,ww,hh,.093,.108)
 box(cover,0x982840,-ww*.427,.007,.032,.353,hh+.035,.357,.12)
 for(let s of [-1,1])box(cover,gold,-ww*.427,.348*hh*s,.191,.298,.063,.061)
 box(cover,0x7e2933,.173,.014,.152,ww-.958,hh*.697,.084,.122)
 box(cover,cream,.173,.025,.192,ww-1.029,hh*.622,.083,.084)
 box(cover,gold,ww*.352,-hh*.518,-.014,.217,.269,.046)
 const text=label(cover,.155,.034,.251,ww-1.198,hh*.562,p.subject,'#482532',.404,2)
 batch(cover)
 return (slip,last)=>{
  const moving=last>=0&&slip<.414
  for(let i=0;i<2;i++){
   const count=p.used.filter((q,j)=>q===i&&(!moving||j<p.used.length-1)).length
   marks[i].forEach((book,j)=>book.visible=j<count)
  }
  if(!moving)text.print(p.done?'All sorted!':p.subject)
  const u=moving?ease(slip/.414):0
  cover.position.set((last===1?1:-1)*(bw*.5+.74)*u,baseY+(sy-baseY)*u,.798+.869*sin(PI*u))
  const scale=moving?1-u*.94:last<0?1:.15+.85*ease((slip-.414)/.267)
  cover.scale.setScalar(scale)
  cover.rotation.set(-.16,.036,u*1.48-.021)
 }
}

export function cabinet(g,d,p,onChoose){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(37,innerWidth/innerHeight,.01,100)
 const r=g.r,stage=group(scene),ui=document.getElementById('controls3d')
 // Capture the same wall once while the hunt is paused. Only the cabinet
 // is redrawn thereafter. Background resolution is independent of text clarity.
 const backdrop=new T.WebGLRenderTarget(Math.min(720,r.domElement.width),Math.min(480,r.domElement.height))
 backdrop.texture.colorSpace=T.SRGBColorSpace
 r.setRenderTarget(backdrop)
 g.view(d.x+d.side*2.09,1.19,d.z,-d.side*PI/2,-.057,54,true)
 r.setRenderTarget(null);scene.background=backdrop.texture
 const shade=mesh(scene,new T.PlaneGeometry(80,80),new T.MeshBasicMaterial({transparent:true,color:0x0c2b31,opacity:.51,depthWrite:false}),0,0,-2)
 shade.renderOrder=-10
 scene.add(new T.HemisphereLight(0xfffbf7,0xd0ddeb,1.52))
 for(const [x,y,c,k] of [[-6,8,0xfff0d1,2.18],[3,-1,0xb1ddff,.76]]){
  const l=new T.DirectionalLight(c,k);l.position.set(x,y,5);scene.add(l)
 }
 const portrait=innerWidth/innerHeight<1.04,w=portrait?6.4:9.63,h=portrait?8.42:6.13
 const top=h/2,bottom=-top,t=p.type,n=p.n
 const base=accents[t],accent=glow[t],light=hex(accent)
 box(stage,0x0a2630,0,-.084,-.289,w+.09,h+.09,.46,.34)
 box(stage,base,0,0,-.149,w,h,.36,.31)
 box(stage,0x0b303a,0,-.019,.026,w-.19,h-.2,.091,.253)
 box(stage,t===3?0x653450:t===4?0x275755:slate,0,-.232,.082,w-.426,h-1.39,.103,.213)
 const head=top-.531
 for(let side of [-1,1])for(let v of [-1,1]){
  const x=side*(w/2-.237),y=v*(top-.257)
  disk(stage,ink,x,y,.108,.096);disk(stage,0xa3b2ac,x,y,.148,.071)
  box(stage,ink,x,y,.182,.104,.016,.009).rotation.z=.66
 }
 // Brushed label strip and speaker grille
 for(let j=0;j<5;j++){
  const x=-w/2+.606+.107*j
  box(stage,0x3e656b,x,head-.025,.126,.062,.29+.134*sin(j*.78),.047,.029)
  box(stage,0x041921,x,head,.151,.047,.26+.136*sin(j*.78),.029,.02)
 }
 label(stage,0,head,.166,w-2.68,.526,['SCHOOL INTERCOM','SECRET LOCKER','MIST MIXER','COPY PRESS','BOOK SORTER'][t],'#fff6d7',.373)
 const leds=[]
 for(let j=0;j<n;j++){
  let x=w/2-.58-(n-1-j)*.231
  disk(stage,0x071e25,x,head,.127,.101)
  leds.push(lamp(stage,0x547277,x,head,.164,.072))
 }
 const instruction=['Connect each question to its answer.','Tap the blocks in sentence order.','Choose the English word for each dose.','Tap the odd one out.','Tap the shelf for this book.'][t]
 const prompt=label(stage,0,top-1.232,.17,w-.86,.515,instruction,'#effff7',portrait?.266:.298,1)
 const reward=['Call Mr. Saymaz to the '+(p.data.to||'').toLowerCase(),'Unlock the two-way shortcut','Turn invisible for 12 seconds','Clear two jams to print two decoys','Earn 20 seconds of quiet steps'][t]
 const footer=label(stage,0,bottom+.389,.166,w-1.11,.443,reward,light,.263)
 const parts=[],cords=[],sockets=[],flying=[],colors=[0xffbf30,0x6afacf,0xf589c4],chambers=[],slots=[]
 let message='',until=0,last=-1,when=-10,mistake=-1,wrongAt=-10,age=0,tip=null,latch,flaskTarget
 // Project each 3D surface into a native focusable hit area. The same events work for keyboard and touch.
 function button(id,x,y,z,bw,bh){
  const item=group(stage,x,y,z)
  const btn=document.createElement('button');btn.type='button';btn.dataset.part=id
  btn.setAttribute('aria-label',p.label(id));btn.onclick=()=>onChoose(id)
  ui.appendChild(btn)
  const rec={id,x,y,z,bw,bh,btn,item};parts.push(rec)
  return rec
 }
 let drawExtra
 const radioY=j=>-.234+(1-j)*(portrait?1.842:1.21)
 const span=portrait?.52:.85
 if(t===0){
  const bw=w/2-span-.435,bh=portrait?1.39:.942
  for(let i=0;i<6;i++){
   const j=i%3,side=i<3?-1:1,x=side*(span+bw/2),y=radioY(j)
   box(stage,0x122936,x,y-.041,.146,bw+.085,bh+.122,.087,.17)
   const rec=button(i,x,y,.218,bw+.12,bh+.166)
   const a=rec.item
   rec.face=box(a,cream,0,0,0,bw,bh,.165,.14)
   const plug=-side*(bw/2-.243)
   disk(a,0x655949,plug,0,.111,.177)
   disk(a,0x153340,plug,0,.154,.121)
   rec.dot=lamp(a,0x83938c,plug,0,.174,.066)
   sockets.push([x+plug,y])
   label(a,side*.183,0,.102,bw-.58,bh-.098,p.label(i),'#10343c',portrait?.248:.286,portrait?4:3)
  }
 }else if(t===1){
  const sh=portrait?1.05:.91,sy=top-(portrait?2.37:2.053)
  box(stage,0x102830,0,sy,.169,w-.859,sh+.16,.126,.159)
  
  const usable=w-1.07,sw=usable/4
  for(let i=0;i<4;i++){
   const x=(i-1.5)*sw
   box(stage,0x27505b,x,sy,.244,sw-.07,sh-.088,.048,.079)
   const slip=group(stage,x,sy,.295)
   slots.push(label(slip,0,0,.021,sw-.145,sh-.15,'· · ·','#b6d1d2',portrait?.25:.278,2))
   flying.push({slip,x,sy})
  }
  const bw=(w-1.25)/2,bh=portrait?1.27:.846,topY=portrait?.133:-.287,delta=portrait?1.587:1.106
  for(let i=0;i<4;i++){
   const x=(i%2?1:-1)*(bw+.215)*.5,y=topY-Math.floor(i/2)*delta
   box(stage,0x0b2531,x,y-.039,.164,bw+.082,bh+.121,.089,.146)
   const a=button(i,x,y,.288,bw+.128,bh+.152)
   a.face=box(a.item,cream,0,0,0,bw,bh,.221,.121)
   for(let side of [-1,1]){
    disk(a.item,0x835731,side*(bw*.5-.17),0,.113,.067)
    box(a.item,gold,side*(bw*.5-.17),0,.152,.081,.017,.012)
   }
   a.text=label(a.item,0,0,.119,bw-.552,bh-.07,p.label(i),'#16383b',portrait?.32:.354,2)
  }
  const yy=bottom+(portrait?1.431:.983)
  box(stage,0x0a2430,0,yy,.171,w-1.04,.251,.085,.101)
  for(let j=0;j<19;j++)box(stage,0x70939b,(j-9)*(w-1.55)/19,yy,.234,.035,.14,.03)
  latch=group(stage,0,yy,.29)
  box(latch,gold,0,0,0,1.251,.291,.133,.096)
  for(let i=-1;i<=1;i++)box(latch,0x6e4729,.132*i,0,.083,.038,.175,.04)
  batch(latch)
 }else if(t===3)drawExtra=pressHardware(stage,p,button,w,top,portrait,parts)
 else if(t===4)drawExtra=sorterHardware(stage,p,button,w,top,portrait,parts)
 else{
  const y=portrait?-.12:-.343,bw=(w-1.332)/3
  const sy=top-(portrait?2.28:1.991)
  box(stage,0x102a36,0,sy,.164,w-1.018,portrait?1.081:.788,.11,.153)
  tip=label(stage,0,sy,.232,w-1.39,.719,'',light,.418)
  for(let j=0;j<3;j++){
   const x=(j-1)*(bw+.181)
   const a=button(j,x,y,.283,bw+.09,portrait?2.863:2.205)
   const colors=[0xfa6147,0x40e3b1,0xffb02f]
   box(stage,0x0d2f40,x,y,.153,bw,portrait?2.953:2.28,.086,.231)
   for(let k=0;k<3;k++)box(stage,0x476477,x-.66,y+.04+.12*k,.225,.127,.029,.02)
   a.jar=group(a.item,0,portrait?.36:.237,.526)
   a.jar.scale.setScalar(portrait?1.112:.865)
   bottle(a.jar,colors[j],j)
   a.face=box(a.item,cream,0,portrait?-1.042:-.775,.184,bw-.092,portrait?.781:.618,.138,.118)
   a.text=label(a.item,0,portrait?-1.042:-.775,.274,bw-.228,portrait?.68:.55,p.label(j),'#132b3e',.302,2)
  }
  const cy=bottom+(portrait?1.69:1.269)
  flaskTarget=cy
  box(stage,0x0b2732,0,cy,.171,w-1.18,.712,.12,.201)
  for(let i=0;i<3;i++){
   const size=(w-1.7)/3
   const a=box(stage,0x436374,(i-1)*(size+.065),cy,.26,size,.452,.16,.141)
   a.userData.dynamic=true;chambers.push(a)
   for(let j=0;j<5;j++)box(stage,0x88aaa8,(i-1)*(size+.065)+(j-2)*size*.17,cy-.147,.354,.018,.104,.015)
  }
 }
 batch(stage)
 const splash=group(stage)
 for(let j=0;j<15;j++){
  const a=box(splash,[mint,gold,white][j%3],0,0,.5,.074,.162,.057)
  a.rotation.z=j*PI*.277
 }
 const beam=mesh(stage,new T.CylinderGeometry(.073,.048,1,12),flat(0x64f9de),0,0,1.24)
 let doneAt=-50
 function paint(){
  for(let j=0;j<n;j++)leds[j].material.color.set(j<p.used.length?mint:0x58787c)
  for(const a of parts){
   const used=p.disabled(a.id),sel=p.focus===a.id
   a.btn.disabled=used||p.done
   if(t===3)a.btn.setAttribute('aria-label',p.label(a.id))
   a.btn.setAttribute('aria-pressed',sel?'true':'false')
   a.face.material.color.set(used?0x68edb8:sel?gold:cream)
   if(a.dot)a.dot.material.color.set(sel?gold:used?mint:0x486877)
  }
  if(!t){
   while(cords.length<p.joined.length){
    const [a,b]=p.joined[cords.length]
    cords.push(cord(stage,...sockets[a],...sockets[b],colors[a]))
   }
  }else if(t===1){
   for(let j=0;j<4;j++)slots[j].print(j<p.used.length?p.data[j]:'· · ·',j<p.used.length?'#8bffcf':'#a2c1c1')
  }else if(t===2){
   tip.print(p.done?'Mist ready!':p.data[p.requests[p.used.length]][1],'#fff0ac')
   for(let i=0;i<3;i++)chambers[i].material.color.set(p.used.includes(i)?[0xff8371,0x5bfada,0xffc556][i]:0x456673)
  }
 }
 function feedback(i,result){
  const wrong=result==='wrong'
  if(wrong){mistake=i;wrongAt=age}
  else if(result!=='select'){last=i;when=age}
  if(result==='done')doneAt=age
  message=wrong?['Try a different reply.','Try a different block.','Try a different bottle.','That one belongs. Try again.','Try the other shelf.'][t]:''
  until=age+1.19
  paint()
 }
 const xy=new T.Vector3()
 function project(a){
  const pt=(x,y)=>xy.set(x,y,a.z+.15).applyMatrix4(stage.matrixWorld).project(cam)
  const start=pt(a.x-a.bw/2,a.y+a.bh/2)
  const x=(1+start.x)*50,y=(1-start.y)*50,end=pt(a.x+a.bw/2,a.y-a.bh/2)
  a.btn.style.cssText='left:'+x+'%;top:'+y+'%;width:'+((1+end.x)*50-x)+'%;height:'+((1-end.y)*50-y)+'%'
 }
 let steady=false
 function draw(dt){
  age+=dt
  const enter=ease(age/.362)
  const viewport=innerWidth/innerHeight
  cam.aspect=viewport;cam.updateProjectionMatrix()
  const dist=max(h*.541,w*.548/viewport)/Math.tan(37*PI/360)+.67
  cam.position.z=dist;cam.updateMatrixWorld()
  stage.position.z=-dist*.48*(1-enter)
  stage.rotation.set(-.064-.132*(1-enter),d.side*(.021+.184*(1-enter)),.006*(1-enter))
  stage.updateMatrixWorld()
  if(!steady){parts.forEach(project);steady=enter===1}
  shade.material.opacity=enter*.555
  const slip=age-when,jolt=age-wrongAt
  for(const a of parts){
   const used=p.disabled(a.id),sel=p.focus===a.id
   const wrong=mistake===a.id&&jolt<.46
   a.item.position.x=a.x+(wrong?.091*sin(jolt*46)*(1-jolt/.46):0)
   a.item.position.z=a.z+(sel?.078:used?-.047:0)
   a.face.material.color.set(wrong?0xff8165:used?0x61e7b2:sel?gold:cream)
   if(a.jar){
    const q=used?(a.id===last?ease(slip/.54):1):0
    a.jar.position.y=(portrait?.36:.221)+sin(PI*q)*.17
    a.jar.rotation.z=q*PI
    a.jar.scale.setScalar((portrait?1.112:.865)*(1-q*.23))
   }
  }
  if(drawExtra)drawExtra(slip,last)
  if(latch){
   latch.position.x=(p.used.length-2-(1-ease(slip/.39)))*(w-2.58)/4
   for(const [j,{slip:tile,x,sy}] of flying.entries()){
    const u=j===p.used.length-1&&last>=0?1-ease(slip/.318):0
    const start=parts[last]
    tile.position.set(x+((start?.x??0)-x)*u,sy+((start?.y??0)-sy)*u,.295+.427*u+.52*sin(PI*u))
    tile.rotation.z=.132*sin(u*PI);tile.scale.setScalar(1+sin(u*PI)*.29)
   }
  }
  if(cords.length&&last>=0)cords[cords.length-1].geometry.setDrawRange(0,48*Math.ceil(ease(slip/.29)*24))
  beam.visible=t===2&&slip>.31&&slip<.74&&last>=0
  if(beam.visible){
   const a=parts[last],l=a.y-flaskTarget-.23
   beam.material.color.set([0xff805a,0x7bffda,0xffd452][last])
   beam.position.set(a.x,a.y-l/2-.172,1.12);beam.scale.y=l*sin(PI*(slip-.31)/.43)
  }
  splash.visible=p.done&&age-doneAt<1.25
  if(splash.visible)for(let j=0;j<15;j++){
   const a=splash.children[j],u=(age-doneAt)/1.25
   a.position.set(sin(j*2.93)*(1.6+u*2.9),cos(j*3.2)*(1+u*2.47)+u*(1-2.48*u),1.34)
   a.rotation.z=j+u*5;a.scale.setScalar(1-u)
  }
  let instructionNow=p.done?['Connected!','Passage unlocked!','Mixture complete!','Both jams cleared!','Every book is home!'][t]:age<until&&message?message:t===0&&p.focus>=0?(p.focus<3?'Now tap the answer.':'Now tap the question.'):instruction
  prompt.print(instructionNow,p.done?'#78ffc7':age<until&&message?'#ffbf91':'#fffbe9')
  if(p.done)footer.print(['Mr. Saymaz is on his way!','Tap Travel to slip through.','12 seconds of invisibility','Two wind-up decoys ready!','Quiet steps for 20 seconds'][t],'#89ffce')
  r.render(scene,cam)
 }
 paint()
 return {draw,feedback,dispose(){ui.replaceChildren();backdrop.dispose();dispose(scene)}}
}

export function tunnel(g){
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(71,innerWidth/innerHeight,.013,40)
 sc.background=new T.Color(0x143642);sc.fog=new T.Fog(0x87ffdb,3,17)
 sc.add(new T.HemisphereLight(0xf3fff2,0xb1eaef,1.74))
 const long=group(sc)
 for(let s of [-1,1]){
  box(long,0x1d4853,s*1.56,0,-14,.13,3.18,34);box(long,0x132b3b,0,s*1.56,-14,3.2,.13,34)
  for(let j=0;j<18;j++){
   const z=-j*1.86
   box(long,0x537377,s*1.431,0,z,.199,2.84,.14)
   box(long,0x277673,0,s*1.41,z,2.94,.2,.141)
   box(long,0xffbd33,.355*s,-1.333,z+.69,.843,.017,.198).rotation.y=s*-.5
   for(let a of [-1,1])box(long,0x86ffdf,s*1.301,.856*a,z,.084,.565,.144)
  }
 }
 batch(long)
 return {draw(u){
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
  cam.position.z=1.04-u*15;cam.rotation.z=.064*sin(PI*2*u)
  g.r.render(sc,cam)
 },dispose(){dispose(sc)}}
}
export function mistEffect(player){
 const shroud=group(player.root),bubbles=[]
 for(let i=0;i<10;i++){
  const r=i%3===0?.031:.017
  bubbles.push(lamp(shroud,i%3?0x96ffea:0xffffb9,0,0,0,r))
 }
 let mats=[],form=-1
 return function show(on,time,f){
  if(on&&form!==player.current){
   form=player.current
   // Keep the outline readable while the costume is semi-transparent.
   const cache=new Set()
   player.model.traverse(a=>{
    if(!a.isMesh||a.material.transparent||cache.has(a.material))return
    const mat=a.material;cache.add(mat);mats.push([mat,mat.opacity,mat.depthWrite])
    mat.transparent=true;mat.opacity=.53;mat.needsUpdate=true
   })
  }else if(!on&&mats.length){
   for(const [mat,opacity,depth] of mats){mat.transparent=false;mat.opacity=opacity;mat.depthWrite=depth;mat.needsUpdate=true}
   mats=[];form=-1
  }
  shroud.visible=on
  if(!on)return
  const [x,y,z]=player.pos
  shroud.position.set(x,y,z)
  for(let i=0;i<bubbles.length;i++){
   const u=(time*1.19+i*.171)%1,a=i*2.4+time*3
   const m=f.r+.15+.035*sin(u*6+i)
   bubbles[i].position.set(m*sin(a),.03+u*(f.h+.28),m*cos(a));bubbles[i].scale.setScalar(.14+sin(u*PI))
  }
 }
}
