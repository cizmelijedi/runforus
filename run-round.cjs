// End-to-end live round. Only input directions and props are scripted, with a repeatable patrol.
module.exports=(v=.13)=>{
 const resume=typeof v==="string"&&v.startsWith("continue"),capture=v==="podium"||v==="continue-podium";if(resume||capture)v=.13
 const h=playtest,key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
 const tap=code=>{key(code,true);key(code,false)}
 if(!resume)h.startMode('hunt',true)
 const a=h.hunter
 a.random=()=>v
 const log=[]
 const progress=(time)=>{
  for(let j=0;j<Math.ceil(time/.05);j++)h.step(time/Math.ceil(time/.05),false)
 }
 const report=()=>[a.age.toFixed(1),h.state().index,h.state().x.toFixed(1),h.state().z.toFixed(1),a.phase,a.x.toFixed(1),a.z.toFixed(1),a.lives,a.escapes].join(' ')
 const walk=(...points)=>{
  for(const [x,z] of points){
   const st=h.state(),d=Math.hypot(x-st.x,z-st.z)
   if(d<.01)continue
   h.orient(Math.atan2(x-st.x,st.z-z),.11)
   key('KeyW',true);progress(d/h.forms[st.outfit].speed);key('KeyW',false)
   const end=h.state()
   if(Math.hypot(x-end.x,z-end.z)>.04)throw Error('Blocked en route to '+[x,z]+' at '+report())
  }
 }
 const hide=()=>{
  let i=h.state().index
  tap('Space');progress(capture&&i===4?2.26:2.59);log.push(report())
  if(i+1!==h.state().index)throw Error('Could not hide at '+report())
 }
 const change=n=>{h.transform(n);progress(.41);if(h.state().outfit!==n)throw Error('Did not transform '+n+' at '+report())}
 try{
  if(h.state().index===0){walk([6.26,-2.11]);hide()}
  change(1);walk([6.24,-3.98],[0,-3.98],[0,-1.64],[1.12,-1.64]);hide()
  change(1);walk([0,-1.64],[0,3.98],[-4.02,3.98],[-4.02,9.36],[-.43,9.36],[-.43,16.97],[.49,16.97])
  change(2);hide()
  change(7);walk([7.6,16.97],[7.6,3.72],[15.2,3.72],[15.29,2.14]);change(4);hide()
  change(1);walk([15.2,3.72],[7.6,3.72],[7.6,24.74],[9.18,24.74]);change(6);hide()
  if(capture){progress(.15);return {podium:h.front.victory,log}}
  progress(2.65)
  return {log,won:a.phase==='won'&&document.getElementById('heading').textContent==='You fooled Mr. Saymaz!'}
 }catch(e){return {log,error:e.message}}
}
