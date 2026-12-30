// Small depth-buffered character pass for Canvas-only devices and the model viewer.
// The surface is cropped in model space, so cost stays independent of screen size.
import * as T from './three.module.min.js';
import {makeRunner} from './runner.js';
const {max,min,ceil,floor,sqrt,abs,pow}=Math;
const gamma=Float32Array.from({length:4096},(_,i)=>i<13?i*.805:255*(1.055*pow(i/4095,1/2.4)-.055));
export function makePortrait(){
 const base=new T.Group(),actor=makeRunner(base),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const world=new T.Matrix4(),projection=new T.Matrix4(),view=new T.Matrix4(),eye=new T.Euler();
 let image,depth,width,height,data,x0,y0,scale;
 let buffer=new Float32Array(48000);
 function allocate(k,room){
  const W=ceil(k*(room?5.7:4.3)),H=ceil(k*(room?3.48:3.21));
  if(width!==W||height!==H){
   width=canvas.width=W;height=canvas.height=H;
   depth=new Float32Array(W*H);
   image=ctx.createImageData(W,H);data=image.data
  }
  depth.fill(-100);data.fill(0);x0=W/2;y0=H-k*(room?.65:.49);scale=k
 }
 function mesh(node){
  if(!node.isMesh)return;
  const g=node.geometry,positions=g.attributes.position.array,normals=g.attributes.normal?.array,colors=g.attributes.color.array;
  if(buffer.length<positions.length*2)buffer=new Float32Array(positions.length*2);
  const b=buffer,m=world.multiplyMatrices(projection,node.matrixWorld).elements;
  for(let i=0;i<positions.length;i+=3){
   const x=positions[i],y=positions[i+1],z=positions[i+2],j=i*2;
   b[j]=x0+scale*(x*m[0]+y*m[4]+z*m[8]+m[12]);
   b[j+1]=y0-scale*(x*m[1]+y*m[5]+z*m[9]+m[13]);
   b[j+2]=x*m[2]+y*m[6]+z*m[10]+m[14];
   let light=1,rim=0,highlight=0;
   if(normals){
    const a=normals[i],c=normals[i+1],d=normals[i+2];
    const nx=a*m[0]+c*m[4]+d*m[8],ny=a*m[1]+c*m[5]+d*m[9],nz=a*m[2]+c*m[6]+d*m[10];
    const key=max(0,-nx*.56+ny*.61+nz*.56),back=max(0,.83*nx+.45*ny-.31*nz);
    light=.43+.15*ny+.76*key+.29*back;
    rim=max(0,1-abs(nz)*1.65)*max(0,.12+nx*.57+ny*.66);
    highlight=max(0,(-nx*.36+ny*.39+nz*.84)-.939)*1.35
   }
   b[j+3]=gamma[min(4095,4095*(colors[i]*light+rim*.44+highlight))|0];
   b[j+4]=gamma[min(4095,4095*(colors[i+1]*light+rim*.234+highlight*.84))|0];
   b[j+5]=gamma[min(4095,4095*(colors[i+2]*(light+.037)+rim*.13+highlight*.7))|0]
  }
  const ids=g.index.array,end=min(ids.length,g.drawRange.count);
  for(let i=0;i<end;i+=3){
   const a=ids[i]*6,c=ids[i+1]*6,d=ids[i+2]*6;
   const ax=b[a],ay=b[a+1],cx=b[c],cy=b[c+1],dx=b[d],dy=b[d+1];
   const ux=cx-ax,uy=cy-ay,vx=dx-ax,vy=dy-ay,den=ux*vy-uy*vx;
   if(normals?den>=-.001:abs(den)<.001)continue;
   const left=max(0,ceil(min(ax,cx,dx))),right=min(width-1,floor(max(ax,cx,dx)));
   if(left>right)continue;
   const top=max(0,ceil(min(ay,cy,dy))),bottom=min(height-1,floor(max(ay,cy,dy)));
   if(top>bottom)continue;
   const uX=vy/den,uY=-vx/den,vX=-uy/den,vY=ux/den;
   const z=b[a+2],z1=b[c+2]-z,z2=b[d+2]-z;
   for(let y=top;y<=bottom;y++){
    let u=(left-ax)*uX+(y-ay)*uY,v=(left-ax)*vX+(y-ay)*vY;
    for(let x=left,j=y*width+left;x<=right;x++,j++,u+=uX,v+=vX){
     if(u<-.00008||v<-.00008||u+v>1.00008)continue;
     const dist=z+u*z1+v*z2;
     if(depth[j]>=dist)continue;
     depth[j]=dist;const id=j*4,w=1-u-v;
     data[id]=b[a+3]*w+b[c+3]*u+b[d+3]*v;
     data[id+1]=b[a+4]*w+b[c+4]*u+b[d+4]*v;
     data[id+2]=b[a+5]*w+b[c+5]*u+b[d+5]*v;
     data[id+3]=255
    }
   }
  }
 }
 function draw(c,s,x,y,k,angle=0,tilt=.16,room=false,quality=1){
  actor.pose(s);base.updateMatrixWorld();
  const factor=room?min(236,ceil(k*1.36*quality)):min(148,ceil(k*1.31*quality));
  allocate(max(48,factor),room);
  eye.set(tilt,angle,0,'XYZ');projection.makeRotationFromEuler(eye).multiply(view.makeTranslation(-s.x,-s.y,s.z));
  actor.root.traverseVisible(mesh);
  ctx.putImageData(image,0,0);
  c.drawImage(canvas,x-x0*k/scale,y-y0*k/scale,width*k/scale,height*k/scale)
 }
 return {draw,reset:actor.reset}
}

