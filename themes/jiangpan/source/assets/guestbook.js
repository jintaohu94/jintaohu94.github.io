'use strict';
(() => {
  const $=selector=>document.querySelector(selector);
  const form=$('.message-box');
  const message=$('#message');
  const nickname=$('#nickname');
  const submit=form.querySelector('[type=submit]');
  const status=$('#write-status');
  const list=$('#message-list');
  const note=$('#load-note');
  const more=$('#more-messages');
  const refresh=$('#reload-messages');
  const {api,available,local,unavailable,requestId}=window.journalInteractions;
  if(!available){
    note.textContent=unavailable;
    $('#posting-note').textContent='服务连接后就可以在这里留言。';
    refresh.hidden=true;
    return;
  }
  if(local) $('#posting-note').textContent='本机预览，留言只保存在这台电脑上。';
  const params=new URLSearchParams(location.search);
  const title=params.get('post')?.replace(/[\r\n]/g,' ').slice(0,100);
  if(title) message.value='读完《'+title+'》，';
  else if(params.get('topic')==='friends') message.value='想交换友链。\n博客名　\n网址　\n简介　';
  const emojis=Array.from(form.querySelectorAll('[data-emoji]'));
  let request;
  function sync(){
    $('#message-count').textContent=message.value.length+' / '+message.maxLength;
    message.setCustomValidity(message.value && !message.value.trim()?'请写下留言内容。':'');
    request=null;
    status.textContent='';
  }
  function lock(value){
    for(const field of [message,nickname,submit,...emojis]) field.disabled=value;
    form.setAttribute('aria-busy',String(value));
  }
  lock(false);
  for(const button of emojis) button.addEventListener('click',()=>{
    const mark=button.dataset.emoji;
    const length=message.value.length-(message.selectionEnd-message.selectionStart);
    if(length+mark.length>message.maxLength) return;
    message.setRangeText(mark,message.selectionStart,message.selectionEnd,'end');
    message.focus();
    sync();
  });
  message.addEventListener('input',sync);
  nickname.addEventListener('input',sync);
  sync();

  let next=null,seq=0;
  const fmt=new Intl.DateTimeFormat('zh-CN',{
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false
  });
  function render(data,append=false){
    const fragment=document.createDocumentFragment();
    for(const item of data.items){
      const article=document.createElement('article');
      const byline=document.createElement('div');
      const name=document.createElement('b');
      const stamp=document.createElement('time');
      const body=document.createElement('p');
      article.id='note-'+item.id;
      name.textContent=item.name || '匿名访客';
      name.dir='auto';
      stamp.dateTime=new Date(item.created).toISOString();
      stamp.textContent=fmt.format(item.created)+' · #'+item.id;
      body.textContent=item.body;
      body.dir='auto';
      byline.append(name,stamp);
      article.append(byline,body);
      fragment.append(article);
    }
    if(append) list.append(fragment);
    else list.replaceChildren(fragment);
    next=data.next;
    more.hidden=!next;
    $('#message-total').textContent=String(data.total);
    note.textContent=data.total?'':'还没有留言，来打个招呼吧。';
  }
  async function load(append=false){
    const ticket=++seq;
    more.disabled=refresh.disabled=true;
    try{
      const data=await api('messages'+(append&&next?'?before='+next:''));
      if(ticket===seq) render(data,append);
    }catch(err){
      if(ticket===seq) note.textContent=err.message;
    }finally{ if(ticket===seq) more.disabled=refresh.disabled=false; }
  }
  refresh.addEventListener('click',()=>load());
  more.addEventListener('click',()=>load(true));
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(submit.disabled || !message.value.trim()) return;
    ++seq;
    more.disabled=refresh.disabled=true;
    lock(true);
    request ??= requestId();
    status.textContent='正在发送…';
    try{
      const data=await api('messages',{
        body:message.value.trim(),name:nickname.value.trim(),
        website:form.elements.website.value,request
      });
      render(data);
      message.value='';
      sync();
      status.textContent=local?'已保存到本机预览。':'谢谢你的留言，已发表。';
      if(params.has('post')||params.has('topic')) history.replaceState({},'',location.pathname);
    }catch(err){ status.textContent=err.message+' 留言内容已保留。'; }
    finally{ lock(false); more.disabled=refresh.disabled=false; }
  });
  load();
})();
