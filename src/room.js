import {doors} from './plan.js'
import * as T from './vendor/three.module.min.js'
export const W=4.9,D=5.6,H=3.85
export function build(offline=false,count=0){
 let seed=438;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const V=count?new Float32Array(count*3):[],N=[],C=[],I=count?new Uint32Array(count*3+12000):[],maps=count?new Uint32Array(count):[],
 far=count?new Uint32Array(count):[],parts=[],cards=[],solid=[],targets=[],copies=[]
 let nv=0,ni=0,nm=0,inProp=false
 let parent=new T.Matrix4(),start=0,layer=0
 const v=new T.Vector3(),p=new T.Vector3(),s=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),cm=new T.Matrix4(),m=new T.Matrix4(),nrm=new T.Matrix3()
 const pi=Math.PI,half=pi/2,{sin,cos}=Math
 const cache=new Map(),colors=new Map()
 function key(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
 function xf(x,y,z,ry=0,rx=0,rz=0,w=1,h=1,d=1){
  return cm.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(w,h,d))
 }
 function group(x,y,z,ry,fn,rx=0,rz=0){
  const old=parent;parent=parent.clone().multiply(xf(x,y,z,ry,rx,rz));fn();parent=old
 }
 function color(c){
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c)
 }
 function mesh(g,c,t){
  // Reuse a subset of the exact high-detail vertices, including their baked light.
  const off=nv/3,a=g.attributes.position.array,b=g.attributes.normal.array,l=g.index?.array
  m.multiplyMatrices(parent,t);nrm.getNormalMatrix(m)
  let ci=color(c)
  const params=g.parameters||{}
  if(!g.userData.mobile){
   let collapse=Array.from({length:a.length/3},(_,i)=>i)
   function compress(start,count,steps,rows,vertsToKeep=5){
    if(count<=vertsToKeep)return
    for(let y=0;y<rows;y++)for(let x=0;x<count;x++){
     let j=start+y*steps+x
     collapse[j]=j-x+Math.floor(Math.round(x*vertsToKeep/count)*count/vertsToKeep)%count
    }
   }
   if(g.type==='SphereGeometry'){
    let w=params.widthSegments,h=params.heightSegments,c=Math.min(w,6),d=Math.min(h,4)
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     let yy=Math.round(Math.round(j*d/h)*h/d),xx=Math.round(Math.round(i*c/w)*w/c)
     collapse[j*(w+1)+i]=yy*(w+1)+(yy===0||yy===h?0:xx)
    }
   }
   if(g.type==='CylinderGeometry'){
    const n=params.radialSegments
    const count=n>=14?Math.ceil(n*.59):5
    compress(0,n,n+1,2,count)
    for(const start of (params.radiusTop>0?[3*n+2,5*n+3]:[3*n+2]))if(start+n<collapse.length){
     compress(start,n,n+1,1,count)
     for(let j=start-n;j<start;j++)collapse[j]=start-n
    }
    if(!params.radiusTop)for(let i=0;i<=n;i++)collapse[i]=0
   }
   let farBox
   if(g.type==='BoxGeometry'){
    farBox=new Uint32Array(collapse.length)
    const {widthSegments:w,heightSegments:h,depthSegments:d}=params
    let begin=0
    for(const [nx,ny] of [[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]){
     for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const reduce=(x,n)=>n>=4?Math.min(n,2*Math.round(x/2)):x
      const distal=(x,n)=>n>=9?Math.min(n,5*Math.round(x/5)):n*Math.round(x/n)
      farBox[begin+j*(nx+1)+i]=begin+distal(j,ny)*(nx+1)+distal(i,nx)
      collapse[begin+j*(nx+1)+i]=begin+reduce(j,ny)*(nx+1)+reduce(i,nx)
     }
     begin+=(nx+1)*(ny+1)
    }
   }
   g.userData.distant=farBox||collapse;g.userData.mobile=collapse
  }
  if(count){
   const m=t.elements
   const maxDim=Math.max(Math.hypot(m[0],m[1],m[2])*(params.width||1),Math.hypot(m[4],m[5],m[6])*(params.height||1),Math.hypot(m[8],m[9],m[10])*(params.depth||1))
   const map=inProp?g.userData.mobile:g.userData.distant
   if(!inProp&&maxDim<.18)far.fill(off,nm,nm+map.length)
   else for(let i=0;i<map.length;i++)far[nm+i]=map[i]+off
  }
  for(let z of g.userData.mobile)maps[nm++]=z+off
  for(let j=0;j<a.length;j+=3){
   v.fromArray(a,j).applyMatrix4(m);V[nv++]=v.x;V[nv++]=v.y;V[nv++]=v.z
   if(offline){v.fromArray(b,j).applyMatrix3(nrm).normalize();N.push(v.x,v.y,v.z)
   C.push(ci.r,ci.g,ci.b)}
  }
  if(l)for(let j=0;j<l.length;j++)I[ni++]=l[j]+off
  else for(let j=0;j<a.length/3;j++)I[ni++]=off+j
 }
 const boxGeo=(a,b,d)=>key('b'+[a,b,d],()=>new T.BoxGeometry(1,1,1,a,b,d))
 function box(c,x,y,z,w,h,d,ry=0,rx=0,rz=0,res=3){
  mesh(boxGeo(Math.ceil(w/res),Math.ceil(h/res),Math.ceil(d/res)),c,xf(x,y,z,ry,rx,rz,w,h,d))
 }
 function rounded(c,x,y,z,w,h,d,r=.02,ry=0,rx=0,rz=0){
  // A single beveled prism, with shared edge normals.
  r=Math.min(w*.46,h*.46,d*.46,r)
  const g=key('r'+[w,h,d,r],()=>{
   let geo=new T.BoxGeometry(w,h,d,3,3,3),a=geo.attributes.position,b=geo.attributes.normal
   for(let i=0;i<a.count;i++){
    let t=v.fromBufferAttribute(a,i),nx=0,ny=0,nz=0
    const adjust=(v,h)=>(Math.sign(v)*(h-r+(Math.abs(v)>.7*h?r:0)))
    let u=adjust(t.x,w/2),k=adjust(t.y,h/2),l=adjust(t.z,d/2)
    nx=u-Math.sign(u)*(w/2-r);ny=k-Math.sign(k)*(h/2-r);nz=l-Math.sign(l)*(d/2-r)
    v.set(nx,ny,nz).normalize()
    a.setXYZ(i,u-nx+r*v.x,k-ny+r*v.y,l-nz+r*v.z)
    b.setXYZ(i,v.x,v.y,v.z)
   }
   return geo
  })
  mesh(g,c,xf(x,y,z,ry,rx,rz))
 }
 function pipe(c,x,y,z,r,h,ratio=1,segments=10,rx=0,rz=0,ry=0){
  mesh(key('p'+[ratio,segments],()=>new T.CylinderGeometry(ratio,1,1,segments)),c,xf(x,y,z,ry,rx,rz,r,h,r))
 }
 function ball(c,x,y,z,w,h=w,d=w,ry=0,rx=0,rz=0,seg=10){
  mesh(key('s'+seg,()=>new T.SphereGeometry(1,seg,Math.ceil(seg*.57))),c,xf(x,y,z,ry,rx,rz,w,h,d))
 }
 function bar(c,aa,bb,r,seg=7){
  const a=p.fromArray(aa),b=v.fromArray(bb)
  b.sub(a);let h=b.length();a.addScaledVector(b,.5)
  q.setFromUnitVectors(s.set(0,1,0),b.normalize())
  mesh(key('p'+[1,seg],()=>new T.CylinderGeometry(1,1,1,seg)),c,cm.compose(a,q,s.set(r,h,r)))
 }
 function flag(c,x,y,z,w,h,rz){
  const g=key('flag',()=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,0,-1,.076,.5,0,0],3))
   g.computeVertexNormals();return g
  })
  mesh(g,c,xf(x,y,z,0,0,rz,w,h,w))
 }
 function card(id,x,y,z,w,h,ry=0,rx=0,rz=0,tint=1){
  const a=parent.clone().multiply(xf(x,y,z,ry,rx,rz,w,h,1)),corners=[]
  for(const [xx,yy] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
   v.set(xx,yy,0).applyMatrix4(a);corners.push(v.x,v.y,v.z)
  }
  cards.push({id,corners,tint})
 }
 function center(x,y,z){return new T.Vector3(x,y,z).applyMatrix4(parent).toArray()}
 function block(x,y,z,w,h,d){
  const a=new T.Box3(new T.Vector3(x-w/2,y-h/2,z-d/2),new T.Vector3(x+w/2,y+h/2,z+d/2)).applyMatrix4(parent)
  solid.push([...a.min.toArray(),...a.max.toArray()])
 }
 function obj(name,hint,x,y,z,w,h,d,draw){
  const begin=ni
  inProp=true;draw();inProp=false
  targets.push({name,hint,at:center(x,y,z),radius:Math.max(w,h,d)/2,begin,end:ni})
 }
 function flush(name){
  parts.push({name,from:start,to:ni,last:nv/3});start=ni
 }
 const cream=0xffefd2,white=0xfffbeb,ink=0x203d50,teal=0x23878a,dark=0x185558,sky=0x5fb9dc,navy=0x325b98,leaf=0x6fb942,yellow=0xffb630,red=0xf05443,
 oak=0xd5813c,wood=0xf4b669,pine=0xffcb80,walnut=0x9b542f,rubber=0x263945,coral=0xf2704a, lilac=0x9173ce,rose=0xed6890
 const many=[red,teal,yellow,sky,navy,leaf,rose,coral,lilac]
 const pick=arr=>arr[Math.floor(rnd()*arr.length)]
 const X=[-2.76,-1.54,1.54,2.76],Z=[-1.64,.35,2.34]
 const win=[-3.64,0,3.64]
 function trim(x,y,z,w,h,d,c=cream){box(c,x,y,z,w,h,d,0,0,0,.52)}
 function wallBand(x,width,lower=true){
  if(lower){
   box(0x70c4b9,x,.583,-.058,width,1.166,.116,0,0,0,.18)
   box(0x358b88,x,.095,.015,width,.19,.057,0,0,0,.38)
   trim(x,.193,.031,width,.044,.056,0x50a699)
   for(let i=-width/2+.21;i<width/2;i+=.42)box(0x61afa7,x+i,.67,.008,.012,.907,.013)
   trim(x,1.167,.004,width,.089,.095,0x389b99)
   trim(x,1.23,.011,width,.058,.105,0xd4e9d0)
  }
  box(0xffebc5,x,(H+1.2)/2,-.058,width,H-1.2,.116,0,0,0,.19)
 }
 function wallDecor(len){
  trim(0,H-.075,0,len,.15,.19,0xfff6dc);trim(0,H-.168,.012,len,.061,.1,0xf4d4a3)
 }
 group(0,0,-D,0,()=>{wallBand(0,2*W);wallDecor(2*W)})
 // Open window bays let the baked sunlight through.
 group(-W,0,0,half,()=>{
  for(let a of [-5.28,-1.82,1.82,5.28])wallBand(a,Math.abs(a)>5?.64:1.03)
  for(let a of win){
   group(a,0,0,0,()=>{
    box(0x70c4b9,0,.43,-.045,2.66,.86,.12,0,0,0,.15)
    trim(0,.098,.013,2.69,.199,.061,0x358b88)
    box(cream,0,3.61,-.05,2.66,.48,.11,0,0,0,.24)
    for(let x of [-1.326,1.326])trim(x,2.11,.004,.172,2.68,.23,white)
    for(let y of [.837,3.413])trim(0,y,.034,2.78,.13,.23,white)
    trim(0,.812,.057,2.99,.102,.437,wood)
    trim(0,.866,.053,2.99,.038,.444,pine)
    for(let x of [-.45,.45])trim(x,2.15,.005,.069,2.53,.082,white)
    trim(0,2.701,.016,2.66,.078,.1,white)
    for(let x of [-1.18,1.18])box(ink,x,1.765,.083,.043,.21,.036)
    bar(oak,[-1.57,3.49,.182],[1.57,3.49,.182],.035)
    for(let sign of [-1,1]){
     ball(walnut,1.59*sign,3.49,.182,.06)
     for(let k=0;k<4;k++){
      const x=sign*(1.12+.099*k)
      const geo=key('fold'+sign,()=>{
       let g=new T.PlaneGeometry(1,1,6,6),a=g.attributes.position
       for(let j=0;j<a.count;j++){
        let f=a.getY(j)+.5,u=a.getX(j),d=1-.57*Math.sin(Math.PI*(f+.05))
        a.setXYZ(j,u*.127*d+sign*.154*(1-d),f*2.45-.05*cos(u*5)*(1-f),.064*cos(u*6.28)*d)
       }g.computeVertexNormals();return g
      })
      mesh(geo,k===0?0xffaa44:0xffb943,xf(x,.976,.188))
      box(0xf17a34,x+.075*sign,1.993,.214,.12,.083,.089)
      pipe(dark,x,3.479,.185,.017,.128,1,6)
     }
    }
   })
  }wallDecor(2*D)
 })
 box(0xfff2d2,0,H+.05,0,2*W,.10,2*D,0,0,0,.24)
 for(let z of [-3.7,-.04,3.62]){
  trim(0,H-.065,z-.97,9.8,.16,.157,0xf7deb7)
  for(let x of [-2.47,0,2.47]){
   for(let k of [-.506,.506])pipe(0xe2d8b9,x+k,3.705,z,.013,.26)
   rounded(0x688991,x,3.539,z,1.59,.09,.319,.033)
   rounded(white,x,3.478,z,1.544,.072,.287,.023)
   for(let k of [-.095,.095])box(white,x,3.441,z+k,1.44,.017,.035)
  }
 }
 flush('Shell')


 function book(x,y,z,c,rot=0,w=.279,h=.044){
  const begin=ni
  group(x,y,z,rot,()=>{
   box(c,0,h/2,0,w,h,w*.76)
   box(0xffedc9,.009,h/2,0,w-.01,h*.71,w*.761)
   box(cream,.018,h+.0006,-.026,w*.47,.002,.045)
   box(0xa88768,.017,h+.002,-.023,w*.3,.001,.005)
   box(c,-w*.423,h+.001,0,.008,.002,w*.73)
  })
  if(!inProp)copies.push({name:'Book',begin,end:ni,at:center(x,y+h/2,z),w,red:c===red})
 }
 function pencil(x,y,z,c,rotation=0){
  group(x,y,z,rotation,()=>{
   pipe(c,0,.008,0,.009,.159,1,6,0,half);pipe(0xf3cf97,-.091,.008,0,.009,.027,0,6,0,half)
   pipe(ink,-.104,.008,0,.003,.009,.25,5,0,half)
   pipe(rose,.087,.008,0,.009,.016,1,6,0,half)
  })
 }
 function bag(x,y,z,c,ry,hint){
  group(x,y,z,ry,()=>obj('Backpack',hint,0,.192,.005,.31,.411,.216,()=>{
   for(let h of [-1,1]){
    rounded(dark,h*.1,.178,-.084,.047,.29,.083,.017,0,0,h*.045)
    box(ink,h*.037,.408,0,.018,.052,.025)
   }
   box(ink,0,.429,0,.09,.017,.027)
   rounded(c,0,.205,0,.318,.389,.189,.086)
   rounded(ink,0,.204,.033,.321,.37,.131,.057)
   rounded(c,0,.205,.056,.32,.372,.127,.061)
   rounded(ink,0,.112,.127,.284,.166,.078,.03)
   rounded(c,0,.115,.135,.288,.157,.083,.03)
   box(yellow,0,.152,.177,.249,.014,.009)
   rounded(cream,0,.295,.121,.09,.062,.013,.005)
   box(ink,0,.295,.128,.054,.013,.004)
   box(ink,.091,.135,.188,.017,.039,.014,0,0,-.18)
   for(let s of [-1,1])rounded(ink,.159*s,.124,-.011,.044,.162,.13,.021)
  }))
 }
 function pouch(x,y,z,c,ry,hint){
  group(x,y,z,ry,()=>obj('Pencil case',hint,0,.05,0,.267,.1,.118,()=>{
   rounded(c,0,.044,0,.266,.088,.119,.039)
   rounded(ink,0,.057,0,.268,.014,.121,.006)
   rounded(c,0,.079,0,.261,.048,.116,.022)
   box(yellow,.08,.044,.068,.021,.038,.009,0,0,.22)
   box(cream,0,.103,0,.12,.002,.056)
   box(c,0,.105,0,.07,.002,.011)
  }))
 }
 function water(x,y,z,c,hint){
  group(x,y,z,0,()=>obj('Water bottle',hint,0,.147,0,.095,.288,.095,()=>{
   pipe(c,0,.113,0,.05,.217,1,14)
   pipe(white,0,.124,0,.0515,.069,1,14)
   pipe(c,0,.235,0,.05,.027,.604,14)
   pipe(ink,0,.253,0,.033,.033);pipe(c,0,.274,0,.035,.02)
   bar(ink,[.03,.257,0],[.074,.233,0],.008)
   bar(ink,[.074,.233,0],[.049,.201,0],.007)
   ball(sky,0,.126,.051,.016,.025,.004)
  }))
 }
 function cactus(x,y,z,hint){
  group(x,y,z,-.06,()=>obj('Cactus',hint,0,.183,0,.28,.369,.26,()=>{
   pipe(0xdd613b,0,.066,0,.074,.132,1.41,14);pipe(coral,0,.135,0,.113,.036,1,14)
   pipe(yellow,0,.064,0,.094,.022,1.05,14);pipe(walnut,0,.153,0,.094,.012)
   ball(0x489556,0,.237,0,.059,.115,.056)
   for(let s of [-1,1]){
    let u=.225+.019*s
    bar(0x67ac55,[0,u,0],[.093*s,u,0],.027);ball(0x459955,.093*s,u+.038,0,.028,.068,.028)
   }
   for(let i=0;i<6;i++)ball(rose,.023*cos(i),.344,.023*sin(i),.017,.024,.017)
   ball(yellow,0,.358,0,.017)
   for(let i=0;i<4;i++)ball(0xcde786,.021*(i%2?1:-1),.179+i*.041,.047,.004,.007,.005,0,0,0,6)
  }))
 }
 function plant(x,y,z,k=1,c=cream){
  const begin=ni
  group(x,y,z,0,()=>{
   pipe(c,0,.187*k,0,.181*k,.37*k,1.32,14);pipe(c,0,.385*k,0,.26*k,.093*k,1,14)
   pipe(walnut,0,.427*k,0,.235*k,.012*k);pipe(oak,0,.101*k,0,.201*k,.032*k,1.06,14)
   for(let j=0;j<13;j++){
    let t=j*2.4,a=(.17+rnd()*.37)*k,b=(.21+rnd()*.644)*k
    let px=sin(t)*a,py=.398*k+b,pz=cos(t)*a
    bar(0x388049,[0,k*.403,0],[px,py,pz],.012*k)
    ball(pick([0x72b64c,0x83c949,0x279365,0x36965b]),px*.89,py-.05*k,pz*.89,.108*k,.256*k,.046*k,t,.63+a*.56,0,7)
   }
  })
  copies.push({name:'Plant',begin,end:ni,at:center(x,y+k*.31,z),k})
 }
 function lamp(x,y,z){
  group(x,y,z,.32,()=>obj('Desk lamp','Look on the teacher’s desk.',0,.263,0,.387,.562,.275,()=>{
   pipe(dark,0,.018,0,.143,.036,.93,16);pipe(teal,0,.048,0,.117,.038,.75,16)
   bar(teal,[0,.055,0],[-.089,.313,0],.023);bar(teal,[-.089,.313,0],[.089,.534,0],.022)
   ball(yellow,-.089,.313,0,.042)
   pipe(teal,.136,.493,0,.108,.144,.414,16,0,.72)
   ball(cream,.091,.439,0,.077)
  }))
 }
 function apple(x,y,z){
  group(x,y,z,0,()=>obj('Apple','It’s red and sitting beside the teacher’s books.',0,.091,0,.183,.18,.16,()=>{
   for(let s of [-1,1])ball(red,.024*s,.074,0,.065,.078,.082)
   bar(walnut,[0,.124,0],[.017,.195,0],.009)
   ball(leaf,.046,.171,0,.044,.012,.02,.13,0,.55)
  }))
 }
 function cup(x,y,z,hint){
  group(x,y,z,0,()=>obj('Pencil cup',hint,0,.119,0,.163,.235,.169,()=>{
   pipe(yellow,0,.071,0,.066,.14,1.147,13)
   pipe(coral,0,.141,0,.081,.023);pipe(walnut,0,.154,0,.068,.003)
   for(let j=0;j<7;j++){
    let x=.055*cos(j),z=.052*sin(j),h=.238+.041*sin(j*3.6)
    bar(many[j],[x*.5,.09,z*.51],[x*1.285,h,z*1.285],.011)
    pipe(pine,x*1.285,h+.009,z*1.285,.011,.028,.05,6)
   }
  }))
 }
 function globe(x,y,z){
  group(x,y,z,.13,()=>obj('Globe','Look for the blue world near the board.',0,.286,0,.494,.598,.443,()=>{
   pipe(walnut,0,.024,0,.165,.05,.83,18);pipe(yellow,0,.052,0,.115,.02)
   pipe(walnut,0,.133,0,.026,.152)
   group(0,.333,0,0,()=>{
    ball(0x278ac7,0,0,0,.212,.212,.212,0,0,0,24)
    for(let i=0;i<24;i++){
     let a=i*2*pi/24,b=(i+1)*2*pi/24
     bar(yellow,[.235*cos(a),.235*sin(a),0],[.235*cos(b),.235*sin(b),0],.013)
    }
    for(let [t,h,w,d] of [[-.57,.106,.066,.061],[-.16,.07,.053,.048],[.36,.044,.091,.059],[.49,-.022,.049,.088],[1.02,.107,.1,.052],[-.85,-.06,.063,.084],[2.51,.05,.074,.09],[-1.93,.02,.07,.05],[1.23,-.096,.052,.039],[-2.62,-.08,.08,.09]]){
     let r=Math.sqrt(.189**2-h**2)
     ball(0x8bc44c,r*sin(t),h,r*cos(t),w,d,.032,t,-Math.asin(h/.189),t*.21,9)
    }
    pipe(cream,0,0,0,.213,.006,1,24)
   },0,-.28)
  }))
 }
 function desk(x,z,j,i){
  const hint=center(x,0,z)[0]>10?(j?'Back row':'Front row')+(i<2?' near the hall.':' near the windows.'):(j===0?'Front row':j===1?'Middle row':'Back row')+(i<2?' by the windows.':' by the noticeboard.')
  group(x,0,z,0,()=>{
   block(0,.746,0,1.098,.079,.606)
   rounded(oak,0,.741,0,1.107,.059,.614,.025)
   box(0xf8bb67,0,.773,0,1.093,.016,.601,0,0,0,.092)
   for(let s of [-1,1]){
    for(let t of [-1,1]){
     let a=s*.46,b=t*.212
     pipe(teal,a,.377,b,.024,.697)
     pipe(rubber,a,.034,b,.031,.068)
     block(a,.361,b,.062,.73,.062)
    }
    box(dark,.46*s,.691,0,.055,.046,.52)
    box(teal,.46*s,.174,0,.04,.041,.44)
   }
   box(teal,0,.691,-.194,.93,.061,.039)
   box(teal,0,.692,.183,.93,.046,.041)
   box(oak,0,.589,-.19,.91,.157,.022)
   box(0xb77037,0,.536,0,.915,.029,.38);block(0,.62,0,.96,.204,.42)
   if((i+j)%3===2)book(-.09,.55,.018,navy,-.03,.311,.059)
   for(let s of [-1,1])ball(cream,s*.494,.742,.307,.012,.012,.006,0,0,0,6)
   let idx=j*4+i,cover=[teal,coral,sky,leaf,navy,yellow,rose,lilac,sky,teal,coral,navy][idx]
   group((rnd()-.5)*.121,0,.648+.088*rnd(),.13*(rnd()-.5),()=>{
    for(let s of [-1,1]){
     for(let t of [-1,1]){
      bar(teal,[s*.219,.039,.206*t],[s*.185,.446,t*.168],.022)
      pipe(rubber,.219*s,.028,t*.206,.029,.058)
      block(.205*s,.213,t*.189,.079,.453,.079)
     }
     bar(teal,[s*.187,.415,.162],[s*.186,.952,.241],.024)
    }
    box(teal,0,.394,.161,.384,.043,.048)
    rounded(0xb96332,0,.447,0,.51,.061,.466,.029)
    rounded(wood,0,.477,-.004,.507,.039,.464,.019)
    rounded(cover,0,.848,.235,.525,.247,.063,.031,0,.116)
    for(let s of [-1,1])ball(cream,s*.187,.838,.267,.015,.015,.011,0,0,0,6)
    block(0,.452,0,.526,.094,.46);block(0,.722,.221,.527,.51,.077)
    if([0,2,5,7,9,10].includes(idx)){
     bag(.068,.449,.35,[navy,rose,red,teal,red,sky,yellow,navy,red,navy,coral,sky][idx],0,hint);block(.07,.64,.35,.333,.435,.216)
    }
   })
   let a=.782
   if(idx%3!==1){
    group(-.05,a,.04,(rnd()-.5)*.52,()=>{
     box(cover,0,.014,0,.443,.03,.296)
     for(let s of [-1,1]){
      box(cream,.108*s,.03,0,.209,.028,.281,0,0,s*-.045)
      for(let k=0;k<7;k++)box(0xadbdba,.113*s,.046,k*.028-.069,.152,.001,.003,0,0,s*-.042)
     }
     pencil(.132,.046,.04,yellow,-1.3)
    })
   }else {
    book(.018,a,.019,cover,.138,.293,.051);pencil(-.23,a,.019,red,1.3)
   }
   if(idx%4===2 ||idx===1)water(.401,a,-.144,cover,hint)
   if(idx%4===0 ||idx===7)pouch(.331,a,.039,idx===0?red:teal,1.044,hint)
   if(idx===1||idx===9)cup(-.409,a,-.15,hint)
   if(idx===2||idx===4||idx===11)book(-.374,a,-.048,rose,.06,.246)
   if(idx===8||idx===5)group(-.38,a,-.04,-.26,()=>obj('Lunch box',hint,0,.066,0,.263,.135,.19,()=>{
    rounded(red,0,.055,0,.25,.108,.192,.032)
    rounded(yellow,0,.112,0,.263,.036,.205,.016);box(cream,0,.1,.105,.072,.052,.013)
    ball(white,0,.131,0,.039,.003,.039)
   }))
   if(idx===3||idx===9)group(.347,a,.084,.3,()=>obj('Calculator',hint,0,.02,0,.154,.045,.214,()=>{
    rounded(ink,0,.019,0,.151,.034,.211,.015);box(0xaeccbe,0,.037,-.063,.117,.003,.048)
    for(let j=0;j<12;j++)box(j===11?red:cream,(j%3-1)*.04,.04,.066-Math.floor(j/3)*.031,.032,.009,.022)
   }))
   if(idx===6||idx===11)group(.056,a,-.197,-.116,()=>obj('Ruler',hint,0,.004,0,.393,.021,.048,()=>{
    box(yellow,0,.006,0,.39,.011,.048);for(let j=0;j<18;j++)box(ink,-.17+.02*j,.012,-.011,.002,.002,j%5===0?.024:.014)
   }))
   if(idx===10||idx===3)group(-.335,a,.029,.5,()=>obj('Eraser',hint,0,.024,0,.114,.046,.074,()=>{
    rounded(white,0,.024,0,.117,.047,.075,.012);box(rose,-.019,.024,0,.061,.05,.079)
   }))
  })
 }
 for(let j=0;j<3;j++){for(let i=0;i<4;i++)desk(X[i],Z[j],j,i);flush('Desks '+j)}


 // The front teaching wall.
 group(0,0,-D,0,()=>{
  rounded(walnut,0,2.056,.082,5.53,1.98,.158,.045)
  box(0x17615e,0,2.063,.167,5.36,1.80,.028,0,0,0,.17)
  for(let x of [-2.722,2.722,-1.461,1.461])trim(x,2.065,.172,.063,1.878,.076,wood)
  for(let y of [1.13,2.998])trim(0,y,.171,5.5,.071,.094,pine)
  rounded(ink,0,2.092,.234,2.889,1.715,.149,.054)
  card('screen',0,2.1,.312,2.748,1.546)
  card('left',-2.09,2.061,.184,1.151,1.732)
  card('right',2.09,2.061,.184,1.151,1.732)
  trim(0,1.105,.25,5.568,.039,.225,wood)
  for(let x of [-2.414,-1.71,1.706,2.471])box(cream,x,1.149,.26,.136,.042,.041)
  box(coral,1.994,1.163,.254,.215,.074,.105)
  for(let j of [-1,1])rounded(ink,j*2.998,2.75,.12,.234,.427,.19,.032)
  for(let j of [-1,1])for(let dy of [-.067,.077])pipe(dark,j*2.998,2.75+dy,.215,.056,.013,1,10,half)
  // Republic flag
  card('flag',-3.815,2.42,.074,1.19,.791)
  bar(walnut,[-4.49,2.828,.061],[-3.146,2.828,.061],.019)
  // Clock
  group(0,3.338,.092,0,()=>obj('Clock','It is high above the smart board.',0,0,0,.541,.54,.111,()=>{
   pipe(ink,0,0,0,.279,.113,1,40,half);pipe(white,0,0,.062,.251,.017,1,40,half)
   card('clock',0,0,.075,.489,.489)
  }))
  group(3.951,0,.01,0,()=>{
   box(0xa6572d,0,2.359,0,1.38,1.759,.11);card('abc',0,2.36,.061,1.30,1.677)
  })
  // A short string of pennants.
  for(let s of [-1,1]){
   function cord(x){return [s*(.53+x),3.6-.367*sin(x*.819),.223]}
   for(let j=0;j<10;j++){
    let a=j*.413,b=a+.413
    bar(walnut,cord(a),cord(b),.006)
    let p=cord((a+b)/2)
    flag(many[(j+(s<0?0:3))%9],...p,.336,.306,s*-.313*cos((a+b)*.409))
   }
  }
 })
 group(-2.55,0,-3.81,.03,()=>{
  block(0,.43,0,2.037,.855,.912)
  for(let s of [-1,1]){
   box(dark,s*.816,.42,0,.103,.826,.719)
   box(teal,s*.81,.077,0,.17,.123,.753)
  }
  box(0x257a79,0,.523,.279,1.59,.624,.064,0,0,0,.204)
  box(0x3e9990,0,.536,.319,1.432,.472,.025)
  rounded(walnut,0,.837,0,2.102,.093,.967,.033)
  box(wood,0,.894,0,2.091,.033,.954,0,0,0,.104)
  globe(-.708,.911,.025)
  for(let j=0;j<3;j++)book(.618,.911+j*.069,.132,[teal,cream,red][j],.16-.106*j,.381,.069)
  apple(.64,1.118,.139)
  lamp(-.25,.911,-.147)
  obj('Mug','Check the teacher’s desk.',.257,1.012,-.1,.213,.193,.164,()=>{
   pipe(sky,.257,1,-.1,.074,.181,1.15,14)
   pipe(walnut,.257,1.089,-.1,.075,.008,1,14)
   mesh(key('handle',()=>new T.TorusGeometry(.049,.013,6,14)),sky,xf(.349,1,-.1))
   ball(cream,.257,1,-.02,.032,.034,.003)
  })
  for(let s of [-1,1])bar(ink,[s*.195,0,-.672],[s*.167,.636,-.819],.027)
  rounded(dark,0,.466,-.818,.564,.148,.526,.066)
  rounded(teal,0,.834,-1.017,.598,.742,.158,.073,0,-.156)
  block(0,.565,-.83,.601,1.119,.585)
 })
 function pinboard(width,height,y=2.161){
  box(oak,0,y,.053,width,height,.106)
  box(0xc98147,0,y,.117,width-.144,height-.139,.038,0,0,0,.281)
  for(let s of [-1,1]){
   trim(s*(width-.061)*.5,y,.14,.071,height,.057,wood)
   trim(0,y+s*(height-.061)*.5,.14,width,.071,.064,wood)
  }
 }
 function paper(id,x,y,w,h,rz){
  box(cream,x,y,.146,w+.033,h+.033,.016,0,0,rz)
  card(id,x,y,.16,w,h,0,0,rz)
  ball(red,x-.4*h*sin(rz),y+.42*h,.176,.023,.023,.021)
 }
 group(W,0,0,-half,()=>{
  // Student work
  group(-.24,0,0,0,()=>{
   pinboard(4.44,1.632,2.375)
   paper('space',-1.632,2.349,.731,1.086,.082)
   paper('art',-.639,2.58,.861,.641,-.095)
   paper('fish',-.597,1.962,.744,.453,.059)
   paper('map',.842,2.363,1.829,1.151,.047)
   for(let i=0;i<5;i++)ball(many[i],-.967+.161*i,3.004,.149,.021)
   box(wood,0,1.356,.116,4.58,.158,.083)
   for(let i=0;i<8;i++){
    let x=-1.91+i*.546
    box(ink,x,1.308,.182,.034,.124,.119)
    if(i===1||i===4||i===6){
     bag(x,.847,.244,many[i+1],0,'Check the coat hooks.');block(x,1.04,.244,.351,.466,.278)
    }
   }
  })
  box(0x7c948e,-2.734,1.821,.131,.377,.588,.206)
  box(cream,-2.734,1.824,.24,.314,.524,.036)
  for(let j=0;j<3;j++)box(ink,-2.734,1.923+j*.043,.264,.227,.014,.012)
  box(red,-2.699,1.721,.277,.066,.083,.042)
 })
 function bookshelf(x,z,ry,w,rows){
  group(x,0,z,ry,()=>{
   let h=.489*rows+.14
   block(0,h/2,0,w,h,.481)
   box(0xaa602d,0,h/2,-.193,w,h,.073,0,0,0,.22)
   for(let s of [-1,1])box(oak,s*(w*.5-.041),h/2,0,.092,h,.504)
   for(let j=0;j<=rows;j++){
    box(wood,0,.091+j*.489,0,w+.041,.087,.5,0,0,0,.172)
    if(j===rows)continue
    let x=-w*.5+.133,y=.139+j*.489
    if(j===0){
     for(let k=0;k<3;k++){
      let t=(k-1)*(w-.2)/3
      rounded([teal,coral,navy][k],t,.283,.011,w*.274,.294,.415,.035)
      box(cream,t,.312,.22,.19,.071,.005);box(ink,t,.312,.227,.138,.013,.011)
     }
     continue
    }
    while(x<w*.5-.25){
     let u=.051+rnd()*.064,hh=.216+.172*rnd(),c=pick(many)
     if(rnd()<.081&&x<w*.5-.6){
      for(let i=0;i<3;i++)book(x+.196,y+.074*i,.018,pick(many),.13*rnd(),.363,.074)
      x+=.452;continue
     }
     box(c,x+u/2,y+hh/2,.027,u,hh,.255)
     box(cream,x+u/2,y+hh*.761,.158,u*.697,.031,.006)
     box(yellow,x+u/2,y+.047,.158,u*.94,.008,.006)
     x+=u+.006
    }
   }
  })
 }
 // Back wall and reading nook. 
 bookshelf(2.885,5.219,pi,2.771,4)
 bookshelf(-2.30,5.227,pi,2.18,3)
 group(0,0,D,pi,()=>{
  group(.077,0,0,0,()=>{
   pinboard(2.63,1.34,2.154);paper('reading',0,2.136,2.346,1.036,.014)
  })
  card('numbers',3,2.711,.039,1.412,1.666)
  card('art',-3.098,2.913,.05,1.162,.669)
 })
 for(let i=0;i<1;i++){
  let c=[teal,sky,red,yellow][i]
  group(4.527,0,2.536+i*.673,-half,()=>{
   block(0,1.063,0,.654,2.093,.531)
   rounded(dark,0,1.079,0,.673,2.116,.55,.041)
   for(let y of [.573,1.593]){
    rounded(c,0,y,.288,.639,.987,.048,.019)
    for(let j=0;j<3;j++)box(dark,0,y+.288+.047*j,.317,.321,.017,.012)
    box(cream,0,y+.134,.321,.22,.077,.018)
    box(ink,-.197,y-.017,.334,.046,.174,.066)
   }
  })
 }
 function basket(x,y,z){
  group(x,y,z,0,()=>obj('Basketball','It rolled near the back door.',0,.17,0,.34,.34,.34,()=>{
   ball(0xff8027,0,.17,0,.168,.168,.168,0,0,0,18)
   for(let i of [0,1,2,3]){
    const k=i<2?0:.102
    const g=key('hoop'+k,()=>new T.TorusGeometry(k?.132:.168,.005,4,23))
    mesh(g,0x442a28,xf(i>1?(i===2?k:-k):0,.17,0,i===0?0:half,i===0?.394:0,i*.29))
   }
  }))
 }
 basket(3.905,.01,3.905)
 group(-.069,0,4.86,pi,()=>{
  block(0,.224,0,2.065,.465,.701);rounded(0x239999,0,.212,0,2.07,.41,.752,.146)
  rounded(0x51bec0,0,.41,0,2.088,.207,.767,.088)
  rounded(0x3aa5a2,0,.642,-.295,2.09,.673,.216,.106,0,-.096)
  for(let s of [-1,1])rounded(s>0?yellow:coral,s*.759,.695,-.015,.571,.473,.204,.097,0,-.35,s*.291)
  obj('Teddy bear','It’s waiting in the reading corner.',-.049,.756,.049,.47,.517,.331,()=>{
   const fur=0xc17440,mocha=0x613c2b
   ball(fur,0,.712,.069,.155,.18,.124)
   ball(fur,0,.935,.089,.178,.163,.156)
   ball(cream,0,.896,.213,.104,.069,.048)
   ball(mocha,0,.914,.252,.036,.025,.025)
   for(let s of [-1,1]){
    ball(fur,s*.131,1.044,.084,.074)
    ball(0xf0a575,s*.134,1.045,.126,.043)
    ball(ink,s*.071,.958,.228,.019)
    ball(fur,s*.148,.728,.119,.068,.127,.072,0,0,s*.545)
    ball(fur,s*.106,.587,.166,.081,.09,.112)
    ball(cream,s*.106,.585,.254,.059,.057,.025)
   }
   pipe(red,0,.807,.091,.128,.041,1.1)
  })
 })
 // Other props
 cactus(2.717,2.092,5.172,'On top of the tall bookcase.')
 plant(-4.298,0,-4.628,1.237,coral);block(-4.298,.31,-4.628,.55,.62,.55)
 plant(-4.281,0,3.5,.893,white);block(-4.281,.228,3.5,.465,.456,.465)
 plant(-4.754,.885,-2.928,.61,red);plant(-4.711,.885,3.219,.584,teal)
 group(-2.94,1.611,5.117,.33,()=>obj('Rocket','Check the low bookcase near the windows.',0,.278,0,.356,.591,.3,()=>{
  pipe(white,0,.287,0,.113,.344,1,15);pipe(red,0,.529,0,.114,.159,.11,15)
  pipe(sky,0,.341,-.114,.055,.018,1,12,half)
  for(let s of [-1,1])rounded(red,.114*s,.101,0,.062,.207,.069,.021,0,0,.278*s)
  pipe(ink,0,.069,0,.077,.075,.863)
 }))
 group(-2.12,1.611,5.18,-.3,()=>obj('Radio','There’s music equipment facing the last row.',0,.192,0,.516,.379,.225,()=>{
  rounded(navy,0,.151,0,.527,.303,.217,.041)
  for(let s of [-1,1]){
   pipe(ink,.141*s,.135,-.108,.089,.026,1,16,half)
   pipe(teal,.141*s,.135,-.132,.051,.013,1,13,half)
   box(ink,s*.148,.336,0,.031,.077,.024)
  }
  box(ink,0,.379,0,.328,.039,.033);bar(ink,[.16,.251,0],[.246,.54,0],.007)
  box(yellow,0,.235,-.112,.156,.027,.019)
 }))
 group(3.618,0,-4.847,0,()=>obj('Wastebasket','Near the classroom door.',0,.244,0,.429,.51,.429,()=>{
  pipe(teal,0,.229,0,.162,.449,1.34,16);pipe(dark,0,.458,0,.229,.056,1,16);pipe(ink,0,.487,0,.203,.009,1,16)
  for(let j=0;j<5;j++)ball(cream,.092*sin(j*3),.5,.071*cos(j*3),.079,.061,.081,j,1,1,5)
  block(0,.233,0,.401,.467,.401)
 }))
 group(-4.46,0,1.893,half,()=>obj('Football','On the floor by the windows.',0,.146,0,.298,.298,.298,()=>{
  ball(white,0,.146,0,.146,.146,.146,0,0,0,16)
  for(let j=0;j<10;j++){
   let a=j*2.4,y=(j-4.5)*.026,l=Math.sqrt(.142*.142-y*y)
   ball(ink,l*sin(a),.146+y,l*cos(a),.048,.046,.008,a,-Math.asin(y/.142),a,6)
  }
 }))
 flush('Other')



 const mint=0x8cd4be,blue=0x92c6e9,peach=0xf49d68,plum=0x80549a,gold=0xffcb39,ice=0xc0e9ed
 function label(text,x,y,z,w,h,ry=0,c='154d54',rx=0){card('@'+c+text,x,y,z,w,h,ry,rx)}
 function sign(text,x,y,z,w,h,ry=0,c='154d54'){
  group(x,y,z,ry,()=>{
   rounded(ink,0,0,0,w+.12,h+.12,.092,.04)
   label(text,0,0,.052,w,h,0,c)
  })
 }
 function arch(i){
  const tint=[mint,blue,peach,0xd8abe2][i],shade=[teal,navy,0xa44c32,plum][i]
  const dir=i%2?-1:1,mid=i<2?0:13.2
  group(i%2?10.3:4.9,0,mid,-dir*half,()=>{
   let last=-5.6
   function panel(l,r){
    let x=(l+r)/2,w=r-l
    box(cream,x,2.47,0,w,2.76,.18,0,0,0,.32)
    box(tint,x,.56,0,w,1.12,.18,0,0,0,.26)
    box(shade,x,.105,0,w,.21,.23);box(shade,x,1.113,0,w,.072,.227)
    box(white,x,1.17,0,w,.065,.241)
   }
   for(let a of doors[i].map(z=>(z-mid)*dir).sort((a,b)=>a-b)){
    panel(last,a-1.025);last=a+1.025
    box(cream,a,3.31,0,2.05,1.08,.18,0,0,0,.27)
    for(let s of [-1,1]){
     box(shade,a+s*1.025,1.41,0,.161,2.82,.295)
     box(wood,a+s*.974,1.38,0,.046,2.76,.31)
     box(ink,a+s*1.024,.149,0,.171,.292,.31)
    }
    box(shade,a,2.766,0,2.24,.176,.308);box(yellow,a,2.679,0,1.937,.033,.264)
    box(shade,a,.006,0,2.033,.012,.453);box(gold,a,.013,0,1.67,.007,.047)
    sign(['6-C','SCIENCE LAB','LIBRARY','7-A'][i],a,3.146,-.15,1.63,.425,pi,['15766e','23529a','b84c28','7946a4'][i])
    sign('MAIN HALL',a,3.143,.15,1.48,.38)
   }
   panel(last,5.6)
   box(white,0,H-.08,0,11.22,.158,.279)
  })
 }
 function ductwall(x,z,dir,u,c){
  group(x,0,z,dir,()=>{
   for(let [l,r] of [[-4.9,u-.55],[u+.55,4.9]]){
    let w=r-l,a=(r+l)/2
    box(c,a,.565,-.059,w,1.13,.116,0,0,0,.24)
    box(dark,a,.106,0,w,.195,.092);box(teal,a,1.14,0,w,.085,.115)
   }
   box(cream,0,2.5,-.059,9.8,2.7,.116,0,0,0,.25)
   box(c,u,.955,-.059,1.1,.39,.116);box(teal,u,1.14,0,1.1,.085,.115)
   for(let s of [-1,1]){
    box(ink,u+s*.555,.384,.034,.132,.768,.213)
    box(gold,u+s*.569,.358,.144,.057,.49,.014)
   }
   box(ink,u,.754,.027,1.24,.108,.235);box(gold,u,.703,.117,1.01,.046,.081)
   label('PROP ONLY',u,.934,.02,.919,.193,0,'185461')
   for(let j=0;j<2;j++)for(let s of [-1,1])box(gold,u+.126*s,.012,.28+j*.245,.31,.01,.086,-s*.54)
  })
 }
 for(let i=0;i<4;i++)arch(i)
 for(let x of [4.9,10.3]){
  box(cream,x,H/2,6.6,.18,H,2,0,0,0,.255)
  box(teal,x,.581,6.6,.205,1.162,2);box(dark,x,.097,6.6,.234,.194,2)
 }
 ductwall(0,5.6,pi,4.02,mint);ductwall(0,7.6,0,-4.02,peach)
 ductwall(15.2,5.6,pi,-3.85,blue);ductwall(15.2,7.6,0,3.85,0xd8abe2)
 for(let x of [-4.02,19.05])group(x,0,6.6,0,()=>{
  for(let s of [-1,1]){
   box(0x4d8192,s*.594,.365,0,.088,.76,2,0,0,0,.14)
   box(s===1?0x438698:0x559bb1,0,s===1?.79:-.037,0,1.1,.074,2,0,0,0,.153)
   for(let j=-.82;j<1;j+=.391){
    box(ink,s*.538,.379,j,.046,.757,.039)
    box(ice,s*.507,.403,j,.024,.269,.031)
    box(ink,0,s===1?.727:.013,j,1.05,.031,.046)
   }
   box(gold,s*.428,.007,0,.052,.012,2)
  }
 })
 flush('Thresholds')
 function string(x,y,z,w,sag,num,k=1){
  const path=i=>[x+w*(i/num-.5),y-sag*sin(i*pi/num),z]
  for(let j=0;j<num;j++){
   let a=path(j),b=path(j+1)
   bar(ink,a,b,.012*k,5)
   flag([coral,gold,teal,sky,red,leaf][j%6],...path(j+.5),w*.77/num,.342*k,Math.atan2(b[1]-a[1],b[0]-a[0]))
  }
 }
 function lockers(x,z,ry,count,tone=0){
  group(x,0,z,ry,()=>{
   let w=count*.576
   block(0,1.022,0,w,2.044,.542)
   box(ink,0,1.02,0,w+.037,2.044,.514)
   box(white,0,2.057,0,w+.082,.079,.6)
   for(let i=0;i<count;i++){
    let c=[teal,0x36b8b2,0x57b3df,navy,red,coral,yellow,0x56b890][(tone+i)%8]
    group(.576*(i-(count-1)/2),0,.265,0,()=>{
     box(c,0,1.054,0,.555,1.925,.042)
     for(let t of [1.801,1.736,1.671,.319,.26])box(ink,0,t,.025,.286,.02,.022)
     box(cream,0,1.469,.036,.204,.096,.026)
     box(ink,0,1.461,.054,.09,.018,.009)
     box(ink,-.171,1.041,.058,.06,.226,.071);box(yellow,-.171,.981,.109,.043,.062,.033)
    })
   }
  })
 }
 function floor(x,z,w,d,c,step=.3){box(c,x,-.061,z,w,.122,d,0,0,0,step)}
 function plantpot(x,z,k=1,c=cream){plant(x,0,z,k,c);block(x,.42*k,z,k*.521,k*.84,k*.521)}
 group(7.6,0,0,0,()=>{
  floor(0,6.125,5.4,25.35,0xffe4af,.19)
  for(let z=-6.3;z<18.8;z+=.9)box(0xe0bc93,0,.001,z,5.35,.002,.012)
  for(let i=-2;i<=2;i++)box(0xe0bc93,.9*i,.001,6.125,.011,.002,25.35)
  for(let s of [-1,1]){
   box(teal,s*1.672,.004,6.125,.16,.007,25.35)
   box(0xf99636,s*1.484,.004,6.125,.081,.007,25.35)
   for(let z=-5.84;z<18.4;z+=1.8)box(teal,1.038*s,.004,z,.15,.006,.15,.785)
   box(cream,s*2.56,2.06,6.6,.24,3.62,.366)
  }
  box(0xffeccb,0,1.93,-6.55,5.4,3.86,.22,0,0,0,.25)
  box(teal,0,.61,-6.413,5.38,1.22,.106)
  box(walnut,0,2.214,-6.384,3.846,1.648,.126)
  card('screen',0,2.219,-6.297,3.672,1.533)
  plantpot(-2.041,-5.91,1.38,yellow);plantpot(2.018,-5.931,1.296,coral)
  for(let i=0;i<7;i++){
   let z=-4.75+i*3.62
   box(white,0,3.861,z,5.4,.122,1.59)
   box(cream,0,3.728,z-.536,5.404,.184,.247)
   for(let s of [-1,1]){
    box(0xfcd590,s*1.903,3.846,z+1.804,1.593,.141,2.061)
    box(ink,s*1.097,3.807,z+1.795,.097,.184,2.087)
    for(let j=0;j<2;j++)box(cream,0,3.813,z+1.382+j*.663,2.204,.136,.082)
    box(ink,s*1.733,3.661,z+.04,1.126,.089,.471)
    box(white,s*1.733,3.604,z+.04,1.05,.052,.382)
   }
  }
  for(let z of [-1.91,3.038,8.313,14.018,18.22])string(0,3.631,z,5.37,.362,13)
  for(let [z,txt,back] of [[.625,'COURTYARD   ↑','MAIN HALL'],[10.552,'STAIRS   ↑','6-C   •   SCIENCE']]){
   for(let s of [-1,1])box(ink,s*.854,3.413,z,.029,.74,.029)
   sign(txt,0,2.926,z,2.216,.431,pi)
   label(back,0,2.926,z+.052,2.216,.431)
  }
  lockers(-2.291,-.016,half,8,2);lockers(2.296,.384,-half,7)
  lockers(2.291,7.384,-half,9,5);lockers(-2.291,13.152,half,8)
  group(-2.6,0,6.595,half,()=>{pinboard(2.751,1.78);paper('map',0,2.169,2.34,1.475,-.021)})
  group(2.599,0,14.085,-half,()=>{pinboard(3.109,1.69);paper('space',-.904,2.177,.893,1.321,.061);paper('art',.53,2.188,1.599,1.153,-.036)})
  plantpot(-2.12,5.534,1.15,teal);plantpot(2.089,15.37,1.23,gold)
  for(let x of [-2.401,2.401])box(cream,x,H/2,18.788,.602,H,.241)
  box(teal,0,3.557,18.766,4.29,.601,.196)
  label('COURTYARD',0,3.546,18.644,2.47,.428,pi)
 })
 flush('Hall')


 function roomBase(tone,side,floorTone){
  floor(0,0,9.8,11.2,floorTone,.205)
  let j=tone===blue? .8:.4
  for(let z=-5.6+j;z<5.55;z+=j)box(tone===blue?0x99babc:0xc98b57,0,.001,z,9.8,.001,.011)
  if(j===.8)for(let x=-4;x<=4;x+=.8)box(0x99babc,x,.001,0,.012,.001,11.2)
  group(side*4.9,0,0,-side*half,()=>{
   box(tone,0,.421,0,11.2,.842,.117,0,0,0,.24)
   box(dark,0,.08,.04,11.2,.16,.119)
   box(white,0,3.594,0,11.2,.512,.153)
   for(let i=-1;i<=1;i++){
    let a=i*3.712
    for(let s of [-1,1])box(cream,a+1.698*s,2.068,0,.326,2.582,.155)
    for(let k=-2;k<=2;k++)box(white,a+k*.761,2.09,.034,.092,2.62,.117)
    for(let y of [.876,2.767,3.337])box(white,a,y,.03,3.1,.085,.138)
    box(wood,a,.832,.054,3.457,.128,.415)
    box(tone,a,3.158,.124,3.277,.411,.067);box(ink,a,2.943,.129,3.294,.055,.118)
   }
  })
  box(white,0,H+.064,0,9.8,.128,11.2,0,0,0,.671)
  for(let i=-1;i<=1;i++){
   let z=i*3.65
   box(wood,0,3.764,z-1.276,9.8,.176,.207)
   for(let a of [-2.14,2.14]){
    pipe(ink,a,3.516,z,.018,.677,1,6)
    pipe(tone,a,3.159,z,.416,.261,.425,12)
    pipe(white,a,3.02,z,.367,.041,1,12)
   }
  }
 }
 function table(x,z,w,d,h,c,top){
  block(x,h-.06,z,w,.13,d)
  box(c,x,h-.094,z,w,.084,d)
  box(top,x,h-.033,z,w+.026,.066,d+.026,0,0,0,.147)
  for(let s of [-1,1])for(let t of [-1,1]){
   let a=x+s*(w/2-.152),b=z+t*(d/2-.152)
   box(c,a,h*.447,b,.099,.88*h,.099)
   box(ink,a,.049,b,.114,.098,.114);block(a,h*.5,b,.114,h,.114)
  }
 }
 function stool(x,z,c){
  pipe(ink,x,.291,z,.044,.5);pipe(ink,x,.026,z,.204,.052,.89)
  pipe(c,x,.567,z,.236,.112,1,14)
  block(x,.293,z,.409,.602,.409)
 }
 function vessel(x,y,z,c,k=1){
  pipe(c,x,y+.118*k,z,.126*k,.211*k,.304,12)
  pipe(ice,x,y+.25*k,z,.041*k,.081*k,1)
  pipe(ink,x,y+.304*k,z,.055*k,.03*k)
  box(white,x,y+.082*k,z+.1*k,.071*k,.052*k,.01,0,-.31)
 }
 function atom(x,y,z,k){
  for(let j=0;j<3;j++)group(x,y,z,j*pi/3,()=>{
   mesh(key('atom',()=>new T.TorusGeometry(1,.037,5,30)),ice,xf(0,0,0,0,0,0,k,k*.55,k))
   ball([coral,sky,yellow][j],j%2?k:-k,0,0,k*.128)
  },0,j*pi/3-.21)
  ball(yellow,x,y,z,k*.231)
 }
 // Science lab
 group(15.2,0,0,0,()=>{
  roomBase(blue,1,0xc5e3df)
  group(0,0,-5.6,0,()=>{
   wallBand(0,9.8)
   box(ink,0,2.156,.043,4.326,2.232,.142)
   box(0x1e5370,0,2.163,.125,4.202,2.091,.037)
   label('SCIENCE LAB',0,2.702,.168,3.27,.53,0,'1e5370')
   label('H₂O   +   CO₂    →    ?',0,1.883,.172,3.27,.544,0,'1e5370')
   for(let s of [-1,1]){
    pinScience(s)
    function pinScience(s){card(s<0?'space':'map',s*3.417,2.23,.049,s<0?1.21:2.041,s<0?1.716:1.285)}
   }
  })
  for(let s of [-1,1]){
   group(s*2.35,0,-4.99,0,()=>{
    box(navy,0,.466,0,4.53,.932,.875)
    block(0,.51,0,4.563,1.02,.906)
    for(let j=-2;j<=2;j++){
     box(blue,j*.889,.494,.453,.858,.801,.068);box(ink,j*.889,.801,.495,.391,.043,.051)
     vessel(.81*j,1.02,0,pick(many),1.15)
    }
    box(white,0,.972,0,4.607,.096,.997)
   })
   for(let j=0;j<2;j++){
    let x=s*2.106,z=j*3.147-1.276
    table(x,z,2.512,1.082,.94,navy,0x336f80)
    for(let a of [-1,1])stool(x+.706*a,z+.877,j?coral:blue)
    for(let a=-1;a<=1;a++)vessel(x+.272*a-.14,.94,z+.043,[rose,teal,gold][1+a],rnd()+.884)
    book(x+.864,.94,z-.224,coral,.123,.451)
    box(cream,x-.795,.98,z-.153,.437,.078,.251)
    for(let k=0;k<4;k++){
     pipe(many[2*k],x-.95+k*.104,1.15,z-.15,.037,.27)
     pipe(ice,x-.95+k*.104,1.321,z-.15,.037,.072)
    }
   }
  }
  obj('Atom','Above the centre aisle.',0,2.546,.43,1.85,1.559,1.45,()=>{
   bar(ink,[0,2.544,.43],[0,3.85,.43],.013);atom(0,2.546,.43,.889)
  })
  group(2.86,.94,1.998,-.62,()=>obj('Microscope','On the bench near the vent.',0,.307,0,.376,.684,.38,()=>{
   rounded(white,0,.05,0,.334,.099,.39);pipe(ink,0,.112,.09,.076,.05)
   bar(white,[0,.09,-.122],[0,.474,-.19],.052)
   bar(white,[0,.455,-.19],[0,.513,.11],.067)
   box(ink,0,.259,.018,.339,.049,.255);pipe(ink,0,.432,.102,.062,.206,1,10,-.16)
   pipe(white,0,.542,.093,.079,.11);pipe(ink,0,.64,.079,.051,.098)
   pipe(gold,0,.434,-.134,.048,.207,1,10,0,half)
  }))
  group(-2.787,.94,-1.02,0,()=>obj('Robot','On a front bench by the hall.',0,.37,0,.422,.701,.275,()=>{
   rounded(white,0,.253,0,.27,.276,.184,.034);rounded(yellow,0,.511,0,.387,.261,.257,.065)
   rounded(ink,0,.51,.108,.303,.169,.058,.025);pipe(ink,0,.719,0,.013,.183);ball(red,0,.819,0,.052)
   for(let s of [-1,1]){
    ball(ice,.068*s,.51,.143,.032);pipe(navy,.077*s,.071,0,.042,.142)
    bar(ink,[.14*s,.313,0],[.229*s,.166,0],.026);ball(coral,.229*s,.166,0,.052)
   }
  }))
  group(-.547,0,5.35,pi,()=>{pinboard(4.291,1.981);paper('space',-1.133,2.127,1.052,1.568,.063);paper('fish',.743,2.171,2.18,1.329,-.041)})
  plantpot(-4.106,4.948,1.478,teal)
  lockers(-4.492,.496,half,6,1)
 })
 flush('Lab')
 // Library
 group(0,0,13.2,0,()=>{
  roomBase(peach,-1,0xfab96f)
  for(let [x,w] of [[-4.548,.705],[1.402,7.005]]){box(cream,x,1.925,5.6,w,3.85,.151);box(peach,x,.605,5.5,w,1.21,.085)}
  box(teal,-3.15,3.239,5.61,2.115,1.231,.178)
  for(let x of [-4.2,-2.1])box(dark,x,1.358,5.579,.155,2.716,.247)
  label('GARDEN RAMP',-3.15,2.992,5.505,1.867,.424,pi)
  for(let x of [-1.585,1.601])bookshelf(x,-5.194,0,3.117,5)
  for(let z of [-1.289,1.314]){
   bookshelf(2.205,z-.224,pi,3.365,3);bookshelf(2.205,z+.258,0,3.365,3)
   for(let j=0;j<4;j++)book(3.32,1.611+j*.079,z,pick(many),rnd()*.437,.415,.079)
  }
  bookshelf(4.457,0,-half,4.317,5)
  sign('LIBRARY',0,3.114,-5.314,3.613,.52,0,'aa4a28')
  string(0,3.66,-4.905,9.74,.721,21)
  for(let z of [-3.096,2.987])plantpot(-4.226,z,1.118,coral)
  for(let [r,c] of [[2.076,0x195f74],[1.953,gold],[1.917,teal],[1.663,0x4ab7ac]])pipe(c,-2.14,.009+(2.1-r)*.018,0,r,.013,1,44)
  table(-2.113,-.187,1.873,1.196,.587,oak,pine)
  for(let s of [-1,1]){
   group(-2.151,0,s*1.648,s===1?pi:0,()=>{
    rounded(0xc24732,0,.202,0,2.12,.401,.884,.13)
    rounded(coral,0,.627,-.294,2.1,.774,.312,.132)
    rounded(0xff9453,0,.411,.146,2.11,.203,.694,.099)
    for(let a of [-1,1])rounded(a>0?yellow:cream,.719*a,.688,.049,.548,.473,.238,.111,0,-.293,.392*a)
    block(0,.483,0,2.108,.973,.884)
   })
  }
  for(let i=0;i<4;i++)book(-2.616,.587+.077*i,.012,many[i],.112*i,.435,.077)
  obj('Teapot','On the table between the sofas.',-1.835,.819,-.09,.511,.438,.383,()=>{
   ball(yellow,-1.835,.766,-.09,.206,.194,.206);pipe(red,-1.835,.947,-.09,.142,.071,.751)
   ball(ink,-1.835,1.014,-.09,.045);bar(yellow,[-1.696,.775,-.09],[-1.481,.923,-.09],.046)
   mesh(key('jug',()=>new T.TorusGeometry(.119,.024,6,18)),red,xf(-2.034,.795,-.09))
  })
  table(1.353,4.761,3.161,1.155,.866,teal,pine)
  sign('RETURNS',1.358,2.213,5.423,2.54,.519,pi,'b74d2a')
  obj('Laptop','Look at the returns desk.',1.294,1.113,4.729,.735,.557,.432,()=>{
   box(ink,1.294,.901,4.542,.732,.071,.438)
   rounded(ink,1.294,1.113,4.729,.734,.497,.056,.023,0,.119)
   box(sky,1.294,1.113,4.688,.679,.43,.011,0,.119)
   for(let i=0;i<3;i++)box(cream,1.3,.942,4.387+i*.086,.586,.016,.058)
  })
  obj('Dictionary','The big red book on the returns desk.',2.313,.964,4.677,.586,.196,.456,()=>{
   book(2.313,.866,4.677,red,.048,.586,.196);label('DICTIONARY',2.313,1.068,4.677,.511,.136,pi+.048,'a52725',-half)
  })
  group(1.349,1.61,-1.238,-.518,()=>obj('Owl','It’s on one of the middle bookshelves.',0,.371,0,.504,.724,.451,()=>{
   ball(walnut,0,.259,0,.216,.264,.185);ball(wood,0,.536,0,.251,.206,.217)
   for(let s of [-1,1]){
    pipe(walnut,s*.17,.714,0,.103,.216,0,5);ball(cream,s*.109,.55,.173,.109)
    ball(ink,s*.105,.555,.254,.05);ball(oak,s*.191,.265,.066,.083,.199,.098,0,0,s*.212)
   }
   pipe(gold,0,.446,.234,.067,.129,0,5,pi)
  }))
  plantpot(4.092,4.857,1.51,teal)
 })
 flush('Library')


 // Classroom 7-A, art studio
 group(15.2,0,13.2,0,()=>{
  roomBase(0xe0a5ce,1,0xefbb85)
  box(cream,0,1.925,5.6,9.8,3.85,.175);box(plum,0,.562,5.49,9.8,1.124,.081)
  group(0,0,-5.546,0,()=>{
   box(wood,0,2.111,.062,5.492,2.276,.135);box(0x135454,0,2.111,.15,5.324,2.114,.061)
   label('7-A    /    ART CLUB',0,2.609,.189,3.821,.512,0,'135454')
   for(let i=-4;i<=4;i++)pipe(many[i+4],i*.464,1.78,.218,.161,.026,1,14,half)
   card('abc',-3.828,2.131,.009,1.262,1.64)
   string(0,3.733,.237,9.54,.442,22)
  })
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)desk(X[i],j*2.876-1.935,j,i)
  for(let s of [-1,1])group(2.259*s,0,4.49,s>0?pi-.35:pi+.35,()=>{
   for(let a of [-1,1])bar(oak,[a*.627,0,.231],[a*.135,2.21,-.056],.052)
   bar(oak,[0,.012,-.547],[0,2.339,0],.064)
   box(wood,0,.777,.187,1.716,.099,.259)
   box(white,0,1.409,.121,1.61,1.217,.071)
   card(s>0?'fish':'art',0,1.415,.162,1.496,1.094)
   for(let i=-2;i<=2;i++)pipe(many[i+2],i*.141,.882,.256,.052,.126)
   block(0,.959,0,1.58,1.926,.814)
  })
  sign('STUDENT GALLERY',0,3.164,5.434,3.381,.462,pi,'733986')
  for(let i=-3;i<=3;i++)card(['fish','art','space'][Math.abs(i)%3],i*1.29,2.436,5.49,1.016,.769,pi,0,i*.044)
  table(.145,-4.015,2.872,1.074,.851,plum,pine)
  group(-.535,.851,-3.921,0,()=>obj('Palette','On the art teacher’s table.',0,.059,0,.693,.12,.471,()=>{
   ball(wood,0,.049,0,.351,.048,.245)
   for(let i=0;i<6;i++)ball(many[i],.237*sin(i),.093,.151*cos(i),.062,.021,.049)
  }))
  group(.747,.851,-4.018,0,()=>obj('Paintbrush','Look for a tall brush in a purple pot.',0,.31,0,.238,.622,.282,()=>{
   pipe(plum,0,.153,0,.124,.306,1.142)
   pipe(ink,0,.312,0,.119,.011)
   pipe(wood,0,.493,0,.035,.391)
   pipe(white,0,.679,0,.055,.106)
   ball(red,0,.812,0,.062,.119,.06)
  }))
  lockers(-4.465,.599,half,4,4)
  bookshelf(4.483,-2.454,-half,2.501,2)
  plantpot(4.134,4.895,1.22,coral)
 })
 flush('Studio')
 // Stairs and garden access
 for(let [x,w] of [[-4.552,.696],[1.693,7.585],[14.903,10.809]]){
  box(0xffdfb6,x,1.922,18.892,w,3.846,.029,0,0,0,.44)
  box(0xec965c,x,.456,18.919,w,.901,.053)
 }
 box(0xffdfb6,-3.15,3.257,18.892,2.1,1.192,.029)
 sign('LIBRARY',-3.15,3.141,18.964,1.873,.398)
 for(let x of [4.962,10.239])box(cream,x,1.925,-6.078,.169,3.85,.96)
 box(cream,7.6,3.859,-6.02,5.4,.1,1.07)
 function rails(x,z,h,d){
  let n=Math.ceil(d/.85)
  for(let j=0;j<=n;j++){
   let a=j/n
   box(teal,x,.471-h*a,z+d*a,.079,1.092,.077)
   ball(gold,x,1.039-h*a,z+d*a,.093)
  }
  for(let y of [.377,.659,1.04])bar(y===1.04?oak:teal,[x,y,z],[x,y-h,z+d],y===1.04?.068:.026)
 }
 for(let j=0;j<15;j++){
  let z=18.8+.34*(j+.5),y=-(j+.5)*.16
  box(0xdeb880,7.6,y-.162,z,4.236,.324,.35,0,0,0,.22)
  box(0xffdd9a,7.6,y-.039,z,4.233,.086,.344)
  box(j%5===0?coral:teal,7.6,y-.027,z+.149,4.196,.069,.068)
 }
 box(0xf4b160,-3.15,-1.26,22.8,2.1,.12,8.352,0,Math.atan(.30),0,.243)
 for(let s of [-1,1]){
  rails(7.6+s*2.044,18.8,2.4,5.1);rails(-3.15+s*.99,18.8,2.4,8)
  bar(cream,[-3.15+s*.856,0,18.8],[-3.15+s*.856,-2.4,26.8],.039)
 }
 for(let [x,w] of [[-4.551,.698],[1.696,7.611],[14.91,10.822]]){
  box(0xe7ac73,x,-1.292,21.335,w,2.568,5.125,0,0,0,.371)
  box(0x7ebc60,x,.029,21.352,w,.067,5.145,0,0,0,.318)
  box(cream,x,-.137,23.899,w,.226,.117)
  box(teal,x,-2.209,23.907,w,.391,.088)
 }
 for(let x of [-4.54,-1.97])box(0xeba35d,x,-1.257,25.284,.245,.12,3.049,0,Math.atan(.30))
 for(let x of [-.068,2.557,11.532,14.766,18.282]){
  group(x,0,18.918,0,()=>{
   box(ink,0,2.082,0,2.158,1.924,.094)
   box(0x7acbdc,0,2.084,.053,2.069,1.823,.03)
   box(cream,0,2.084,.086,.082,1.879,.081)
   box(cream,0,2.491,.086,2.107,.072,.089)
   box(wood,0,1.082,.051,2.299,.137,.312)
   for(let j=-4;j<=4;j++)box(j%2?white:coral,j*.258,3.113,.251,.258,.089,.637,0,.29)
   for(let j=-2;j<=2;j++){
    box(teal,j*.336,1.212,.223,.329,.217,.253)
    ball(j%2?leaf:0x46a866,j*.336,1.347,.223,.201,.159,.141,0,0,0,6)
    ball(j%2?coral:gold,j*.336+.02,1.411,.35,.073,.064,.051,0,0,0,6)
   }
  })
 }
 box(0xc25d3d,7.6,4.064,18.825,25.48,.27,.517)
 box(white,7.6,3.842,18.825,25.38,.17,.361)
 sign('PROP PANIC',7.6,3.506,18.985,3.591,.568)
 bar(ink,[7.6,3.716,18.8],[7.6,7.142,18.8],.054)
 card('flag',8.797,6.242,18.8,2.387,1.589)
 function tree(x,z,k=1){
  group(x,0,z,0,()=>{
   pipe(walnut,0,1.266*k,0,.293*k,2.542*k,.65,8)
   for(let j=0;j<6;j++){
    let a=j*2.399,r=k*(j===5?0:1.1),u=r*cos(a),v=r*sin(a),y=(j===5?4.528:3.133+.577*sin(j*3.6))*k
    bar(0x975236,[0,1.535*k,0],[u,y,v],.114*k)
    ball([0x46a866,0x80bc44,0x379974,0x95c746,0x69b351,0x98cf54][j],u,y,v,1.414*k,1.376*k,1.344*k,a,0,0,7)
   }
  })
 }
 for(let x of [-.674,3.69,12.045,18.181])tree(x,21.49,.756)
 flush('Garden')
 // Courtyard
 group(0,-2.4,0,0,()=>{
  floor(7.6,32.2,25,16.6,0xffd392,.29)
  for(let i=0;i<20;i++)box(0xe2b37c,-4.88+1.25*i,.002,32.19,.017,.002,16.6)
  for(let j=0;j<14;j++)box(0xe2b37c,7.6,.002,23.91+j*1.25,25,.002,.018)
  for(let [x,z,w,r] of [[-4.9,32.21,16.6,half],[7.6,40.5,25,pi],[20.1,32.21,16.6,-half]]){
   group(x,0,z,r,()=>{
    box(0xe89c5a,0,.298,0,w,.592,.217);box(cream,0,.627,0,w,.091,.311)
    box(teal,0,1.267,0,w,.061,.079)
    for(let i=-w*.5;i<=w*.5;i+=.454)box(teal,i,.963,0,.038,.644,.042)
    for(let i=-w*.5;i<w*.5;i+=4.15){
     box(oak,i,.676,0,.307,1.352,.306);box(cream,i,1.397,0,.366,.116,.366)
    }
   })
  }
  for(let [x,z,k] of [[-2.764,29,.98],[.301,38.064,1.201],[17.391,38.3,1.183],[17.84,25.927,.96],[2.981,25.302,.843]]){
   pipe(0xc65d38,x,.252,z,1.22,.504,1,10)
   pipe(cream,x,.496,z,1.293,.135,1,10);pipe(0x80be48,x,.568,z,1.108,.061,1,10)
   tree(x,z,k);block(x,.474,z,2.211,.952,2.211)
   for(let i=0;i<9;i++)ball(pick([gold,rose,red,white]),x+.85*cos(i*.696),.647,z+.85*sin(i*.696),.114,.141,.111,0,0,0,6)
  }
  for(let [x,z,a] of [[3.647,38.865,pi],[14.361,38.837,pi],[13.16,24.953,0],[-3.961,32.512,half],[18.932,32.577,-half]]){
   group(x,0,z,a,()=>{
    block(0,.429,0,2.523,.847,.701)
    for(let s of [-1,1]){
     box(ink,s*.971,.232,0,.133,.436,.514);box(ink,s*.971,.564,-.277,.094,.872,.089)
    }
    for(let i=0;i<4;i++)box(oak,0,.449,-.207+.161*i,2.541,.097,.139)
    for(let j=0;j<2;j++)box(wood,0,.727+j*.176,-.202,2.54,.145,.084)
   })
  }
  group(9.47,0,32.122,0,()=>{
   box(0x339c9e,0,.008,0,13.112,.011,8.311,0,0,0,.308)
   for(let s of [-1,1]){
    box(white,0,.019,s*3.823,12.61,.009,.067);box(white,6.266*s,.02,0,.067,.01,7.701)
    box(coral,s*5.037,.022,0,2.39,.012,2.693)
    pipe(white,s*3.837,.021,0,1.36,.012,1,37);pipe(coral,s*3.837,.029,0,1.295,.012,1,37)
    group(6.985*s,0,0,-s*half,()=>{
     block(0,1.381,0,.413,2.777,.398)
     box(ink,0,1.421,0,.165,2.824,.165);box(coral,0,.664,0,.353,1.321,.334)
     bar(ink,[0,2.578,0],[0,3.144,.814],.087)
     box(ink,0,3.149,.838,1.922,1.241,.087);box(white,0,3.15,.89,1.841,1.16,.04)
     box(red,0,3.097,.929,.841,.592,.041);box(white,0,3.093,.957,.712,.479,.023)
     mesh(key('rim',()=>new T.TorusGeometry(.293,.029,6,24)),red,xf(0,2.819,1.256,0,half))
     for(let j=0;j<10;j++)for(let a of [-1,1]){
      let t=j*.628
      bar(white,[.289*sin(t),2.803,1.256+.289*cos(t)],[.189*sin(t+a*.855),2.397,1.256+.189*cos(t+a*.855)],.009,4)
     }
    })
   }
   box(white,0,.024,0,.069,.014,7.652)
   pipe(white,0,.034,0,1.489,.011,1,39);pipe(0x147678,0,.041,0,1.413,.011,1,39)
   pipe(gold,0,.053,0,.519,.012,1,18)
   basket(3.898,.03,-.626);targets[targets.length-1].hint='On the painted court by a hoop.'
  })
  // Play structure
  group(-1.025,0,34.029,0,()=>{
   for(let s of [-1,1])for(let t of [-1,1]){
    pipe(teal,s*.712,1.42,t*.741,.064,2.84)
    block(s*.712,1.42,t*.741,.116,2.84,.116)
   }
   box(wood,0,1.445,0,1.565,.136,1.593);block(0,1.445,0,1.565,.136,1.593)
   pipe(coral,0,3.134,0,1.474,1.076,.061,4,0,0,.785);ball(gold,0,3.716,0,.179)
   for(let s of [-1,1]){
    for(let j=0;j<5;j++)box(yellow,s*.698,1.794,j*.225-.409,.084,.688,.136)
    box(red,s*.701,2.144,0,.102,.108,1.491)
    box(teal,s*.412,.749,-.92,.063,1.625,.064,0,.245)
    box(coral,s*.521,.853,1.991,.114,.259,3.038,0,.523)
   }
   for(let i=0;i<6;i++)box(wood,0,.182+i*.234,-1.055+i*.057,.862,.078,.102)
   box(gold,0,.758,1.997,1.011,.125,2.941,0,.523)
   block(0,.762,1.116,1.096,1.524,4.372)
  })
  obj('Traffic cone','Near the foot of the main stairs.',5.052,.356,25.236,.581,.72,.565,()=>{
   box(ink,5.052,.047,25.236,.547,.092,.557)
   pipe(coral,5.052,.43,25.236,.235,.716,.182,12);pipe(white,5.052,.432,25.236,.166,.17,.735,12)
  })
  obj('Skateboard','On the bench across the court from the stairs.',14.383,.621,38.875,1.06,.241,.398,()=>{
   rounded(navy,14.383,.634,38.875,1.054,.091,.364,.044)
   for(let i of [-1,1])for(let s of [-1,1])pipe(coral,14.383+i*.35,.551,38.875+s*.149,.063,.056,1,9,half)
   for(let i=-1;i<=1;i++)box(gold,14.383+i*.137,.683,38.875,.064,.009,.303,.279)
  })
  for(let x of [-4.704,19.889])for(let z of [27.763,37.243])pipe(ink,x,2.93,z,.063,5.86)
  for(let z of [27.763,37.243])string(7.6,5.85,z,24.65,1.554,32,1.876)
 })
 flush('Court')


 // Miniature panorama on the other side of the windows.
 let skyBegin=parts[parts.length-1].last
 box(0x69d1dc,-26,-1.391,0,40,.22,89)
 for(let j=0;j<25;j++){
  const z=j*2.72-33
  ball(j%2?0x84b9ba:0x9bc5c4,-35,-1.91,z,8,3+rnd()*2.15,5)
 }
 for(let j=0;j<36;j++){
  let z=j*1.54-25,h=rnd()*1.591+.18
  box(pick([0xffdab0,0xffecd8,0xf6bc9b]),-25,h/2-.68,z,1.9,h+1.5,1.556)
  pipe(0xda7051,-25,h+.219,z,1.548,.475,.351,4,0,0,.781)
 }
 for(let j=0;j<10;j++)ball(white,-32,6+rnd()*8,j*4.2-19,2.995,1,3.763)
 for(let j=0;j<22;j++){
  let z=rnd()*30-15,x=-7-rnd()*6,y=-.59+rnd()*.56+(Math.abs(z)>6.01?1.15:0)
  pipe(walnut,x,-.67,z,.189,3.78)
  for(let k=0;k<3;k++)ball(pick([0x93ce5e,0x5ebb72,0x51a976,0xb3d852]),x+.414*cos(k*2),y+.363*cos(j*k),z+.81*sin(k*2),1.159,1.08,1.17,0,0,0,10)
 }
 for(let z of [-7.39,6.89]){
  for(let k of [-1,1])box(0xf24731,-20+k*.668,1.817,z,.21,6.552,.35)
  for(let y of [4.586,1])box(0xf4673e,-20,y,z,1.44,.21,.35)
 }
 box(0xe06757,-20,1.164,0,1.785,.231,38)
 for(let k of [-1,1])for(let j=-20;j<20;j++){
  const seg=i=>[-20+k*.681,1.754+2.969*sin(i*.116)**2,i*.548-.25]
  bar(white,seg(j),seg(j+1),.042,5);bar(white,seg(j),[-20+k*.681,1.2,j*.548-.25],.017,4)
 }

 box(0x68ccdf,8,-3.01,48,83,.48,20)
 box(0x68ccdf,34,-2.717,16,27,.477,48)
 for(let j=0;j<31;j++){
  let z=j*1.99-13,h=rnd()*3+1
  box(pick([0xffdab0,0xffecd8,0xf6bc9b]),30,h/2-1,z,3.6,h+1.94,2.059)
  pipe(0xda7051,30,h+.28,z,2.018,.68,.292,4,0,0,.781)
  if(j%2)tree(23+rnd()*3,z,.75+rnd()*.797)
  if(j%3===0)tree(-7.81,z,.77+rnd()*.525)
 }
 for(let j=0;j<17;j++){
  let x=j*3.52-21
  ball(j%2?0x81bfb4:0x86bdbb,x,-2.538,56,6,2+rnd()*3,4)
  if(j%3===1)for(let i=-1;i<=1;i++)ball(white,x+2*i,6.643+sin(j)*2.69,49,2.45-i*.55,1.651-.58*Math.abs(i),2)
  let h=rnd()*1.435+1
  box(pick([0xffdab0,0xffecd8,0xf6bc9b]),x,h/2-1.52,51,3.538,h+1.95,2.635)
  pipe(0xda7051,x,h-.33,51,2.601,.796,.332,4,0,0,.781)
 }
 flush('Horizon')
 if(count&&(ni>I.length||nv!==count*3))throw Error('Rebuild lighting after geometry edits')
 return {V,N,I,C,maps,far,targets,copies,cards,solid,parts,skyBegin}
}

