import { DurableObject } from 'cloudflare:workers';
import { sqliteStore } from '../sqlite.mjs';
import { createAdmission } from '../admission.mjs';

const name = 'shared-http-v1';
const closed = () => new Response(null, { status: 503 });

// Only a fixed synthetic trigger. No forwarded caller data or public control surface.
export default {
  async fetch(_request, env) {
    try {
      if (env.STAGE !== 'LOCAL') return closed();
      return await env.WRITER.getByName(name).fetch('https://writer.invalid/', {
        headers: { 'X-Receipt': String(Date.now()) },
      });
    } catch { return closed(); }
  },
};

export function coordinator(configure) {
  return class extends DurableObject {
    constructor(ctx, env) {
      super(ctx, env);
      if (env.STAGE !== 'LOCAL' || !ctx.id.equals(env.WRITER.idFromName(name))) return;
      const { storage } = ctx;
      const { profile, ports, install, run, measure } = configure(env);
      const store = sqliteStore({
        exec(...args) {
          const cursor = storage.sql.exec(...args);
          if (!measure) return cursor;
          const rows = cursor.toArray();
          measure(cursor.rowsRead, cursor.rowsWritten);
          return rows;
        },
        atomic: change => storage.transactionSync(change),
        sync: () => storage.sync(),
      }, profile, Boolean(install));
      const service = createAdmission({ ...ports, profile, store });
      ctx.blockConcurrencyWhile(async () => {
        if (install && !(await service.install(install)).suspended) return;
        this.handle = receipt => run(service, receipt);
      });
    }

    async fetch(request) {
      try {
        const receipt = Number(request.headers.get('X-Receipt'));
        if (!this.handle || !Number.isSafeInteger(receipt) || receipt <= 0 || receipt > Date.now()) return closed();
        return await this.handle(receipt);
      } catch { return closed(); }
    }
  };
}
