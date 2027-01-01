// Each move is shared with the collision tests. Turns take the shortest arc.
export const route=[]
let x=7.61,z=-.7,h=Math.PI
function wait(name,t){route.push([t,name,z,z,h,h,x,x])}
function turn(a){
 const b=h+Math.atan2(Math.sin(a-h),Math.cos(a-h))
 if(Math.abs(b-h)>.01)route.push([.228+Math.abs(b-h)*.251,'Walk',z,z,h,b,x,x])
 h=a
}
function go(a,b,name='Walk'){
 turn(Math.atan2(a-x,b-z))
 const speed=name==='Sneak'?.4:name==='Run'?3.38:1.204
 route.push([Math.hypot(a-x,b-z)/speed,name,z,b,h,h,x,a])
 x=a;z=b
}
wait('Think',3.6);wait('SuspiciousBrow',2.48)
go(7.61,-3.98);go(0,-3.98);go(0,-1.85)
wait('Think',3.6);go(0,2.55);wait('FakeDeparture',4.16);go(0,3.98);go(7.61,3.98)
go(7.61,9.36);go(-.43,9.36);go(-.43,13.2);turn(Math.PI/2);wait('DeskInspection',3.56)
turn(0);go(-.43,16.97);go(11.42,16.97);turn(Math.PI);wait('SuspiciousBrow',2.48)
go(11.42,16.75,'Sneak');turn(-Math.PI/2);go(7.61,16.75)
go(7.61,25.92);wait('MoustacheStroke',3.6)
go(7.61,18.52);go(7.61,3.72,'Run')
go(15.2,3.72);go(15.2,-2.76);wait('SlowTurn',3.48)
go(7.61,-2.76);go(7.61,-.7);turn(Math.PI)
