'use strict';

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
