'use strict';
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const doc = document.documentElement;
  const mode = $('#mode');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const updateTheme = theme => {
    const next = theme === 'dark' ? '浅色' : '深色';
    if(doc.dataset.theme!==theme){
      // Update foreground and paper in the same frame, including links with hover transitions.
      doc.classList.add('switching-theme');
      requestAnimationFrame(()=>requestAnimationFrame(()=>doc.classList.remove('switching-theme')));
    }
    doc.dataset.theme = theme;
    mode.title = '切换到' + next + '模式';
    mode.setAttribute('aria-label', mode.title);
  };
  function syncTheme() {
    let saved;
    try { saved = localStorage.getItem('journal-theme'); } catch {}
    updateTheme(['light','dark'].includes(saved) ? saved : systemDark.matches ? 'dark' : 'light');
  }
  syncTheme();
  systemDark.addEventListener('change', syncTheme);
  mode.addEventListener('click', () => {
    updateTheme(doc.dataset.theme === 'light' ? 'dark' : 'light');
    try { localStorage.setItem('journal-theme', doc.dataset.theme); } catch {}
  });

  const menu = $('.menu');
  const nav = $('#site-nav');
  const dropdowns = $$('.bar details');
  const closeDrops = except => {
    for (const drop of dropdowns) if (drop !== except) drop.open=false;
  };
  const toggleMenu = open => {
    nav.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '收起导航' : '展开导航');
    closeDrops();
  };
  menu.addEventListener('click', event => {
    const open=!nav.classList.contains('expanded');
    toggleMenu(open);
    if (open && !event.detail) $('.nav-item',nav).focus();
  });
  matchMedia('(max-width: 980px)').addEventListener('change',()=>toggleMenu(false));
  for (const drop of dropdowns) {
    drop.addEventListener('toggle', () => {
      if (drop.open) closeDrops(drop);
    });
    drop.addEventListener('keydown', event => {
      const items = $$('a, button', drop);
      if (!drop.open || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const i = items.indexOf(document.activeElement);
      items[event.key==='ArrowUp' ? (i<=0 ? items.length-1 : i-1) : (i+1)%items.length]?.focus();
    });
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('.bar')) toggleMenu(false);
    else if (event.target.closest('.menu')) return;
    else if (event.target.closest('.tools') && nav.classList.contains('expanded')) toggleMenu(false);
    else closeDrops(event.target.closest('.drop'));
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.bar')) toggleMenu(false);
    else closeDrops(event.target.closest('.drop'));
  });
  const paint = hue => {
    doc.dataset.hue=hue;
    $$('[data-pick]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.pick===hue)));
  };
  const layout = name => {
    doc.dataset.layout=name;
    $$('[data-layout-choice]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.layoutChoice===name)));
    if(name==='sunset') $$('audio').forEach(player=>player.pause());
  };
  layout(doc.dataset.layout);
  paint(doc.dataset.hue || (doc.dataset.layout==='orbit'?'violet':'rose'));
  $$('[data-layout-choice]').forEach(button=>button.addEventListener('click',()=>{
    const choice=button.dataset.layoutChoice;
    layout(choice);
    try {
      localStorage.setItem('journal-layout',choice);
      if(!localStorage.getItem('journal-hue')) paint(choice==='orbit'?'violet':'rose');
    } catch {}
    closeDrops();
    $('.palette summary').focus();
    if(!document.querySelector('.orbit-front')) location.assign('/');
  }));
  $$('[data-pick]').forEach(button=>button.addEventListener('click',()=>{
    paint(button.dataset.pick);
    try { localStorage.setItem('journal-hue',button.dataset.pick); } catch {}
    closeDrops();
    $('.palette summary').focus();
  }));
  const since = $('[data-since]');
  if (since) {
    const today=Math.floor((Date.now()+8*3600000)/86400000);
    const days=today-Date.parse(since.dataset.since+'T00:00:00Z')/86400000;
    if(Number.isSafeInteger(days) && days>=0) {
      $('[data-age-label]').textContent='开博天数';
      since.textContent=days.toLocaleString('zh-CN')+' 天';
      since.title='首篇文章发表于 '+since.dataset.since;
    }
  }
  for (const dialog of $$('dialog')) {
    $('[data-close]',dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog && (dialog.id === 'viewer' || !inside(dialog,event))) dialog.close();
    });
  }
  function inside(el, event) {
    const box = el.getBoundingClientRect();
    return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
  }

  // Fetch published posts only when a reader opens search.
  const finder = $('#finder');
  const query = $('#query');
  const status = $('.find-status');
  const results = $('#results');
  let posts, inFlight;
  const fold = text => text.toLocaleLowerCase('zh-CN');
  const make = (tag, text) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  };
  function mark(el, text, keywords) {
    if (!keywords.length) { el.textContent = text; return; }
    let start = 0;
    const normalized = fold(text);
    while (start < text.length) {
      let index = -1, length = 0;
      for (const k of keywords) {
        const point = normalized.indexOf(k, start);
        if (point >= 0 && (index === -1 || point < index)) { index = point; length = k.length; }
      }
      if (index === -1) { el.append(text.slice(start)); break; }
      el.append(text.slice(start, index), make('mark', text.slice(index, index + length)));
      start = index + length;
    }
  }
  function renderResults() {
    if (!posts) return;
    const keywords = fold(query.value.trim()).split(/\s+/).filter(Boolean);
    const matches = keywords.length ? posts.filter(p => keywords.every(k => p.key.includes(k)))
      .sort((a, b) => score(b,keywords) - score(a,keywords)) : posts.slice(0, 5);
    results.replaceChildren();
    status.textContent = !keywords.length ? '最近的文章' : matches.length ? '找到 ' + matches.length + ' 篇文章' : '没有找到相关文章，试试「感知机」「上海」或「TeX」。';
    for (const p of matches) {
      const a = make('a');
      a.href = p.url;
      a.className = 'hit';
      const title = make('b');
      mark(title, p.title, keywords);
      let summary = p.description;
      if (keywords.length && !keywords.some(k => fold(summary).includes(k))) {
        const found = keywords.map(k => fold(p.content).indexOf(k)).filter(i => i >= 0);
        if (found.length) {
          const from = Math.max(0, Math.min(...found) - 23);
          summary = (from > 0 ? '…' : '') + p.content.slice(from, from + 82) + (from + 82 < p.content.length ? '…' : '');
        }
      }
      const excerpt = make('p');
      mark(excerpt, summary, keywords);
      a.append(make('time', p.date), title, excerpt);
      results.append(a);
    }
    results.scrollTop = 0;
  }
  function score(post, keywords) {
    return keywords.reduce((sum,k) => sum + (fold(post.title).includes(k) ? 5 : fold(post.description).includes(k) ? 2 : 0), 0);
  }
  async function search() {
    toggleMenu(false);
    if (!finder.open) finder.showModal();
    query.focus();
    query.select();
    if (!posts) {
      status.textContent = '正在读取文章…';
      try {
        inFlight ??= fetch('/search.json').then(response => {
          if (!response.ok) throw new Error('Index unavailable');
          return response.json();
        });
        const data = await inFlight;
        posts = data.map(p => ({ ...p, key: fold([p.title,p.category,...p.tags,p.subject,p.series,p.description,p.content,p.date].join(' ')) }));
      } catch {
        status.textContent = '暂时无法读取文章。可以查看归档，或稍后再试。';
        inFlight = null;
        return;
      }
    }
    renderResults();
  }
  $$('[data-search]').forEach(el => el.addEventListener('click', search));
  query.addEventListener('input', renderResults);
  $('.field').addEventListener('submit', event => {
    event.preventDefault();
    if (query.value.trim()) $('.hit')?.click();
  });
  finder.addEventListener('keydown', event => {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key) || event.isComposing) return;
    const choices = [query, ...$$('.hit')];
    const pos = choices.indexOf(document.activeElement);
    if (pos < 0) return;
    event.preventDefault();
    choices[(pos + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length].focus();
  });
  document.addEventListener('keydown', event => {
    if (event.isComposing || $('dialog[open]')) return;
    const opened = $('.bar details[open]');
    if (event.key==='Escape' && opened) {
      closeDrops();
      $('summary',opened).focus();
      return;
    }
    if (event.key === 'Escape' && nav.classList.contains('expanded')) {
      toggleMenu(false); menu.focus();
    }
    if (event.target.closest('input,textarea,select,[contenteditable]')) return;
    if ((event.key === '/' && !event.ctrlKey && !event.metaKey) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='k')) {
      event.preventDefault();
      search();
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      for (const d of $$('dialog[open]')) d.close();
      toggleMenu(false);
      syncTheme();
    }
  });

  // Avoid navigation away from the article when opening a diagram.
  const viewer = $('#viewer');
  if (viewer) {
    const figures = $$('[data-view], #article-body img:not(a img)');
    const preview = $('img', viewer);
    const caption = $('figcaption', viewer);
    let cursor = 0;
    const show = position => {
      cursor = (position + figures.length) % figures.length;
      const current = figures[cursor];
      const img = current.tagName === 'IMG' ? current : $('img',current);
      preview.src = current.href || img.src;
      preview.alt = img.alt;
      caption.textContent = (cursor + 1) + ' / ' + figures.length + '　' + img.alt;
      if (!viewer.open) viewer.showModal();
    };
    figures.forEach((el, i) => {
      if (el.tagName === 'IMG') {
        el.tabIndex = 0;
        el.setAttribute('role','button');
        el.setAttribute('aria-label','放大查看' + el.alt);
        el.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault(); show(i);
          }
        });
      }
      el.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault(); show(i);
      });
    });
    $$('[data-step]',viewer).forEach(button => {
      button.hidden = figures.length <= 1;
      button.addEventListener('click', () => show(cursor + Number(button.dataset.step)));
    });
    viewer.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') show(cursor + 1);
      if (e.key === 'ArrowLeft') show(cursor - 1);
    });
    let start;
    viewer.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
    viewer.addEventListener('touchend', e => {
      if (!start || !e.changedTouches.length || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx)>60 && Math.abs(dx) > 1.5*Math.abs(dy)) show(cursor - Math.sign(dx));
      start = null;
    }, {passive:true});
    preview.addEventListener('click', () => viewer.close());
    viewer.addEventListener('close', () => preview.removeAttribute('src'));
  }

  async function copy(text, label) {
    const initial = label.textContent;
    try {
      await navigator.clipboard.writeText(text);
      label.textContent = '已复制';
    } catch {
      label.textContent = '请手动复制';
    }
    window.setTimeout(() => { label.textContent = initial; }, 1700);
  }
  $$('.copy-code').forEach(button => button.addEventListener('click', () => {
    copy($('pre code',button.closest('.code-block')).textContent,button);
  }));
  $('#copy-url')?.addEventListener('click', () => copy($('link[rel="canonical"]').href, $('#copy-url span')));
  const copyCard = $('#copy-card');
  copyCard?.addEventListener('click', () => copy($('#blog-card').textContent.trim(), $('span',copyCard)));

  const bar = $('#reading-progress');
  const discussion = $('#discussion');
  const toTop = $('.to-top');
  const outline = $$('.outline a').map(link => ({ link, node:document.getElementById(decodeURIComponent(link.hash.slice(1))) })).filter(s => s.node);
  let pending = false;
  function onScroll() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      toTop.hidden = window.scrollY < 600;
      if (bar) {
        const end = discussion ? discussion.getBoundingClientRect().top + window.scrollY : doc.scrollHeight;
        const total = Math.max(1, end - window.innerHeight);
        bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, window.scrollY / total)) + ')';
        const active = outline.filter(e => e.node.getBoundingClientRect().top < 140).at(-1);
        for (const item of outline) {
          if (active === item) item.link.setAttribute('aria-current', 'location');
          else item.link.removeAttribute('aria-current');
        }
      }
      pending = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
