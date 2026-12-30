import {makePortrait} from './portrait.js';
import {studioState,moves} from './motion.js';
import {teams} from './tasks.js';
const $=id=>document.getElementById(id),{sin,cos,min,max,PI}=Math;
const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const levels=['Fabric','Stitching','Sparks','Trail','Twin tails','Awakened'];
const elements=['Flame','Wind','Leaves','Water'];
let model,frame,paused,angle,time,clock,last,drag,runner,team,move,finish,fx;
function active(){
 $('pickKaya').setAttribute('aria-pressed',runner===0);
 $('pickAda').setAttribute('aria-pressed',runner===1);
 $('studioName').textContent=teams[team][0];
 $('element').textContent=elements[team];
 $('locker').style.setProperty('--dye',teams[team][1]);
 for(const [i,b] of Array.from($('studioTeams').children).entries())b.setAttribute('aria-pressed',team===i);
 const value=+$('power').value;
 $('powerLabel').textContent=levels[value]+' · '+value+'/5';
 $('power').style.setProperty('--power',value*20+'%');
 $('motion').selectedIndex=move;
 $('moveIndex').textContent=(move+1)+' / '+moves.length;
 $('freeze').innerHTML=icon(paused?'play':'pause');
 $('freeze').setAttribute('aria-label',paused?'Play preview':'Pause preview');
 invalidate()
}
function pedestal(c,w,h,state,angle){
 const k=min(w*.21,h*.244),x=w/2,y=h*.747,color=teams[team][1];
 c.save();c.translate(x,y);c.scale(k,k);
 function oval(col,z,rx,ry,stroke=0){
  c.beginPath();c.ellipse(0,z,rx,ry,0,0,PI*2);
  if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}
  else{c.fillStyle=col;c.fill()}
 }
 const light=c.createRadialGradient(0,-1.04,.16,0,-1.04,2.5);
 light.addColorStop(0,'#fffbde9c');light.addColorStop(.61,'#e7fcff65');light.addColorStop(1,'#d9faff00');
 c.fillStyle=light;c.fillRect(-3.2,-4,6.4,6);
 // Stone plinth with an enamel team band and brass inlay.
 const metal=c.createLinearGradient(-1.56,0,1.56,0);
 for(const [j,col] of ['#8e4525','#ffc644','#fff6b4','#ffba2c','#aa5713','#fdc240'].entries())metal.addColorStop(j/5,col);
 oval('#00294990',.2,1.74,.32);
 oval('#06214d',.17,1.56,.324);
 oval(metal,.128,1.57,.321);
 oval('#13395d',.089,1.59,.312);
 oval(color,.055,1.578,.316);
 oval(metal,-.014,1.59,.318);
 oval('#062348',-.033,1.52,.303);
 const floor=c.createLinearGradient(0,-.4,0,.28);
 floor.addColorStop(0,'#228ab0');floor.addColorStop(1,'#10345b');
 oval(floor,-.053,1.48,.292);
 oval('#fff8b2',-.047,1.41,.275,.012);
 oval(color,-.038,1.21,.235,.035);
 for(let i=0;i<28;i++){
  const a=i*PI/14+angle;
  c.fillStyle='#a5f0ff';c.beginPath();c.arc(1.309*cos(a),.252*sin(a)-.045,i%7?.013:.035,0,PI*2);c.fill()
 }
 oval('#05183888',-.02,.65-state.y*.23,.109);
 c.restore();return [x,y,k]
}
function render(now){
 frame=null;if($('studio').hidden)return;
 const dt=last?min(.052,(now-last)*.001):0;
 if(!paused&&dt<.026&&last){invalidate();return}
 last=now;if(!paused){time+=dt;clock+=dt}
 const el=$('model'),w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return;
 const ratio=min(devicePixelRatio,1.7,Math.sqrt(1330000/(w*h)));
 if(el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)}
 const c=el.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
 const s=studioState(moves[move],time,clock,team,runner,+$('power').value);
 const [x,y,k]=pedestal(c,w,h,s,angle);
 const offset=sin(angle)*.94-cos(angle)*.53;
 const center=x-max(-1,min(1,offset))*k*.125;
 model.draw(c,s,center,y-k*(s.y+.026),k,angle,.086,true);
 if(!paused)invalidate()
}
function invalidate(){if(!frame&&!$('studio').hidden)frame=requestAnimationFrame(render)}
function choose(i){
 move=(i+moves.length)%moves.length;clock=0;last=0;model.reset();
 angle=[2.73,1.99,1.98,2.31,1.01,1.87,1.14,.58,.49,1.52,2,1.93,3.06][move];paused=false;active();fx(550,.085,900)
}
function close(apply){
 cancelAnimationFrame(frame);frame=null;drag=null;$('studio').hidden=true;
 finish(apply?{runner,team}:null)
}
function init(){
 model=makePortrait();
 $('motion').innerHTML=moves.map(m=>'<option>'+m+'</option>').join('');
 $('studioTeams').innerHTML=teams.map(([n,c,s],i)=>'<button class="crest" aria-label="'+n+'" data-team="'+i+'" style="--t:'+c+'">'+icon(s)+'</button>').join('');
 $('studioTeams').onclick=e=>{const b=e.target.closest('button');if(!b)return;team=+b.dataset.team;fx(460+team*97);active()};
 $('pickKaya').onclick=()=>{runner=0;active();fx()};
 $('pickAda').onclick=()=>{runner=1;active();fx(720)};
 $('motion').onchange=()=>choose($('motion').selectedIndex);
 $('prevMove').onclick=()=>choose(move-1);$('nextMove').onclick=()=>choose(move+1);
 $('freeze').onclick=()=>{paused=!paused;last=0;active()};
 $('power').oninput=()=>{fx(310+(+$('power').value*85),.068,700,.024);active()};
 $('turnL').onclick=()=>{angle-=.6;invalidate()};
 $('turnR').onclick=()=>{angle+=.6;invalidate()};
 const canvas=$('model');
 canvas.onpointerdown=e=>{drag=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;angle=drag[1]+(e.clientX-drag[0])*7/canvas.clientWidth;invalidate()};
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=null};
 canvas.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowRight'?.26:-.26;invalidate()}};
 $('studioClose').onclick=()=>close(false);$('wear').onclick=()=>close(true);
 window.addEventListener('resize',invalidate);
}
export function studio(profile,done,sound){
 if(!model)init();
 finish=done;fx=sound;runner=profile.runner;team=profile.team;
 last=0;time=0;clock=0;paused=false;angle=2.82;move=0;
 $('power').value='5';$('studio').hidden=false;$('locker').scrollTop=0;
 model.reset();active();$('studioClose').focus({preventScroll:true})
}

