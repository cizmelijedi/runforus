import {catTask} from './cat-task.js'
import {bitCount} from './miso.js'
import {foley} from './foley.js'
import {schoolLife} from './life.js'
import {offerSwap} from './swap.js'
import {HuntRoute} from './hunts.js'
import {Incidents} from './incidents.js'
import {photoCamera} from './photo.js'
import {controls,corner} from './handling.js'
import {wheel,closeWheel} from './wheel.js'
import {createFront} from './front.js'
import {icon} from './identity.js'
import {createLeague} from './league.js'
import {leagueUI,resultCard} from './pass.js'
let front
const league=createLeague(leagueUI)
import {Collection} from './progress.js'
import {Recess,breaks,bells} from './recess.js'
import {schoolEffects} from './recess-art.js'
import {makeToy} from './toy.js'
import {workshop,stationList} from './use.js'
import {devices,approach} from './stations.js'
import {Hunter} from './hunt.js'
import {forms,jobs,accepted,distanceToSpot,closest,makeRound,fitsDuct,fit,surface,formOf} from './forms.js'
import {makePlayer} from './player.js'
import {atlas,stops} from './map.js'
import {ground,passable,zone,names} from './plan.js'
import {navigatorFor} from './navigate.js'
import {world} from './world.js'
const collection=new Collection()
const $=id=>document.getElementById(id),canvas=$('game')
const pi=Math.PI,halfTurn=pi/2,{abs,cos,sin,min,max,sqrt}=Math,clamp=(x,a,b)=>max(a,min(b,x)),ang=a=>Math.atan2(sin(a),cos(a))
const phone=()=>innerWidth<600||innerHeight<500||matchMedia('(pointer:coarse)').matches
const flag='prop-panic-school'
const read=(k,d)=>{try{return localStorage.getItem(flag+k)||d}catch{return d}}
const write=(k,v)=>{try{localStorage.setItem(flag+k,v)}catch{}}
let test,next,place=-1,waypoint,refresh=0,vent=false
const qualityNames=['Auto','Detailed','Light']
let setting=read('graphics','Auto'),sound=read('sound','yes')==='yes',g,ctx,light=0,res=1,avg=16,frames=0,t=0
if(!qualityNames.includes(setting))setting='Auto'
let [x,y,z,yaw,pitch]=stops[4],small=false,modal='',keys={}
let pad
let goalZone=[],goal=[],index=0,round=0,marker=null,elapsed=0,until=0,reward=0,react=0,finish=0
function autoLight(){return (navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4)?1:0}
function layout(){
 const cap=light?450000:1170000
 res=Math.min(devicePixelRatio||1,light?1.175:1.85,Math.sqrt(cap/(innerWidth*innerHeight)))
 g.size(innerWidth,innerHeight,res)
 station?.resize();cat?.resize()
}
async function graphics(mode){
 setting=mode;write('graphics',mode);frames=0;avg=16
 light=mode==='Auto'?autoLight():+(mode==='Light');layout()
 try{await g.detail(light)}catch{light=g.info().quality;layout();notice('Could not switch detail. Keeping the current model.')}
}
// Soft shoe impacts are panned relative to the listener, with no automatic audio on page load.
let footfalls=[],stride=0
function unlockAudio(){
 if(!sound||!window.AudioContext)return
 try{
  ctx??=new AudioContext()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{}
}
function steps(dt){
 if(!sound||ctx?.state!=='running')return
 const a=g.info(),speed=a.clip==='Walk'?1.85:a.clip==='Run'?2.94:a.clip==='Sneak'?.94:0
 if(!speed){stride=0;return}
 stride+=speed*dt
 if(stride<1)return
 stride%=1
 const dx=a.actor[0]-x,dz=a.actor[2]-z,distance=Math.hypot(dx,dz)
 if(distance>=9)return
 try{
  const j=Math.random()>.5?1:0
  if(!footfalls[j]){
   const b=ctx.createBuffer(1,Math.ceil(.17*ctx.sampleRate),ctx.sampleRate),a=b.getChannelData(0)
   let filter=0
   for(let n=0;n<a.length;n++){
    const t=n/ctx.sampleRate
    filter=.79*filter+.21*(Math.random()*2-1)
    a[n]=(filter*1.2*Math.exp(-32*t)+.29*Math.sin(6.283*(133+j*9-241*t)*t)*Math.exp(-26*t))*(1-Math.exp(-1320*t))
   }
   footfalls[j]=b
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain()
  src.buffer=footfalls[j];src.connect(gain)
  gain.gain.value=(speed>2?.401:speed<1?.117:.247)*(1-distance/9)**1.42*(zone(a.actor[0],a.actor[2])===place?1:.47)
  if(ctx.createStereoPanner){
   const pan=ctx.createStereoPanner();pan.pan.value=.82*(dx*cos(yaw)+dz*sin(yaw))/max(.1,distance)
   gain.connect(pan);pan.connect(ctx.destination)
  }else gain.connect(ctx.destination)
  src.start()
 }catch{}
}
// Short pitch sweeps distinguish a dash and a chase from the placement cue.
function swoop(from,to,length){
 if(!sound||ctx?.state!=='running')return
 try{
  const o=ctx.createOscillator(),v=ctx.createGain(),at=ctx.currentTime
  o.type='triangle';o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length)
  v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(.081,at+.021);v.gain.exponentialRampToValueAtTime(.0001,at+length+.041)
  o.connect(v);v.connect(ctx.destination);o.start();o.stop(at+length+.05)
 }catch{}
}
function tone(ok){
 if(!sound||!window.AudioContext)return
 try{
  ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()
  const osc=ctx.createOscillator(),amp=ctx.createGain(),now=ctx.currentTime
  osc.type='sine';osc.frequency.value=ok?390:245
  osc.frequency.exponentialRampToValueAtTime(ok?930:170,now+.105)
  amp.gain.setValueAtTime(.0001,now);amp.gain.exponentialRampToValueAtTime(.086,now+.014);amp.gain.exponentialRampToValueAtTime(.0001,now+.19)
  osc.connect(amp);amp.connect(ctx.destination);osc.start();osc.stop(now+.22)
 }catch{}
}
function notice(text,n=2,ok=false){
 $('note').hidden=!text;$('note').classList.toggle('success',ok);$('note').textContent=text;until=t+n
}
function burst(a,b){
 const fx=$('flash')
 for(let i=0;i<21;i++){
  let item=document.createElement('i'),d=35+Math.random()*78,u=2*pi*i/21
  item.style.cssText='left:'+a+'px;top:'+b+'px;--x:'+sin(u)*d+'px;--y:'+(cos(u)*d-24)+'px;background:'+['#ffd258','#4adbaf','#fff7d6','#fc7946'][i%4]
  fx.appendChild(item);setTimeout(()=>item.remove(),827)
 }
}

// Disguise practice, free play and the original five-object search share one school.
let player,mode='hide',outfit=0,locked=false,peek=false,park=null
let swivel=null,arriving=false
let tasks=[],batch=0,matched=null,hold=0,wantMove=false
let catHint=0,cat,life,recess,schoolFX,schoolEvents=read('surprises','yes')!=='no'
const fx=key=>{if(sound)foley(ctx,key)}
function currentProp(){
 const [px,py,pz]=player.pos
 return {x:px,z:pz,y:py,locked,height:current().h+.053,moving:hunter?.prev?.moving}
}
function eventAction(id){
 if(!hunter||player.busy||locked||modal||!schoolEvents||!recess.offer)return
 const target=schoolFX.hot[id]
 if(!target||!schoolFX.visible(target,true))return
 const type=recess.offer.type,result=recess.choose(id,hunter,currentProp())
 if(!result)return
 if(result==='wrong'){tone(false);return}
 collection.mark('event',type)
 const line={shield:'Bubble shield! It saves you from one catch.',plane:'Paper parade! Hide while he’s busy.',sport:'Super speed! Run for 7 seconds.'}
 swoop(288,914,.27);notice(line[result],2.63,true)
}
function ringBell(id){
 if(!hunter||player.busy||locked||modal||hunter.frozen)return
 if(id==null){
  const p=currentProp()
  const dist=b=>Math.hypot(p.x-b.x,p.z-b.z)
  id=bells.filter(b=>schoolFX.visible({at:[b.x,1.34,b.z]},true)).sort((a,b)=>dist(a)-dist(b))[0]?.id
 }
 const result=recess.ring(id,hunter,currentProp())
 const line={near:'Get closer to a hall bell.',cool:'This bell is recharging.',count:'Wait until he finishes counting.',busy:'He’s already distracted.',far:'Wait for him to come closer.',bell:'Ring! He’s heading for the bell.'}
 if(result==='bell'){collection.mark('bell');swoop(1270,1180,.38);setTimeout(()=>{if(!modal)swoop(934,903,.29)},126)}
 notice(line[result],1.91,result==='bell')
}
function refreshRecess(){
 const badge=$('recess')
 if(incidents.kind&&schoolEvents&&!hunter.frozen){
  badge.hidden=false;badge.dataset.event=incidents.kind;badge.classList.remove('oops')
  const [name,goal,clock,f]=incidents.banner
  for(const [id,val] of [['breakType',name],['breakClue',goal],['breakClock',clock]])if($(id).textContent!==val)$(id).textContent=val
  $('breakBar').style.transform='scaleX('+Math.max(0,f)+')'
  return
 }
 const q=recess.offer
 const show=!!q&&schoolEvents&&!hunter.frozen&&!locked&&!hunter.occupied
 badge.hidden=!show
 if(!show)return
 const name=breaks[q.type],bad=q.shake>0
 const set=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
 set('breakType',bad?'Try again':name.name)
 set('breakClue',bad?name.hint[q.variant]:q.text)
 set('breakClock',Math.ceil(q.leftTime)+'s')
 badge.classList.toggle('oops',bad)
 badge.dataset.event=q.type
 $('breakBar').style.transform='scaleX('+q.leftTime/13+')'
}

let station=null,showToy=null
function track(id){
 const d=devices[id]
 dismiss();clearHint()
 if(locked&&!player.busy)unlockMove()
 if(!locked&&!player.busy&&station.stations.nearest(x,z,zone(x,z),id)===id){station.open(id);return}
 marker=approach(d);refresh=0
 notice(d.name+' · '+d.where+'. Follow the arrow.',2.64)
 draw()
}
function ride(source){
 const out=devices[3-source.id]
 const dest=approach(out)
 hunter.loseTrail();hunter.boost=0
 const [a,,b]=g.info().actor
 const choices=[0,.7,-.7,1.31,-1.31].map(offset=>({x:dest.x,z:dest.z+offset}))
 const end=choices.find(o=>validAt(o.x,o.z)&&Math.hypot(a-o.x,b-o.z)>.93)||dest
 x=end.x;z=end.z;yaw=source.id===1?2.52:-.67;pitch=.093
 resetHide();player.enterYaw(yaw);hunter.prev=null;showActions();station.stations.rides++
 station.stations.cool[1]=2.6
}
function connectStations(){
 station=workshop(g,player,{
  state:()=>({x,z,h:hunter,form:current(),locked,priority:marker?.station,t,paused:!!modal}),
  pause(){modal='station';resetInput();notice('');if(marker?.station!=null)clearHint()},
  resume(){modal='';resetInput();canvas.focus({preventScroll:true})},
  answer:league.answer,earned(id){
   collection.mark('station',id)
   huntRoute.earn(id)
  },track,notice,tone,swoop,draw,ride
 })
}
const huntRoute=new HuntRoute(),incidents=new Incidents()
let cameraShow,hunter=null,restoreView=null
function fireDecoy(){
 if(!hunter||modal||hunter.frozen||player.busy||locked)return
 if(hunter.copy){notice('Wait for the wind-up copy to stop.',1.48);return}
 if(!hunter.copies){track(4);return}
 if(hunter.phase==='count'||hunter.phase==='ready'){
  notice('Use a decoy after he finishes counting.',2.17);return
 }
 if(hunter.occupied){
  notice('He’s already distracted.',1.92);return
 }
 if(!hunter.throwCopy(x,z,yaw,outfit,innerWidth/innerHeight)){
  notice('Find a little more space on a flat floor.',1.85);return
 }
 swoop(790,288,.195)
 notice('Your copy is running. Slip away!',1.71,true)
}
function fireDash(){
 if(!hunter||hunter.frozen||modal||player.busy||hunter.cool>0)return
 if(locked)unlockMove()
 hunter.dash(x,z);if(!hunter.quiet)swoop(117,482,.125)
}
function commendations(){
 const all=collection.latest
 if(!all.length)return ''
 return '<div class="awardsLine">'+all.map(m=>m.style?
  '<button data-unlock="'+m.index+'" class="prize"><img alt="" src="'+player.custom[m.id]+'"><span>Unlocked · '+m.style+'<small>'+m.name+' · Open locker</small></span>'+icon('next')+'</button>':
  '<div class="prize">'+icon(m.icon)+'New badge · '+m.name+'</div>').join('')+'</div>'
}
function returnButtons(){
 return '<button id="leaveRound" class="homeLink">'+icon('home')+'Main menu</button>'
}
function linkResults(){
 $('leaveRound').onclick=()=>front.home()
 for(let el of document.querySelectorAll('[data-unlock]'))el.onclick=()=>front.locker(+el.dataset.unlock)
}
function finishHunt(won){
 league.finish(won)
 front.finish()
 finish=0;notice('');clearHint()
 const n=hunter.escapes,k=3-hunter.lives
 const solved=station.stations.wins.reduce((a,b)=>a+b,0)
 const recap=tasks.map((o,i)=>'<div><img src="'+player.icons[o.form]+'" alt=""><span><b>'+forms[o.form].name+'</b> '+o.clue+'</span><strong>'+(i<index?'✓':'')+'</strong></div>').join('')
 sheet('results',won?'You fooled Mr. Saymaz!':'Mr. Saymaz found you!',
  '<div class="totals"><span><b>'+index+'/5</b> Hides</span><span><b>'+n+'</b> Escapes</span><span><b>'+k+'</b> Catches</span><span><b>'+solved+'</b> Stations</span></div>'+
  '<div id="leagueReport"></div>'+commendations()+
  (recess.wins.some(Boolean)||recess.bells||hunter.saves?'<p class="fooled">School events won <b>'+recess.wins.reduce((a,b)=>a+b,0)+'</b> · Bells rung <b>'+recess.bells+'</b> · Bubble saves <b>'+hunter.saves+'</b></p>':'')+
  (huntRoute.spent.size||incidents.blackouts||incidents.flashes||hunter.guards?'<p class="fooled">'+[
   huntRoute.spent.size?'Clue swaps <b>'+huntRoute.spent.size+'</b>':'',
   incidents.blackouts?'Lights out <b>'+incidents.blackouts+'</b>':'',
   incidents.flashes?'Perfect poses <b>'+incidents.pictures+'/'+incidents.flashes+'</b>':'',
   hunter.guards?'Exit checks <b>'+hunter.guards+'</b>':''
  ].filter(Boolean).join(' · ')+'</p>':'')+
  (cat.trail.done?'<p class="fooled">Miso helped in <b>'+bitCount(cat.trail.done)+'</b> rooms · Distractions <b>'+cat.trail.disturbed+'</b></p>':'')+
  (hunter.deployed?'<p class="fooled">Decoys that fooled Mr. Saymaz <b>'+hunter.foiled+' / '+hunter.deployed+'</b></p>':'')+
  '<p>'+(won?'Five clues, five perfect disguises.':index?'You got '+index+' right. Try the same clues again or practise without a chase.':'Try dashing around a corner. Hide before he sees you again.')+'</p>'+
  '<div class="recap">'+recap+'</div><button class="primary" id="replay">'+(won?'Five new clues':'Try again')+'</button><button class="alt" id="safe">Practise hiding</button>'+returnButtons())
 resultCard(league);linkResults()
 $('replay').onclick=()=>startMode('hunt',!won)
 $('safe').onclick=()=>startMode('hide')
}
function huntEvents(){
 if(hunter.phase!=='ready'&&!hunter.frozen&&!league.current?.time)league.start()
 for(const e of hunter.events){
  if(e==='vent')collection.mark('vent')
  if(e==='fooled'||e==='recognised')collection.mark('decoy')
  if(e==='saved'){collection.mark('save');swoop(718,174,.241);notice('Pop! The bubble saved your heart. Run!',2.47,true)}
  if(e==='ventcheck')notice('He’s taking the long way to the vent!',2.7)
  if(e==='doorcheck')notice('He remembers this room. Watch the door!',2.7)
  if(e==='heard')notice('He heard your dash! Get behind cover.',2)
  if(e==='fooled'){swoop(245,730,.23);notice('He’s chasing your copy. Hide now!',2.17,true)}
  if(e==='recognised')notice('He knows this prop! Try a new disguise next time.',2.14)
  if(e==='check')notice('He’s looking both ways. Stay still!',1.9)
  if(e==='alert'){notice('He saw something… Freeze or get behind cover!',1.65);tone(false)}
  if(e==='go'&&hunter.phase!=='divert')notice('Ready or not, here I come!',1.47)
  if(e==='chase'){notice('Run! Turn a corner or find a vent.',2.7);swoop(182,705,.24)}
  if(e==='vent'||e==='escape'){
   tone(true);notice(e==='vent'?'“How did you fit in there?”':'“I could swear it moved…”',2.71,true)
  }
  if(e==='caught'){
   restoreView=[yaw,pitch]
   swivel=null;resetInput();clearHint()
   const line=['That backpack has homework to do!','Nice dribble. My turn!','I knew that book had legs!','A plant on a school trip?','Beep, beep. Found you!','One bear too many!','No running in the hall, cone!','Great footwork!','That bottle just took a walk!','You left a pencil trail!','Launch cancelled!','Who ordered a running teapot?']
   notice('“'+line[outfit]+'”',2.83);tone(false)
  }
  if(e==='retry'){
   if(restoreView)[yaw,pitch]=restoreView
   resetInput();resetHide();player.enterYaw(yaw);showActions()
   notice('Try a new spot! You have 8 seconds.',2.45)
  }
  if(e==='over')finishHunt(false)
 }
 hunter.events.length=0
}
function huntStep(dt){
 const [a,b,c]=player.pos,f=current()
 const oddRoom=!jobs.some(task=>task.form===outfit&&task.area===zone(a,c))
 const exposed=locked&&!park&&(oddRoom||[[.58,0],[-.58,0],[0,.58],[0,-.58]].every(([u,v])=>hunter.nav.free(a+u,c+v)))
 const moving=player.busy||hunter.prev&&Math.hypot(a-hunter.prev.x,c-hunter.prev.z)>.0001
 const p={x:a,y:b,z:c,r:f.r,height:f.h+(locked?0:.053),locked,parked:!!park,exposed,moving}
 station.stations.tick(dt)
 hunter.tick(dt,p,g.eyes(),job()?.area);hunter.prev=p
 const incident=incidents.tick(dt,hunter,{moving,busy:player.busy,id:outfit},index,recess.offer||recess.pending,schoolEvents)
 if(incident==='lights')swoop(603,151,.38)
 if(incident==='photo')swoop(340,740,.21)
 if(incident==='shield')swoop(550,1150,.19)
 if(incident==='miss')swoop(272,153,.15)
 if(recess.tick(dt,hunter,p,yaw,innerWidth/innerHeight,player.busy,schoolFX.visible,schoolEvents&&!incidents.kind)==='open'&&recess.offer.leftTime===13)swoop(640,894,.13)
 huntEvents()
}
function hud(){
 const h=hunter,phase=h.phase
 const waiting=phase==='ready',counting=phase==='count',danger=h.chasing||phase==='caught'
 const state=phase==='guard'?(h.destination.vent?'Vent check':'Door check'):phase==='stunt'?({bell:'Bell!',plane:'Paper hat!',bubble:'Foam beard!',sport:'Referee!',miso:'Meow!'})[h.gag]:phase==='bait'?(h.recognised?'He knows!':'Fooled!'):phase==='sweep'?'Scanning':phase==='listen'?'Listening':phase==='divert'?'Distracted':h.cloak>0&&!counting?'Invisible':waiting?'Prop Panic':counting?'Counting '+Math.ceil(h.limit-h.time):phase==='caught'?'Caught!':phase==='won'?'You win!':h.chasing?(h.visible?'Chase!':'Keep going!'):phase==='alert'?'Suspicious':phase==='search'?'Searching':phase==='inspect'?'Checking':phase==='feint'?'Watching':h.visible&&locked&&h.meter===0?'Blended in':h.visible?'In sight':'Out of sight'
 const txt=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val}
 txt('watchText',state)
 const swap=$('swapCount')
 swap.hidden=!huntRoute.credits||huntRoute.spent.has(index)||h.frozen||!!matched
 if(!swap.hidden)txt('swapCount','↻ '+huntRoute.credits)
 txt('sector',names[zone(x,z)])
 txt('chances','♥'.repeat(h.lives)+'♡'.repeat(3-h.lives))
 $('chances').setAttribute('aria-label',h.lives+' chances left')
 const color=danger?'#ff7762':waiting||counting||h.meter>.02?'#ffd35d':'#73f1bf'
 $('watch').style.setProperty('--watch',color)
 $('suspicion').style.transform='scaleX('+(counting||phase==='bait'||phase==='stunt'?1-h.time/h.limit:waiting||phase==='won'?1:h.meter)+')'
 const bearing=ang(Math.atan2(h.x-x,z-h.z)-yaw-(pad.behind?pi:0))
 $('arrow').style.transform='rotate('+bearing+'rad)'
 $('arrow').hidden=waiting||counting||Math.hypot(h.x-x,h.z-z)>12.5
 $('intro').hidden=!waiting||!$('note').hidden
 document.body.classList.toggle('tagged',phase==='caught'||phase==='over')
 $('dash').hidden=waiting
 $('decoy').hidden=locked||waiting||h.frozen
 $('decoy').disabled=!!h.copy
 $('decoy').classList.toggle('spent',!h.copies&&!h.copy)
 $('decoy').classList.toggle('familiar',h.remember===outfit&&!!h.copies&&!h.copy)
 txt('copies',h.copy?Math.max(1,Math.ceil(h.copy.life-h.copy.age))+'s':h.copies?'Decoy ×'+h.copies:'Refill')
 $('watch').classList.toggle('waiting',waiting)
 $('alarm').style.opacity=danger?.58+.22*sin(t*7.12):h.boost>0?.28:0
 $('dash').disabled=h.frozen||h.cool>0
 $('dash').classList.toggle('burst',h.boost>0)
 txt('rush',h.cool>0&&h.boost===0?Math.ceil(h.cool)+'s':'Dash')
 if(locked&&matched)txt('still',h.threatened?'LOSE HIM FIRST':'STAY STILL')
 if(locked&&!matched)txt('status',h.threatened?'HE SAW YOU':park?'BLENDED IN':'STILL')
}
function catchView(view,dt){
 const eye=g.eyes(),[a,b,c]=player.pos,py=b+current().h*.58
 if(!g.ray(eye.x,eye.y,eye.z,a,py,c))return view
 const target=Math.atan2(eye.x-a,c-eye.z)
 const k=1-Math.exp(-dt*8)
 yaw=ang(yaw+ang(target-yaw)*k)
 pitch+=(.494-pitch)*k
 const shot=player.camera(yaw,pitch,dt,innerWidth/innerHeight,false)
 const aim=Math.atan2(eye.y-.54-shot[1],Math.hypot(eye.x-shot[0],eye.z-shot[2]))
 shot[4]+=(aim-shot[4])*(1-Math.exp(-hunter.time*5.5))
 shot[5]+=5
 return shot
}
function simulate(dt,render=true){
 if(modal)return
 // Some mobile browsers report the new viewport a frame before resize.
 // Project targets from the same camera aspect as the visible canvas.
 if(render&&abs(g.cam.aspect-innerWidth/innerHeight)>.0001)layout()
 if(!hunter?.frozen)travel(dt)
 if(looking()){
  g.tick(dt,{x,z});steps(dt);if(render)draw(dt)
 }else{
  if(render)locationUpdate()
  propDraw(dt,render,true)
 }
}


