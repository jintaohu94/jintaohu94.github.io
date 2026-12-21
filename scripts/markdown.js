'use strict';

const MarkdownIt = require('markdown-it');
const { katex } = require('@mdit/plugin-katex');
const hljs = require('highlight.js');
const { imageSize } = require('image-size');
const { slugize, stripHTML } = require('hexo-util');
const fs = require('node:fs');
const path = require('node:path');

// Keep the renderer and the matching KaTeX fonts in the same locked installation.
const md = new MarkdownIt({ html: true, linkify: false, typographer: false })
  .use(require('markdown-it-deflist'))
  .use(require('markdown-it-footnote'))
  .use(katex, { throwOnError: true, trust: false, strict: 'warn', output: 'htmlAndMathml' });

md.renderer.rules.fence = (tokens, i) => {
  const token = tokens[i];
  const lang = token.info.trim().split(/\s+/)[0].toLowerCase();
  const language = hljs.getLanguage(lang) ? lang : 'plaintext';
  const code = hljs.highlight(token.content, { language, ignoreIllegals: true }).value;
  const label = language === 'plaintext' ? '文本' : language === 'matlab' ? 'MATLAB' : language[0].toUpperCase() + language.slice(1);
  return `<div class="code-block"><div class="code-tools"><span>` + label +
    '</span><button type="button" class="copy-code only-js">复制代码</button></div>' +
    '<pre tabindex="0"><code class="hljs language-' + language + '">' + code + '</code></pre></div>\n';
};

md.renderer.rules.heading_open = (tokens, i, options, env, self) => {
  const token = tokens[i];
  // Match the original Hexo fragment names, including punctuation and repeated headings.
  const base = slugize(stripHTML(tokens[i + 1].content)) || 'section';
  env.headings ??= new Set();
  let slug = base;
  for (let n = 1; env.headings.has(slug); n++) slug = base + '-' + n;
  env.headings.add(slug);
  token.attrSet('id', slug);
  return self.renderToken(tokens, i, options);
};
const renderImage = md.renderer.rules.image;
md.renderer.rules.image = (tokens, index, options, env, self) => {
  const token = tokens[index];
  const src = token.attrGet('src');
  if (src?.startsWith('/images/')) {
    const file = path.resolve(hexo.source_dir, '.' + decodeURIComponent(src));
    if (!file.startsWith(path.resolve(hexo.source_dir, 'images') + path.sep)) throw new Error('Image outside source/images');
    const size = imageSize(fs.readFileSync(file));
    token.attrSet('width', String(size.width));
    token.attrSet('height', String(size.height));
    const small = src.replace(/\.webp$/, '-sm.webp');
    if (small !== src && fs.existsSync(path.resolve(hexo.source_dir, '.' + small))) {
      token.attrSet('srcset', small + ' 900w, ' + src + ' ' + size.width + 'w');
      token.attrSet('sizes', '(max-width: 800px) 94vw, 760px');
    }
    token.attrSet('loading', 'lazy');
    token.attrSet('decoding', 'async');
  }
  return renderImage(tokens, index, options, env, self);
};
const renderLink = md.renderer.rules.link_open;
md.renderer.rules.link_open = (tokens, i, opts, env, self) => {
  if (tokens[i].attrGet('href')?.startsWith('/downloads/')) {
    tokens[i].attrSet('download', '');
  }
  if (/^https?:\/\//.test(tokens[i].attrGet('href'))) {
    tokens[i].attrSet('rel', 'noopener noreferrer');
    tokens[i].attrSet('target', '_blank');
  }
  return renderLink ? renderLink(tokens, i, opts, env, self) : self.renderToken(tokens, i, opts);
};
for (const ext of ['md','markdown','mkd']) {
  hexo.extend.renderer.register(ext, 'html', ({ text }) => md.render(text, {}), true);
}
