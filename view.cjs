const {launch}=require('./qa.cjs'),fs=require('fs')
async function open(b,w=1080,h=628,film=true,url='file://'+process.cwd()+'/release/Prop-Panic-Phase-12.html'){
 const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',m=>console.log('ERR',m));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,250))})
 if(film)await p.addInitScript(()=>window.film=true)
 await p.goto(url)
 await p.waitForFunction(()=>window.g!=null,null,{timeout:35000})
 return p
}
module.exports={open,launch}
if(require.main===module)(async()=>{
 const b=await launch()
 try{
 let w=+process.argv[2]||1100,h=+process.argv[3]||636
 const p=await open(b,w,h);await p.evaluate(([w,h])=>g.size(w,h,1),[w,h])
 let shots=process.argv[4]?JSON.parse(process.argv[4]):[[.44,1.54,3.873,-.081,-.074,61],[3.61,1.45,1.963,-.812,-.077,65],[-3.798,1.73,-2.546,2.654,-.172,69],[.64,.293,1.658,-.28,.142,69]]
 let i=0
 for(let a of shots){
 const str=await p.evaluate(a=>{if(a.length>7)g.setCue(a[6],a[7]);g.view(...a);return g.r.domElement.toDataURL().split(',')[1]},a);fs.writeFileSync('shot'+i+++'.png',Buffer.from(str,'base64'))
 }
 console.log(await p.evaluate(()=>g.info()))
 }finally{await b.close()}
})()