const job=()=>mode==='hide'||mode==='hunt'?tasks[index]:null
const current=()=>forms[outfit]
const looking=()=>mode==='search'
const validAt=(a,b,id=outfit)=>fit(test,a,b,forms[id])
function unlockMove(){
 if(!locked||player.busy)return false
 hunter?.showMove();player.hop(park,true)
 swivel=null;locked=false;matched=park=null;hold=0;wantMove=false
 refresh=0;showActions()
 return true
}
function resetHide(){
 arriving=false;swivel=null;locked=peek=false;matched=park=null;hold=0;wantMove=false;refresh=0;player.reset()
}
function moveTo(i){
 const points=[
  [.195,4.033,-.033],[11.62,3.621,.932],[-.433,16.744,-.285],[11.455,16.962,.789],
  [7.415,-4.64,3.10],[7.6,19.393,pi],[-3.15,19.746,pi],[11.62,37.241,-.322],
  [-4.02,5.556,pi],[19.05,5.556,pi]
 ]
 let [a,b,r]=points[i]
 if(!validAt(a,b)){
  if(i>=8){outfit=9;notice('Pencil case · Ready for the vent!',2.4)}
  else{
   let open=false
   for(let rad=.22;rad<2&&!open;rad+=.2)for(let u=0;u<6.28;u+=.424){
    let xx=a+rad*cos(u),zz=b+rad*sin(u)
    if(zone(xx,zz)===i&&validAt(xx,zz)){a=xx;b=zz;open=true;break}
   }
   if(!open){notice('Choose a smaller prop first.');return}
  }
 }
 x=a;z=b;yaw=r;pitch=i>=8?.28:i===5?-.12:.052
 resetHide();player.enterYaw(yaw);showActions()
}
function startMode(value,replay=false){
 front?.finish();if(front?.active)front.exit();document.body.classList.remove("roundSummary")
 collection.begin();incidents.reset();cat?.reset();life?.reset();catHint=0;$('swapCount').hidden=true
 league.begin(value==='hunt',station.stations)
 $('recess').hidden=true;recess?.reset();schoolFX?.show(null,null);showToy?.(null);station?.reset()
 const retry=value==='hunt'&&mode==='hunt'&&replay
 modal='';dismiss();clearHint();resetHide();mode=value;
 hunter=mode==='hunt'?new Hunter(g.paths,g.ray):null
 g.setDriver(hunter);restoreView=null;document.body.classList.remove('tagged')
 document.body.classList.toggle('hunting',!!hunter)
 $('still').textContent='STAY STILL'
 finish=0;reward=0;index=0;elapsed=0
 document.body.classList.toggle('props',!looking())
 if(looking()){
  ;[x,y,z,yaw,pitch]=stops[4];setLow(false);begin(replay)
  if(!replay)notice('Find five objects · Tap to collect')
 }else{
  if(hunter)tasks=huntRoute.begin(retry)
  else if(mode==='hide')tasks=makeRound(++batch)
  else tasks=[]
  if(hunter||!replay){outfit=0;moveTo(4);if(hunter)pitch=.134}
  else if(!validAt(x,z)){outfit=9;moveTo(4)}
  player.enterYaw(yaw);player.select(outfit,true);showActions();updateMission()
  notice(mode==='free'?'Choose Props or tap an object to copy it.':'Choose the prop in your clue, then tap Hide.',4.2)
  if(hunter)notice('')
  if(replay&&mode==='hide')notice('Five new hiding spots',1.9)
 }
 draw()
}
function propMenu(){
 if(hunter?.frozen||player.busy||modal)return
 resetInput();modal='wheel'
 wheel({player,outfit,task:job(),pick:transform,close:dismiss,grid:propGrid,allowed:i=>validAt(x,z,i)})
 if(hunter&&job()&&!matched)offerSwap(huntRoute,index,job(),player,other=>{
  clearHint();updateMission();showActions();propHint()
  if(index)huntRoute.remember()
  swoop(416,975,.22);draw()
 },dismiss)
}
function propGrid(){
 if(hunter?.frozen)return
 if(player.busy)return
 const task=job()
 sheet('props','Choose a disguise',
  '<div class="closet">'+forms.map((f,i)=>'<button class="choice '+(outfit===i?'wear':'')+'" data-form="'+i+'" aria-pressed="'+(i===outfit)+'"><img alt="" src="'+player.icons[i]+'"><span>'+f.name+'</span>'+(fitsDuct(f)?'<i aria-label="Fits vents"></i>':'')+'</button>').join('')+'</div>'+
  '<div class="closetTip"><i></i> Fits vents'+(task?'<b>'+forms[task.form].name+' · '+names[task.area]+'</b>':'<b>Free play</b>')+'</div>')
 document.querySelectorAll('[data-form]').forEach(el=>el.onclick=()=>{dismiss();transform(+el.dataset.form)})
}
function transform(id){
 if(hunter?.frozen)return
 if(player.busy)return
 if(!validAt(x,z,id)){
  tone(false)
  notice(zone(x,z)>=8?'That prop is too tall for this vent.':'Too tight here. Move into the open first.',2.5)
  return
 }
 if(locked||id!==outfit)hunter?.showMove(.5)
 if(locked){
  resetHide();player.enterYaw(yaw)
 }
 const switched=id!==outfit
 outfit=id;refresh=0;peek=false;player.select(id,false);player.enterYaw(yaw);showActions();tone(true)
 const f=current(),wrong=job()&&job().form!==id
 notice(wrong?f.name+' · Try the '+forms[job().form].name.toLowerCase()+'.':f.name+(fitsDuct(f)?' · Fits vents':''),switched?1.84:1.6,!wrong)
 draw()
}
function floorSpot(){
 if(zone(x,z)===5||zone(x,z)===6)return null
 let list=jobs.filter(task=>task.form===outfit&&task.area===zone(x,z))
 if(job()?.form===outfit)list=[job(),...list]
 for(const task of list){
  const spot=accepted(task,x,z,test)
  if(spot)return spot
 }
 return null
}
function attempt(){
 if(hunter?.frozen)return
 if(player.busy||modal)return
 if(locked){unlockMove();notice('');return}
 const task=job()
 if(zone(x,z)===5||zone(x,z)===6){notice('Find a flat place to hide.');return}
 hunter?.showMove()
 park=floorSpot()
 matched=task&&task.form===outfit&&task.spots.includes(park)?task:null
 locked=true;hold=0;wantMove=false;peek=false
 if(park){
  let r=park.angle===0&&outfit===1?yaw:-park.angle
  if(outfit===1||outfit===8&&!park.y)r=cos(yaw)<0?pi:0
  if(outfit===6||outfit===7)r=yaw
  if(outfit===3)r=park.x>8?0:park.x< -3?(park.z<13?-.139:-3.006):(park.z<13?-3.042:-.086)
  if(outfit===11)r=-halfTurn
  // Avoid swinging the follow camera through a nearby seeker on a floor hide.
  if(hunter&&!park.y){
   const dx=hunter.x-park.x,dz=hunter.z-park.z
   if(Math.hypot(dx,dz)<2.48&&dz*cos(r)-dx*sin(r)>0&&abs(dx*cos(r)+dz*sin(r))<.67){
    r=Math.atan2(dx,-dz)+.89
   }
  }
  if(outfit===4)r=park.x>15?halfTurn:-halfTurn
  if(outfit===0&&zone(x,z)!==4)r=pi
  swivel={r:ang(r),p:park.y?-.12:hunter&&Math.hypot(hunter.x-park.x,hunter.z-park.z)<2.48?.529:outfit===1?.155:.038,t:0}
 }
 $('holdFill').style.transform='scaleX(0)'
 player.hop(park);arriving=true;showActions()
 if(matched){notice('');tone(true)}
 else if(!task)notice('Hidden · Drag to look around.',1.83,true)
 else if(task.form!==outfit)notice('Hidden! Try a '+forms[task.form].name.toLowerCase()+' for this clue.',2.85)
 else if(zone(x,z)!==task.area)notice('Find this spot in '+names[task.area]+(hunter?'. Tap the bulb for directions.':'. Tap the map to travel.'),3.21)
 else notice('Hidden! Move closer to the spot in the clue.',2.625)
}
function rotate(){
 if(hunter?.frozen)return
 if(!locked||player.busy)return
 if(park?.y){notice('This spot is aligned with the furniture.');return}
 hunter?.showMove();player.rotate()
}
function camera(){
 if(hunter?.frozen)return
 peek=!peek;showActions()
 notice(peek?'First-person view':'Follow camera',1.31)
}
function showActions(){
 if(looking())return
 $('propIcon').src=player.icons[outfit]
 $('wardrobe').setAttribute('aria-label','Props, currently '+current().name)
 $('hideLabel').textContent=locked?'Move':'Hide'
 $('conceal').classList.toggle('frozen',locked)
 $('conceal').setAttribute('aria-pressed',locked)
 $('rotate').hidden=!locked||!!park?.y
 $('camera').setAttribute('aria-pressed',peek)
 $('hold').hidden=!matched
 $('status').hidden=!locked||!!matched
 $('status').textContent='HIDDEN'
}
function propQuest(){
 const task=job()
 $('target').textContent=task?'Hide a '+forms[task.form].name.toLowerCase()+' '+task.clue+'.':mode==='free'?'Hide anywhere':'All five complete!'
 $('dest').textContent=task?names[task.area].toUpperCase():mode==='free'?'FREE PLAY':'HIDING PRACTICE'
 $('hint').title=task?'Show hint':'Start a round'
 $('hint').setAttribute('aria-label',$('hint').title)
 $('count').textContent=index+' / 5'
 $('quest').classList.toggle('free',mode==='free')
 for(let i=0;i<5;i++)$('marks').children[i].classList.toggle('done',i<index)
}
function propHint(){
 if(hunter?.frozen)return
 if(!job()){startMode('hide',true);return}
 if(marker){clearHint();notice('');return}
 marker=closest(job(),x,z);refresh=0
 $('hint').classList.add('active');$('hint').setAttribute('aria-pressed','true')
 notice(job().hint,5.25)
}
function updateGuide(){
 if(!marker||!job()||matched){$('guide').hidden=true;return}
 const task=job()
 if(refresh<=t){
  if(marker.station==null)marker=closest(task,x,z)
  const key=outfit+2
  waypoint=next(x,z,key,marker)
  if(marker.station!=null&&!waypoint.way){
   let d=devices[marker.station]
   waypoint={at:[d.x+d.side*.21,1.96,d.z]}
  }else if(!waypoint.way)waypoint={at:[marker.x,(marker.y||surface(marker.x,marker.z))+.219,marker.z]}
  refresh=t+.18
 }
 showHint(waypoint)
}
function propLoop(dt){
 if(hunter?.frozen||hunter?.threatened){hold=0;$('holdFill').style.transform='scaleX(0)';return}
 if(locked&&!player.busy&&matched&&finish===0){
  hold+=dt
  $('holdFill').style.transform='scaleX('+min(1,hold/1.85)+')'
  if(hold>=1.85){
   const found=matched;collection.mark('hide',found.form);matched=null;clearHint();index++;tone(true);player.poof()
   updateMission();showActions();burst(innerWidth*.5,innerHeight*.55)
   notice(found===tasks[4]?'All five hiding spots!':'Perfect hide! Move or choose your next prop.',2.31,true)
   if(hunter)huntRoute.remember()
   if(index===5){
    finish=t+(hunter?2.55:1.24)
    if(hunter){
     cat.art.hide();life.reset();hunter.enter('won','Surrender');collection.mark('win');league.finish(true)
     if(hunter.lives===3)collection.mark('perfect')
     $('winText').textContent=collection.latest.length?collection.latest.length+' new badge'+(collection.latest.length===1?'':'s'):'Mr. Saymaz lost the trail!'
     resetInput();front.podium(tasks.map(o=>o.form));swoop(326,958,.37)
    }else g.reaction('VictoryLaugh')
   }
  }
 }
}
function propDraw(dt,render=true,advance=false){
 if(front?.victory){if(render)front.celebrate(2.55-(finish-t));return}
 let task=job(),near=null,mark=null
 if(task&&!locked&&task.area===place){
  const candidate=closest(task,x,z)
  near=accepted(task,x,z,test)
  if(distanceToSpot(candidate,x,z)<2.63||marker&&marker.station==null)mark=near||candidate
 }
 const ready=!!near&&task.form===outfit
 $('conceal').classList.toggle('ready',ready)
 $('wardrobe').classList.toggle('wanted',!!near&&task.form!==outfit)
 if(!locked)$('hideLabel').textContent=ready?'Hide here':'Hide'
 player.update({id:outfit,px:x,pz:z,yaw,locked,spot:park,mark,playing:true},dt)
 if(advance){
  if(arriving&&!player.busy){if(locked&&!hunter?.frozen)fx(outfit);arriving=false}
  if(hunter)huntStep(dt)
  g.tick(dt,locked&&park?park:{x,z});steps(dt);propLoop(dt)
 }
 if(!render)return
 if(front?.victory){front.celebrate(0);return}
 if(hunter){hud();refreshRecess();showToy(hunter.frozen?null:hunter.copy)}
 station.sync(true)
 const back=pad.behind
 let view=player.camera(back?ang(yaw+pi):yaw,back?.116:pitch,dt,innerWidth/innerHeight,peek)
 if(back){$('guide').hidden=true;$('reaction').hidden=true}
 if(hunter)schoolFX.show(recess,hunter,currentProp(),yaw,player.visible)
 if(hunter?.phase==='caught'||hunter?.phase==='over')view=catchView(view,dt)
 if(front?.victory||hunter?.frozen){cat.art.hide();life.reset()}
 else {cat.show(currentProp(),t);life.show(currentProp(),t)}
 g.view(...view)
 // A single invitation the first time the player actually sees Miso.
 if(!catHint&&!locked&&!marker&&!modal&&!collection.entries.miso&&$('note').hidden&&$('recess').hidden&&!hunter?.threatened&&cat.art.current){
  const site=cat.art.current,pt=g.project(site)
  if(pt.z>0&&pt.z<1&&abs(pt.x)<.78&&pt.y>-.5&&pt.y<.47&&Math.hypot(site.x-x,site.z-z)<4.85&&cat.art.pick(pt.x,pt.y)){
   catHint=1;notice('Tap Miso, the school cat!',2.29)
  }
 }
 if(hunter&&incidents.kind==='photo'&&!hunter.frozen)cameraShow(incidents)
 $('reticle').hidden=player.visible
 if(!back)updateGuide()
}
function propCheck(a,b){
 if(hunter?.frozen)return
 if(locked||player.busy)return
 const u=a*2/innerWidth-1,v=1-b*2/innerHeight
 if(hunter){
  const choice=schoolFX.nearest(schoolFX.hot,u,v)
  if(choice!==-1){eventAction(choice);return}
  const bell=schoolFX.nearest(bells,u,v)
  if(bell!==-1&&zone(x,z)===4){ringBell(bell);return}
  if(station.hit(u,v))return
 }
 if(cat.pick(u,v,currentProp()))return
 const hit=g.hit(u,v),task=job()
 if(hit.person){
  if(hunter){notice('Watch where he looks. Move when he turns away.',2.15);return}
  if(g.reaction(['DoubleTake','MoustacheStroke','SuspiciousBrow'][react++%3]))notice('Mr. Saymaz is on patrol.')
  return
 }
 let item=hit.item
 if(!item){
  let best=phone()?26:15
  for(let o of [...g.targets,...g.copies]){
   if(formOf(o)<0)continue
   const p=g.project(o)
   if(p.z>=1||p.z<0)continue
   const d=Math.hypot((p.x-u)*innerWidth*.5,(p.y-v)*innerHeight*.5)
   if(d<best&&g.hit(p.x,p.y).item===o){item=o;best=d}
  }
 }
 const id=formOf(item)
 if(id>=0){transform(id);return}
 if(task&&task.form===outfit&&accepted(task,x,z,test)){attempt();return}
 if(item){notice(item.name+' · Choose a disguise with Props.',1.864);return}
 notice('Tap Props to change. Tap Hide to blend in.',1.939)
}
function propComplete(){
 finish=0;notice('')
 sheet('end','Five perfect hides!',
  commendations()+'<p>You stayed still in all five spots.</p><div class="recap">'+tasks.map(o=>'<div><img src="'+player.icons[o.form]+'" alt=""><span><b>'+forms[o.form].name+'</b> '+o.clue+'</span></div>').join('')+'</div><button class="primary" id="replay">Play again</button><button class="alt" id="openPlay">Free play</button>'+returnButtons())
 linkResults()
 $('replay').onclick=()=>startMode('hide',true)
 $('openPlay').onclick=()=>{dismiss();mode='free';updateMission();showActions()}
}


