'use strict';

const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {init, handle}=require('./service.mjs');

function openLocal(filename) {
  if(filename!==':memory:') fs.mkdirSync(path.dirname(filename),{recursive:true});
  const native=new DatabaseSync(filename);
  native.exec('PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL;');
  const db={
    rows:(sql,...bindings)=>native.prepare(sql).all(...bindings),
    transaction:run=>{
      native.exec('BEGIN IMMEDIATE');
      try { const result=run(); native.exec('COMMIT'); return result; }
      catch(err){ native.exec('ROLLBACK'); throw err; }
    }
  };
  const salt=init(db);
  return {db,salt,close:()=>native.close()};
}

function middleware(){
  const folder=process.env.LOCALAPPDATA || path.join(os.homedir(),'.local','share');
  const location=process.env.JOHN_PREVIEW_DB || path.join(folder,'JohnBlog','preview','interaction.sqlite');
  const storage=openLocal(location);
  return async (req,res,next)=>{
    const host=req.headers.host;
    const port=req.socket.localPort;
    if(!['127.0.0.1:'+port,'localhost:'+port,'[::1]:'+port].includes(host) ||
      !['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)) {
      if(req.url.startsWith('/api/')) return res.writeHead(403).end();
      return next();
    }
    res.setHeader('X-John-Preview','interactive');
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    if(!req.url.startsWith('/api/')) return next();
    const origin='http://'+host;
    try {
      const request=new Request(origin+req.url,{
        method:req.method,headers:req.headers,
        ...(['GET','HEAD'].includes(req.method)?{}:{body:req,duplex:'half'})
      });
      const response=await handle(request,{
        ...storage,origin,network:req.socket.remoteAddress,moderationKey:process.env.JOHN_PREVIEW_MODERATION_KEY
      });
      res.writeHead(response.status,Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    }catch(err){
      console.error('Preview interaction error',err.name,err.code || '');
      res.writeHead(500,{'content-type':'application/json; charset=utf-8'}).end('{"error":"互动服务暂时不可用。"}');
    }
  };
}

module.exports={openLocal,middleware};
