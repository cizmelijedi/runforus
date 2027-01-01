import {forms,surface} from './forms.js'
import {zone} from './plan.js'
import {distance} from './paths.js'
const {PI,sin,cos,min,max}=Math
// Launch toward one side of the player's heading. Sample the entire arc at
// normal prop clearance plus space for the moving wind-up key. No vent travel.
export function launchCopy(nav,x,z,yaw,id,teacher,aspect=1.78){
 const f=forms[id],room=zone(x,z)
 if(room===5||room===6||room>=8)return null
 let best=null,score=-Infinity
 const bias=aspect<.8?.46:1.12
 const sign=sin(teacher.h-yaw)>=0?1:-1
 for(const offset of [1.04,-1.04,.58,-.58,1.57,-1.57,.36,-.36,0,2.2,-2.2,PI]){
  const h=yaw+offset*sign,ux=sin(h),uz=-cos(h)
  let length=0
  for(let j=1;j<=59;j++){
   const a=x+j*.06*ux,b=z+j*.06*uz
   if(zone(a,b)!==room||!nav.fit(a,b,false,f.r+.012,f.h+.36)||Math.hypot(a-teacher.x,b-teacher.z)<f.r+.31)break
   length=j*.06
  }
  if(length<.85)continue
  const end={x:x+ux*length,z:z+uz*length}
  const value=length-(aspect<.8?2.15:.95)*Math.abs(Math.abs(offset)-bias)+min(3,distance(end,teacher))*.11
  if(value>score){
   score=value
   best={x,z,id,y:surface(x,z),height:f.h+.162,r:f.r,age:0,life:6.3,ox:x,oz:z,ux,uz,length,
    end,h,noticed:false,hop:0,travel:0}
  }
 }
 return best
}
export function moveCopy(c,dt){
 c.age+=dt
 const time=min(1,c.age/1.27),progress=1-(1-time)**1.6
 c.travel=progress*c.length
 c.x=c.ox+c.ux*c.travel;c.z=c.oz+c.uz*c.travel
 const u=(c.age/.332)%1
 c.hop=(1-time*.72)*.164*4*u*(1-u)
 c.y=surface(c.x,c.z)+c.hop
 return c.age<c.life
}
