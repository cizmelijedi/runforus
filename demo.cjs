// Browser test fixture only. The standalone and hosted games never include this file.
module.exports=async(p,quality='Light')=>{
 await p.route('https://mrsaymaz.netlify.app/**',r=>r.abort())
 await p.addInitScript(quality=>{
  window.film=window.frontTest=true
  try{localStorage.setItem('prop-panic-schoolgraphics',quality)}catch{}
  const original=window.fetch.bind(window)
  window.logApi=[]
  window.fetch=async(url,opts)=>{
   if(!String(url).startsWith('https://mrsaymaz.netlify.app/'))return original(url,opts)
   const body=JSON.parse(opts.body),{action,grade:g}=body
   logApi.push(body)
   if(window.offline)throw Error('offline test')
   if(window.delayGrade===g)await new Promise(r=>setTimeout(r,1350))
   const response=(v,status=200)=>new Response(JSON.stringify({status:'success',...v}),{status})
   const make=(letter,team,i,name)=>({className:g+'-'+letter,id:g+'-'+letter+':'+team+':'+i,team,name})
   if(action==='roster')return response({grade:g,students:[
    make('A','ravenclaw',1,'Demo'),make('A','slytherin',0,'Test'),make('A','hufflepuff',1,'Test'),
    make('C','gryffindor',1,'Demo'),make('C','ravenclaw',2,'Sample'),
    {...make('A','ravenclaw',2,'Invalid'),id:'##'}
   ]})
   if(action==='pools')return response({settings:{enabled:!window.inactive,offClasses:[],featuredMultiplier:window.multiplier||2,featuredUnits:{[g]:{from:1,until:Date.now()+1000000,units:{proppanic:'g'+g+'u'+(g<7?2:3)}}},games:{proppanic:{enabled:true,minSeconds:30,points:{relaxed:[3]}}}},
    classPools:{[g+'-A']:{ravenclaw:{points:47}},[g+'-C']:{gryffindor:{points:18}}},now:Date.now()})
   if(action==='start')return response({ticket:'demo-'+g+'-'+body.team+'-'+logApi.length})
   if(action==='claim'){
    if(window.failure)throw new Error('Interrupted result')
    if(window.tooFast)return response({status:'error',reason:'too-fast'},400)
    const [,grade,team]=body.ticket.split('-')
    return response({game:'proppanic',duplicate:!!window.duplicate,points:6,team,grade:Number(grade),className:grade+'-A'})
   }
   throw new Error(action)
  }
 },quality)
}
