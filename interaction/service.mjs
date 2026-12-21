/* Shared by the loopback preview and the optional production Worker.
   db.rows uses bound parameters. A transaction contains only synchronous SQL. */
const pageSize = 10;
const validId = s => typeof s === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(s);
const utf8 = new TextEncoder();
const minute = 60_000;
const maxBody = 4096;

export function init(db) {
  const q = db.rows;
  q('CREATE TABLE IF NOT EXISTS site (id INTEGER PRIMARY KEY, views INTEGER NOT NULL, salt TEXT NOT NULL)');
  q('INSERT OR IGNORE INTO site VALUES(1, 0, ?)',crypto.randomUUID());
  q('CREATE TABLE IF NOT EXISTS hearts (visitor TEXT PRIMARY KEY)');
  q('CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, created INTEGER NOT NULL)');
  q('CREATE INDEX IF NOT EXISTS events_created ON events(created)');
  q('CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL)');
  q('CREATE INDEX IF NOT EXISTS limits_expires ON limits(expires)');
  q(`CREATE TABLE IF NOT EXISTS messages (
       id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, body TEXT NOT NULL,
       created INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0,
       request TEXT NOT NULL UNIQUE)`);
  q('CREATE INDEX IF NOT EXISTS visible_messages ON messages(hidden,id)');
  q('CREATE INDEX IF NOT EXISTS messages_created ON messages(created)');
  return q('SELECT salt FROM site WHERE id=1')[0].salt;
}

async function fingerprint(salt, key) {
  const blob = await crypto.subtle.digest('SHA-256',utf8.encode(salt+'|'+key));
  return Array.from(new Uint8Array(blob),byte=>byte.toString(16).padStart(2,'0')).join('');
}

async function readJSON(request) {
  if(!request.body || Number(request.headers.get('Content-Length')) > maxBody) return null;
  const reader=request.body.getReader();
  const decoder=new TextDecoder('utf-8',{fatal:true});
  let size=0, raw='';
  try {
    while(true) {
      const {value,done}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>maxBody){ await reader.cancel(); return null; }
      raw+=decoder.decode(value,{stream:true});
    }
    const data=JSON.parse(raw+decoder.decode());
    return data && typeof data==='object' && !Array.isArray(data) ? data : null;
  } catch { return null; }
}

function limited(q,key,now,cap) {
  q('DELETE FROM limits WHERE expires<=?',now);
  const row=q(`INSERT INTO limits(key,hits,expires) VALUES(?,1,?)
        ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits`,key,now+minute)[0];
  return row.hits>cap;
}
function stats(q,visitor) {
  const [data]=q(`SELECT views,(SELECT COUNT(*) FROM hearts) AS likes,
    EXISTS(SELECT 1 FROM hearts WHERE visitor=?) AS liked FROM site WHERE id=1`,visitor);
  return {...data,liked:Boolean(data.liked)};
}
function messages(q,before) {
  const data=q(`SELECT id,name,body,created FROM messages
    WHERE hidden=0 AND id<? ORDER BY id DESC LIMIT ?`,before,pageSize+1);
  const items=data.slice(0,pageSize);
  const {total}=q('SELECT COUNT(*) AS total FROM messages WHERE hidden=0')[0];
  return {items,total,next:data.length>pageSize ? items.at(-1).id : null};
}

