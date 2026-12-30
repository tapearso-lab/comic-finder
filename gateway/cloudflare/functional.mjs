import { deployment, windowFor } from '../configuration.mjs';
import { DurableObject } from 'cloudflare:workers';
import { ingress } from '../browser.mjs';
import { frame, siteverify } from './browser.mjs';
import directory from '../../data/dealers.runtime.json';
import { digest, loadPlanner } from '../contracts.mjs';
import { caseDeadline, compose } from '../test-round.mjs';

const identity = 'shared-http-v1';
const deny = () => new Response(null, { status: 403 });
const failed = () => new Response(null, { status: 503 });
const pin = 'sha256-E/r/GSBTIeNZc7I5UKEjL93blJ8O5lAuV+a1Erji0kU=';

export default {
  async fetch(request, env) {
    const receipt = Date.now();
    const token = request.headers.get('X-Operator');
    const command = /^https:\/\/test\.invalid\/(install|rollover|inspect|status|limit-500|limit-20|hold-reeces|resume-reeces|reconcile-reeces|(?:status|hold|resume|reconcile)-(?:high-grade|superworld|dale-roberts)|case-drc16|open|stop|reject|cleanup|case[0-8])$/.exec(request.url)?.[1];
    const live = command ? undefined : deployment(env);
    const { from, until, closes } = windowFor(env, live);
    if (!(from <= receipt && receipt < until)) return deny();
    const limit = Math.min(receipt + 10000, closes);
    try {
      if (!command) {
        if (receipt >= limit) return deny();
        return await ingress(request, env, (envelope, client) => forward(envelope.path.slice(1), envelope, client), frame);
      }
      const drc16 = command === 'case-drc16' && env.STAGE === 'BETA' && env.GATEWAY_ORIGIN &&
        env.DRC16_WINDOW === String(from) && receipt < closes;
      if (request.method !== 'POST' || request.headers.has('Transfer-Encoding') ||
          (request.headers.get('Content-Length') ?? '0') !== '0' || !/^[a-f0-9]{64}$/.test(token) ||
          await digest(token) !== env.OPERATOR_DIGEST || (command === 'case-drc16' ? !drc16 :
            (env.TEST_GATEWAY || env.GATEWAY_ORIGIN) && command.startsWith('case'))) return deny();
      return await forward(command);
    } catch { return failed(); }

    async function forward(name, envelope, client) {
      const writer = env.WRITER.getByName(identity);
      const headers = { 'X-Receipt': String(receipt) };
      if (envelope) headers['X-Browser'] = client ?? 'TEST';
      else headers['X-Operator'] = token;
      const search = envelope || name.startsWith('case');
      let before = receipt;
      if (search) {
        const sent = Date.now();
        if (sent < receipt || sent >= limit) return failed();
        const sample = await writer.fetch('https://test.invalid/anchor', { method: 'POST', headers });
        if (!sample.ok) return failed();
        headers['X-Anchor'] = await sample.text();
        before = Date.now();
        if (before < sent || before >= limit) return failed();
        headers['X-Elapsed'] = String(before - receipt);
      }
      const response = await writer.fetch('https://test.invalid/' + name, { method: envelope?.method ?? 'POST', headers, body: envelope?.body || undefined });
      const end = Date.now();
      if (end < before || end >= (search ? limit : until)) return failed();
      return response;
    }
  },
};

export class Coordinator extends DurableObject {
  async fetch(request) {
    const { env, ctx } = this;
    const observed = Date.now();
    const receipt = Number(request.headers.get('X-Receipt'));
    const command = new URL(request.url).pathname.slice(1);
    const token = request.headers.get('X-Operator');
    // Only the private binding can reach this object. Never forward caller headers.
    const client = request.headers.get('X-Browser');
    const browser = client && (command === 'anchor' || command.startsWith('v1/'));
    const live = browser ? deployment(env) : undefined;
    const { from, until, closes } = windowFor(env, live);
    if (!ctx.id.equals(env.WRITER.idFromName(identity)) || !Number.isSafeInteger(receipt) ||
        !(from <= receipt && receipt < until && from <= observed && observed < until) ||
        (browser ? live ? !/^[a-zA-Z0-9_-]{43}$/.test(client) : !env.TEST_GATEWAY || client !== 'TEST' :
          !token || await digest(token) !== env.OPERATOR_DIGEST)) return deny();
    if (command === 'anchor') return new Response(String(observed), { headers: { 'Cache-Control': 'no-store' } });
    const timing = { receiptDeltaMs: observed - receipt };
    let deadline;
    if (browser || command.startsWith('case')) {
      const anchor = Number(request.headers.get('X-Anchor'));
      const elapsed = Number(request.headers.get('X-Elapsed') ?? NaN);
      const check = caseDeadline(anchor, elapsed, observed, closes, Math.min(10000, closes - receipt));
      if (check.reason) return Response.json(check, { status: 503, headers: { 'Cache-Control': 'no-store' } });
      deadline = check.deadline;
      timing.sampleMs = elapsed;
      timing.remainingMs = deadline - observed;
    }
    try {
      if (!this.run) {
        const { storage } = ctx;
        const db = {
          exec: (...args) => {
            const cursor = storage.sql.exec(...args);
            const rows = cursor.toArray();
            this.reads += cursor.rowsRead;
            this.writes += cursor.rowsWritten;
            return rows;
          },
          atomic: change => storage.transactionSync(change),
          sync: () => storage.sync(),
        };
        this.reads = this.writes = 0;
        const planner = async () => {
          if (!this.planner) this.planner = await loadPlanner('http-1b', directory, pin);
          return this.planner;
        };
        this.run = compose(db, planner, command === 'install', fetch, env.RECONCILED_USAGE,
          env.GATEWAY_ORIGIN || env.TEST_GATEWAY ? input => siteverify(env, input) : undefined, deployment(env));
      }
      const data = browser ?
        await this.run.handle({ method: request.method, path: '/' + command, body: await request.text() }, client, deadline, from) :
        await this.run.operator(command, from, until, token, deadline);
      // Rebind to the durable policy after a swap, including an uncertain acknowledgement.
      if (command === 'limit-500' || command === 'limit-20') this.run = undefined;
      const end = Date.now();
      if (end < observed || end >= (deadline ?? until)) return failed();
      if (browser) return new Response(data.body, { status: data.status });
      return Response.json({ data, timing, reads: this.reads, writes: this.writes, bytes: ctx.storage.sql.databaseSize },
        { headers: { 'Cache-Control': 'no-store' } });
    } catch { return failed(); }
  }
}
