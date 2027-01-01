import {devices} from './stations.js'
import {areas,doors,names,zone} from './plan.js'
export const stops=[
 [.192,1.4,4.019,-.03,-.071],
 [11.311,1.4,3.842,.791,-.106],
 [-.61,1.4,16.748,-.137,-.079],
 [11.24,1.4,16.951,.689,-.084],
 [7.438,1.4,-5.778,3.103,-.04],
 [7.6,1.4,19.053,Math.PI,-.254],
 [-3.183,1.40,19.058,3.11,-.255],
 [11.635,1.4,37.898,-.317,.046],
 [-4.02,.259,5.72,Math.PI,.077],
 [19.05,.259,5.72,Math.PI,.059]
]
export function atlas(x,z,yaw,goal,disguised=false,live=false){
 const X=x=>13+(x+4.9)*10.95,Z=z=>10+(z+6.55)*7.43
 const loc=zone(x,z)
 const colors=['#80d5bc','#94cbed','#ffbb80','#dab1e8','#ffe59b','#79c7b8','#79c7b8','#afdb82','#294e51','#294e51']
 let svg='<svg class="blueprint" viewBox="0 0 300 370" aria-label="School floor plan">'
 function rect(x,y,w,h,c,r=0){svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'}
 function text(msg,x,y,f=12,c='#133e3f',rot=0){
  svg+='<text x="'+x+'" y="'+y+'" text-anchor="middle" transform="rotate('+rot+' '+x+' '+y+')" fill="'+c+'" font-weight="900" font-size="'+f+'">'+msg+'</text>'
 }
 rect(0,0,300,370,'#153c40',17)
 for(let i of [7,0,1,2,3,4,5,6,8,9]){
  const [,a,b,c,d]=areas[i]
  let l=X(a)+1,r=X(c)-1,u=Z(b)+1,v=Z(d)-1,m=(l+r)/2,h=(u+v)/2
  svg+=live?'<g>':'<g role="button" tabindex="0" aria-label="Go to '+names[i]+'" data-stop="'+i+'">'
  if(i>=8){
   rect(m-13,h-15,26,30,'#163f42',6)
   for(let j=-1;j<=1;j++)rect(m-7,h+5*j-1.1,14,2.2,'#ffda70',1)
  }else{
   rect(l,u,r-l,v-u,colors[i],i===6?3:7)
   if(i===5)for(let j=0;j<5;j++)rect(l+2,u+5+j*6,r-l-4,1,'#4bab98')
   text(names[i].replace('Main stairs','Stairs').replace('Garden ramp','Ramp'),m,h+4,i===6?10:i===5?9:i===7?16:i===1?13:15,'#133e3f',i===6||i===4?-90:0)
   if(goal===i){let dy=i===4?(live?27:46):12;rect(m-25,h+dy,50,16,'#195451',6);text(disguised?'HIDE':'FIND',m,h+dy+12,10,'#ffde72')}
  }
  svg+='</g>'
 }
 for(let i=0;i<4;i++)for(let z of doors[i])rect(X(i%2?10.3:4.9)-5,Z(z)-5.9,10,11.8,colors[4],2)
 if(live)for(const d of devices){
  const x=X(d.x),y=Z(d.z)
  svg+='<circle cx="'+x+'" cy="'+y+'" r="8.1" stroke="#fff8e3" stroke-width="1.5" fill="'+['#b13818','#086057','#5442ae','#ae2f58','#8f5225'][d.type]+'"/>'
  text(d.id+1,x,y+3.58,10,'#fffce4')
 }
 svg+='<g pointer-events="none" transform="translate('+X(x)+' '+Z(z)+') rotate('+(yaw*180/Math.PI)+')"><circle r="8" fill="#ff6147" stroke="white" stroke-width="2"/><path d="M0 -13 L5 3 L0 1 L-5 3Z" fill="white"/></g></svg>'
 const tip=disguised?'Choose a prop with the striped icon to fit into vents.':'Use <b>Prop view</b> to slip through the two striped vents.'
 return '<div class="mapbox">'+svg+'<aside><strong>● &nbsp;'+names[loc]+'</strong><p>'+(live?'Hunt paused. Follow the bulb to the room marked HIDE.':'Tap a place to travel there. Your progress is saved for this round.')+'</p><p>'+tip+'</p><button id="resume" class="primary">' + (live?'Resume hunt':'Keep exploring')+'</button></aside></div>'
}
