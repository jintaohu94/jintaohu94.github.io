'use strict';
(() => {
  const $=selector=>document.querySelector(selector);
  const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
  const endpoint=local ? location.origin : document.documentElement.dataset.interactions;
  const available=local || /^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(endpoint);
  const unavailable='留言和点赞服务尚未连接。';
  async function api(route, data) {
    if(!available) throw new Error(unavailable);
    const options={credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'};
    if(data){
      options.method='POST';
      options.headers={'Content-Type':'application/json'};
      options.body=JSON.stringify(data);
    }
    let response, json;
    try {
      response=await fetch(endpoint+'/api/'+route,{...options,signal:AbortSignal.timeout(10000)});
      json=await response.json();
    }catch { throw new Error('暂时连不上互动服务，请稍后重试。'); }
    if(!response.ok) throw new Error(json.error || '暂时无法操作，请稍后再试。');
    return json;
  }
  window.journalInteractions={api,available,local,unavailable};

  const button=$('.appreciate');
  const note=$('.reaction-note');
  let timer;
  function tell(text){
    clearTimeout(timer);
    note.textContent=text;
    timer=setTimeout(()=>{ note.textContent=''; },3500);
  }
  const surprise=$('.surprise');
  surprise.addEventListener('click',async event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    try{
      const response=await fetch('/search.json');
      const posts=await response.json();
      const others=posts.filter(p=>p.url.startsWith('/') && !p.url.startsWith('//') &&
        decodeURI(p.url)!==decodeURI(location.pathname));
      if(!others.length) throw new Error();
      location.assign(others[Math.floor(Math.random()*others.length)].url);
    }catch{ location.assign('/archives/'); }
  });

  if(!button) return;
  if(!available){
    $('.visits').title=button.title=unavailable;
    return;
  }
  const visitorKey='john-heart-id';
  let visitor;
  try { visitor=localStorage.getItem(visitorKey); } catch {}
  if(!/^[0-9a-f-]{36}$/i.test(visitor||'')){
    visitor=crypto.randomUUID();
    try { localStorage.setItem(visitorKey,visitor); } catch {}
  }
  let version=0;
  let pending=false;
  const apply=({views,likes,liked})=>{
    $('#view-total').textContent=views.toLocaleString('zh-CN');
    $('#like-total').textContent=likes.toLocaleString('zh-CN');
    button.setAttribute('aria-pressed',String(liked));
    button.title=liked?'取消喜欢':'喜欢这个博客';
    button.setAttribute('aria-label',button.title+'，共 '+likes+' 次喜欢');
    button.disabled=false;
  };
  const view={visitor,request:crypto.randomUUID()};
  let counted=false;
  async function refresh(){
    if(pending || document.visibilityState==='hidden') return;
    const seq=++version;
    try {
      const data=await (counted?api('status',{visitor}):api('view',view));
      counted=true;
      if(seq===version) apply(data);
    }catch{
      if(seq===version){
        button.title='重新连接互动服务';
        button.disabled=false;
        button.setAttribute('aria-label',button.title);
      }
    }
  }
  button.addEventListener('click',async()=>{
    if(pending) return;
    if(!counted){
      await refresh();
      if(!counted) tell('连接失败，请稍后再试。');
      return;
    }
    ++version;
    pending=true;
    button.setAttribute('aria-busy','true');
    const liked=button.getAttribute('aria-pressed')!=='true';
    try {
      const state=await api('like',{visitor,liked});
      apply(state);
      if(state.liked) button.classList.add('pop-heart');
      tell(state.liked?'谢谢你的喜欢！':'已取消喜欢');
    }catch(err){ tell(err.message); }
    finally{
      pending=false;
      button.removeAttribute('aria-busy');
    }
  });
  button.addEventListener('animationend',()=>button.classList.remove('pop-heart'));
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',e=>{ if(e.persisted) refresh(); });
  window.addEventListener('online',refresh);
  refresh();
})();