export async function handle(request, {db,salt,origin,network,moderationKey,now=Date.now()}) {
  const url=new URL(request.url);
  const method=request.method;
  const caller=request.headers.get('origin');
  const headers={
    'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff','Vary':'Origin'
  };
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
  const fail=(status,error)=>reply({error},status);
  const q=db.rows;
  if(!origin || (caller && caller!==origin)) return fail(403,'来源不匹配。');
  if(caller===origin) headers['Access-Control-Allow-Origin']=origin;
  if(method==='OPTIONS' && caller===origin){
    return new Response(null,{status:204,headers:{...headers,
      'Access-Control-Allow-Methods':'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600'}});
  }
  if(url.pathname==='/api/messages' && method==='GET'){
    const cursor=url.searchParams.get('before');
    const before=cursor===null ? Number.MAX_SAFE_INTEGER : Number(cursor);
    if(!Number.isSafeInteger(before) || before<1) return fail(400,'无效的分页位置。');
    return reply(messages(q,before));
  }
  if(method!=='POST') return fail(405,'请求方式不支持。');
  const moderate=url.pathname==='/api/moderate';
  if(moderate){
    if(caller || !moderationKey || request.headers.get('authorization')!=='Bearer '+moderationKey)
      return fail(403,'无权限。');
  }else if(caller!==origin) return fail(403,'只接受来自本站的提交。');
  if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')
    return fail(415,'仅支持 JSON。');
  const data=await readJSON(request);
  if(!data) return fail(400,'内容过长或格式有误。');
  if(moderate){
    if(!Number.isSafeInteger(data.id) || data.id<=0 || typeof data.hidden!=='boolean')
      return fail(400,'请指定留言编号和隐藏状态。');
    const [row]=q('UPDATE messages SET hidden=? WHERE id=? RETURNING id',Number(data.hidden),data.id);
    return row ? reply({id:row.id,hidden:data.hidden}) : fail(404,'未找到留言。');
  }
  const op=url.pathname;
  if(!['/api/messages','/api/like','/api/view','/api/status'].includes(op)) return fail(404,'没有这个接口。');
  const bucket=await fingerprint(salt,op+'|'+network);
  const rateError=()=>fail(429,'操作太快了，请稍等一分钟再试。');

  if(op==='/api/messages'){
    if(typeof data.body!=='string' || typeof (data.name??'')!=='string' || data.website || !validId(data.request))
      return fail(400,'请检查留言内容。');
    const name=(data.name||'').normalize('NFC').trim();
    const body=data.body.replace(/\r\n?/g,'\n').trim();
    if(!body || !/[^\s\p{Cf}]/u.test(body) || body.length>300 || name.length>20 ||
      /[\p{Cc}\p{Cf}]/u.test(name) || /[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(body))
      return fail(400,'请填写 1 到 300 个字，昵称不超过 20 个字。');
    return db.transaction(()=>{
      if(limited(q,bucket,now,5)) return rateError();
      const existing=q('SELECT id,body,name,hidden FROM messages WHERE request=?',data.request)[0];
      if(existing) return !existing.hidden && existing.body===body && existing.name===name
        ? reply(messages(q,Number.MAX_SAFE_INTEGER)) : fail(409,'请刷新后再试。');
      if(q('SELECT id FROM messages WHERE body=? AND created>? LIMIT 1',body,now-2*minute).length)
        return fail(409,'刚刚收到过相同的留言，请勿重复发送。');
      q('INSERT INTO messages(name,body,created,request) VALUES(?,?,?,?)',name,body,now,data.request);
      return reply(messages(q,Number.MAX_SAFE_INTEGER),201);
    });
  }

  if(!validId(data.visitor)) return fail(400,'请刷新页面。');
  const visitor=await fingerprint(salt,'heart|'+data.visitor);
  if(op==='/api/status') return reply(stats(q,visitor));
  return db.transaction(()=>{
    if(limited(q,bucket,now,op==='/api/view'?180:30)) return rateError();
    if(op==='/api/view'){
      if(!validId(data.request)) return fail(400,'缺少浏览编号。');
      q('DELETE FROM events WHERE created<?',now-10*minute);
      if(q('INSERT OR IGNORE INTO events(id,created) VALUES(?,?) RETURNING id',data.request,now).length)
        q('UPDATE site SET views=views+1 WHERE id=1');
    }else{
      if(typeof data.liked!=='boolean') return fail(400,'缺少点赞状态。');
      if(data.liked) q('INSERT OR IGNORE INTO hearts(visitor) VALUES(?)',visitor);
      else q('DELETE FROM hearts WHERE visitor=?',visitor);
    }
    return reply(stats(q,visitor));
  });
}