function allowed(a,b,low=small){return test(a,b,low)}
function setLow(val){
 small=val;refresh=0;$('lowText').textContent=small?'Stand up':'Prop view'
 $('height').setAttribute('aria-pressed',small)
}
function height(){
 if(!small){setLow(true);notice('Slip under desks or through yellow vents.',2.35)}
 else if(allowed(x,z,false)){setLow(false);notice('')}
 else notice('Move into an open space to stand up.')
}
function stop(i){
 if(hunter)return
 if(!looking()){dismiss();notice(names[i],1.35);moveTo(i);draw();return}
 ;[x,y,z,yaw,pitch]=stops[i];setLow(y<.7);dismiss();notice(names[i],1.7);draw()
}
function travel(dt){
 if(modal)return
 if(swivel){
  if(pad.dragging||keys.ArrowRight||keys.ArrowLeft||keys.KeyI||keys.KeyK)swivel=null
  else{
   let k=1-Math.exp(-dt*8.5)
   yaw=ang(yaw+ang(swivel.r-yaw)*k);pitch+=(swivel.p-pitch)*k
   swivel.t+=dt;if(swivel.t>.675)swivel=null
  }
 }
 const [moveX,moveY]=pad.frame(dt)
 const key=(a,b)=>Number(!!keys[a]||!!keys[b])
 const walk=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')-moveY,side=key('KeyD','')-key('KeyA','')+moveX
 yaw=ang(yaw+(key('ArrowRight','')-key('ArrowLeft',''))*dt*1.97)
 pitch=clamp(pitch+(key('KeyI','PageUp')-key('KeyK','PageDown'))*dt*1.19,looking()?-1.43:-.83,looking()?1.23:.754)
 if(!looking()){
  pitch=pad.level(dt,pitch,zone(x,z)>=8?.27:.11,walk>.22&&!locked&&!peek&&!player.busy,
    keys.KeyK||keys.KeyI||keys.PageUp||keys.PageDown||keys.ArrowRight||keys.ArrowLeft)
  if(player.busy)return
  if(locked){
   if(!side&&!walk)wantMove=true
   if(wantMove&&(abs(side)+abs(walk)>.23))unlockMove()
   return
  }
 }
 const shiftY=small?.259:1.40
 y+=(shiftY-y)*(1-Math.exp(-dt*15))
 if(looking()&&y>.342&&small||!side&&!walk)return
 let k=(looking()?small?2.08:3.28:current().speed)*dt/max(1,Math.hypot(walk,side))
 if(hunter?.boost>0)k*=hunter.sprint?2.09:1.82
 else if(hunter?.sprint>0)k*=1.52
 const a=k*(sin(yaw)*walk+cos(yaw)*side),b=k*(-cos(yaw)*walk+sin(yaw)*side)
 const [ax,,az]=g.info().actor
 const moveOK=looking()?allowed:validAt
 const steps=Math.ceil((abs(a)+abs(b))/.055),hypotInput=Math.hypot(moveX,moveY)
 for(let i=0;i<steps;i++){
  let tx=x+a/steps,tz=z+b/steps
  const pass=(xx,zz)=>Math.hypot(xx-ax,zz-az)>(looking()?small?.28:.488:current().r+.258)||Math.hypot(xx-ax,zz-az)>Math.hypot(x-ax,z-az)
  const prevX=x,prevZ=z
  if(moveOK(tx,z)&&pass(tx,z))x=tx
  if(moveOK(x,tz)&&pass(x,tz))z=tz
  // Short, legal lateral steps keep a thumb from sticking at a door jamb.
  if(!looking()&&prevX===x&&prevZ===z&&i===0&&!locked&&hypotInput>.34){
   const drift=corner(x,z,a/steps,b/steps,(u,v)=>moveOK(u,v)&&pass(u,v))
   if(drift){
    const xx=x+(abs(b)>abs(a)?drift:0),zz=z+(abs(a)>=abs(b)?drift:0)
    if(moveOK(xx,zz)&&pass(xx,zz)){x=xx;z=zz}
   }
  }
 }
}
function clearHint(){
 marker=null;$('guide').hidden=true;$('hint').classList.remove('active');$('hint').setAttribute('aria-pressed','false')
}
function matches(o){
 return o&&o.name===goal[index]&&zone(o.at[0],o.at[2])===goalZone[index]
}
function hint(){
 if(!looking()){propHint();return}
 if(marker){clearHint();notice('');return}
 if(!goal[index])return
 let c=g.targets.filter(matches)
 const score=o=>Math.hypot(o.at[0]-x,o.at[2]-z)
 c.sort((a,b)=>score(a)-score(b))
 marker=c[0];refresh=0;$('hint').classList.add('active');$('hint').setAttribute('aria-pressed','true');notice(names[zone(marker.at[0],marker.at[2])]+' · '+marker.hint,6)
 showHint()
}
function showHint(preview=null){
 if(!marker)return
 if(!preview&&refresh<=t){
  waypoint=next(x,z,small,marker)
  refresh=t+.144
 }
 const aim=preview||waypoint
 const pt=g.project(aim),d=$('guide')
 d.hidden=false;d.classList.toggle('way',!!aim.way)
 let px=(1+pt.x)*innerWidth/2,py=(1-pt.y)*innerHeight/2
 const off=pt.z>1||pt.z<0||px<30||px>innerWidth-30||py<(phone()?77:98)||py>innerHeight-41
 if(off){
  let rad=ang(Math.atan2(aim.at[0]-g.cam.position.x,g.cam.position.z-aim.at[2])-yaw)
  let vertical=ang(pitch-Math.atan2(aim.at[1]-g.cam.position.y,max(.001,Math.hypot(aim.at[0]-x,aim.at[2]-z))))
  if(pt.z>1||pt.z<0){px=rad<0?30:innerWidth-30;py=innerHeight*.5}
  px=clamp(px,29,innerWidth-29);py=clamp(py,phone()?88:113,innerHeight-43)
  d.firstElementChild.style.transform='rotate('+Math.atan2(vertical,rad)+'rad)'
 }
 d.classList.toggle('off',off);d.style.left=px+'px';d.style.top=py+'px'
}
function updateMission(){
 if(!looking()){propQuest();return}
 $('quest').classList.remove('free')
 $('target').textContent=index===5?'All five found!':'Find the '+goal[index].toLowerCase()
 $('hint').title=index===5?'New round':'Show hint'
 $('hint').setAttribute('aria-label',$('hint').title)
 $('dest').textContent=index===5?'FREE EXPLORATION':names[goalZone[index]].toUpperCase()
 $('count').textContent=index+' / 5'
 for(let i=0;i<5;i++)$('marks').children[i].classList.toggle('done',i<index)
}
function begin(replay){
 clearHint();finish=0;reward=0;elapsed=0;index=0;round+=1
 const first=['Robot','Paintbrush','Owl','Teddy bear','Skateboard']
 const rooms=[1,3,2,0,7]
 const choices=[]
 for(let area of rooms){
  const pool=g.targets.filter(item=>zone(item.at[0],item.at[2])===area&&!choices.some(o=>o.name===item.name))
  choices.push(pool[Math.floor(Math.random()*pool.length)])
 }
 if(round>1)for(let i=4;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
 goal=round===1?first:choices.map(o=>o.name)
 goalZone=round===1?rooms:choices.map(o=>zone(o.at[0],o.at[2]))
 updateMission()
 if(replay){dismiss();notice('Five more objects to find.',1.9)}
}
function check(a,b){
 if(modal||performance.now()<reward)return
 if(!looking()){propCheck(a,b);return}
 const ndcX=a*2/innerWidth-1,ndcY=1-b*2/innerHeight
 const hit=g.hit(ndcX,ndcY)
 let obj=g.targets.includes(hit.item)?hit.item:null
 // Small props have a touch allowance. Verify the direct view to the target first.
 if(!matches(obj)){
  let best=phone()?29:17
  for(let item of g.targets){
   if(!matches(item)&&obj)continue
   const proj=g.project(item)
   if(proj.z>=1||proj.z<0)continue
   const dist=Math.hypot((proj.x-ndcX)*innerWidth*.5,(proj.y-ndcY)*innerHeight*.5)
   if(dist<best&&g.hit(proj.x,proj.y).item===item){obj=item;best=dist}
  }
 }
 if(!obj&&hit.person){
  const names=['SuspiciousBrow','DoubleTake','MoustacheStroke','VictoryLaugh']
  if(g.reaction(names[(react++)%4]))notice('Mr. Saymaz spotted you!',1.7)
  return
 }
 if(!obj){
  notice(index===5?'Explore the school or start another round.':'Look for the '+goal[index].toLowerCase()+'.',1.5);return
 }
 if(index===5){notice(obj.name,1.4,true);return}
 if(!matches(obj)){
  if(obj.name===goal[index]){notice('Find the one in '+names[goalZone[index]]+'.');return}
  tone(false);notice('That’s '+(/^[aeiou]/i.test(obj.name)?'an ':'a ')+obj.name.toLowerCase()+'.',1.6);return
 }
 tone(true);burst(a,b);clearHint();index++;updateMission();reward=performance.now()+170
 notice(obj.name+' found!',1.6,true)
 if(index===5){finish=t+.93;g.reaction('VictoryLaugh')}
}
function resetInput(){
 keys={};pad?.reset()
}
function sheet(id,title,content){
 $('shade').classList.toggle('tuning',id==='settings')
 document.body.classList.toggle("roundSummary",id==="results")
 resetInput();modal=id;$('close').hidden=id==='results';$('heading').textContent=title;$('content').innerHTML=content;$('shade').hidden=false;document.querySelector('.sheet').scrollTop=0;$('close').focus({preventScroll:true})
}
function dismiss(){
 if(modal==='results')return
 closeWheel()
 modal='';$('shade').hidden=true;resetInput();canvas.focus({preventScroll:true})
}
function views(){
 const map=atlas(x,z,yaw,looking()?goalZone[index]:job()?.area,!looking(),!!hunter)
 sheet('views','School map',hunter?map.replace('<p>Hunt paused. Follow the bulb to the room marked HIDE.</p>','<p>Choose a station for directions.</p>').replace(/<p>Choose a prop with .*?<\/p>/,stationList(station.stations)):map)
 if(hunter&&league.current?.student){
  const r=league.current,q=r.record
  $('heading').textContent='Map · '+(r.ticket?'Ulti '+Math.min(2,q.types.size)+'/2'+(q.total?' · '+q.accuracy+'%':''):r.pending?'Connecting…':'Ulti offline')
  document.querySelector('.mapbox aside p').textContent=r.message||'Win with 2 different stations and 55% first try.'
 }
 document.querySelectorAll('[data-track]').forEach(b=>{
  const id=+b.dataset.track
  if(station.stations.wins[devices[id].type]){
   b.classList.add('completedType');b.querySelector('b').textContent='✓'
  }
  b.onclick=()=>track(id)
 })
 document.querySelectorAll('[data-stop]').forEach(b=>{
  b.onclick=()=>stop(+b.dataset.stop)
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stop(+b.dataset.stop)}}
 })
 $('resume').onclick=dismiss
}
function settings(){
 const controls=hunter?'<p>Read the clue. Choose Props and follow the bulb to a gold star. Tap Hide and stay still. Make five perfect hides before Mr. Saymaz catches you three times.</p><p>The arrow points towards him when he is nearby. The gold fan shows where he is looking. Freeze early or get behind cover before the bar turns red. He may turn back!</p><p>Dash around a corner or escape through a striped vent. Each catch gives you another head start while you have hearts left.</p>':looking()?'<p>Find five objects. Tap the bulb for a clue. Press C to fit under desks or in vents.</p>':'<p>Move with the stick and drag to look. Choose Props or tap a matching school object. Read the clue, find a star and tap Hide. Stay still until the bar fills.</p><p>Tap Move to leave. Small props can use vents. Use the map to travel. Mr. Saymaz is on practice patrol and cannot catch you.</p>'
 sheet('settings','Settings and controls','<div class="row">Graphics<select id="graphics" aria-label="Graphics">'+qualityNames.map(q=>'<option '+(q===setting?'selected':'')+'>'+q+'</option>').join('')+'</select></div>'+
 '<div class="row">Sound effects <button id="sound">'+(sound?'On':'Off')+'</button></div>'+
 '<div class="row">School events <button id="surprises">'+(schoolEvents?'On':'Off')+'</button></div>'+
 '<div class="modes"><button id="live">' +(hunter?'Restart hunt':'Live hunt')+'</button><button id="practice">Hide &amp; blend</button><button id="free">Free play</button><button id="seek">Object hunt</button></div>'+
 (looking()?'':'<p>Find Miso in six rooms. Tap the cat, then choose an object or press 1 or 2. A correct choice can distract Mr. Saymaz nearby. Find all six to give Miso a crown. See Badges for your next room.</p><p>Drag lower left to move. Drag on the right to look. Hold Rear or X to check behind you. Tap Props or press C to open the wheel. Tap a prop or slide from the middle and release.</p>')+controls+(hunter?'<p>Finish a different English station to earn a clue swap. Open Props and tap Swap clue to see an alternative. You can change each clue once.</p><p>Lights out narrows his view for 14 seconds. Watch the torch. On Photo day, stay still for the last second to get a shield. Turning off School events disables both surprises.</p><p>When the school bell sounds, tap the object that fits the clue. You can also use 1 for left and 2 for right. Paper planes distract him. A bubble saves one heart for up to 24 seconds. The sports balls give you 7 seconds of speed. Skip any event without losing a heart.</p><p>Tap a gold bell on the main hall lockers, or look at it and press B. Wait until Mr. Saymaz is in the hall and close enough to hear.</p><p>Tap Decoy or press Q to release a wind-up copy. He can spot it or hear it nearby. An orange button means he remembers that disguise and will check it faster. Refill at the art room copy press.</p><p>Dashing can give you away. Sort library books to silence your dash and slow suspicion for 20 seconds.</p><p>Open the map to find a station. Tap it or press F nearby. The hunt pauses during station tasks. Use 1–6 to choose parts and Escape to leave. Press Shift to dash.</p>':'')+'<p>WASD to move · drag to look · H for a hint · M for the map · E to copy or select'+(looking()?'':' · C for props · Space to hide · R to turn · V for camera')+'</p>'+
 '<button class="primary" id="resume">Back to school</button><button class="homeLink" id="titleScreen">'+icon('home')+'Leave round for main menu</button>')
 pad.settings()
 $('titleScreen').onclick=()=>front.home()
 $('live').onclick=()=>startMode('hunt',!!hunter)
 $('practice').onclick=()=>startMode('hide',mode==='hide')
 $('seek').onclick=()=>startMode('search',looking())
 $('free').onclick=()=>startMode('free',!looking())
 $(hunter?'live':looking()?'seek':mode==='free'?'free':'practice').classList.add('chosen')
 $('surprises').onclick=()=>{
  schoolEvents=!schoolEvents;write('surprises',schoolEvents?'yes':'no')
  if(!schoolEvents)incidents.stop(hunter)
  $('surprises').textContent=schoolEvents?'On':'Off'
  if(!schoolEvents){recess.close();$('recess').hidden=true}
 }
 $('graphics').onchange=e=>graphics(e.target.value)
 $('sound').onclick=()=>{sound=!sound;write('sound',sound?'yes':'no');$('sound').textContent=sound?'On':'Off';tone(true)}
 $('resume').onclick=dismiss
}
function complete(){
 if(hunter){finishHunt(true);return}
 if(!looking()){propComplete();return}
 finish=0;notice('')
 sheet('end','You found all five!','<p>'+goal.join(' · ')+'</p><p>Search time &nbsp; <b>'+Math.floor(elapsed/60)+'m '+Math.floor(elapsed%60)+'s</b></p><button class="alt" id="newRound">Find five more</button><button id="resume" class="primary">Explore freely</button>')
 $('newRound').onclick=()=>begin(true);$('resume').onclick=dismiss
}
function events(){
 window.addEventListener('pointerdown',unlockAudio,{passive:true});window.addEventListener('keydown',unlockAudio)
 window.onresize=()=>{
  resetInput();layout()
  if(front?.active)front.orient()
  else if(!modal)draw(0)
 }
 $('decoy').onclick=fireDecoy
 $('dash').onclick=fireDash
 $('startHunt').onclick=()=>{hunter?.start();league.start();canvas.focus({preventScroll:true});notice(job()?.form===0&&job()?.area===4?'Move to the lockers and tap Hide.':'Choose a prop and follow the clue.',2.45);hud()}
 $('height').onclick=height;$('hint').onclick=()=>!looking()||index<5?hint():begin(true)
 $('wardrobe').onclick=propMenu;$('conceal').onclick=attempt;$('rotate').onclick=rotate;$('camera').onclick=camera
 $('menu').onclick=settings;$('views').onclick=views;$('close').onclick=dismiss
 $('shade').onclick=e=>{if(e.target===$('shade'))dismiss()}
 window.addEventListener('keydown',e=>{
  if(front.key(e)||front.victory||cat.key(e))return
  if(modal==='wheel'&&!$('wheel').contains(e.target)&&e.key!=='Escape'){$('wheel').onkeydown(e);return}
  if(station.key(e))return
  if(e.key==='Escape'){modal?dismiss():settings();return}
  if(modal||e.altKey||e.ctrlKey||e.metaKey)return
  keys[e.code]=true
  if(e.repeat)return
  if(e.code==='ShiftLeft'||e.code==='ShiftRight')fireDash()
  if(e.code==='KeyQ'&&hunter)fireDecoy()
  if(e.code==='KeyX')pad.rearKey(true)
  if(e.code==='KeyB'&&hunter)ringBell()
  if(hunter&&recess.offer&&['1','2'].includes(e.key)&&schoolFX.hot.length===2){
   const ids=schoolFX.hot.slice().sort((a,b)=>g.project(a).x-g.project(b).x)
   eventAction(ids[Number(e.key)-1].id)
  }
  if(e.code==='KeyF'&&hunter)station.open()
  if(e.code==='KeyC')looking()?height():propMenu()
  if(e.code==='KeyV'&&!looking())camera()
  if(e.code==='KeyR'&&!looking())rotate()
  if(e.code==='Space'&&!looking()){e.preventDefault();attempt()}
  if(e.code==='KeyH')hint()
  if(e.code==='KeyM')views()
  if(e.code==='KeyE')check(innerWidth/2,innerHeight/2)
 })
 window.onkeyup=e=>{delete keys[e.code];if(e.code==='KeyX')pad.rearKey(false)};window.addEventListener('blur',resetInput)
 document.addEventListener('visibilitychange',()=>{last=0;resetInput()})
 pad=controls(canvas,{
  read,write,
  allowed:()=>!modal&&!hunter?.frozen,
  canBack:()=>!modal&&!looking()&&!hunter?.frozen&&!front.victory,
  align(){if(abs(g.cam.aspect-innerWidth/innerHeight)>.0001){layout();draw(0)}},
  switchEnd:()=>player.resetBoom(),
  response:()=>looking()?23:current().ball?13:outfit===3?14:outfit===4?27:20,
  turn(dx,dy){yaw=ang(yaw+dx);pitch=clamp(pitch+dy,looking()?-1.43:-.83,looking()?1.23:.754)},
  tap:check
 })

}
function locationUpdate(){
 const room=zone(x,z)
 if(room!==place){
  place=room;$('where').textContent=names[room].toUpperCase()
  if(looking()&&marker&&goalZone[index]===room)notice((small&&marker.at[1]-ground(x,z)>.86?'Stand up for a better view. ':'')+marker.hint,5)
 }
 const near=(abs(x+4.02)<1.215||abs(x-19.05)<1.215)&&abs(z-6.6)<2.537
 if(near&&!vent&&!modal&&!hunter?.frozen&&!hunter?.chasing){
  if(!looking())notice(fitsDuct(current())?'This prop fits through the vent.':'Choose a smaller prop to use the vent.',2.5)
  else if(!small)notice('Use Prop view to enter this vent.',3.7)
 }
 vent=near
}
function draw(dt=.018){
 locationUpdate()
 const a=innerWidth/innerHeight
 if(!looking()){propDraw(dt);return}
 player.update({playing:false},dt)
 $('reticle').hidden=false
 g.view(x,y+ground(x,z),z,yaw,pitch,(a<.88?79:a>1.95?55:60)+(1.4-y)*6)
 showHint()
}
let last=0
function frame(now){
 const raw=last?now-last:16;last=now
 if(front.active&&!document.hidden)front.tick(min(.115,raw/1000))
 else if(cat.active&&!document.hidden)cat.step(min(.095,raw/1000))
 else if(station.active&&!document.hidden)station.step(min(.095,raw/1000))
 else if(!modal&&!document.hidden){
  const dt=min(.095,raw/1000);t+=min(.8,raw/1000)
  if(index<5)elapsed+=min(.8,raw/1000)
  if(t>until)$('note').hidden=true
  if(finish&&t>=finish)complete()
  simulate(dt)
  if(setting==='Auto'&&raw<450&&t>1.5){
   avg=.931*avg+.069*raw
   if(++frames>87&&avg>33){
    if(!light){light=1;g.detail(1).catch(()=>{});layout()}
    else if(res>.63){res=max(.63,res*.826);g.size(innerWidth,innerHeight,res)}
    frames=0;avg=16
   }
  }
 }
 requestAnimationFrame(frame)
}
async function start(){
 light=setting==='Auto'?autoLight():+(setting==='Light')
 g=await world(canvas,light)
 test=passable(g.solid);next=navigatorFor((a,b,k)=>typeof k==='number'?validAt(a,b,k-2):test(a,b,k))
 player=makePlayer(g,collection);cameraShow=photoCamera(g,player);showToy=makeToy(g);connectStations()
 recess=new Recess(g.paths,g.ray);schoolFX=schoolEffects(g)
 life=schoolLife(g)
 cat=catTask(g,collection,{
  hunter:()=>hunter,fx,notice,
  pause(){resetInput();modal='miso';notice('');player.root.visible=false;schoolFX.show(null,null);showToy(null);station.sync(false)},
  resume(s,helped){
   player.root.visible=true;dismiss()
   if(s){
    if(helped)fx('meow')
    notice(helped?'Miso distracted Mr. Saymaz!':'Miso’s trail · '+bitCount(collection.entries.miso)+' / 6 rooms',2.21,true)
   }
   draw()
  }
 })
 front=createFront(g,player,collection,{
  league,sound:()=>sound,changeSound(){sound=!sound;write('sound',sound?'yes':'no');tone(true)},
  tap(){swoop(440,630,.1)},
  enter(){
   resetInput();front.finish();modal='front';$('shade').hidden=true
   cat.art.hide();life.reset();incidents.stop(hunter);league.begin(false);station.reset();showToy(null);schoolFX.show(null,null);finish=0;notice('')
  },
  launch(mode){
   startMode(mode);swoop(345,781,.18)
   if(hunter){hunter.start();league.start();hud();notice(phone()?'Left thumb to move · Drag right side to look':'WASD to move · Drag to look · C for props',2.8)}
  }
 })
 layout();events()
 if(window.film&&!window.frontTest)startMode(window.searchTest?'search':'hunt')
 else front.open()
 if(window.film)window.playtest={state:()=>({x,y,z,yaw,pitch,small,place,goal,index,goalZone,marker,waypoint,locked,outfit,mode,hold,park,peek,behind:pad.behind,job:job(),pos:player.pos,active:player.current,visible:player.visible,busy:player.busy}),player,forms,jobs,startMode,attempt,unlockMove,transform,rotate,
  cat,life,huntRoute,incidents,league,front,collection,station,showToy,schoolFX,recess,eventAction,ringBell,get hunter(){return hunter},fireDash,fireDecoy,
  step(dt,render=true){if(front.active)return front.tick(dt,true);if(cat.active)return cat.step(dt,render);if(station.active)return station.step(dt,render);if(modal)return;t+=dt;if(finish&&t>=finish)complete();if(t>until)$('note').hidden=true;simulate(dt,render)},
  pose(a,b,r,p,id=outfit){x=a;z=b;yaw=r;pitch=p;outfit=id;resetHide();player.select(id,true);player.enterYaw(yaw);showActions()},
  orient(r,p){yaw=r;pitch=p},
  task(k){tasks=[jobs[k],...makeRound(1).slice(1)];index=0;clearHint();updateMission()},move(dt){t+=dt;travel(dt)},draw,check,stop,tick:frame,begin,complete,
 position(a,b,r,p=0,low=false){x=a;z=b;y=low?.259:1.4;yaw=r;pitch=p;setLow(low)}}
 $('splash').hidden=true
 if(!front.active&&!looking()&&!hunter)notice(phone()?'Use the stick to move · Drag to look · Tap Hide':'WASD to move · Drag to look · Space to hide',5.2)
 window.g=g
 if(!window.film)requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e);$('loading').textContent='The school could not open. Try a browser with WebGL 2 enabled or reload the page.'})
