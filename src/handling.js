// Input and collision assistance use seconds and metres. A small turn into an
// opening is allowed only if both legs of the clearance probe are passable.
const {abs,hypot,min,max,exp}=Math
const clamp=(n,a,b)=>min(b,max(n,a))
export function corner(x,z,dx,dz,free){
 const alongX=abs(dx)>abs(dz),v=alongX?dx:dz,side=alongX?dz:dx
 if(abs(v)<.0001||abs(side)>abs(v)*.34)return 0
 const can=(a,b)=>alongX?free(x+a,z+b):free(x+b,z+a)
 const step=Math.sign(v)*.046
 if(!can(-step*.2,0))return 0
 let left=side<=.00001,right=side>=-.00001
 for(let j=1;j<=5;j++){
  const n=j*.047
  if(left)left=can(0,-n)
  if(right)right=can(0,n)
  for(const sign of [-1,1]){
   if(sign===1?!right:!left)continue
   if(can(step,sign*n)&&can(step*2,sign*n)&&can(step*3,sign*n))
    return sign*min(n,abs(v)*.78)
  }
  if(!left&&!right)break
 }
 return 0
}
const $=id=>document.getElementById(id)
export function controls(canvas,api){
 const stick=$('stick'),nub=$('nub'),rear=$('rear')
 const read=api.read,quiet=matchMedia('(prefers-reduced-motion: reduce)')
 // A browser may suppress click on a second finger while the first steers.
 // Act exactly once on release inside the target, preserving mouse and keyboard clicks.
 let released=null
 window.addEventListener('pointerdown',()=>{released=null},true)
 window.addEventListener('click',e=>{
  if(released&&e.detail&&performance.now()-released.t<550&&hypot(e.clientX-released.x,e.clientY-released.y)<20){
   released=null;e.preventDefault();e.stopImmediatePropagation()
  }
 },true)
 for(const button of document.querySelectorAll('#ui button:not(#rear)')){
  let pressed=null
  button.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'||pressed!==null||button.disabled)return
   pressed=e.pointerId;button.setPointerCapture(pressed)
  })
  const cancel=e=>{if(e.pointerId===pressed)pressed=null}
  button.addEventListener('lostpointercapture',cancel)
  button.addEventListener('pointercancel',cancel)
  button.addEventListener('pointerup',e=>{
   if(e.pointerId!==pressed)return
   pressed=null;released={t:performance.now(),x:e.clientX,y:e.clientY}
   const r=button.getBoundingClientRect()
   if(e.clientX>=r.left-4&&e.clientX<=r.right+4&&e.clientY>=r.top-4&&e.clientY<=r.bottom+4&&!button.disabled&&r.width){
    button.click()
   }
  })
 }
 let floating=read('stick','float')!=='fixed',center=read('center','yes')==='yes'
 let speed=Number(read('swipe','1'))
 if(![.68,1,1.38].includes(speed))speed=1
 let ptr=null,origin,look=null,pulse=0,back=false,rearPointer=null,heldKey=false
 let sx=0,sy=0,vx=0,vy=0,pan=0,tilt=0,idle=0
 function desired(e){
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y
  const len=hypot(dx,dy),r=origin.r,k=clamp((len/r-.112)/.888,0,1)
  const s=k*(.72+.28*k)/max(1,len)
  sx=s*dx;sy=s*dy
  nub.style.transform='translate3d('+sx*r*.89+'px,'+sy*r*.89+'px,0)'
 }
 function resetStick(){
  ptr=null;sx=sy=vx=vy=0
  stick.classList.remove('driven','floating')
  stick.style.removeProperty('transform')
  nub.style.transform=''
 }
 function begin(e,el,at){
  if(ptr!==null||!api.allowed()||e.button!==0)return
  el.setPointerCapture(e.pointerId)
  ptr=e.pointerId
  const box=stick.getBoundingClientRect(),r=box.width*.327
  const x=box.x+box.width/2,y=box.y+box.height/2
  origin=at?{...at,r}:{x,y,r}
  if(at){
   stick.classList.add('floating')
   stick.style.transform='translate3d('+(origin.x-x)+'px,'+(origin.y-y)+'px,0)'
  }
  stick.classList.add('driven')
  desired(e)
 }
 function end(e){if(ptr===e.pointerId)resetStick();if(look?.id===e.pointerId)look=null}
 stick.onpointerdown=e=>begin(e,stick)
 stick.onpointermove=e=>{if(ptr===e.pointerId)desired(e)}
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=end
 // Treat a stationary tap as an object interaction, even in the floating area.
 canvas.onpointerdown=e=>{
  if(!api.allowed()||e.button!==0||look)return
  api.align()
  if(floating&&ptr==null&&e.pointerType!=='mouse'&&e.clientX<innerWidth*.39&&e.clientY>innerHeight*.45){
   begin(e,canvas,{x:e.clientX,y:e.clientY});pulse=0
   return
  }
  if(back)return
  canvas.setPointerCapture(e.pointerId)
  look={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
 }
 canvas.onpointermove=e=>{
  if(ptr===e.pointerId){
   pulse=max(pulse,hypot(e.clientX-origin.x,e.clientY-origin.y))
   if(pulse>=6)desired(e)
  }else if(look?.id===e.pointerId){
   const dx=e.clientX-look.x,dy=e.clientY-look.y
   if(!look.moved&&hypot(dx,dy)<5)return
   const k=clamp(3.14/innerWidth,.00235,.0067)*speed
   look.moved=true;look.x=e.clientX;look.y=e.clientY;idle=0
   pan-=dx*k;tilt+=dy*k*.74
   // Keep most of the drag immediate. Ease the last few pixels on the next frames.
   const m=quiet.matches?1:.72
   api.turn(pan*m,tilt*m);pan*=1-m;tilt*=1-m
  }
 }
 canvas.onpointerup=e=>{
  const tap=look?.id===e.pointerId&&!look.moved||ptr===e.pointerId&&pulse<6
  end(e)
  if(tap&&!back&&api.allowed())api.tap(e.clientX,e.clientY)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=end
 function rearView(val){
  if(back===val)return
  back=val;idle=pan=tilt=0;look=null
  rear.setAttribute('aria-pressed',String(back))
  document.body.classList.toggle('reverse',back)
  api.switchEnd()
 }
 rear.onpointerdown=e=>{
  if(!api.canBack()||rearPointer!==null||e.button!==0)return
  rearPointer=e.pointerId;rear.setPointerCapture(e.pointerId);rearView(true)
 }
 rear.onpointerup=rear.onlostpointercapture=rear.onpointercancel=e=>{
  if(rearPointer===e.pointerId){rearPointer=null;rearView(heldKey)}
 }
 rear.oncontextmenu=e=>e.preventDefault()
 function rearKey(v){
  heldKey=v&&api.canBack();rearView(heldKey||rearPointer!==null)
 }
 rear.onkeydown=e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();e.stopPropagation();rearKey(true)}}
 rear.onkeyup=e=>{if(['Space','Enter'].includes(e.code))rearKey(false)}
 function reset(){resetStick();look=null;idle=tilt=pan=0;rearPointer=null;heldKey=false;rearView(false)}
 function frame(dt){
  const u=1-exp(-dt*34)
  if(abs(pan)+abs(tilt)>.0001){api.turn(u*pan,u*tilt);pan*=1-u;tilt*=1-u}
  // Filter steering, with immediate braking on finger release for precision hides.
  const smooth=1-exp(-dt*api.response())
  vx+=(sx-vx)*smooth;vy+=(sy-vy)*smooth
  if(hypot(vx,vy)<.006)vx=vy=0
  return [vx,vy]
 }
 function level(dt,pitch,normal,moving,manual){
  if(manual||look||back||!moving)idle=0
  else idle+=dt
  if(center&&idle>1.08)return pitch+(normal-pitch)*(1-exp(-dt*3.25))
  return pitch
 }
 function settings(){
  const add=(id,name,value,choices)=>{
   const row=document.createElement('div')
   row.className='row'
   row.innerHTML='<label for="'+id+'">'+name+'</label><select id="'+id+'">'+choices.map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select>'
   $('content').insertBefore(row,$('content').querySelector('.modes'))
   $(id).value=value
  }
  add('stickMode','Joystick',floating?'float':'fixed',[['float','Floating'],['fixed','Fixed']])
  add('centerMode','Level camera while moving',center?'yes':'no',[['yes','On'],['no','Off']])
  add('swipeMode','Look sensitivity',String(speed),[[.68,'Slow'],[1,'Normal'],[1.38,'Fast']])
  const content=$('content'),buttons=document.createElement('div'),rows=document.createElement('div'),help=document.createElement('details')
  buttons.className='modeChoices';rows.className='switches';help.className='readHelp'
  help.innerHTML='<summary>How to play</summary>'
  for(const text of content.querySelectorAll('p'))help.appendChild(text)
  for(const row of content.querySelectorAll('.row'))rows.appendChild(row)
  buttons.append($('resume'),content.querySelector('.modes'),$('titleScreen'))
  content.replaceChildren(rows,buttons,help)
  help.ontoggle=()=>{if(help.open)help.scrollIntoView({block:'start'})}
  $('stickMode').onchange=e=>{floating=e.target.value==='float';api.write('stick',e.target.value)}
  $('centerMode').onchange=e=>{center=e.target.value==='yes';api.write('center',e.target.value)}
  $('swipeMode').onchange=e=>{speed=Number(e.target.value);api.write('swipe',e.target.value)}
 }
 return {frame,level,settings,reset,rearKey,get behind(){return back},get dragging(){return !!look?.moved}}
}

