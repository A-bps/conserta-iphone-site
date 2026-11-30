// Servidor local de demonstração: node servir.js  → http://localhost:5175 (com suporte a HTTP Range para vídeo)
const http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.xml':'application/xml','.svg':'image/svg+xml','.mp4':'video/mp4','.txt':'text/plain'};
http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(__dirname,p);
 if(!f.startsWith(__dirname)){r.writeHead(403);return r.end();}
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 fs.stat(f,(e,s)=>{if(e||!s.isFile()){r.writeHead(404);return r.end('Não encontrado');}
  const h={'Content-Type':T[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache'};
  const m=/bytes=(\d*)-(\d*)/.exec(q.headers.range||'');
  if(m){let a=m[1]===''?s.size-parseInt(m[2]):parseInt(m[1]);let b=m[1]===''||m[2]===''?s.size-1:Math.min(parseInt(m[2]),s.size-1);
   if(a>b||a>=s.size){r.writeHead(416,{'Content-Range':'bytes */'+s.size});return r.end();}
   r.writeHead(206,{...h,'Content-Range':`bytes ${a}-${b}/${s.size}`,'Content-Length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(r);}
  r.writeHead(200,{...h,'Content-Length':s.size});fs.createReadStream(f).pipe(r);});
}).listen(5175,()=>console.log('http://localhost:5175'));
