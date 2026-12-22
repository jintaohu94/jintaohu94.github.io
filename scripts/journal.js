'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { parseFragment, serialize } = require('parse5');

// A cached stylesheet or script must always match its page after a Pages release.
const versions = new Map();
hexo.extend.filter.register('before_generate', () => versions.clear());
hexo.extend.filter.register('after_render:html', html => html.replace(
  /(<(?:link rel="stylesheet" href|script defer src)="\/assets\/)([\w-]+\.(?:css|js))"/g,
  (_, prefix, file) => {
    if (!versions.has(file)) {
      const bytes = fs.readFileSync(path.join(hexo.theme_dir, 'source', 'assets', file));
      versions.set(file, createHash('sha256').update(bytes).digest('hex').slice(0, 12));
    }
    return prefix + file + '?v=' + versions.get(file) + '"';
  }
));

const xml = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
})[c]);
const clean = url => '/' + String(url || '').replace(/^\/+/, '').replace(/index\.html$/, '');
const siteURL = hexo.config.url.replace(/\/$/, '');
// Canonical, feed and sitemap URLs should match the browser's encoded path.
const absolute = url => new URL(clean(url), siteURL).href;
const label = (kind, key) => hexo.theme.config[kind]?.[key] || key;
const category = p => p.categories?.toArray?.()[0];
const tagNames = p => p.tags.toArray().map(tag => label('tags', tag.name));
const plainText = html => {
  const skip = new Set(['style','script','svg','math','annotation','button','pre','noscript']);
  const visit = n => n.nodeName === '#text' ? n.value :
    skip.has(n.tagName) || n.attrs?.some(a => a.name === 'class' && /(^| )(katex|code-tools)( |$)/.test(a.value))
      ? '' : (n.childNodes || []).map(visit).join(' ');
  return visit(parseFragment(html || '')).replace(/\s+/g,' ').trim();
};
const getSummary = post => post.description || plainText(post.excerpt || post.content).slice(0, 106);
const dateStamp = post => post.date.format('YYYY-MM-DD');
const helper = (name, fn) => hexo.extend.helper.register(name, fn);
helper('local_url', clean);
helper('site_url', absolute);
// A KaTeX expression contains MathML, its TeX annotation and the visible HTML.
// Give the outline just the annotation, preserving the original heading IDs.
helper('outline_source', html => String(html).replace(/<h([1-6])\b[^>]*>[\s\S]*?<\/h\1>/gi, heading => {
  if (!heading.includes('class="katex"')) return heading;
  const fragment = parseFragment(heading);
  const simplify = node => {
    if (node.attrs?.some(attr => attr.name === 'class' && attr.value === 'katex')) {
      const math = node.childNodes.find(child => child.attrs?.some(attr => attr.value === 'katex-mathml'));
      if (math) node.childNodes = [math];
    }
    if (node.tagName === 'semantics') {
      const tex = node.childNodes.find(child => child.tagName === 'annotation');
      if (tex) node.childNodes = [tex];
    }
    node.childNodes?.forEach(simplify);
  };
  simplify(fragment);
  return serialize(fragment);
}));
helper('cat_label', value => label('categories', value));
helper('tag_label', value => label('tags', value));
helper('cat_of', category);
helper('intro', getSummary);
// Project posts open the tool from the home page. The post keeps its own permalink.
helper('home_story', post => {
  const project = hexo.theme.config.projects?.find(item => item.post && item.post === post.slug);
  return {
    section: post.series || label('categories', category(post)?.name) || '最新文章',
    title: project?.title || [post.title, post.topic].filter(Boolean).join(' · '),
    href: project?.url || clean(post.path),
    description: project?.description || getSummary(post),
    action: project ? (project.sample_label || '打开项目') : '阅读全文',
    guide: project ? clean(post.path) : null
  };
});
helper('date_stamp', dateStamp);
const recordings = JSON.parse(fs.readFileSync(path.join(hexo.base_dir,'themes/jiangpan/voices.json'),'utf8'));
helper('voice_notes', posts => {
  const bySlug = new Map(posts.toArray().map(p => [p.slug,p]));
  return recordings.filter(note => bySlug.has(note.slug)).map(note => ({
    ...note, post:bySlug.get(note.slug)
  }));
});
helper('journal_stats', posts => {
  const entries = posts.toArray();
  const dates = entries.map(p => dateStamp(p)).sort();
  const count = entries.reduce((sum, p) => sum +
    (plainText(p.content).match(/[\p{Script=Han}]|[a-zA-Z0-9_]+/gu) || []).length, 0);
  return { words: count.toLocaleString('zh-CN'), first: dates[0], latest: dates.at(-1) };
});
helper('cover_small', src => {
  if (!src) return '/assets/covers/books.svg';
  const small = src.replace(/\.webp$/, '-sm.webp');
  return small !== src && fs.existsSync(path.join(hexo.source_dir, small)) ? small : src;
});
// A subject turns a series into an ordered course. Keep old bookmarks for
// configured series and distinguish courses with the same name in two subjects.
const keyOf = parts => createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0,12);
const seriesInfo = post => {
  const name = String(post.series).trim();
  const subject = String(post.subject || '').trim();
  const config = hexo.theme.config.series || {};
  const preset = Object.hasOwn(config,name) ? config[name] : null;
  const info = subject === (preset?.subject || '') ? preset : null;
  const id = info?.id || (subject || preset ? 'course-' + keyOf([subject,name]) : name);
  return {name, subject, id, subjectId:subject ? 'subject-' + keyOf(subject) : '',
    numbered:info?.numbered !== false, icon:info?.icon || 'book', summary:info?.summary || ''};
};
helper('series_info', seriesInfo);
// Search and feeds use the full title. The course heading already identifies the language.
helper('lesson_title', post => String(post.title)
  .replace(/^Lesson\s+\d+\s+/i,'')
  .replace(/（(MATLAB|Python)）$/, (suffix, language) =>
    post.series?.includes(language+' 编程与实验') ? '' : suffix));
