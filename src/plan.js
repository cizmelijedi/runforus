// Shared dimensions for the architecture, map and collision grid.
export const sx=15.2, depth=13.2, west=4.9, east=10.3, hmid=7.6, H=3.85
export const areas=[
 ['6-C',-4.9,-5.6,4.9,5.6],['Science lab',10.3,-5.6,20.1,5.6],
 ['Library',-4.9,7.6,4.9,18.8],['7-A',10.3,7.6,20.1,18.8],
 ['Main hall',4.9,-6.55,10.3,18.8],['Main stairs',5.5,18.8,9.7,23.9],
 ['Garden ramp',-4.2,18.8,-2.1,26.8],['Courtyard',-4.9,23.9,20.1,40.5],
 ['Library vent',-4.57,5.6,-3.47,7.6],['Lab vent',18.5,5.6,19.6,7.6]]
export const doors=[[-3.98,3.98],[-2.72,3.72],[9.36,16.97],[11.65,16.97]]
export const names=areas.map(a=>a[0])
export function zone(x,z){
 if(z>=26.8)return 7
 if(z>=18.8)return x>=-4.2&&x<=-2.1?6:z>=23.9?7:5
 if(x>=4.9&&x<=10.3)return 4
 return (z<5.6?0:z>7.6?2:8)+(x>7.6?1:0)
}
export function ground(x,z){
 if(z<=18.8)return 0
 return -2.4*Math.min(1,(z-18.8)/(x>=-4.2&&x<=-2.1?8:5.1))
}
export function passable(solid){
 // Spatial index for local furniture checks.
 const bins=new Map(),key=(x,z)=>Math.floor(x)*128+Math.floor(z)
 for(let b of solid){
  for(let a=Math.floor(b[0]-.31);a<=b[3]+.31;a++)for(let z=Math.floor(b[2]-.31);z<=b[5]+.31;z++){
   const id=key(a,z)
   if(!bins.has(id))bins.set(id,[])
   bins.get(id).push(b)
  }
 }
 return function allowed(x,z,low=false,rad=low?.089:.18,height=low?.356:1.71){
  const r=rad,p=zone(x,z)
  if(p===7){
   if(x< -4.9+r||x>20.1-r||z>40.5-r)return false
   if(z<23.9+r&&(x<5.58+r||x>9.62-r))return false
   if(z<26.8+r&&x< -2.01+r&&(x< -4.1+r||x> -2.2-r))return false
  }else if(p===6){
   if(x< -4.1+r||x> -2.2-r)return false
  }else if(p===5){
   if(x<5.58+r||x>9.62-r)return false
  }else if(p===4){
   if(z< -6.43+r||z>18.8-r&&(x<5.58+r||x>9.62-r))return false
   if(x<5.065+r||x>10.135-r){
    let d=(x<7.6?0:1)+(z>6.6?2:0)
    if(!doors[d].some(a=>Math.abs(z-a)<.942-r))return false
   }
  }else if(p>=8){
   if(!low||Math.abs(x-(p===8?-4.02:19.05))>.494-r)return false
  }else{
   let [name,a,b,c,d]=areas[p]
   if(x< a+.136+r||x>c-.136-r){
    if(x<0||x>15.2||!doors[p].some(k=>Math.abs(z-k)<.942-r))return false
   }
   if(z<b+.113+r||z>d-.113-r){
    let ramp=p===2&&z>18&&x>=-4.1+r&&x<=-2.2-r
    let vent=low&&z>5&&z<8.15&&Math.abs(x-(p%2?19.05:-4.02))<.494-r
    if(!ramp&&!vent)return false
   }
  }
  const binsHere=bins.get(key(x,z));if(!binsHere)return true
  const y=ground(x,z)
  for(let [a,b,c,d,e,f] of binsHere){
    if(b>y+height||e<y+.031)continue
    if(x>a-r&&x<d+r&&z>c-r&&z<f+r)return false
  }
  return true
 }
}
