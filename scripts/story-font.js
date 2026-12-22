'use strict';

const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { parseFragment } = require('parse5');
const subsetFont = require('subset-font');

// Keep the full CJK fonts outside public/. Reuse the subsets during local previews.
const fonts = new Map();
const cjk = /[\u3000-\u9fff\uf900-\ufaff\ufe10-\ufe4f\uff00-\uffef\u{20000}-\u{323af}]/gu;
// Extract visible heading text, including nested links and HTML entities, without
// putting all the article body text or markup into the downloadable font.
function headings(html) {
  const text = node => node.value || (node.childNodes || []).map(text).join('');
  return Array.from((html || '').matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi),
    match => text(parseFragment(match[2])));
}

async function prepare(key, weight, texts) {
  const chars = [...new Set(texts.join('').match(cjk))].sort().join('');
  if (!chars) return fonts.delete(key);
  if (fonts.get(key)?.chars !== chars) {
    const source = await readFile(path.join(hexo.base_dir, 'tools', 'fonts', 'story-sc-' + weight + '.woff2'));
    const data = await subsetFont(source, chars, {targetFormat:'woff2', preserveNameIds:[0,13,14]});
    const version = createHash('sha256').update(data).digest('hex').slice(0,12);
    fonts.set(key, {chars, weight, path:'assets/story-sc-' + weight + '-' + version + '.woff2', data});
  }
}

hexo.extend.generator.register('story-font', async locals => {
  const posts = locals.posts.sort('-date').toArray();
  const titles = posts.flatMap(post => [post.title, post.topic]);
  titles.push(...hexo.theme.config.projects.map(project => project.title));
  const story = hexo.extend.helper.get('home_story');
  const captions = ['最新文章', '使用教程', '查看全部篇文章'];
  for (const post of posts.slice(0,4)) {
    const card = story(post);
    captions.push(card.description, card.action, card.section);
  }
  const articleTitles = [...titles, '文章讨论文章目录本篇目录本节目录继续阅读导读',
    ...posts.flatMap(post => [post.series, ...headings(post.content)])];
  await prepare('titles', 700, titles);
  await prepare('articles', 700, articleTitles);
  await prepare('captions', 400, captions);
  return [...fonts.values()].map(({path, data}) => ({path, data}));
});
hexo.extend.helper.register('story_fonts', (home, post) =>
  [fonts.get(post ? 'articles' : 'titles'), home && fonts.get('captions')].filter(Boolean));
