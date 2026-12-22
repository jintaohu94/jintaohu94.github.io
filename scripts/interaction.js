'use strict';

// Read public totals once per Pages release. /status never records a visit or a like.
// Keep the local preview independent of production data.
let publishedCounts;
hexo.extend.helper.register('published_counts', () => publishedCounts);
hexo.extend.filter.register('before_generate', async () => {
  if (process.env.GITHUB_ACTIONS !== 'true' || hexo.env.cmd !== 'generate') return;
  const endpoint = hexo.theme.config.interaction_endpoint;
  if (!endpoint) return;
  try {
    const response = await fetch(endpoint + '/api/status', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: {Origin: new URL(hexo.config.url).origin, 'Content-Type': 'application/json'},
      body: JSON.stringify({visitor: require('node:crypto').randomUUID()})
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const {views, likes} = await response.json();
    if (![views, likes].every(n => Number.isSafeInteger(n) && n >= 0)) throw new Error('Invalid totals');
    publishedCounts = {views: views.toLocaleString('zh-CN'), likes: likes.toLocaleString('zh-CN')};
  } catch (error) {
    hexo.log.warn('Could not include public counts. Live statistics remain enabled. ' + error.message);
  }
});

// Hexo only loads this adapter when serving a local preview, never in a Pages build.
hexo.extend.filter.register('server_middleware', app=>{
  const path=require('node:path');
  const {middleware}=require(path.join(hexo.base_dir,'interaction/local.cjs'));
  app.use(middleware());
  // The live Hexo stream has no Content-Length or byte ranges. Use the server's
  // static file handler for the three MP3 files so seeking works before playback.
  if(!hexo.env.args.static && !hexo.env.args.s){
    const serverRequire=require('node:module').createRequire(require.resolve('hexo-server'));
    const serve=serverRequire('serve-static')(path.join(hexo.theme_dir,'source'),{cacheControl:false});
    app.use((req,res,next)=>/^\/assets\/voice-[a-z-]+\.mp3(?:\?|$)/.test(req.url)
      ? serve(req,res,next) : next());
  }
},1);