helper('series_list', posts => {
  const groups = new Map();
  for (const entry of posts.sort('date').toArray()) {
    if (!entry.series) continue;
    const info = seriesInfo(entry);
    if (!groups.has(info.id)) groups.set(info.id, {...info,entries:[]});
    groups.get(info.id).entries.push(entry);
  }
  const rank = post => Number(post.lesson)>0 ? Number(post.lesson) : Infinity;
  for (const group of groups.values()) {
    // Stable sort keeps dates as a tie-breaker and appends unnumbered notes.
    if (group.subject) group.entries.sort((a,b)=>rank(a)-rank(b));
  }
  const order = Object.values(hexo.theme.config.series || {}).map(s=>s.id);
  const position = group => order.includes(group.id) ? order.indexOf(group.id) : order.length;
  return [...groups.values()].sort((a,b)=>position(a)-position(b));
});
helper('page_heading', page => {
  let title = page.title;
  if (page.category) title = label('categories', page.category);
  if (page.tag) title = label('tags', page.tag);
  if (page.archive) title = page.year ? page.year + ' 年' + (page.month ? ' ' + page.month + ' 月' : '') + '归档' : '文章归档';
  if (page.current > 1) title = (title || '文章') + ' · 第 ' + page.current + ' 页';
  return title || '';
});
helper('estimated_time', post => {
  const text = (post._content || post.content || '').replace(/!\[.*?\]\(.*?\)/g, '');
  const words = text.match(/[\p{Script=Han}]|[a-zA-Z0-9_]+/gu) || [];
  return Math.max(1, Math.ceil(words.length / 320));
});
helper('album', post => {
  const images = [];
  function inspect(node) {
    if (node.tagName === 'img') {
      const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
      images.push({ src: attrs.src, alt: attrs.alt, width: attrs.width, height: attrs.height });
    }
    for (const n of (node.childNodes || [])) inspect(n);
  }
  inspect(parseFragment(post.content || ''));
  return images;
});

