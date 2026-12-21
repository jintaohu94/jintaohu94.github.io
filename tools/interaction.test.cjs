'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {openLocal}=require('../interaction/local.cjs');
const {handle}=require('../interaction/service.mjs');
const origin='https://jintaohu94-star.github.io';
const visitor=crypto.randomUUID();
const post=body=>({body,request:crypto.randomUUID()});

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
