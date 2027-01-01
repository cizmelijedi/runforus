import * as T from './vendor/three.module.min.js'
import {surface} from './forms.js'
const {cos,sin,min,max}=Math
// The floor, walls and posters use the same baked light buffers in both states.
// A tiny 1D table gives the distance to cover along the sweep, without a shadow pass.
export function headlamp(scene,materials,ray){
 const rays=32,depth=new Uint8Array(rays*4).fill(255)
 const range=new T.DataTexture(depth,rays,1)
 range.magFilter=range.minFilter=T.LinearFilter;range.needsUpdate=true
 const uniforms={outage:{value:0},torch:{value:new T.Vector4()},beamDepth:{value:range},lampOn:{value:0}}
 for(const material of materials){
  material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,uniforms)
   shader.vertexShader='varying vec3 schoolPos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n schoolPos=(modelMatrix*vec4(transformed,1.)).xyz;')
   shader.fragmentShader='varying vec3 schoolPos; uniform float outage; uniform float lampOn; uniform vec4 torch; uniform sampler2D beamDepth;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if (outage>0.001) {
    vec2 d=schoolPos.xz-torch.xy;
    float dist=max(length(d),0.001);
    float front=dot(d,torch.zw)/dist;
    float across=dot(d,vec2(torch.w,-torch.z))/dist;
    float at=texture2D(beamDepth,vec2(clamp(across+0.5,0.0,1.0),0.5)).r * 7.2;
    float edge=smoothstep(.865,.904,front)*(1.0-smoothstep(at-.13,at+.13,dist));
    float cone=edge*lampOn*(1.-smoothstep(5.1,7.3,dist));
    float luma=dot(outgoingLight,vec3(.24,.61,.15));
    vec3 blue=outgoingLight*vec3(.082,.157,.43)+luma*vec3(.016,.035,.086)+vec3(.007,.014,.042);
    vec3 pool=outgoingLight*vec3(1.43,1.05,.57)+vec3(.127,.081,.026);
    outgoingLight=mix(outgoingLight,mix(blue,pool,cone),outage);
   }
   #include <opaque_fragment>`)
  }
 }
 const layer=new T.Group();scene.add(layer);layer.visible=false
 const casing=new T.Mesh(new T.CylinderGeometry(.083,.072,.086,12),new T.MeshBasicMaterial({color:0x152b4a}))
 casing.rotation.x=Math.PI/2;layer.add(casing)
 const rim=new T.Mesh(new T.TorusGeometry(.063,.014,6,18),new T.MeshBasicMaterial({color:0xffb932}))
 rim.position.z=.044;layer.add(rim)
 const light=new T.Mesh(new T.CircleGeometry(.056,16),new T.MeshBasicMaterial({color:0xfff8d4}))
 light.position.z=.047;layer.add(light)
 const c=document.createElement('canvas');c.width=c.height=64
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,32)
 for(const [k,alpha] of [[0,1],[.22,.73],[.56,.23],[1,0]])grad.addColorStop(k,'rgba(255,218,99,'+alpha+')')
 ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
 const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false}))
 halo.scale.setScalar(.62);halo.position.z=.06;layer.add(halo)
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array((rays+1)*3),3)
 const indices=[]
 for(let j=1;j<rays;j++)indices.push(0,j,j+1)
 geo.setAttribute('position',pos);geo.setIndex(indices)
 const shaft=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffc660,opacity:.18}))
 shaft.visible=false;shaft.frustumCulled=false;scene.add(shaft)
 const sky=scene.background.clone(),fog=scene.fog.color.clone(),nightSky=new T.Color(0x183066),nightFog=new T.Color(0x253466)
 let next=0,previous=0,last=null
 return (h,eye,t,lite,visible)=>{
  const power=h?.power||0
  if(!power&&!previous)return
  previous=uniforms.outage.value=power
  scene.background.copy(sky).lerp(nightSky,power)
  scene.fog.color.copy(fog).lerp(nightFog,power)
  const active=!!power&&!h.blind
  layer.visible=shaft.visible=active&&visible
  uniforms.lampOn.value=+active
  if(!active){next=0;return}
  const dx=sin(eye.h),dz=cos(eye.h)
  layer.position.set(eye.x+dx*.047,eye.y+.134,eye.z+dz*.047)
  layer.rotation.y=eye.h
  shaft.material.opacity=power*(lite?.117:.156)
  pos.setXYZ(0,eye.x+dx*.111,eye.y+.134,eye.z+dz*.111)
  pos.needsUpdate=true
  if(t<next&&last===h)return
  last=h;next=t+(lite?.095:.048)
  uniforms.torch.value.set(eye.x,eye.z,dx,dz)
  const stride=lite?2:1
  for(let j=0;j<rays;j+=stride){
   const a=eye.h+Math.asin(j/(rays-1)-.5),sx=sin(a),sz=cos(a)
   const clear=r=>ray(eye.x,eye.y,eye.z,eye.x+r*sx,eye.y-r*.172,eye.z+r*sz)
   let hi=7.2,lo=0
   if(!clear(hi)){
    for(let k=0;k<6;k++){const mid=(lo+hi)/2;if(clear(mid))lo=mid;else hi=mid}
   }
   for(let k=j;k<min(j+stride,rays);k++){
    depth[k*4]=Math.round(hi/7.2*255)
    const b=eye.h+Math.asin(k/(rays-1)-.5),x=eye.x+hi*sin(b),z=eye.z+hi*cos(b)
    pos.setXYZ(k+1,x,max(surface(x,z)+.03,eye.y-hi*.32),z)
   }
  }
  range.needsUpdate=true
 }
}
