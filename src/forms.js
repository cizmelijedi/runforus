import {zone,ground} from './plan.js'
// Fitted horizontal radius and vertical clearance in metres. The plant has a flexible crown.
export const forms=[
 {name:'Backpack',r:.19,h:.53,speed:2.92,src:9,face:[.235,.149,.056],step:.056},
 {name:'Basketball',r:.173,h:.35,speed:4.12,src:32,face:[.213,.154,.054],ball:true},
 {name:'Book',r:.206,h:.096,speed:3.22,src:'Book',face:[.125,.118,.046],step:.059},
 {name:'Plant',r:.225,h:1.218,speed:2.46,src:'Plant',face:[.199,.172,.059],step:.064},
 {name:'Robot',r:.267,h:.88,speed:3.28,src:41,angle:0,step:.036},
 {name:'Teddy bear',r:.215,h:.63,speed:2.62,src:33,angle:Math.PI,step:.044},
 {name:'Traffic cone',r:.282,h:.805,speed:2.72,src:64,face:[.485,.113,.054],step:.062},
 {name:'Football',r:.15,h:.302,speed:4.42,src:38,face:[.185,.134,.047],ball:true},
 {name:'Water bottle',r:.077,h:.302,speed:3.08,src:2,face:[.165,.045,.027],step:.034},
 {name:'Pencil case',r:.136,h:.114,speed:3.56,src:1,face:[.094,.062,.035],step:.04},
 {name:'Rocket',r:.154,h:.626,speed:3.72,src:35,face:[.264,.1,.047],step:.052},
 {name:'Teapot',r:.29,h:.5,speed:2.96,src:42,face:[.211,.191,.054],step:.047}
]
export function formOf(item){
 return forms.findIndex(f=>f.name===(item?.name==='Dictionary'?'Book':item?.name))
}
export const fitsDuct=f=>f.h<.55&&f.r<=.215
export const fit=(allowed,x,z,f)=>allowed(x,z,fitsDuct(f),f.r,f.h)
export function surface(x,z){
 let h=ground(x,z)
 if(zone(x,z)===5)h=-(Math.floor((z-18.8)/.34)+.5)*.16+.008
 if(zone(x,z)===7&&x>2.92&&x<16.03&&z>27.97&&z<36.28){
  h+=.017
  if(Math.hypot(x-9.47,z-32.122)<1.51)h+=.045
  else if(Math.abs(x-9.47)>2.48&&Math.abs(z-32.122)<1.41)h+=.024
 }
 return h+.008
}
const pi=Math.PI
// Each slot specifies a real resting point. Raised spots have a clear take-off point.
function slot(x,z,angle=0,y=0,ax=x,az=z){
 return {x,z,angle,y,ax,az,at:[ax,ground(ax,az)+.24,az]}
}
function mission(form,clue,hint,spots,reach=1.1){
 return {form,clue,hint,spots,reach,area:zone(spots[0].x,spots[0].z)}
}
const desks=(room)=>[ -2.76,-1.54,1.54,2.76 ].flatMap(x=>(room?[11.265,14.141]:[-1.64,.35,2.34]).map(z=>slot((room?15.2:0)+x,z,0)))
const racks=[[9.31,-1.21],[9.31,.08],[9.31,1.62],[5.87,-1.86],[5.87,-.391],[5.87,1.713],[9.31,5.615],[9.31,7.75],[5.87,12.12],[5.87,14.52]]
const hall=racks.map(([x,z])=>slot(x,z,x>7?-pi/2:pi/2))
export const jobs=[
 mission(0,'beside the lockers','Move close to a row of lockers. Choose Hide when the button lights up.',hall,1.36),
 mission(1,'under a desk','Approach a desk from the front or side. Roll between its legs.',desks(0),.95),
 mission(2,'on the returns desk','Go to the long table under the RETURNS sign. Hide beside the laptop.',[slot(.463,17.939,pi-.11,.873,.493,16.97)],1.21),
 mission(4,'on a lab bench','Try the short end of a blue bench. Hide to hop up.',[slot(16.435,2.134,-1.348,.946,15.61,1.93),slot(14.013,-1.027,1.15,.946,14.855,-1.1)],1.27),
 mission(6,'next to the stairs','Go down the main stairs and stand near the bottom step.',[slot(9.87,24.62),slot(5.73,24.625),slot(9.184,24.454)],1.47),
 mission(3,'beside a sofa','Try the ends of the orange sofas by the windows.',[slot(-3.88,11.62,.89),slot(-3.88,14.87,.89),slot(-.748,14.887,-.32),slot(-.744,11.52,-.32)],1.1),
 mission(5,'on the blue sofa','Hide on the seat next to the other teddy bear.',[slot(.381,4.737,pi,.518,.441,4.027)],1.04),
 mission(7,'under a hoop','Roll onto the basketball court. Both hoops work.',[slot(3.773,32.12),slot(15.165,32.12)],1.5),
 mission(8,'under a desk','Slip underneath one of the eight desks in the art room.',desks(1),.97),
 mission(9,'on the art table','The long table is below the art club board.',[slot(15.39,9.322,.112,.861,15.39,10.043)],1.11),
 mission(10,'beside the board','Look for open floor at the front of the room, near the smart board.',[slot(2.951,-5.05),slot(1.331,-5.051),slot(-.839,-5.068)],1.045),
 mission(11,'between the sofas','Find the little table between the two orange sofas. Hide to jump up.',[slot(-1.521,13.497,pi*.42,.604,-.754,13.448)],1.105),
 mission(0,'beside an easel','Go to the paintings at the back of the art room.',[slot(14.014,17.52,pi),slot(16.34,17.506,pi)],1.023),
 mission(8,'on a park bench','Look for a wooden seat at the edge of the court.',[slot(3.581,38.797,pi,.506,3.581,37.89),slot(13.462,25.041,0,.506,13.462,25.993)],1.32),
 mission(3,'beside the lab door','Try the open floor just inside the lab, next to the doorway.',[slot(10.993,-4.301,1.02),slot(11.533,2.56,1.315)],1.12),
 mission(1,'beside a bookcase','Look beside a low bookcase in the middle aisle.',[slot(.139,11.98),slot(.147,14.456)],1.05),
 // Phase 11. Resting points are tested against the same school meshes as the patrol.
 mission(1,'at centre court','Find the yellow circle in the middle of the basketball court.',[slot(9.47,32.122)],1.34),
 mission(5,'by the slide','Look for the yellow slide near the trees. Try the bottom of the slide.',[slot(-1.035,37.895),slot(.305,36.39)],1.14),
 mission(3,'by a tree','Stand beside a round flower bed in the courtyard.',[slot(2.98,27.058),slot(17.805,27.71),slot(17.396,36.542),slot(-.94,29.03)],1.26),
 mission(10,'under the atom','Look up! Stand below the large hanging atom between the blue benches.',[slot(15.2,.43)],1.28),
 mission(7,'under a lab bench','Roll underneath a blue table. Try the side without stools.',[slot(13.094,-1.276),slot(17.306,-1.276),slot(13.094,1.871),slot(17.306,1.871)],.9),
 mission(9,'under the returns desk','Look for RETURNS and slip between the legs of the table.',[slot(1.352,17.943)],.94),
 mission(6,'below the map','Look for the map on the wall in the middle of the hall.',[slot(5.813,6.594,pi/2)],1.24),
 mission(4,'under the gallery','Stand between the two easels, under the gallery pictures.',[slot(15.2,18.076,pi)],1.22),
 mission(2,'under the art table','Find the art teacher’s long table. Hide under the paintbrushes.',[slot(15.337,9.185)],.96),
 mission(8,'by the board','Look at the front of the classroom, near the smart board.',[slot(-.997,-5.034),slot(1.444,-5.051)],1.15),
 mission(0,'by the ramp','Try the top of the ramp that leads out to the courtyard.',[slot(-3.111,18.259,pi)],1.28),
 mission(11,'by the screen','Stand at the end of the hall, between the two big plants.',[slot(7.6,-5.938,0)],1.16)
]
export function makeRound(n){
 if(n===1)return jobs.slice(0,5)
 if(n===2)return [8,7,5,10,11].map(i=>jobs[i])
 let selected=[],pool=[...jobs]
 while(selected.length<5&&pool.length){
  const o=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
  if(!selected.some(t=>t.form===o.form)&&selected[selected.length-1]?.area!==o.area)selected.push(o)
 }
 return selected.length===5?selected:jobs.slice(5,10)
}
export function distanceToSpot(s,x,z){return Math.hypot(s.ax-x,s.az-z)}
export function closest(task,x,z){
 let s=null,d=Infinity
 for(const a of task.spots){const ds=distanceToSpot(a,x,z);if(ds<d){s=a;d=ds}}
 return s
}
export function accepted(task,x,z,allowed){
 if(!task||zone(x,z)!==task.area)return null
 const f=forms[task.form]
 for(const s of task.spots.slice().sort((a,b)=>distanceToSpot(a,x,z)-distanceToSpot(b,x,z))){
  const d=distanceToSpot(s,x,z)
  if(d>task.reach)break
  let clear=true
  const n=Math.ceil(d/.049)
  for(let j=1;j<=n;j++)if(!fit(allowed,x+(s.ax-x)*j/n,z+(s.az-z)*j/n,f)){clear=false;break}
  if(clear)return s
 }
 return null
}

