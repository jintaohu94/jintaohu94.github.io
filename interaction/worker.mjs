import { DurableObject } from 'cloudflare:workers';
import { init,handle } from './service.mjs';

export class Journal extends DurableObject {
  constructor(ctx,env){
    super(ctx,env);
    this.db={
      rows:(query,...args)=>ctx.storage.sql.exec(query,...args).toArray(),
      transaction:run=>ctx.storage.transactionSync(run)
    };
    this.salt=init(this.db);
  }
  async fetch(request){
    return handle(request,{
      db:this.db,salt:this.salt,
      network:request.headers.get('CF-Connecting-IP') || 'unknown',
      origin:this.env.SITE_ORIGIN,moderationKey:this.env.MODERATION_KEY
    });
  }
}

export default {
  async fetch(request,env){
    if(!new URL(request.url).pathname.startsWith('/api/')) return new Response(null,{status:404});
    return env.JOURNAL.getByName('john').fetch(request);
  }
};
