import {passable,zone,ground} from './plan.js'
// The seeker needs space for his shoulders. Vents are never part of this graph.
const spacing=.2,cols=132,rows=243,N=cols*rows
const X=i=>(i%cols)*spacing-5.6,Z=i=>Math.floor(i/cols)*spacing-7.2
const index=(x,z)=>Math.round((z+7.2)/spacing)*cols+Math.round((x+5.6)/spacing)
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function buildPaths(solid){
 const fit=passable(solid),free=(x,z)=>fit(x,z,false,.252,1.83)
 const cells=new Uint8Array(N),visit=new Int32Array(N),queue=new Int32Array(N),back=new Int32Array(N)
 let stamp=0
 for(let i=0;i<N;i++)cells[i]=+free(X(i),Z(i))
 const dirs=[1,-1,cols,-cols]
 // Only the connected school floor reachable from the hall can be searched.
 const start=index(7.6,0)
 let tail=1
 cells[start]=2;queue[0]=start
 for(let h=0;h<tail;h++){
  const i=queue[h]
  for(let d of dirs)if(cells[i+d]===1){
   cells[i+d]=2;queue[tail++]=i+d
  }
 }
 function clear(a,b){
  const n=Math.ceil(distance(a,b)/.058)
  for(let j=1;j<=n;j++)if(!free(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false
  return true
 }
 function nearest(p,from=false){
  const c=index(p.x,p.z),area=zone(p.x,p.z)
  let best=Infinity,found=-1
  for(let r=0;r<=15;r++){
   for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
    if(Math.abs(a)!==r&&Math.abs(b)!==r)continue
    const i=c+a+b*cols
    if(cells[i]!==2)continue
    const x=X(i),z=Z(i)
    let metric=(x-p.x)**2+(z-p.z)**2
    if(area<8&&zone(x,z)!==area)metric+=.82
    if(metric>=best||from&&!clear(p,{x,z}))continue
    best=metric;found=i
   }
   if(best<((r+.45)*spacing)**2)break
  }
  return found
 }
 function path(a,b){
  if(clear(a,b))return [{x:b.x,z:b.z}]
  const begin=nearest(a,true),end=nearest(b)
  if(begin<0||end<0)return []
  let t=1
  ++stamp;visit[begin]=stamp;queue[0]=begin
  for(let h=0;h<t&&visit[end]!==stamp;h++){
   const i=queue[h]
   for(let d of dirs){
    const j=i+d
    if(cells[j]!==2||visit[j]===stamp)continue
    visit[j]=stamp;back[j]=i;queue[t++]=j
   }
  }
  if(visit[end]!==stamp)return []
  let raw=[]
  for(let i=end;;i=back[i]){
   raw.push({x:X(i),z:Z(i)})
   if(i===begin)break
  }
  let result=[],last=a
  // A short line sweep removes grid corners, retaining physical clearance at every turn.
  for(let i=raw.length-1;i>=0;){
   let next=i
   for(let j=i-1;j>=0;j--){
    if(clear(last,raw[j]))next=j
    else break
   }
   last=raw[next];result.push(last);i=next-1
  }
  if(distance(last,b)>.045&&clear(last,b))result.push({x:b.x,z:b.z})
  return result
 }
 return {free,path,clear,fit,count:tail}
}

// Horizontal bins of actual triangles from the school. A ray through an open door
// or underneath a tabletop is different from a ray through the wood.
export function buildSight(V,I,parts){
 const C=48,R=86,size=.59,num=C*R,ix=x=>Math.floor((x+6)/size),iz=z=>Math.floor((z+7.5)/size)
 const lists=Array.from({length:num},()=>[])
 const limit=parts.find(t=>t.name==='Horizon').from
 for(let i=0;i<limit;i+=3){
  const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3
  if(Math.min(V[a+1],V[b+1],V[c+1])>2.3)continue
  const left=Math.max(0,ix(Math.min(V[a],V[b],V[c]))),right=Math.min(C-1,ix(Math.max(V[a],V[b],V[c])))
  const start=Math.max(0,iz(Math.min(V[a+2],V[b+2],V[c+2]))),end=Math.min(R-1,iz(Math.max(V[a+2],V[b+2],V[c+2])))
  for(let z=start;z<=end;z++)for(let x=left;x<=right;x++)lists[z*C+x].push(i)
 }
 const bins=lists.map(a=>Uint32Array.from(a))
 let tested=new Uint32Array(limit/3),generation=0
 function ray(x,y,z,u,v,w){
  const dx=u-x,dy=v-y,dz=w-z
  const left=ix(x),top=iz(z),right=ix(u),bottom=iz(w)
  const sx=Math.sign(dx),sz=Math.sign(dz)
  let a=left,b=top
  const stepX=dx===0?Infinity:size/Math.abs(dx),stepZ=dz===0?Infinity:size/Math.abs(dz)
  let nx=dx===0?Infinity:((a+(sx>0?1:0))*size-6-x)/dx
  let nz=dz===0?Infinity:((b+(sz>0?1:0))*size-7.5-z)/dz
  ++generation
  for(let cell=0;cell<C+R;cell++){
   const ids=bins[b*C+a]
   if(!ids)return false
   for(let j=0;j<ids.length;j++){
    const id=ids[j],key=id/3
    if(tested[key]===generation)continue
    tested[key]=generation
    const p=3*I[id],q=3*I[id+1],r=3*I[id+2]
    const ax=V[p],ay=V[p+1],az=V[p+2]
    const bx=V[q]-ax,by=V[q+1]-ay,bz=V[q+2]-az
    const cx=V[r]-ax,cy=V[r+1]-ay,cz=V[r+2]-az
    const px=dy*cz-dz*cy,py=dz*cx-dx*cz,pz=dx*cy-dy*cx
    const det=bx*px+by*py+bz*pz
    if(Math.abs(det)<1e-9)continue
    const tx=x-ax,ty=y-ay,tz=z-az,uu=(tx*px+ty*py+tz*pz)/det
    if(uu<0||uu>1)continue
    const qx=ty*bz-tz*by,qy=tz*bx-tx*bz,qz=tx*by-ty*bx
    const vv=(dx*qx+dy*qy+dz*qz)/det
    if(vv<0||vv+uu>1)continue
    const t=(cx*qx+cy*qy+cz*qz)/det
    if(t>.001&&t<.999)return false
   }
   if(a===right&&b===bottom)return true
   if(b===bottom||a!==right&&nx<nz){a+=sx;nx+=stepX}
   else{b+=sz;nz+=stepZ}
  }
  return false
 }
 return ray
}

