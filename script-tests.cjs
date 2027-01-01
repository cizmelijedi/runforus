// Invoke with the separate, private Apps Script path. No live spreadsheet or key needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2],'utf8')
new vm.Script(source)
const config=source.match(/const ULTI = \{[\s\S]*?\n\};/)[0]
const code=source.slice(source.indexOf('const ULTI_HEADERS ='),source.indexOf('// v11.9.0 · LEARNING LOG'))
assert(code.includes('function handleUlti('))
const ctx=vm.createContext({})
const out=vm.runInContext(config+'\n'+code+'\n'+String.raw`
 const ULTI_KEY='test'
 const rows=[],writes=[],LockService={getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})}
 const ss={},sheet={getLastRow:()=>rows.length+1,getRange:()=>({setValues(v){writes.push(v)}})}
 ultiSheet=()=>sheet
 ultiRows=()=>rows.slice()
 ultiRosterStudents=()=>['5-A','5-C'].map(className=>({className,id:className+':ravenclaw:1',active:true,name:'Demo',teamId:'ravenclaw'}))
 function ensureSheetRows(){}
 function dayFirst(){}
 Date.now=()=>Date.parse('2026-12-31T12:00:00Z')
 const submit=(id,opts={})=>{
  const result=handleUlti(ss,{type:'ULTI',key:'test',student:'5-A:ravenclaw:1',grade:5,unit:'g5u2',team:'gryffindor',game:'proppanic',
   seconds:60,arena:0,pace:'relaxed',runId:'demorun_'+id,device:'device123',...opts})
  if(result.points>0&&!result.duplicate){
   const [[time,grade,team,points,arena,pace,unit,device,run,game,className,student,name]]=writes[writes.length-1]
   rows.push({time:+time,grade,team,points,device,run,game,className,student,name})
  }
  return result
 }
 ;({submit,rows,writes,settings:ultiSettings,config:ULTI})
`,ctx)
assert.equal(out.settings(Date.parse('2027-06-30T21:00:00Z')).featuredUnits[5],undefined)
assert.equal(out.submit(1,{seconds:29}).reason,'too-fast')
const r=out.submit(1,{seconds:30})
assert.equal(r.points,6);assert.equal(r.className,'5-A');assert.equal(r.team,'ravenclaw')
assert.equal(r.classPools['5-A'].ravenclaw.points,6)
assert.equal(r.classPools['5-C'].ravenclaw.points,0)
assert.equal(out.submit(1).duplicate,true);assert.equal(out.writes.length,1)
assert.equal(out.submit(2,{unit:'g5u1'}).points,3)
assert.equal(out.submit(3,{student:'5-C:ravenclaw:1'}).classPools['5-C'].ravenclaw.points,6)
for(let i=4;i<=6;i++)assert.equal(out.submit(i).points,6)
assert.equal(out.submit(7).reason,'device-limit')
out.config.studentDailyCap=28
assert.equal(out.submit(8,{device:'secondfone'}).points,1)
assert.equal(out.submit(9,{device:'secondfone'}).reason,'student-limit')
out.config.teamDailyCap=6
assert.equal(out.submit(10,{device:'secondfone',student:'5-C:ravenclaw:1'}).reason,'team-limit')
assert.equal(out.writes.length,7)
console.log('Private Apps Script parsed. Simulated Ulti_Log writes, roster routing, separate class totals, featured cutoff, duplicate, minimum time, device, student and team caps passed.')

