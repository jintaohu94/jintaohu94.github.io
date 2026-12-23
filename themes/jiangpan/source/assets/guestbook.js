'use strict';
(() => {
  const $=(selector,scope=document)=>scope.querySelector(selector);
  const clone=id=>$(id).content.firstElementChild.cloneNode(true);
  const form=$('.message-box');
  const message=$('#message');
  const list=$('#message-list');
  const total=$('#message-total');
  const note=$('#load-note');
  const more=$('#more-messages');
  const refresh=$('#reload-messages');
  const {api,available,local,unavailable,requestId,browserId}=window.journalInteractions;
  if(!available){
    note.textContent=unavailable;
    $('#posting-note').textContent='服务连接后就可以在这里留言。';
    refresh.hidden=true;
    return;
  }
  if(local) $('#posting-note').textContent='本机预览，留言只保存在这台电脑上。';
  const visitor=browserId('john-guestbook-id');
  const params=new URLSearchParams(location.search);
  const title=params.get('post')?.replace(/[\r\n]/g,' ').slice(0,100);
  if(title) message.value='读完《'+title+'》，';
  else if(params.get('topic')==='friends') message.value='想交换友链。\n博客名　\n网址　\n简介　';
  const fmt=new Intl.DateTimeFormat('zh-CN',{
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false
  });
  const who=item=>item.name || '匿名访客';
  const editors=new Map();
  let next=null,pending=0;

  // Avoid replacing the list while a letter, reply or heart is in flight.
  async function request(route,data){
    pending++;
    refresh.disabled=more.disabled=true;
    try{ return await api('messages'+route,{visitor,...data}); }
    finally{
      pending--;
      refresh.disabled=more.disabled=pending>0;
    }
  }

  function composer(box,target){
    const body=box.elements.body;
    const name=box.elements.namedItem('name');
    const status=$('.write-status',box);
    const submit=$('[type=submit]',box);
    const count=$('.letter-count',box);
    const emojis=box.querySelectorAll('[data-emoji]');
    let token;
    function sync(){
      count.textContent=body.value.length+' / '+body.maxLength;
      body.setCustomValidity(body.value && !body.value.trim()?'请先写点内容。':'');
      token=null;
      status.textContent='';
    }
    function lock(value){
      for(const field of box.elements) field.disabled=value;
      box.setAttribute('aria-busy',String(value));
    }
    function close(){
      const button=$('#note-'+target.id+' .letter-reply');
      button.setAttribute('aria-expanded','false');
      editors.delete(target.id);
      box.remove();
      button.focus({preventScroll:true});
    }
    if(target){
      body.id='reply-to-'+target.id;
      $('.message-top label',box).htmlFor=body.id;
      $('.message-top bdi',box).textContent=who(target)+' · #'+target.id;
      name.value=$('#nickname').value;
      if(local) $('small',box).textContent='本机预览，回复仅保存在本机。';
      $('.cancel-reply',box).addEventListener('click',close);
    }
    for(const button of emojis) button.addEventListener('click',()=>{
      const mark=button.dataset.emoji;
      const length=body.value.length-(body.selectionEnd-body.selectionStart);
      if(length+mark.length>body.maxLength) return;
      body.setRangeText(mark,body.selectionStart,body.selectionEnd,'end');
      body.focus();
      sync();
    });
    body.addEventListener('input',sync);
    name.addEventListener('input',sync);
    box.addEventListener('keydown',event=>{
      if(event.isComposing || submit.disabled) return;
      if(event.key==='Escape' && target){ event.preventDefault(); close(); }
      if(event.key==='Enter' && (event.ctrlKey || event.metaKey)){
        event.preventDefault();
        box.requestSubmit();
      }
    });
    box.addEventListener('submit',async event=>{
      event.preventDefault();
      if(submit.disabled || !body.value.trim()) return;
      lock(true);
      token ??= requestId();
      status.textContent='正在发送…';
      try{
        const {item,root}=await request('',{
          body:body.value.trim(),name:name.value.trim(),website:box.elements.website.value,
          request:token,replyTo:target?.id
        });
        if(target){
          close();
          const parent=$('#note-'+root);
          if(!$('#note-'+item.id)){
            $('.thread-list',parent).append(entry(item,root));
            setReplyCount(parent,Number($('.reply-total',parent).textContent)+1);
          }
          const added=$('#note-'+item.id);
          added.focus({preventScroll:true});
          added.scrollIntoView({block:'nearest'});
        }else{
          if(!$('#note-'+item.id)){
            list.prepend(entry(item));
            total.textContent=String(Number(total.textContent)+1);
          }
          note.textContent='';
          body.value='';
          sync();
          status.textContent=local?'已保存到本机预览。':'谢谢你的留言，已发表。';
          if(params.has('post')||params.has('topic')) history.replaceState({},'',location.pathname);
        }
      }catch(err){ status.textContent=err.message+' 内容已保留。'; }
      finally{ lock(false); }
    });
    sync();
    lock(false);
  }

  function bindActions(article,item){
    const toggle=$('.letter-reply',article);
    const slot=$('.reply-slot',article);
    const like=$('.letter-like',article);
    const status=$('.letter-status',article);
    slot.id='reply-slot-'+item.id;
    toggle.setAttribute('aria-controls',slot.id);
    toggle.setAttribute('aria-label','回复 '+who(item)+' · #'+item.id);
    function open(editor){
      slot.append(editor);
      toggle.setAttribute('aria-expanded','true');
    }
    // Reattach unfinished drafts after a manual list refresh or a page of older replies.
    if(editors.has(item.id) && !editors.get(item.id).hidden) open(editors.get(item.id));
    toggle.addEventListener('click',()=>{
      let editor=editors.get(item.id);
      if(editor && !editor.hidden){
        if(editor.getAttribute('aria-busy')==='true') return;
        editor.hidden=true;
        toggle.setAttribute('aria-expanded','false');
        return;
      }
      if(!editor){
        editor=clone('#reply-template');
        composer(editor,item);
        editors.set(item.id,editor);
      }
      editor.hidden=false;
      open(editor);
      $('textarea',editor).focus();
    });
    function showHeart({likes,liked}){
      const action=liked?'取消点赞':'点赞';
      like.setAttribute('aria-pressed',String(liked));
      like.setAttribute('aria-label',action+'，第 '+item.id+' 条消息，共 '+likes+' 个赞');
      like.title=action;
      $('span',like).textContent=(liked?'已赞':'点赞')+(likes?' '+likes:'');
    }
    showHeart(item);
    like.addEventListener('click',async()=>{
      if(like.disabled) return;
      const liked=like.getAttribute('aria-pressed')!=='true';
      like.disabled=true;
      status.textContent='';
      try{
        showHeart(await request('/like',{id:item.id,liked}));
        if(liked) like.classList.add('pulse');
      }catch(err){ status.textContent=err.message; }
      finally{ like.disabled=false; }
    });
    like.addEventListener('animationend',()=>like.classList.remove('pulse'));
  }

  function setReplyCount(article,n){
    const count=$('.reply-total',article);
    count.textContent=String(n);
    count.hidden=!n;
    $('.letter-thread',article).hidden=!n;
  }

  function bindThread(article,item){
    const thread=clone('#thread-template');
    const earlier=$('.more-replies',thread);
    const replies=$('.thread-list',thread);
    article.append(thread);
    let before;
    function prepend(page){
      replies.prepend(...page.items.map(child=>entry(child,item.id)));
      before=page.next;
      earlier.hidden=!before;
      setReplyCount(article,page.total);
    }
    prepend(item.replies);
    earlier.addEventListener('click',async()=>{
      const status=$('.letter-status',article);
      earlier.disabled=true;
      status.textContent='';
      try{
        const page=await request('/list',{thread:item.id,before});
        prepend(page);
        if(earlier.hidden) replies.firstElementChild?.focus({preventScroll:true});
      }catch(err){ status.textContent=err.message; }
      finally{ earlier.disabled=false; }
    });
  }

  function entry(item,root){
    const article=clone('#letter-template');
    const stamp=$('time',article);
    article.id='note-'+item.id;
    article.tabIndex=-1;
    $('.letter-author',article).textContent=who(item);
    if(root && item.replyTo!==root){
      const target=$('.letter-target',article);
      target.hidden=false;
      $('bdi',target).textContent=item.replyName===null?'已隐藏的回复':(item.replyName||'匿名访客')+' · #'+item.replyTo;
    }
    stamp.dateTime=new Date(item.created).toISOString();
    stamp.textContent=fmt.format(item.created)+' · #'+item.id;
    $('.letter-body',article).textContent=item.body;
    bindActions(article,item);
    if(!root) bindThread(article,item);
    return article;
  }

  async function load(append=false){
    const submit=$('[type=submit]',form);
    submit.disabled=list.inert=true;
    try{
      const data=await request('/list',append?{before:next}:{});
      const entries=data.items.map(item=>entry(item));
      if(append) list.append(...entries);
      else list.replaceChildren(...entries);
      next=data.next;
      more.hidden=!next;
      total.textContent=String(data.total);
      note.textContent=data.total?'':'还没有留言，来打个招呼吧。';
    }catch(err){ note.textContent=err.message; }
    finally{ submit.disabled=list.inert=false; }
  }
  refresh.addEventListener('click',()=>load());
  more.addEventListener('click',()=>load(true));
  composer(form);
  load();
})();
