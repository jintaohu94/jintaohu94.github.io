'use strict';

// Only the three ODE series and their common introduction use this typography.
hexo.extend.helper.register('ode_lecture', post =>
  Boolean(post.subject) && /^常微分方程数值解 · /.test(post.series || '') &&
  /^_posts\/ode-(?:guide|theory-\d{2}|(?:matlab|python)-\d{2})\.md$/.test(post.source || '')
);

// A quoted block with a bold label on its own line doubles as a readable
// Markdown statement. Its scope ends before the proof or the next example.
const kinds = { '定义': 'definition', '定理': 'theorem', '命题': 'proposition', '推论': 'corollary' };
hexo.extend.helper.register('lecture_body', html => {
  let number = 0;
  let figure = 0;
  return html.replace(
    /<blockquote>\s*<p><strong>((定义|定理|命题|推论)[^<]*)<\/strong><\/p>([\s\S]*?)<\/blockquote>/g,
    (_, title, kind, body) => {
      const id = 'statement-' + (++number);
      return '<section class="statement ' + kinds[kind] + '" aria-labelledby="' + id + '">' +
        '<p class="statement-name" id="' + id + '"><strong>' + title + '</strong></p>' +
        body + '</section>';
    })
    .replace(/(<li><a href="\/[^"]+\/ode-[^"]+">[^<]+<\/a>)　/g, '$1 ')
    .replace(/<p><strong>(证明[^<]*|必要性|充分性|解)<\/strong>/g,
      '<p class="proof-start"><strong>$1</strong>')
    .replace(/<p>(<img [^>]*\balt="([^"]+)"[^>]*>)<\/p>/g,
      (_, image, title) => '<figure class="lesson-figure">' + image +
        '<figcaption><span>图 ' + (++figure) + '</span>' + title + '</figcaption></figure>');
});
