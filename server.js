import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.dirname(fileURLToPath(import.meta.url));
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon'};
export function createRainServer({publicDir=path.join(ROOT,'public'),dataDir=path.join(ROOT,'data')}={}){
 const publicRoot=fs.realpathSync(publicDir),limits=new Map();
 function reply(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body));}
 return http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{reply(res,400,{ok:false,message:'请求地址无效'});return;}
  if(pathname==='/api/subscribe'&&req.method==='POST'){
   const origin=req.headers.origin;if(origin&&origin!==`http://${req.headers.host}`&&origin!==`https://${req.headers.host}`){reply(res,403,{ok:false,message:'请求来源无效'});return;}
   const ip=req.socket.remoteAddress,now=Date.now();for(const [key,value]of limits)if(now-value.start>60000)limits.delete(key);
   const limit=limits.get(ip)||{start:now,count:0};limit.count++;limits.set(ip,limit);if(limit.count>12){reply(res,429,{ok:false,message:'提交太频繁，请稍后重试。'});return;}
   if(!req.headers['content-type']?.includes('application/json')){reply(res,415,{ok:false,message:'请求格式无效'});return;}
   let bytes=0,body='';try{for await(const chunk of req){bytes+=chunk.length;if(bytes>4096){reply(res,413,{ok:false,message:'填写内容过长。'});return;}body+=chunk;}}catch{return;}
   let payload;try{payload=JSON.parse(body);}catch{reply(res,400,{ok:false,message:'请求格式无效'});return;}
   if(!payload||typeof payload!=='object'){reply(res,400,{ok:false,message:'请填写邮箱或手机号。'});return;}
   const {type}=payload;let contact=typeof payload.contact==='string'?payload.contact.trim():'';
   if(type==='email')contact=contact.toLowerCase();
   const valid=type==='email'?/^[^\s@]{1,64}@[^\s@]+\.[^\s@]+$/.test(contact)&&contact.length<=254:type==='phone'?/^\+?[\d ()-]{7,18}$/.test(contact):false;
   if(!valid){reply(res,400,{ok:false,message:type==='phone'?'请检查手机号格式。':'请填写有效的邮箱地址。'});return;}
   try{
    fs.mkdirSync(dataDir,{recursive:true});const file=path.join(dataDir,'subscribers.json');
    const records=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[];
    if(!Array.isArray(records))throw Error('Invalid data');
    if(records.some(s=>s.contact===contact&&s.type===type)){reply(res,200,{ok:true,message:'这份期待已经记下了。'});return;}
    records.push({contact,type,subscribedAt:new Date().toISOString()});
    const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(records,null,2),{mode:0o600});fs.renameSync(tmp,file);
    reply(res,201,{ok:true,message:'订阅已登记。谢谢你，愿意等下一场雨。'});
   }catch{reply(res,500,{ok:false,message:'暂时无法登记，请稍后重试。'});}return;
  }
  if(!['GET','HEAD'].includes(req.method)){reply(res,405,{ok:false,message:'不支持此请求方式'});return;}
  if(pathname.includes('\\')||pathname.includes('\0')||pathname.split('/').some(s=>s.startsWith('.'))){reply(res,403,{ok:false,message:'无法访问此路径'});return;}
  let file=path.resolve(publicRoot,'.'+pathname);
  if(!file.startsWith(publicRoot+path.sep)&&file!==publicRoot){reply(res,403,{ok:false,message:'无法访问此路径'});return;}
  try{
   let stat=fs.statSync(file);if(stat.isDirectory()){file=path.join(file,'index.html');stat=fs.statSync(file);}
   const resolved=fs.realpathSync(file);if(!resolved.startsWith(publicRoot+path.sep)){reply(res,403,{ok:false,message:'无法访问此路径'});return;}
   if(!stat.isFile()||!MIME[path.extname(file)])throw Error('Not public');
   res.writeHead(200,{'Content-Type':MIME[path.extname(file)],'Content-Length':stat.size,'Cache-Control':/\.(png|webp|woff2|jpg)$/.test(file)?'public, max-age=86400':'no-cache'});
   if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
  }catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>此处雨未至 · RAIN</title><body style="background:#f4f1e9;color:#292a24;font:20px Georgia,serif;padding:12vh 12vw"><p>RAIN / 404</p><h1>这场雨，还未抵达。</h1><p><a href="/" style="color:inherit">返回香水目录 →</a></p></body></html>');}
 });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||3002),host=process.env.HOST||'127.0.0.1';
 createRainServer().listen(port,host,()=>console.log(`RAIN 修改版 · http://${host}:${port}`));
}

