(() => {
  'use strict';
  const article = document.querySelector('.ode-lesson #article-body');
  if (!article) return;
  const displays = [...article.querySelectorAll('.katex-block > .katex-display')];
  if (!displays.length) return;

  // Only break between complete top-level KaTeX groups, after a relation.
  // Never split a fraction, array or aligned derivation. MathML stays intact.
  function breakPoint(display) {
    const html = display.querySelector('.katex > .katex-html');
    if (!html || html.children.length < 2) return;
    const parts = [...html.children];
    if (parts.some(el => !el.classList.contains('katex-base'))) return;
    const space = display.clientWidth - 6;
    const widths = parts.map(el => el.getBoundingClientRect().width);
    const total = widths.reduce((a,b) => a + b, 0);
    let left = 0, depth = 0, best = Infinity, next;
    for (let i = 0; i < parts.length - 1; i++) {
      left += widths[i];
      for (const item of parts[i].children) {
        if (item.matches('.mopen')) depth++;
        if (item.matches('.mclose')) depth--;
      }
      const right = total - left;
      if (depth || Math.min(left,right) < 52 || Math.max(left,right) > space) continue;
      if (!parts[i].querySelector(':scope > .mrel')) continue;
      const cost = Math.abs(left - right);
      if (cost < best) { best = cost; next = parts[i+1]; }
    }
    return next;
  }

  function track() {
    const range = this.scrollWidth - this.clientWidth;
    if (range > 0) this.parentElement.style.setProperty('--eq-position', 100 * this.scrollLeft / range + '%');
  }
  function layout() {
    for (const br of article.querySelectorAll('.equation-break')) br.remove();
    const splits = displays.filter(el => el.scrollWidth > el.clientWidth + 1).map(breakPoint);
    for (const next of splits) {
      if (!next) continue;
      const br = document.createElement('span');
      br.className = 'equation-break';
      next.before(br);
    }
    for (const el of displays) {
      if (el.scrollWidth > el.clientWidth + 1) {
        el.classList.add('wide-equation');
        el.tabIndex = 0;
        el.setAttribute('role','region');
        el.setAttribute('aria-label','长公式，可左右滚动查看');
        el.parentElement.style.setProperty('--eq-width', 100 * el.clientWidth / el.scrollWidth + '%');
        el.addEventListener('scroll',track,{passive:true});
        track.call(el);
      } else if (el.classList.contains('wide-equation')) {
        el.classList.remove('wide-equation');
        for (const attr of ['tabindex','role','aria-label']) el.removeAttribute(attr);
        el.removeEventListener('scroll',track);
        for (const key of ['--eq-width','--eq-position']) el.parentElement.style.removeProperty(key);
      }
    }
  }

  let lastWidth;
  document.fonts.ready.then(() => {
    layout();
    if (!('ResizeObserver' in window)) return;
    lastWidth = article.clientWidth;
    new ResizeObserver(() => {
      if (lastWidth === article.clientWidth) return;
      lastWidth = article.clientWidth;
      layout();
    }).observe(article);
  });
})();
