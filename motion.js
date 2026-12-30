// Animation events only. Collision checks and language scoring stay in main.js.
const {sin,cos,min,max,abs,PI,exp}=Math, tau=2*PI;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>(x=sat(x),x*x*(3-2*x));
const interval=(x,a,b,c,d)=>ease((x-a)/(b-a))*ease((d-x)/(d-c));
export const moves=['Ready','Run','Sprint','Jump','Vault','Slide','Roll','Wall run','Climb','Recovery','Sky spin','Sky Rush','Victory'];
export function performancePose(s){
 const {phase,t,task}=s,tm=s.timer||0,run=phase==='run',win=phase==='win',air=run&&s.y>.01,
 wall=task?.type==='wall',hop=phase==='hop'||phase==='join'||phase==='miss',u=sat(tm/(s.length||1));
 let move='Ready',progress=0;
 if(phase==='action'){
  const a=s.act;
  if(task?.sky){
   if(a.mode==='soar'||a.mode==='tie'&&a.count){move='Swing';progress=.49+.15*sin(t*3)}
   if(a.mode==='sprint'&&a.progress>=.14)move='Sprint';
   if(a.mode==='fireball'){move='Strike';progress=a.progress}
   if(task.type==='storm'&&(a.turn||a.mode!=='steer'||Math.abs(s.x)>.05)){move='Sky Rush';progress=.7}
   if(a.mode==='vortex'){move='Sky spin';progress=a.progress}
   if(a.mode==='elevate'&&a.progress>.73){move='Jump';progress=(a.progress-.73)/.27}
  }
  if(a.mode==='cross'){move=a.bonus?'Sky spin':'Jump';progress=sat(a.time/a.duration)}
  if(a.mode==='swing'||a.mode==='fire'){move='Swing';progress=a.arc||0}
  if(a.mode==='pull'||a.mode==='dash'&&a.part<.59){move='Run'}
  if(a.mode==='glide'){move='Swing';progress=.5+.12*sin(4*t)}
  if(a.mode==='step'||a.mode==='deliver'&&a.progress){move='Jump';progress=a.progress}
  if(a.mode==='perform'||a.mode==='recover'){move=['Sprint','Sprint','Jump','Slide'][a.choice];progress=a.progress}
  if(a.mode==='crack'||a.mode==='break'){move='Strike';progress=sat(a.time/.44)}
 }
 else if(win){move='Victory';progress=sat(tm/1.62)}
 else if(phase==='fail'){move='Recovery';progress=sat(tm/.86)}
 else if(hop&&wall&&phase==='hop'){move=s.stepIndex===0?'Wall run':'Climb';progress=u}
 else if(phase==='ride'){move='Ready'}
 else if(hop){
  move=s.lastHop&&!task?.wrong?'Sky spin':'Jump';
  progress=u
 }
 else if(run){
  if(s.rush){move='Sky Rush';progress=sat((8-s.rush)*4)}
  else if(s.slide>0){move='Slide';progress=sat(1-s.slide/.88)}
  else if(air||s.vy>0){
   const until=s.vaultAt===undefined?Infinity:s.t-s.vaultAt;
   if(s.jumped){move='Sky spin';progress=sat((t-(s.launchAt??t))/.82)}
   else if(until>=-.29&&until<.33){move='Vault';progress=sat((until+.29)/.62)}
   else{move='Jump';progress=sat((t-(s.launchAt??t))/.86)}
  }
  else if(s.rollAt!==undefined&&t-s.rollAt<.47){move='Roll';progress=sat((t-s.rollAt)/.47)}
  else move=s.boost||s.baseSpeed>8?'Sprint':'Run'
 }
 return {move,progress}
}
// For a looped Studio preview, use the in-game clips with a stationary camera.
export function studioState(move,t,clock,team,runner,charge){
 const loop={Jump:1.65,Vault:1.55,Roll:1.62,Slide:1.82,'Wall run':1.6,Climb:1.94,Recovery:1.76,'Sky spin':1.84,Victory:2.56}[move]||2;
 let u=(clock%loop)/loop;
 const s={move,t,team,runner,charge,phase:'studio',demo:true,progress:u,stride:t*(move==='Sprint'?15:11),x:0,y:0,z:0,lean:0,vy:0,stepIndex:1,timer:clock,rush:move==='Sky Rush'?6:0};
 if(['Ready','Run','Sprint','Sky Rush'].includes(move)){s.progress=1}
 else if(move==='Climb'){s.stepIndex=u<.5?2:3;s.progress=(u*2)%1;s.y=.12*sin(s.progress*PI)}
 else if(move==='Victory'){s.progress=sat(u*1.48)}
 else{
  s.progress=sat((u-.12)/.66);const a=s.progress;
  if(['Jump','Vault','Recovery','Wall run','Sky spin'].includes(move)){
   s.y=(move==='Vault'?.53:move==='Recovery'?.27:.61)*sin(a*PI);s.vy=6*cos(a*PI)
  }
  if(u>.78){s.landedAt=t-(u-.78)*loop;s.move=move==='Recovery'?'Ready':'Run'}
  else if(u<.12)s.move='Run'
 }
 return s
}
// Every joint angle is relative to its parent. Blend a locomotion cycle with
// a weighted clip, keeping the camera and collision body independent.
export function animate(r,s,dt){
 const {move,progress:u}=s.demo?s:performancePose(s),{pivot,hips,spine,head,blink,pack,pony,limbs}=r;
 const t=s.t,f=s.stride||0,lean=s.lean||0,team=s.team||0,step=s.stepIndex||1;
 const run=move==='Run'||move==='Sprint',sprint=move==='Sprint',ready=move==='Ready',win=move==='Victory',
 roll=move==='Roll',slide=move==='Slide',jump=move==='Jump',fly=move==='Sky Rush',spin=move==='Sky spin',climb=move==='Climb',wall=move==='Wall run',vault=move==='Vault',recover=move==='Recovery';
 const ex=sin(PI*u),land=s.landedAt===undefined?0:sin(PI*sat((t-s.landedAt)/.235)),breath=sin(3.5*t);
 const low=slide?interval(u,-.015,.14,.81,1):0,tuck=roll?interval(u,0,.19,.79,.99):0,hand=vault?interval(u,0,.36,.62,1):0,
 turn=spin?ease((u-.06)/.83):0,reach=climb?cos(PI*u)*(step%2===1?1:-1):0,
 gather=jump?interval(u,-.02,.055,.07,.19):0,happy=win?interval(u,0,.23,.79,.995):0;
 const glide=fly?ease(u):0,hit=land+gather,weight=ready||win||climb?0:1;
 let lift=.87+(run?-.033+.048*cos(f*2):breath*.01)-.128*hit;
 let pitch=-.046-.016*breath-.36*hit,yaw=0,tilt=-lean*.21,nod=0,look=0;
 if(run){pitch-=sprint?.48:.275;yaw=.21*cos(f);tilt+=.048*sin(f)}
 if(ready){yaw=.16+sin(1.76*t)*.03;look=-.17+sin(1.5*t)*.093;tilt+=.039*breath}
 if(jump||spin){pitch-=.18+.24*ex;tilt+=.12*ex;yaw+=.27*ex;lift+=.018*ex}
 if(vault){pitch-=.31+.68*hand;tilt-=.69*hand;yaw+=.69*hand;lift-=.2*hand}
 if(slide){lift-=.65*low;pitch+=.98*low;tilt+=.26*low;yaw-=.42*low}
 if(wall){tilt+=.57*ex;pitch-=.29;yaw+=.46*ex;look-=.26*ex}
 if(climb){pitch-=.39;tilt+=.14*reach;yaw+=.28*reach;nod+=.26;lift-=.1}
 if(recover){pitch-=.96*(1-u);tilt+=.28*ex;lift-=.45*(1-u);nod+=.27*(1-u)}
 if(roll){lift-=.185*tuck;pitch-=1.25*tuck;tilt-=.32*tuck;nod-=.74*tuck}
 if(fly){pitch-=1.07*glide;tilt+=.135*sin(5*t);yaw+=.19;lift+=.1*breath}
 if(win){
  pitch-=.24*sin(tau*u);yaw=.24*sin(tau*u);tilt=[-.16,.17,-.095,.08][team]*happy;
  lift+=.235*sin(PI*sat((u-.09)/.52))-.093*interval(u,.55,.61,.65,.73);look=-yaw;nod=.083*happy
 }
 const speed=dt<0?1:1-exp(-dt*24),follow=(a,b)=>mix(a,b,speed);
 // Separate somersault and spin pivots keep full turns continuous.
 pivot.position.set(0,follow(pivot.position.y,lift),0);
 pivot.rotation.set(roll?-tau*ease((u-.06)/.87):0,tau*turn-lean*.32,spin?-.38*ex:0,'YXZ');
 hips.position.set(0,-.106*tuck,0);
 hips.rotation.set(0,-yaw*.41,-.07*lean);
 spine.rotation.set(follow(spine.rotation.x,pitch),follow(spine.rotation.y,yaw*1.35),follow(spine.rotation.z,tilt),'ZXY');
 head.rotation.set(follow(head.rotation.x,-pitch*.68+nod),follow(head.rotation.y,-yaw*.6+look),-.57*tilt+.032*sin(4*t));
 blink.scale.y=1-.963*interval(t%3.24,2.82,2.894,2.907,2.98);
 const bounce=weight*(run?.027*sin(2*f-1.1):.018*breath)+.057*hit;
 pack.position.y=follow(pack.position.y,.345+bounce);
 pack.rotation.set(.055*weight+abs(bounce)*2,.085*sin(f)*weight,-.5*tilt);
 pony.rotation.set(-.074+.14*sin(8*t)+.06*weight+.031*(s.vy||0), .28+.22*sin(t*5)+lean,-.15*tilt);
 for(const {k,thigh,calf,foot,arm,elbow,hand:palm} of limbs){
  const stepPhase=f+(k>0?PI:0),p=sin(stepPhase),q=cos(stepPhase),right=k>0;
  let leg=.105,knee=-.21,ankle=.1,wide=.086,shoulder=-.16,swing=.181,bend=.37,twist=0;
  if(move==='Swing'){
   leg=right?.89:.29;knee=right?-.54:-1.06;shoulder=2.92-.14*ex;bend=.25;swing=.14;twist=.04
  }else if(move==='Strike'){
   leg=.54*ex;knee=-.57*ex;shoulder=right?2.97-2.42*u:.7;bend=.67;swing=.32
  }else if(run){
   const swingLeg=max(0,-q),drive=max(0,p);
   leg=.355+(sprint?1.06:.91)*p+.165*swingLeg;knee=-.31-1.265*swingLeg-.29*drive;
   ankle=.193-.38*max(0,-p)-.23*swingLeg;shoulder=-.29-p*(sprint?1.04:.87);bend=1.26+.22*p;swing=.235;twist=-.12
  }else if(ready){
   leg+=k*.075;knee-=right?.03:.071;
   shoulder+=.055*breath;swing=right?.43:.177;bend=right?1.02:.36;twist=right?.49:0
  }else if(slide){
   leg=mix(.24,right?1.56:2.15,low);knee=mix(-.42,right?-.13:-1.33,low);
   ankle=.12;wide=.195;shoulder=right?.25:-1.82;swing=right?.69:.41;bend=.31
  }else if(fly){
   leg=right?-.73:-.31;knee=right?-.32:-.93;ankle=-.35;
   shoulder=right?2.11:-.72;swing=right?.78:1.32;bend=.21
  }else if(climb||wall){
   const a=climb?k*reach:k*cos(PI*3*u),front=(1+a)/2;
   leg=.49+front*1.13;knee=-.77-front*.89;ankle=.24;wide=.285;
   shoulder=2.98-1.61*front;bend=.39+.63*front;swing=.47;twist=-.29;
   if(wall&&right){shoulder=1.15;swing=1.25;bend=.21}
  }else if(roll){
   leg=.45+1.81*tuck;knee=-.57-1.55*tuck;ankle=.3;
   shoulder=1.51+.59*tuck;swing=.36;bend=.61+.9*tuck
  }else if(vault){
   leg=right?1.66:1.2;knee=right?-1.13:-1.72;wide=.22+k*.51*hand;
   shoulder=right?.95:-.75;swing=right?.18:1.28;bend=right?.12:.46
  }else if(recover){
   leg=right?1.58*(1-u):-.56*ex;knee=right?-1.83*(1-u):-.94*ex;
   shoulder=(right?1.53:2)*(1-u);swing=.39;bend=.28+.72*ex
  }else if(jump||spin){
   const open=spin?ex:0;
   leg=right?1.52+.31*ex:-.24+.31*ex;knee=right?-1.27:-1.19+.64*open;ankle=-.21;wide=.16+.59*open;
   shoulder=right?-.77:1.77;swing=.46+.57*ex+.24*open;bend=(right?.57:.75)-.31*ex
  }else if(win){
   shoulder=mix(-.22,[[2.98,-.32],[2.39,2.39],[1.37,.52],[2.63,2.18]][team][+right],happy);
   swing+=happy*[[.22,.38],[.65,.65],[.73,.83],[1.02,.25]][team][+right];
   bend+=happy*[[.15,.98],[.22,.22],[.73,1.53],[.02,.18]][team][+right];
   leg+=happy*(right?.42:-.08);knee-=happy*(right?.8:.22)
  }
  leg+=.46*hit;knee-=.9*hit;ankle+=.44*hit;
  thigh.rotation.set(follow(thigh.rotation.x,leg),0,follow(thigh.rotation.z,k*wide),'ZXY');
  calf.rotation.x=follow(calf.rotation.x,knee);foot.rotation.x=follow(foot.rotation.x,ankle);
  arm.rotation.set(follow(arm.rotation.x,shoulder),k*twist,follow(arm.rotation.z,k*swing),'ZXY');
  elbow.rotation.x=follow(elbow.rotation.x,bend);palm.rotation.x=.12+.23*hand;
 }
 return {move,wind:run?(sprint?1.12:.89):fly?1.48:jump||spin||vault||roll||wall||move==='Swing'?.91:slide?.63:.16,turn,low}
}
