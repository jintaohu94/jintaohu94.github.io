'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {openLocal}=require('../interaction/local.cjs');
const {handle}=require('../interaction/service.mjs');
const origin='https://jintaohu94.github.io';
const visitor=crypto.randomUUID();
const post=body=>({body,request:crypto.randomUUID()});
const article='/2023/10/19/SLM_2/';
const another='/2023/10/18/SlM_1/';
const comments=slug=>'discussions?post='+encodeURIComponent(slug);
const comment=(body,slug=article)=>({...post(body),post:slug});

function fixture(t,filename=':memory:'){
  const storage=openLocal(filename);
  let closed=false;
  const close=()=>{ if(!closed) storage.close(); closed=true; };
  t.after(close);
  const key=crypto.randomUUID();
  async function request(route,body,{headers={},method=body?'POST':'GET',network='preview',now=100000,admin=false}={}){
    const req=new Request('https://example.org/api/'+route,{
      method,
      headers:{...(admin?{authorization:'Bearer '+key}:{origin}),'Content-Type':'application/json',...headers},
      body:body?JSON.stringify(body):undefined
    });
    const res=await handle(req,{...storage,network,now,origin,moderationKey:key});
    return {code:res.status,headers:res.headers,value:res.status===204?null:await res.json()};
  }
  return {request,close};
}

test('Page views and hearts persist after a restart. Retries are idempotent.',async t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'journal-interaction-test-'));
  const file=path.join(tmp,'test.sqlite');
  const a=fixture(t,file);
  const view={visitor,request:crypto.randomUUID()};
  assert.equal((await a.request('view',view)).value.views,1);
  assert.equal((await a.request('view',view)).value.views,1);
  assert.equal((await a.request('view',{...view,request:crypto.randomUUID()})).value.views,2);
  const liked={visitor,liked:true};
  const result=await Promise.all(Array.from({length:5},()=>a.request('like',liked)));
  assert.ok(result.every(r=>r.value.likes===1 && r.value.liked));
  const note=post('你好，John！\n这里是独立测试。');
  assert.equal((await a.request('messages',note)).code,201);
  a.close();

  const b=fixture(t,file);
  assert.deepEqual((await b.request('status',{visitor})).value,{views:2,likes:1,liked:true});
  const other=crypto.randomUUID();
  assert.deepEqual((await b.request('status',{visitor:other})).value,{views:2,likes:1,liked:false});
  const {items}= (await b.request('messages')).value;
  assert.deepEqual(items,[{name:'',id:1,created:100000,body:note.body}]);
  assert.equal((await b.request('like',{visitor:other,liked:false})).value.likes,1);
  assert.equal((await b.request('like',{visitor,liked:false})).value.likes,0);
  b.close();
  fs.unlinkSync(file);
  fs.rmdirSync(tmp);
});

test('Anonymous and named posts, retries, duplicates, rate limits, pagination and moderation',async t=>{
  const {request}=fixture(t);
  const note=post('你好');
  assert.equal((await request('messages',note)).code,201);
  assert.equal((await request('messages',note)).value.total,1);
  assert.equal((await request('messages',post(' 你好 '))).code,409);
  for(let n=2;n<=12;n++){
    const r=await request('messages',{...post('随记 '+n),name:'读者'+n},{network:String(n)});
    assert.equal(r.code,201);
  }
  const first=(await request('messages')).value;
  assert.equal(first.total,12);
  assert.equal(first.items[0].name,'读者12');
  assert.equal(first.items.length,10);
  const second=(await request('messages?before='+first.next)).value;
  assert.deepEqual(second.items.map(item=>item.id),[2,1]);
  assert.equal(second.next,null);
  assert.equal((await request('moderate',{id:2,hidden:true})).code,403);
  assert.equal((await request('moderate',{id:2,hidden:true},{admin:true})).code,200);
  assert.equal((await request('messages')).value.total,11);
  assert.equal((await request('moderate',{id:2,hidden:false},{admin:true})).code,200);
  assert.equal((await request('messages')).value.total,12);
  for(let n=0;n<5;n++)
    assert.equal((await request('messages',post('hello '+n),{network:'fast'})).code,201);
  assert.equal((await request('messages',post('hello 5'),{network:'fast'})).code,429);
  assert.equal((await request('messages',post('hello 5'),{network:'fast',now:161000})).code,201);
});

test('Only the designated website can submit JSON. Reject empty, huge and automated submissions.',async t=>{
  const {request}=fixture(t);
  const options=await request('messages',null,{method:'OPTIONS'});
  assert.equal(options.code,204);
  assert.equal(options.headers.get('Access-Control-Allow-Origin'),origin);
  assert.equal((await request('messages',post('a'),{headers:{origin:'https://example.org'}})).code,403);
  assert.equal((await request('messages',post('a'),{headers:{'Content-Type':'text/plain'}})).code,415);
  for(const note of [post(' \n '),post('中'.repeat(301)),post('中'.repeat(1600)),
    {...post('a'),website:'spam'},{...post('a'),name:'名'.repeat(21)},{...post('a'),request:1}])
    assert.equal((await request('messages',note)).code,400);
  assert.equal((await request('messages?before=-4')).code,400);
  assert.equal((await request('messages')).value.total,0);
  assert.equal((await request('messages',post('中'.repeat(300)))).code,201);
});

