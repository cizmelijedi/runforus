const http=require('http'),fs=require('fs'),cp=require('child_process'),path=require('path')
const hits=[]
const server=http.createServer((req,res)=>{
 const name=path.basename(req.url)||'index.html'
 if(name==='favicon.ico'){res.writeHead(204);res.end();return}
 if(!fs.existsSync('dist/'+name)){res.writeHead(404);res.end();return}
 hits.push(name)
 res.writeHead(200,{'Content-Type':name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('webp')?'image/webp':'application/octet-stream'})
 fs.createReadStream('dist/'+name).pipe(res)
}).listen(0,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port+'/'
 const child=cp.spawn(process.execPath,[process.argv[2]||'disguise.cjs',url],{stdio:'inherit'})
 child.once('exit',c=>{console.log('served',hits);server.close();process.exitCode=c})
})
