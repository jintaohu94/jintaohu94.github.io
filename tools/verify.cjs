'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { parse } = require('parse5');
const { XMLValidator, XMLParser } = require('fast-xml-parser');
const legacy = require('./legacy-paths.json');
const legacyAnchors = require('./legacy-anchors.json');
const base = 'https://jintaohu94.github.io';
const root = path.join(__dirname, '..', 'public');
// OneDrive can mark synced files as reparse points. Directory entries alone
// can misclassify them as links. lstat identifies the file without following links.
const files = new Set();
function collect(folder) {
  for (const name of fs.readdirSync(folder)) {
    const file=path.join(folder,name);
    const info=fs.lstatSync(file);
    if (info.isDirectory()) collect(file);
    else if (info.isFile()) files.add(path.relative(root,file).replaceAll('\\','/'));
    else throw new Error('Unsupported link or file in public output: '+name);
  }
}
collect(root);
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const errors = [];
const assert = (ok, message) => { if (!ok) errors.push(message); };
const ids = new Map();
const references = [];
const posts = new Set();
const atlas = 'brain-atlas/index.html';
const community = ['projects/index.html','friends/index.html','guestbook/index.html'];
const siteNames = new Set();
const interactionOrigins = new Set();
const html = [...files].filter(f=>f.endsWith('.html'));
const secret = /(?:client[_-]secret["']?\s*[:=]\s*["']?[a-z0-9-]{12,}|gh[pousr]_[a-z0-9]{30,}|github_pat_[\w]{30,}|-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----)/i;
const unwanted = /(?:yoursite\.com|jintaohu94-star\.github\.io|github\.com\/jintaohu94-star\b|johnhu94\.github\.io|github\.com\/johnhu94(?:\/|["'])|(?:i|s2)\.loli\.net|_drafts\/|\.deploy_git| - 副本|[A-Z]:\\Users\\)/i;
const asFile = pathname => decodeURIComponent(pathname).replace(/^\//, '').replace(/\/$/, '/index.html') || 'index.html';
const asUrl = file => new URL('/'+file.replace(/index\.html$/,''), base).href;
let imageCount=0, mathCount=0, codeCount=0;
function checkReference(file, raw, asset = false) {
  if (!raw || raw.startsWith('data:') || raw.startsWith('mailto:')) return;
  let address;
  try { address = new URL(raw, asUrl(file)); }
  catch { errors.push('Invalid URL in '+file); return; }
  assert(['https:','http:'].includes(address.protocol), 'Unexpected protocol in '+file);
  if (address.origin !== base) {
    assert(!asset, 'External asset in '+file+': '+address.hostname);
    return;
  }
  const dest = asFile(address.pathname);
  references.push({file, dest, hash:decodeURIComponent(address.hash.slice(1))});
}
for (const file of [...legacy, ...community, atlas, '404.html', 'photos/index.html', 'search.json','robots.txt','sitemap.xml','atom.xml']) {
  assert(files.has(file), 'Missing route: '+file);
}
for (const file of files) {
  assert(!/(^|\/)(?:_drafts|node_modules|\.git|\.env|\.deploy_git|\.wrangler)(?:$|\/)|\.(?:bundle|md|map|pem|key|sqlite(?:-wal|-shm)?|db|mjs|cjs)$/i.test(file), 'Private file in output: '+file);
  assert(fs.statSync(path.join(root,file)).size>0, 'Empty output: '+file);
  if (!/\.(?:html|json|js|css|xml|txt|svg)$/i.test(file)) continue;
  const text = read(file);
  assert(!secret.test(text), 'Credential pattern found in '+file);
  assert(!unwanted.test(text), 'Legacy link or local path in '+file);
  if(file.endsWith('.css')) {
    for (const m of text.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/g)) checkReference(file,m[1],true);
  }
  if (!file.endsWith('.html')) continue;
  const nodes = [];
  const walk = node => {
    if (node.tagName) nodes.push({tag:node.tagName, a:Object.fromEntries(node.attrs.map(a=>[a.name,a.value])),node});
    node.childNodes?.forEach(walk);
  };
  walk(parse(text));
  const withTag = tag => nodes.filter(el=>el.tag===tag);
  const interactionOrigin = withTag('html')[0]?.a['data-interactions'] || '';
  if(file===atlas){
    // The standalone viewer has its own UI and loads only local scripts, in dependency order.
    const scripts=['three.min','atlas-data','atlas-volume','detail-data','surface','app'];
    assert(!interactionOrigin && withTag('script').map(s=>s.a.src).join(',')===
      scripts.map(name=>'assets/'+name+'.js').join(','), 'Unexpected atlas dependencies');
    assert(withTag('link').some(l=>l.a.rel==='stylesheet' && l.a.href==='assets/app.css') &&
      ['stage','levels','search','learn','info'].every(id=>nodes.some(el=>el.a.id===id)),
      'Incomplete atlas interface');
    assert(withTag('a').some(a=>a.a.href==='assets/LICENSE-three.txt') &&
      text.includes('Louis Collins') && text.includes('atlas.brainnetome.org/download.html'),
      'Missing atlas attribution');
  } else {
    interactionOrigins.add(interactionOrigin);
    assert(/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(interactionOrigin),
      'Expected an HTTPS interaction origin: '+file);
    assert(withTag('script').some(s=>/^\/assets\/interaction\.js\?v=[a-f0-9]{12}$/.test(s.a.src)),
      'Missing versioned interaction script: '+file);
    if(file!=='404.html'){
      const actions=withTag('div').find(el=>el.a.class?.split(/\s+/).includes('visitor-actions'));
      assert(actions && !actions.a.class.includes('only-js') && text.includes('id="like-total"') &&
        text.includes('id="view-total"') && withTag('button').some(el=>el.a.class==='counts-retry'),
        'Missing visible footer counts or retry button: '+file);
    }
  }
  const name=withTag('meta').find(el=>el.a.property==='og:site_name')?.a.content;
  siteNames.add(name);
  const title=withTag('title')[0]?.node.childNodes[0]?.value;
  assert(name && title?.endsWith(name),'Site title missing or inconsistent: '+file);
  if(file==='index.html'){
    for(const weight of [400,700]){
      const font = text.match(new RegExp('/(assets/story-sc-'+weight+'-[a-f0-9]{12}\\.woff2)'))?.[1];
      assert(font && files.has(font), 'Missing generated home font for weight '+weight);
    }
    const heading=withTag('h1').find(el=>el.a.id==='blog-name');
    assert(heading?.node.childNodes[0]?.value===name,'Missing or incorrect home masthead');
    assert(withTag('audio').length===3 && withTag('audio').every(el=>el.a.src?.startsWith('/assets/voice-') && el.a.preload==='none'), 'Missing or preloaded voice notes');
    assert(withTag('button').filter(el=>el.a['data-layout-choice']).length===2,'Missing home layout controls');
    const signals=withTag('button').map(el=>el.a['data-signal']).filter(Boolean);
    assert(signals.join(',')==='cell,mesh,wave' && withTag('script').some(s=>/^\/assets\/orbit\.js\?v=[a-f0-9]{12}$/.test(s.a.src)),
      'Missing controls or versioned script for the interactive illustration');
    for(const dest of community) assert(withTag('a').some(el=>el.a.href==='/'+dest.replace(/index\.html$/,'')), 'Missing home link: '+dest);
  }
  if(file==='projects/index.html'){
    assert(withTag('a').some(el=>el.a.href==='/brain-atlas/'), 'Missing project link to atlas');
  }
  if(file==='guestbook/index.html'){
    const form=withTag('form').find(el=>el.a.class?.includes('message-box'));
    assert(form?.a.action==='/api/messages' && form.a.method==='post' && !form.a.target &&
      withTag('textarea').some(el=>el.a.name==='body' && el.a.maxlength==='300') &&
      withTag('input').some(el=>el.a.id==='nickname' && el.a.required===undefined) &&
      !text.includes('/issues/new'),'Missing anonymous guestbook');
    for(const id of ['letter-template','thread-template','reply-template']){
      assert(withTag('template').some(el=>el.a.id===id),'Missing guestbook template: '+id);
    }
  }
  const anchors = new Set();
  for (const {tag,a} of nodes) {
    if(a.id) {
      assert(!anchors.has(a.id), 'Duplicate id in '+file+': '+a.id);
      anchors.add(a.id);
    }
    if(a.href) checkReference(file,a.href,tag==='link' && ['stylesheet','icon','preload','apple-touch-icon'].includes(a.rel));
    if(a.src) checkReference(file,a.src,true);
    if(a.srcset) for(const src of a.srcset.split(',')) checkReference(file,src.trim().split(/\s+/)[0],true);
    if(tag==='img' && a.src) {
      assert(a.alt!==undefined, 'Missing alt on '+file);
      if(/^\/images\/[^/]+\//.test(a.src) && a.loading==='lazy' && text.includes('id="article-body"')) imageCount++;
    }
    if(tag==='math') mathCount++;
    if(tag==='pre') codeCount++;
    if(a.class?.split(/\s+/).includes('katex-error')) errors.push('Broken TeX: '+file);
    if(a.property==='og:image') checkReference(file,a.content,true);
    if(a.property==='og:url') assert(a.content===asUrl(file),'Wrong sharing URL: '+file);
  }
  ids.set(file,anchors);
  const canonical = withTag('link').find(el=>el.a.rel==='canonical')?.a.href;
  if(file!=='404.html') assert(canonical===asUrl(file),'Wrong canonical URL: '+file);
  assert(withTag('h1').length===1 && withTag('main').length===1,'Expected one h1 and main: '+file);
  assert(withTag('meta').some(el=>el.a.name==='description' && el.a.content), 'Description missing: '+file);
  assert(!text.includes('katex-error') && !text.includes('undefined/'), 'Rendering error: '+file);
  if(anchors.has('article-body')) {
    posts.add(file);
    const storyFont=text.match(/\/(assets\/story-sc-700-[a-f0-9]{12}\.woff2)/)?.[1];
    assert(storyFont && files.has(storyFont), 'Missing article heading font: '+file);
    const panel=withTag('section').find(el=>el.a.id==='discussion');
    const form=withTag('form').find(el=>el.a.id==='comment-form');
    assert(panel && withTag('a').some(el=>el.a.href==='#discussion') &&
      form?.a.action==='/api/discussions' && form.a.method==='post' &&
      withTag('textarea').some(el=>el.a.id==='comment-text' && el.a.maxlength==='2000') &&
      withTag('input').some(el=>el.a.id==='comment-name' && el.a.required===undefined) &&
      anchors.has('comment-preview') && anchors.has('discussion-list'),
      'Missing anonymous article discussion: '+file);
    const lib=panel?.a['data-renderer'];
    assert(/^\/assets\/markdown\/discussion-[a-f0-9]{12}\.js$/.test(lib) &&
      files.has('assets/markdown/LICENSE.txt') &&
      withTag('link').some(el=>el.a.href==='/assets/katex/katex.min.css') &&
      withTag('script').some(el=>/^\/assets\/discussion\.js\?v=[a-f0-9]{12}$/.test(el.a.src)),
      'Missing discussion assets: '+file);
    if(lib) checkReference(file,lib,true);
  }
}
for (const [file, anchors] of Object.entries(legacyAnchors)) {
  for (const id of anchors) assert(ids.get(file)?.has(id), 'Missing legacy bookmark: '+file+'#'+id);
}
assert(siteNames.size===1,'Mixed site names across pages');
assert(interactionOrigins.size===1,'Mixed interaction services across pages');
const graph = new Map();
for(const {file,dest,hash} of references){
  assert(files.has(dest), 'Missing local target: '+file+' -> '+dest);
  if (hash && ids.has(dest)) assert(ids.get(dest).has(hash), 'Broken fragment: '+file+' -> '+dest+'#'+hash);
  if (!graph.has(file)) graph.set(file, new Set());
  if (ids.has(dest)) graph.get(file).add(dest);
}
const reached=new Set(['index.html']);
for (const file of reached) for(const dest of graph.get(file)||[]) reached.add(dest);
for (const file of html) if(file!=='404.html') assert(reached.has(file), 'Unreachable page: '+file);
const search=JSON.parse(read('search.json'));
assert(search.length===posts.size && new Set(search.map(p=>p.url)).size===posts.size,'Search index post count mismatch');
for (const entry of search) {
  assert(posts.has(asFile(entry.url)) && entry.title && entry.content, 'Invalid search item: '+entry.url);
}
assert(read('robots.txt').includes(base+'/sitemap.xml'),'Wrong sitemap reference in robots.txt');
const parser = new XMLParser({ignoreAttributes:false});
for(const file of ['atom.xml','sitemap.xml']){
  const raw=read(file);
  assert(XMLValidator.validate(raw)===true, 'Invalid XML in '+file);
  const doc=parser.parse(raw);
  const urls=file==='atom.xml' ? [].concat(doc.feed.entry || []).map(e=>e.link['@_href']) : [].concat(doc.urlset.url || []).map(e=>e.loc);
  if(file==='atom.xml') {
    assert(urls.length===posts.size,'Feed count mismatch');
    assert(siteNames.has(doc.feed.title),'Inconsistent blog name in Atom');
  } else {
    for(const dest of [...community,atlas]) assert(urls.includes(asUrl(dest)),'Missing site map entry: '+dest);
  }
  for(const post of posts) assert(urls.includes(asUrl(post)),'Missing in '+file+': '+post);
  for(const url of urls) assert(url?.startsWith(base+'/')&&files.has(asFile(new URL(url).pathname)), 'Bad URL in '+file+': '+url);
}
if(errors.length){
  console.error([...new Set(errors)].join('\n'));
  process.exitCode=1;
} else {
  console.log('Checked '+html.length+' pages, '+legacy.length+' legacy URLs, '+posts.size+' published articles, '+references.length+' local references.');
  console.log('Verified '+Object.values(legacyAnchors).flat().length+' legacy bookmarks.');
  console.log('Verified anonymous Markdown discussions on '+posts.size+' articles.');
  console.log('Found '+imageCount+' article images, '+mathCount+' formulas, '+codeCount+' code blocks. Search, sitemap and Atom feed agree.');
}