test('Upgrade keeps guestbook entries and counters, including across restarts',async t=>{
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'journal-upgrade-'));
  const file=path.join(folder,'old.sqlite');
  const {DatabaseSync}=require('node:sqlite');
  const old=new DatabaseSync(file);
  old.exec(`CREATE TABLE messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
    body TEXT NOT NULL, created INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0, request TEXT NOT NULL UNIQUE);
    INSERT INTO messages VALUES (9,'读者','旧留言',100,0,'one'),(10,'','隐藏',101,1,'two');
    CREATE TABLE site (id INTEGER PRIMARY KEY, views INTEGER NOT NULL, salt TEXT NOT NULL);
    INSERT INTO site VALUES(1,123,'old-site-salt');`);
  old.close();
  const f=fixture(t,file);
  assert.deepEqual((await f.request('messages')).value.items,[{id:9,body:'旧留言',name:'读者',created:100}]);
  assert.equal((await f.request(comments(article))).value.total,0);
  assert.equal((await f.request('like',{visitor,liked:true})).value.likes,1);
  const sent=await f.request('discussions',comment('公式 $x^2$'));
  assert.equal(sent.value.items[0].id,11);
  f.close();
  const again=fixture(t,file);
  assert.deepEqual((await again.request('status',{visitor})).value,{views:123,likes:1,liked:true});
  assert.equal((await again.request('messages')).value.total,1);
  assert.deepEqual((await again.request(comments(article))).value,sent.value);
  again.close();
  fs.unlinkSync(file);
  fs.rmdirSync(folder);
});

test('Markdown source, replies, moderation and retries stay in the right article',async t=>{
  const {request}=fixture(t);
  const note={...comment('**求证**\n\n$$\n\\sum_{i=1}^n i=\\frac{n(n+1)}2\n$$'),name:'John'};
  const first=await request('discussions',note);
  assert.equal(first.code,201);
  assert.equal(first.value.items[0].body,note.body);
  assert.deepEqual((await request('discussions',note)).value,first.value);
  assert.equal((await request('discussions',{...note,post:another})).code,409);
  assert.equal((await request('discussions',comment(note.body,another))).code,201);
  assert.equal((await request('discussions',{...comment('串帖',another),replyTo:1})).code,409);
  assert.equal((await request('messages')).value.total,0);
  const send=data=>request('discussions',data,{network:'reply'});
  const nested={...comment('试试把数列倒过来相加。'),replyTo:1};
  const response=await send(nested);
  assert.equal(response.value.items[0].replyName,'John');
  assert.equal(response.value.items[0].replyBody,note.body);
  assert.equal((await send(nested)).value.total,2);
  assert.equal((await send({...nested,replyTo:null})).code,409);
  const moderate=hidden=>request('moderate',{id:1,hidden},{admin:true});
  await moderate(true);
  const hidden=(await request(comments(article))).value;
  assert.equal(hidden.total,1);
  assert.equal(hidden.items[0].replyBody,null);
  assert.equal(hidden.items[0].replyName,null);
  assert.equal((await send({...comment('hidden'),replyTo:1})).code,409);
  await moderate(false);
  assert.equal((await request(comments(article))).value.items[0].replyBody,note.body);
  assert.equal((await request(comments(another))).value.total,1);
});

test('Discussion keys, limits, Chinese slugs and pagination',async t=>{
  const {request}=fixture(t);
  for(const invalid of [null,'','/guestbook/','/2020/10/10/../','/2020/10/10/a%2Fb/','/2020/10/10/%xy/']){
    assert.equal((await request(comments(invalid))).code,400);
    assert.equal((await request('discussions',comment('x',invalid))).code,400);
  }
  assert.equal((await request('messages',comment('x'))).code,400);
  for(const invalid of [comment('文'.repeat(2001)),{...comment('bot'),website:'x'},{...comment('hi'),replyTo:-1}])
    assert.equal((await request('discussions',invalid)).code,400);
  const key='/2026/12/01/数学笔记/';
  for(let n=0;n<12;n++){
    const data=comment(n?'第 '+n+' 条':'式'.repeat(2000),encodeURI(key));
    assert.equal((await request('discussions',data,{network:String(n)})).code,201);
  }
  const first=(await request(comments(key))).value;
  assert.equal(first.total,12);
  assert.equal(first.items.length,10);
  const second=(await request(comments(key)+'&before='+first.next)).value;
  assert.deepEqual(second.items.map(i=>i.id),[2,1]);
  assert.equal(second.next,null);
  assert.equal((await request(comments(article))).value.total,0);
  for(let n=0;n<6;n++){
    const r=await request('discussions',comment('message '+n,n%2?article:another),{network:'many'});
    assert.equal(r.code,n===5?429:201);
  }
});
