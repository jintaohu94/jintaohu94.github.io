'use strict';
(() => {
  const area=document.querySelector('#discussion');
  const $=selector=>area.querySelector(selector);
  const {api,available,local,unavailable,requestId}=window.journalInteractions;
  const post=new URL(document.querySelector('link[rel="canonical"]').href).pathname;
  const form=$('#comment-form'), field=$('#comment-text'), nickname=$('#comment-name');
  const editor=$('#comment-write'), preview=$('#comment-preview'), result=$('#comment-result');
  const tools=[...area.querySelectorAll('[data-format]')];
  const submit=$('button[type="submit"]'), status=$('#comment-status');
  const replying=$('#comment-reply'), cancel=$('#cancel-reply');
  const refresh=$('#discussion-refresh'), more=$('#discussion-more');
  const list=$('#discussion-list'), note=$('#discussion-status');
  const fmt=new Intl.DateTimeFormat('zh-CN',{
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false
  });
  let request,replyTo=null,next=null,sequence=0,busy=false,renderer;
  if(!available){
    note.textContent=unavailable;
    form.hidden=refresh.hidden=true;
    return;
  }
  if(local) $('#comment-notice').textContent='本机预览，评论不会公开';

  // Only render Markdown generated with raw HTML disabled. Never load a
  // visitor-supplied image, or treat a nickname/error as markup.
  function markdown(){
    if(!renderer) renderer=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=area.dataset.renderer;
      script.onload=resolve;
      script.onerror=reject;
      document.head.append(script);
    }).then(()=>{
      const md=window.markdownit({html:false,linkify:false,breaks:true,maxNesting:12})
        .use(window.mdItPluginKatex.katex,{
          trust:false,throwOnError:false,maxSize:12,maxExpand:200,delimiters:'all',
          mathFence:true,allowInlineWithSpace:true,logger:()=> 'ignore'
        });
      md.validateLink=url=>/^https?:\/\/[^\s/]/i.test(url);
      md.renderer.rules.link_open=(tokens,i,opts,env,self)=>{
        tokens[i].attrSet('target','_blank');
        tokens[i].attrSet('rel','ugc nofollow noopener noreferrer');
        return self.renderToken(tokens,i,opts);
      };
      md.renderer.rules.image=(tokens,i)=>md.utils.escapeHtml('[图片] '+tokens[i].content);
      md.renderer.rules.heading_open=()=>'<h4>';
      md.renderer.rules.heading_close=()=>'</h4>';
      return md;
    }).catch(error=>{renderer=undefined; throw error;});
    return renderer;
  }
  async function format(target,body){
    // Keep the text readable if the browser is offline or a formula fails.
    target.textContent=body;
    target.classList.add('plain');
    try{
      const md=await markdown();
      if(!target.isConnected || target.textContent!==body) return;
      const html=md.render(body);
      if(!html.trim()) return;
      target.innerHTML=html;
      target.classList.remove('plain');
      if(target===result && target.querySelector('.katex-error'))
        status.textContent='有公式未能排版，请检查标红的部分。';
    }catch{
      if(target===result && !target.hidden) status.textContent='暂时无法排版，已保留原文。';
    }
  }
  function controls(){
    field.disabled=nickname.disabled=editor.disabled=preview.disabled=cancel.disabled=busy;
    for(const tool of tools) tool.disabled=busy || field.hidden;
    submit.disabled=busy || !field.value.trim();
    submit.querySelector('span').textContent=busy?'发送中…':replyTo?'发表回复':'发表评论';
    form.setAttribute('aria-busy',String(busy));
  }
  function change(){
    request=null;
    status.textContent='';
    $('#comment-counter').textContent=field.value.length+' / '+field.maxLength;
    controls();
  }
  function switchView(showPreview,focus=false){
    field.hidden=showPreview;
    result.hidden=!showPreview;
    editor.setAttribute('aria-pressed',String(!showPreview));
    preview.setAttribute('aria-pressed',String(showPreview));
    status.textContent='';
    if(showPreview && field.value.trim()) format(result,field.value.trim());
    else result.textContent=showPreview?'写些内容，再来预览吧。':'';
    controls();
    if(focus) field.focus();
  }
  editor.addEventListener('click',()=>switchView(false,true));
  preview.addEventListener('click',()=>switchView(true));
  field.addEventListener('focus',()=>{markdown().catch(()=>{});},{once:true});
  // A native maxlength silently cuts the end of an overlong pasted formula.
  field.addEventListener('paste',event=>{
    const pasted=event.clipboardData?.getData('text/plain').replace(/\r\n?/g,'\n');
    const room=field.maxLength-field.value.length+field.selectionEnd-field.selectionStart;
    if(pasted && pasted.length>room){
      event.preventDefault();
      status.textContent='这段内容超出 '+(pasted.length-room)+' 个字符，未粘贴。请分段发送。';
    }
  });
  field.addEventListener('input',change);
  nickname.addEventListener('input',change);
  for(const button of tools) button.addEventListener('click',()=>{
    const {selectionStart:a,selectionEnd:b,value}=field;
    const kind=button.dataset.format;
    const [prefix,sample,suffix]={
      inline:['$','x^2','$'],
      block:['$$\n','\\int_0^1 x^2\\,dx=\\frac{1}{3}','\n$$'],
      bold:['**','加粗文字','**'], quote:['> ','引用内容',''],
      code:value.slice(a,b).includes('\n')?['```\n','代码','\n```']:['`','代码','`']
    }[kind];
    const standalone=kind==='block'||kind==='quote'||prefix.startsWith('```');
    const before=(standalone && a && value[a-1]!=='\n'?'\n\n':'')+prefix;
    const after=suffix+(standalone && b<value.length && value[b]!=='\n'?'\n\n':'');
    const selection=value.slice(a,b)||sample;
    const middle=kind==='quote'?selection.replaceAll('\n','\n> '):selection;
    const text=before+middle+after;
    if(value.length-(b-a)+text.length>field.maxLength){
      status.textContent='剩余字数不足，请先精简内容。';
      return;
    }
    field.setRangeText(text,a,b,'end');
    field.focus();
    field.setSelectionRange(a+before.length,a+before.length+middle.length);
    change();
  });

  function reply(item){
    if(busy) return;
    replyTo=item?.id??null;
    replying.hidden=!item;
    replying.querySelector('span').textContent=item?'回复 '+(item.name||'匿名访客')+' · #'+item.id:'';
    switchView(false,true);
    change();
    if(item) form.scrollIntoView({block:'center'});
  }
  cancel.addEventListener('click',()=>reply(null));
  function make(tag,cls,text){
    const el=document.createElement(tag);
    el.className=cls;
    if(text!=null) el.textContent=text;
    return el;
  }
  function render(data,append=false){
    const fragment=document.createDocumentFragment();
    const bodies=[];
    for(const item of data.items){
      const article=make('article','comment');
      article.id='comment-'+item.id;
      const header=make('header','comment-byline');
      const name=make('b','',item.name||'匿名访客');
      name.dir='auto';
      const stamp=make('time','',fmt.format(item.created)+' · #'+item.id);
      stamp.dateTime=new Date(item.created).toISOString();
      const respond=make('button','','回复');
      respond.type='button';
      respond.setAttribute('aria-label','回复 '+name.textContent+' 的评论 #'+item.id);
      respond.addEventListener('click',()=>reply(item));
      header.append(name,stamp,respond);
      article.append(header);
      if(item.replyTo){
        if(item.replyBody==null) article.append(make('small','quoted-comment','原评论已隐藏'));
        else {
          const ref=make('details','quoted-comment');
          const summary=make('summary','','回复 '+(item.replyName||'匿名访客')+' · #'+item.replyTo);
          const quoted=make('div','prose comment-content');
          ref.append(summary,quoted);
          ref.addEventListener('toggle',()=>{
            if(ref.open && !quoted.hasChildNodes()) format(quoted,item.replyBody);
          });
          article.append(ref);
        }
      }
      const body=make('div','prose comment-content');
      body.dir='auto';
      bodies.push([body,item.body]);
      article.append(body);
      fragment.append(article);
    }
    if(append) list.append(fragment);
    else list.replaceChildren(fragment);
    for(const [body,text] of bodies) format(body,text);
    next=data.next;
    more.hidden=!next;
    $('#discussion-total').textContent=data.total+' 条';
    note.textContent=data.total?'':'还没有评论，来聊聊这篇文章吧。';
  }
  async function load(append=false){
    const ticket=++sequence;
    more.disabled=refresh.disabled=true;
    const query=new URLSearchParams({post});
    if(append && next) query.set('before',String(next));
    try{
      const data=await api('discussions?'+query);
      if(ticket===sequence) render(data,append);
    }catch(error){
      if(ticket===sequence) note.textContent=error.message+' 可点击「刷新」重试。';
    }finally{
      if(ticket===sequence) more.disabled=refresh.disabled=false;
    }
  }
  refresh.addEventListener('click',()=>load());
  more.addEventListener('click',()=>load(true));
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy || !field.value.trim()) return;
    ++sequence;
    busy=more.disabled=refresh.disabled=true;
    request??=requestId();
    controls();
    status.textContent='';
    try{
      const data=await api('discussions',{
        post,replyTo,request,body:field.value.trim(),name:nickname.value.trim(),website:form.elements.website.value
      });
      render(data);
      field.value='';
      replyTo=null;
      replying.hidden=true;
      switchView(false);
      change();
      status.textContent=local?'已保存到本机预览。':'发表成功。';
    }catch(error){status.textContent=error.message+' 内容已保留。';}
    finally{busy=more.disabled=refresh.disabled=false; controls();}
  });
  change();
  load();
})();
