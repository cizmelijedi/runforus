import * as T from './vendor/three.module.min.js'
import {styles} from './progress.js'
// Normalised to the original props. All coloured pieces are baked to a single
// indexed mesh for both tiers. No additional live materials or network files.
const {PI,sin,cos}=Math
const navy=0x102644,blue=0x1554a2,coral=0xf04240,cream=0xfff5d8,lemon=0xffce36,amber=0xe27a1a,sky=0x49ebff,violet=0x6033bd
const up=new T.Vector3(-.38,.78,.54).normalize()
function special(id,old){
 const pts=[],cols=[],idx=[],v=new T.Vector3(),m=new T.Matrix4(),quat=new T.Quaternion()
 function paint(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const start=pts.length/3
  const col=new T.Color(c)
  m.compose(new T.Vector3(x,y,z),quat.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1))
  g.applyMatrix4(m)
  if(!g.attributes.normal)g.computeVertexNormals()
  const {position,normal,color}=g.attributes
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i);pts.push(v.x,v.y,v.z)
   if(c===null&&color){cols.push(color.getX(i),color.getY(i),color.getZ(i));continue}
   const n=v.fromBufferAttribute(normal,i),s=.51+.34*Math.max(-.3,n.dot(up))+.17*n.y+.135*n.z
   const shine=.11*Math.max(0,n.dot(up))**14
   cols.push(col.r*s+shine,col.g*s+shine,col.b*s+shine)
  }
  if(g.index)for(const k of g.index.array)idx.push(k+start)
  else for(let i=0;i<position.count;i++)idx.push(i+start)
  g.dispose()
 }
 const oval=(c,x,y,z,w,h=w,d=w,...r)=>paint(new T.SphereGeometry(1,18,12).scale(w,h,d),c,x,y,z,...r)
 const box=(c,x,y,z,w,h,d,...r)=>paint(new T.BoxGeometry(w,h,d),c,x,y,z,...r)
 const pipe=(c,x,y,z,r,h,b=r,...q)=>paint(new T.CylinderGeometry(r,b,h,24),c,x,y,z,...q)
 const loop=(c,x,y,z,r,t,...q)=>paint(new T.TorusGeometry(r,t,6,38),c,x,y,z,...q)
 function soft(c,x,y,z,w,h,d,r){
  const s=new T.Shape(),a=w/2,b=h/2
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r)
  s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
  const k=Math.min(.009,r*.32,d*.22)
  paint(new T.ExtrudeGeometry(s,{depth:d,bevelSize:k,bevelThickness:k,bevelSegments:2,curveSegments:4}),c,x,y,z-d/2)
 }
 function star(c,x,y,z,r,rx=0,ry=0,rz=0){
  const a=new T.Shape()
  for(let i=0;i<10;i++){
   const k=i%2?.48*r:r
   a[i?'lineTo':'moveTo'](k*sin(i*PI/5),k*cos(i*PI/5))
  }
  a.closePath()
  paint(new T.ExtrudeGeometry(a,{depth:r*.14,bevelEnabled:false}),c,x,y,z,rx,ry,rz)
 }
 if(id===0){
  loop(navy,0,.367,-.02,.051,.013)
  soft(navy,0,.188,-.032,.257,.343,.122,.056)
  soft(coral,0,.204,.037,.247,.345,.153,.067)
  soft(0xff6245,0,.218,.09,.226,.286,.059,.052)
  soft(navy,0,.1,.106,.228,.118,.059,.026)
  soft(blue,0,.097,.124,.218,.101,.044,.023)
  for(const s of [-1,1]){
   const x=.149*s
   pipe(navy,x,.154,-.015,.041,.196)
   pipe(cream,x,.185,-.015,.042,.123)
   pipe(lemon,x,.17,-.015,.044,.019)
   pipe(amber,x,.055,-.015,.029,.056,.046)
   oval(coral,x,.253,-.015,.042,.065,.042)
   for(let i=0;i<2;i++)box(cream,s*.076,.088+.026*i,.152,.054,.014,.012,0,0,.19*s)
  }
  oval(amber,0,.104,.151,.057,.057,.008)
  star(lemon,0,.104,.159,.051)
  box(lemon,0,.313,.126,.172,.009,.01)
  box(cream,.066,.294,.135,.013,.03,.014)
 }
 if(id===1){
  oval(0x36228d,0,.172,0,.17)
  for(let j=0;j<3;j++)loop(j===1?sky:0xb178ff,0,.172,0,.169,.005,0,PI*j/3+.18,.21)
  loop(lemon,0,.172,0,.17,.005,PI/2,.08,.17)
  for(let i=0;i<10;i++){
   const th=i*2.4,el=(i%2?.42:-.51),c=.171*cos(el)
   star(i%3===0?lemon:cream,c*sin(th),.172+.171*sin(el),c*cos(th),i%3?.019:.03,-el,th,.27)
  }
 }
 if(id===2){
  for(let j=0;j<2;j++)soft(violet,0,.008+j*.053,0,.366,.012,.273,.005)
  box(cream,0,.034,.004,.348,.043,.252)
  soft(0x381974,-.158,.034,0,.047,.066,.277,.012)
  for(let i=0;i<4;i++)box(lemon,-.158,.034,-.111+.073*i,.052,.071,.013)
  for(let s of [-1,1]){
   box(lemon,.024,.07,.113*s,.283,.004,.007)
   box(lemon,.024+.139*s,.07,0,.006,.004,.229)
   for(let t of [-1,1])star(cream,.024+.119*s,.073,.093*t,.016,-PI/2)
  }
  pipe(amber,.022,.075,0,.062,.008)
  pipe(0x1b2472,.022,.082,0,.056,.006)
  star(lemon,.022,.086,0,.053,-PI/2)
  box(coral,.117,.032,.147,.033,.008,.064)
 }
 if(id===4){
  for(let s of [-1,1]){
   pipe(navy,s*.088,.141,0,.061,.186)
   soft(cream,s*.088,.084,.019,.14,.113,.184,.038)
   soft(blue,s*.088,.031,.019,.147,.042,.189,.015)
   pipe(cream,s*.208,.327,0,.061,.195)
   oval(navy,s*.208,.226,.005,.065,.071,.064)
   oval(blue,s*.208,.438,0,.068,.069,.076)
   oval(amber,s*.22,.66,0,.048,.077,.073)
  }
  soft(cream,0,.337,0,.309,.287,.189,.076)
  soft(navy,0,.343,.103,.192,.132,.028,.027)
  star(lemon,-.044,.342,.128,.046)
  for(let j=0;j<3;j++)box(j===2?coral:sky,.044,.311+j*.031,.057,.014,.016)
  pipe(blue,0,.49,0,.141,.057)
  soft(cream,0,.662,.009,.443,.289,.218,.108)
  soft(blue,0,.665,.081,.39,.243,.112,.105)
  soft(navy,0,.661,.11,.36,.207,.081,.091)
  for(let s of [-1,1]){
   oval(sky,s*.087,.674,.158,.027,.048,.012)
   oval(cream,s*.087-.008,.694,.169,.011)
   box(0xe24e49,s*.135,.622,.16,.032,.01,.012)
  }
  for(let i=-4;i<=4;i++)oval(sky,i*.012,.596+i*i*.001,.157,.008)
  pipe(navy,0,.82,0,.009,.059);oval(coral,0,.85,0,.029)
 }
 if(id===5){
  paint(old.clone(),null)
  // Tricorn, gold pin and striped scarf.
  oval(navy,0,.548,-.006,.196,.109,.149)
  oval(navy,0,.523,0,.241,.018,.165)
  const s=new T.Shape()
  s.moveTo(-.246,0);s.quadraticCurveTo(-.16,-.044,0,-.013);s.quadraticCurveTo(.16,-.044,.246,0)
  s.lineTo(.234,.094);s.quadraticCurveTo(.134,.07,.091,.135);s.quadraticCurveTo(0,.224,-.091,.135)
  s.quadraticCurveTo(-.134,.07,-.234,.094);s.lineTo(-.246,0)
  for(let j=0;j<2;j++)paint(new T.ExtrudeGeometry(s,{depth:.01,bevelEnabled:false}).scale(1-j*.055,1-j*.115,1),j?navy:lemon,0,.514,.105+j*.011)
  star(lemon,0,.589,.13,.049)
  loop(coral,0,.295,0,.123,.029,PI/2)
  oval(coral,.07,.262,.117,.033,.059,.018,0,0,.54)
  oval(lemon,.035,.287,.138,.026)
 }
 if(id===6){
  soft(0x471358,0,.045,0,.519,.065,.514,.032)
  soft(lemon,0,.095,0,.474,.05,.468,.024)
  pipe(violet,0,.373,0,.066,.522,.235)
  for(let [y,r] of [[.182,.218],[.32,.173],[.592,.085]])pipe(lemon,0,y,0,r-.003,.026,r+.005)
  pipe(cream,0,.245,0,.193,.056,.211)
  pipe(amber,0,.644,0,.128,.091,.096)
  loop(lemon,0,.62,0,.112,.016,PI/2)
  for(let j=0;j<7;j++){
   let a=j*2*PI/7
   pipe(lemon,.108*sin(a),.716,.108*cos(a),.005,.111,.059)
   oval(j%2?coral:sky,.108*sin(a),.774,.108*cos(a),.024)
   oval(coral,.12*sin(a),.655,.12*cos(a),.018)
  }
  star(lemon,0,.393,.152,.04,-.25)
 }
 const model=new T.BufferGeometry()
 model.setAttribute('position',new T.Float32BufferAttribute(pts,3));model.setAttribute('color',new T.Float32BufferAttribute(cols,3));model.setIndex(idx);model.computeBoundingBox()
 return model
}
export const costumes=original=>Object.fromEntries(styles.map(model=>[model.id,special(model.id,original[model.id])]))