// No third-party requests are needed to read posts or search them.
hexo.extend.generator.register('reading-tools', locals => {
  const list = locals.posts.sort('-date').toArray();
  const entries = list.map(post => ({
    title: [post.title, post.topic].filter(Boolean).join(' · '), url: clean(post.path), date: dateStamp(post),
    category: label('categories',category(post)?.name), tags: tagNames(post),
    series: post.series || '', subject: post.subject || '', description: getSummary(post), content: plainText(post.content)
  }));
  const latest = list.reduce((time, post) => Math.max(time, post.updated.valueOf()), 0);
  const items = list.map(post => '<entry><title>' + xml(post.title) + '</title><link href="' +
    xml(absolute(post.path)) + '"/><id>' + xml(absolute(post.path)) + '</id><published>' +
    post.date.toISOString() + '</published><updated>' + post.updated.toISOString() +
    '</updated><summary>' + xml(getSummary(post)) + '</summary></entry>').join('\n');
  const atom = '<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="zh-CN">' +
    '<title>' + xml(hexo.config.title) + '</title><subtitle>' + xml(hexo.config.description) + '</subtitle>' +
    '<link href="' + siteURL + '/atom.xml" rel="self"/><link href="' + siteURL + '/"/><id>' + siteURL +
    '/</id><updated>' + new Date(latest).toISOString() + '</updated><author><name>' + xml(hexo.config.author) +
    '</name></author>\n' + items + '\n</feed>\n';
  const paths = new Set(['/', ...list.map(post => clean(post.path)), ...locals.pages.toArray()
    .map(page => clean(page.path)).filter(url => url !== '/404.html')]);
  for (const tax of [...locals.categories.toArray(), ...locals.tags.toArray()]) paths.add(clean(tax.path));
  for (const entry of entries) {
    const [year, month] = entry.date.split('-');
    paths.add('/archives/' + year + '/');
    paths.add('/archives/' + year + '/' + month + '/');
  }
  paths.add('/archives/');
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    [...paths].sort().map(url => '<url><loc>' + xml(absolute(url)) + '</loc></url>').join('\n') + '\n</urlset>\n';
  return [
    { path: 'search.json', data: JSON.stringify(entries) },
    { path: 'atom.xml', data: atom },
    { path: 'sitemap.xml', data: sitemap },
    { path: 'robots.txt', data: 'User-agent: *\nAllow: /\nSitemap: ' + siteURL + '/sitemap.xml\n' }
  ];
});

// Serve the locked browser builds from the blog. Only the discussion editor
// and non-empty threads request this bundle, never the article's initial render.
const discussionLibraries = [
  require.resolve('markdown-it/browser'),
  path.join(path.dirname(require.resolve('katex')), 'katex.min.js'),
  path.join(path.dirname(require.resolve('@mdit/plugin-katex')), 'cdn.umd.js')
];
const discussionJS = discussionLibraries.map(file => fs.readFileSync(file, 'utf8')
  .replace(/^\/\/# sourceMappingURL=.*$/gm, '')).join('\n;\n');
const discussionPath = 'assets/markdown/discussion-' +
  createHash('sha256').update(discussionJS).digest('hex').slice(0,12) + '.js';
helper('discussion_script', () => '/' + discussionPath);
hexo.extend.generator.register('discussion-markdown', () => {
  const notices = ['markdown-it','entities','linkify-it','mdurl','punycode.js','uc.micro',
    '@mdit/plugin-katex','@mdit/plugin-tex','@mdit/helper','katex'].map(name => {
    const dir=path.join(hexo.base_dir,'node_modules',name);
    const file=fs.readdirSync(dir).find(f=>/^LICENSE(?:-MIT)?(?:\.txt)?$/i.test(f));
    return name+'\n'+fs.readFileSync(path.join(dir,file),'utf8');
  });
  return [
    {path:discussionPath, data:discussionJS},
    {path:'assets/markdown/LICENSE.txt', data:notices.join('\n\n')}
  ];
});

hexo.extend.generator.register('math-fonts', () => {
  const dist = path.dirname(require.resolve('katex'));
  const css = fs.readFileSync(path.join(dist,'katex.min.css'), 'utf8')
    .replace(/,url\(fonts\/[^)]*\.woff\) format\([^)]+\)/g, '')
    .replace(/,url\(fonts\/[^)]*\.ttf\) format\([^)]+\)/g, '');
  const fonts = fs.readdirSync(path.join(dist,'fonts')).filter(f => f.endsWith('.woff2'));
  return [
    { path:'assets/katex/katex.min.css', data: css },
    { path:'assets/katex/LICENSE.txt', data: fs.readFileSync(path.join(dist,'..','LICENSE'),'utf8') },
    ...fonts.map(file => ({path:'assets/katex/fonts/' + file, data: () => fs.createReadStream(path.join(dist,'fonts',file))}))
  ];
});
