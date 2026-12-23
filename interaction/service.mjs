/* Shared by the loopback preview and the optional production Worker.
   db.rows uses bound parameters. A transaction contains only synchronous SQL. */
const pageSize = 10;
const previewSize = 3;
const positiveId = n => Number.isSafeInteger(n) && n>0;
const validId = s => typeof s === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(s);
const utf8 = new TextEncoder();
const minute = 60_000;
const maxBody = 4096;
const discussionLimit = 2000;

// Match the permanent article URL, including case, even for URL-encoded Chinese slugs.
function articleKey(value) {
  if(typeof value!=='string' || value.length>3000) return null;
  try {
    const key=decodeURIComponent(value).normalize('NFC');
    return /^\/\d{4}\/(?:0[1-9]|1[0-2])\/(?:0[1-9]|[12]\d|3[01])\/(?!\.{1,2}\/)[^/\\\p{Cc}]{1,255}\/$/u.test(key) ? key : null;
  } catch { return null; }
}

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
       request TEXT NOT NULL UNIQUE, post TEXT NOT NULL DEFAULT '', reply_to INTEGER, guest_root INTEGER)`);
  // A blank key keeps pre-existing guestbook messages in the guestbook.
  const columns=q('PRAGMA table_info(messages)').map(c=>c.name);
  if(!columns.includes('post')) q("ALTER TABLE messages ADD COLUMN post TEXT NOT NULL DEFAULT ''");
  if(!columns.includes('reply_to')) q('ALTER TABLE messages ADD COLUMN reply_to INTEGER');
  // Guestbook replies keep both their direct addressee and the original letter.
  // Existing letters and article discussions have no guest_root.
  if(!columns.includes('guest_root')) q('ALTER TABLE messages ADD COLUMN guest_root INTEGER');
  q('CREATE INDEX IF NOT EXISTS guest_threads ON messages(post,guest_root,hidden,id)');
  q(`CREATE TABLE IF NOT EXISTS message_hearts (
       message_id INTEGER NOT NULL, visitor TEXT NOT NULL, PRIMARY KEY(message_id,visitor))`);
  q('CREATE INDEX IF NOT EXISTS thread_messages ON messages(post,hidden,id)');
  q('CREATE INDEX IF NOT EXISTS visible_messages ON messages(hidden,id)');
  q('CREATE INDEX IF NOT EXISTS messages_created ON messages(created)');
  return q('SELECT salt FROM site WHERE id=1')[0].salt;
}

async function fingerprint(salt, key) {
  const blob = await crypto.subtle.digest('SHA-256',utf8.encode(salt+'|'+key));
  return Array.from(new Uint8Array(blob),byte=>byte.toString(16).padStart(2,'0')).join('');
}

async function readJSON(request,limit) {
  if(!request.body || Number(request.headers.get('Content-Length')) > limit) return null;
  const reader=request.body.getReader();
  const decoder=new TextDecoder('utf-8',{fatal:true});
  let size=0, raw='';
  try {
    while(true) {
      const {value,done}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>limit){ await reader.cancel(); return null; }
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
function messages(q,post,before=Number.MAX_SAFE_INTEGER) {
  const data=post ? q(`SELECT m.id,m.name,m.body,m.created,m.reply_to AS replyTo,
        p.name AS replyName,p.body AS replyBody
      FROM messages m LEFT JOIN messages p ON p.id=m.reply_to AND p.post=m.post AND p.hidden=0
      WHERE m.post=? AND m.hidden=0 AND m.id<? ORDER BY m.id DESC LIMIT ?`,post,before,pageSize+1)
    : q(`SELECT id,name,body,created FROM messages
      WHERE post='' AND guest_root IS NULL AND hidden=0 AND id<? ORDER BY id DESC LIMIT ?`,before,pageSize+1);
  const items=data.slice(0,pageSize);
  const {total}=q('SELECT COUNT(*) AS total FROM messages WHERE post=? AND guest_root IS NULL AND hidden=0',post)[0];
  return {items,total,next:data.length>pageSize ? items.at(-1).id : null};
}

function visibleLetter(q,id) {
  return q(`SELECT root.id AS root FROM messages m
    JOIN messages root ON root.id=COALESCE(m.guest_root,m.id)
    WHERE m.id=? AND m.post='' AND m.hidden=0 AND root.post='' AND root.hidden=0`,id)[0];
}

const letterFields=`SELECT m.id,m.name,m.body,m.created,m.reply_to AS replyTo,p.name AS replyName,
    (SELECT COUNT(*) FROM message_hearts WHERE message_id=m.id) AS likes,
    EXISTS(SELECT 1 FROM message_hearts WHERE message_id=m.id AND visitor=?) AS liked
  FROM messages m LEFT JOIN messages p ON p.id=m.reply_to AND p.post='' AND p.hidden=0
  WHERE m.post='' AND m.hidden=0`;
const letter=row=>({...row,liked:Boolean(row.liked)});

// Each thread has its own cursor. Fetch the newest replies, then display them in reading order.
function guestPage(q,visitor,root=null,before=Number.MAX_SAFE_INTEGER,size=pageSize) {
  const rows=q(letterFields+` AND m.guest_root IS ? AND m.id<? ORDER BY m.id DESC LIMIT ?`,
    visitor,root,before,size+1);
  const items=rows.slice(0,size).map(letter);
  const next=rows.length>size ? items.at(-1).id : null;
  const total=before===Number.MAX_SAFE_INTEGER && !next ? items.length : q(
    "SELECT COUNT(*) AS total FROM messages WHERE post='' AND guest_root IS ? AND hidden=0",root
  )[0].total;
  if(root!==null) items.reverse();
  else for(const item of items) item.replies=guestPage(q,visitor,item.id,undefined,previewSize);
  return {items,total,next};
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
  const op=url.pathname;
  const discussion=op==='/api/discussions';
  const writing=discussion || op==='/api/messages';
  if(writing && method==='GET'){
    const post=discussion ? articleKey(url.searchParams.get('post')) : '';
    if(post===null) return fail(400,'请指定文章地址。');
    const cursor=url.searchParams.get('before');
    const before=cursor===null ? Number.MAX_SAFE_INTEGER : Number(cursor);
    if(!Number.isSafeInteger(before) || before<1) return fail(400,'无效的分页位置。');
    return reply(messages(q,post,before));
  }
  if(method!=='POST') return fail(405,'请求方式不支持。');
  const moderate=url.pathname==='/api/moderate';
  if(moderate){
    if(caller || !moderationKey || request.headers.get('authorization')!=='Bearer '+moderationKey)
      return fail(403,'无权限。');
  }else if(caller!==origin) return fail(403,'只接受来自本站的提交。');
  if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')
    return fail(415,'仅支持 JSON。');
  const data=await readJSON(request,discussion ? 16384 : maxBody);
  if(!data) return fail(400,'内容过长或格式有误。');
  if(moderate){
    if(!Number.isSafeInteger(data.id) || data.id<=0 || typeof data.hidden!=='boolean')
      return fail(400,'请指定留言编号和隐藏状态。');
    const [row]=q('UPDATE messages SET hidden=? WHERE id=? RETURNING id',Number(data.hidden),data.id);
    return row ? reply({id:row.id,hidden:data.hidden}) : fail(404,'未找到留言。');
  }
  const list=op==='/api/messages/list';
  const heart=op==='/api/messages/like';
  if(!writing && !list && !heart && !['/api/like','/api/view','/api/status'].includes(op))
    return fail(404,'没有这个接口。');
  // Keep the browser's random identifier out of URLs and separate from site-wide hearts.
  let guest=null;
  if(list || heart || (op==='/api/messages' && data.visitor!==undefined)){
    if(!validId(data.visitor)) return fail(400,'请刷新页面。');
    guest=await fingerprint(salt,'message-heart|'+data.visitor.toLowerCase());
  }
  const missing=()=>fail(409,'这条留言已不可见，请刷新后再试。');
  if(list){
    if(data.before!==undefined && !positiveId(data.before)) return fail(400,'无效的分页位置。');
    if(data.thread!==undefined){
      if(!positiveId(data.thread)) return fail(400,'留言编号有误。');
      if(visibleLetter(q,data.thread)?.root!==data.thread) return missing();
    }
    return reply(guestPage(q,guest,data.thread,data.before));
  }
  const bucket=await fingerprint(salt,op+'|'+network);
  const rateError=()=>fail(429,'操作太快了，请稍等一分钟再试。');

  if(heart){
    if(!positiveId(data.id) || typeof data.liked!=='boolean') return fail(400,'请检查留言编号和点赞状态。');
    return db.transaction(()=>{
      if(limited(q,bucket,now,30)) return rateError();
      if(!visibleLetter(q,data.id)) return missing();
      if(data.liked) q('INSERT OR IGNORE INTO message_hearts(message_id,visitor) VALUES(?,?)',data.id,guest);
      else q('DELETE FROM message_hearts WHERE message_id=? AND visitor=?',data.id,guest);
      const {likes}=q('SELECT COUNT(*) AS likes FROM message_hearts WHERE message_id=?',data.id)[0];
      return reply({likes,liked:data.liked});
    });
  }

  if(writing){
    const post=discussion ? articleKey(data.post) : '';
    const replyTo=data.replyTo??null;
    const limit=discussion ? discussionLimit : 300;
    if(post===null || (!discussion && data.post!=null)) return fail(400,'请检查文章地址。');
    if(replyTo!==null && !positiveId(replyTo))
      return fail(400,'回复编号有误。');
    if(typeof data.body!=='string' || typeof (data.name??'')!=='string' || data.website || !validId(data.request))
      return fail(400,'请检查留言内容。');
    const name=(data.name||'').normalize('NFC').trim();
    const body=data.body.replace(/\r\n?/g,'\n').trim();
    if(!body || !/[^\s\p{Cf}]/u.test(body) || body.length>limit || name.length>20 ||
      /[\p{Cc}\p{Cf}]/u.test(name) || /[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(body))
      return fail(400,'请填写 1 到 '+limit+' 个字符，昵称不超过 20 个字符。');
    return db.transaction(()=>{
      if(limited(q,bucket,now,5)) return rateError();
      let root=null;
      if(replyTo!==null && !discussion){
        const parent=visibleLetter(q,replyTo);
        if(!parent) return missing();
        root=parent.root;
      }
      // Return just the new letter to interactive clients; older pages expect the full list.
      const sent=(id,code)=>{
        if(discussion || (!guest && root===null)) return reply(messages(q,post),code);
        const item=letter(q(letterFields+' AND m.id=?',guest,id)[0]);
        if(root===null) item.replies=guestPage(q,guest,id,undefined,previewSize);
        return reply({item,root},code);
      };
      const existing=q('SELECT id,post,reply_to,body,name,hidden FROM messages WHERE request=?',data.request)[0];
      if(existing) return !existing.hidden && existing.body===body && existing.name===name &&
          existing.post===post && existing.reply_to===replyTo
        ? sent(existing.id,200) : fail(409,'请刷新后再试。');
      if(discussion && replyTo!==null && !q('SELECT id FROM messages WHERE id=? AND post=? AND hidden=0',replyTo,post).length)
        return fail(409,'原评论已不可见，请取消回复后重试。');
      if(q('SELECT id FROM messages WHERE post=? AND reply_to IS ? AND body=? AND created>? LIMIT 1',
           post,replyTo,body,now-2*minute).length)
        return fail(409,'刚刚收到过相同的留言，请勿重复发送。');
      const [{id}]=q('INSERT INTO messages(name,body,created,request,post,reply_to,guest_root) VALUES(?,?,?,?,?,?,?) RETURNING id',
        name,body,now,data.request,post,replyTo,root);
      return sent(id,201);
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
