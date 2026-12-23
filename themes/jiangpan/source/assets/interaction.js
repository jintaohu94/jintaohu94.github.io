'use strict';
(() => {
  const $=selector=>document.querySelector(selector);
  const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
  const endpoint=local ? location.origin : document.documentElement.dataset.interactions;
  const available=local || /^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(endpoint);
  const unavailable='留言和点赞服务尚未连接。';
  // Older mobile webviews expose getRandomValues but not randomUUID.
  function requestId(){
    if(typeof crypto.randomUUID==='function') return crypto.randomUUID();
    const bytes=crypto.getRandomValues(new Uint8Array(16));
    bytes[6]=(bytes[6]&15)|64;
    bytes[8]=(bytes[8]&63)|128;
    const hex=Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
    return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
  }
  async function api(route, data) {
    if(!available) throw new Error(unavailable);
    const options={credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer'};
    if(data){
      options.method='POST';
      options.headers={'Content-Type':'application/json'};
      options.body=JSON.stringify(data);
    }
    let response, json, timeout;
    try {
      if(typeof AbortController==='function'){
        const controller=new AbortController();
        options.signal=controller.signal;
        timeout=setTimeout(()=>controller.abort(),10000);
      }
      response=await fetch(endpoint+'/api/'+route,options);
      json=await response.json();
    }catch { throw new Error('暂时连不上互动服务，请稍后重试。'); }
    finally { clearTimeout(timeout); }
    if(!response.ok) throw new Error(json.error || '暂时无法操作，请稍后再试。');
    return json;
  }
  function browserId(key){
    let id;
    try { id=localStorage.getItem(key); } catch {}
    if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id||'')){
      id=requestId();
      try { localStorage.setItem(key,id); } catch {}
    }
    return id;
  }
  window.journalInteractions={api,available,local,unavailable,requestId,browserId};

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
  const info=$('.counts-info'), status=$('.counts-state'), retry=$('.counts-retry');
  const hasSnapshot=!info.hidden;
  const visitor=browserId('john-heart-id');
  let version=0;
  let pending=false;
  const apply=({views,likes,liked})=>{
    info.hidden=true;
    $('#view-total').textContent=views.toLocaleString('zh-CN');
    $('#like-total').textContent=likes.toLocaleString('zh-CN');
    button.setAttribute('aria-pressed',String(liked));
    button.title=liked?'取消喜欢':'喜欢这个博客';
    button.setAttribute('aria-label',button.title+'，共 '+likes+' 次喜欢');
    button.disabled=false;
  };
  const view={visitor,request:requestId()};
  let counted=false;
  async function refresh(){
    if(pending || document.visibilityState==='hidden') return;
    const seq=++version;
    retry.disabled=true;
    try {
      const data=await (counted?api('status',{visitor}):api('view',view));
      if(seq!==version) return;
      counted=true;
      apply(data);
    }catch{
      if(seq===version){
        status.textContent=counted?'上次加载的统计':hasSnapshot?'发布时统计':'统计暂时无法加载';
        info.hidden=false;
        retry.hidden=false;
        retry.disabled=false;
        button.disabled=true;
      }
    }
  }
  retry.addEventListener('click',refresh);
  button.addEventListener('click',async()=>{
    if(pending || !counted) return;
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
