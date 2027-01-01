const es=require('esbuild'),fs=require('fs'),path=require('path')
const text=f=>fs.readFileSync('src/'+f,'utf8')
const files={BIG:'Mr-Saymaz.glb',SMALL:'Mr-Saymaz-Light.glb',BAKED:'room.rgb',FLOOR:'floor.webp'}
fs.mkdirSync('dist',{recursive:true});fs.mkdirSync('release',{recursive:true})
for(let offline of [false,true]){
 const d={INLINE:String(offline)}
 for(const [id,name] of Object.entries(files)){
  d[id]=JSON.stringify(offline?fs.readFileSync('src/'+name).toString('base64'):'')
  if(!offline)fs.copyFileSync('src/'+name,'dist/'+name)
 }
 const js=es.buildSync({entryPoints:['src/main.js'],write:false,bundle:true,minify:true,target:'es2020',define:d,legalComments:'none'}).outputFiles[0].text
 const code='/* '+text('vendor/THREE-LICENSE.txt')+' */\n'+js.replaceAll('</script','<\\/script')
 fs.writeFileSync(offline?'release/Prop-Panic-Phase-12.html':'dist/index.html',text('index.html').replace('FRONT_CSS',()=>text('front.css')).replace('DRIVE_CSS',()=>text('drive.css')).replace('PASS_CSS',()=>text('pass.css')).replace('APP_CODE',()=>code))
}
