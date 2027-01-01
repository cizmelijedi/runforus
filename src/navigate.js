import {zone, ground} from './plan.js'
// The grid is derived from the real collision boxes. Build each height only on demand.
const step=.15, nx=175,nz=323,count=nx*nz
const X=k=>(k%nx)*step-5.4,Z=k=>Math.floor(k/nx)*step-7.05
const ID=(x,z)=>Math.round((z+7.05)/step)*nx+Math.round((x+5.4)/step)
export function navigatorFor(allowed){
 const grids=[],queue=new Int32Array(count),d=new Int32Array(count)
 let last=null,prevLow=null
 function create(low){
  const a=new Uint8Array(count)
  for(let i=0;i<count;i++)a[i]=+allowed(X(i),Z(i),low)
  return a
 }
 function wave(target,low){
  const g=grids[+low]??=create(low)
  d.fill(-1);let head=0,tail=0
  const [a,,b]=target.at,room=zone(a,b)
  for(let i=0;i<count;i++){
   if(!g[i]||Math.abs(X(i)-a)>1.21||Math.abs(Z(i)-b)>1.21)continue
   if((X(i)-a)**2+(Z(i)-b)**2<1.19**2&&zone(X(i),Z(i))===room){
    d[i]=0;queue[tail++]=i
   }
  }
  while(head<tail){
   const i=queue[head++]
   for(let j of [i+1,i-1,i+nx,i-nx])if(g[j]&&d[j]===-1){d[j]=d[i]+1;queue[tail++]=j}
  }
  last=target;prevLow=low
 }
 function next(x,z,low,target){
  if(target!==last||low!==prevLow)wave(target,low)
  function open(a,b){
   let n=Math.ceil(Math.hypot(x-a,z-b)/.065)
   for(let i=1;i<=n;i++)if(!allowed(x+(a-x)*i/n,z+(b-z)*i/n,low))return false
   return true
  }
  let id=ID(x,z),best=Infinity,k=-1
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
   let j=id+a+nx*b,s=(x-X(j))**2+(z-Z(j))**2
   if(d[j]>=0&&s<best&&open(X(j),Z(j))){best=s;k=j}
  }
  if(k<0||d[k]<1)return target
  let end=k
  for(let n=0;n<53&&d[k]>0;n++){
   let next=-1,best=Infinity
   for(let j of [k+1,k-1,k+nx,k-nx]){
    if(d[j]!==d[k]-1)continue
    const l=(X(j)-target.at[0])**2+(Z(j)-target.at[2])**2
    if(l<best){best=l;next=j}
   }
   if(next<0)break
   k=next
   if(open(X(k),Z(k)))end=k
  }
  if(!d[end]&&zone(x,z)===zone(target.at[0],target.at[2]))return target
  const a=X(end),b=Z(end)
  return {at:[a,ground(a,b)+(low?.201:1.02),b],way:true}
 }
 return next
}

