import { DurableObject } from 'cloudflare:workers';
import { ingress } from '../browser.mjs';
import { frame, siteverify } from './browser.mjs';
import directory from '../../data/dealers.runtime.json';
import { digest, loadPlanner } from '../contracts.mjs';
import { caseDeadline, round } from '../test-round.mjs';

const identity = 'shared-http-v1';
const deny = () => new Response(null, { status: 403 });
const failed = () => new Response(null, { status: 503 });
const pin = 'sha256-E/r/GSBTIeNZc7I5UKEjL93blJ8O5lAuV+a1Erji0kU=';

// A private service binding plus a short-lived operator capability. Only its digest is deployed.
export default {
  async fetch(request, env) {
    const receipt = Date.now();
    const token = request.headers.get('X-Operator');
    const command = /^https:\/\/test\.invalid\/(install|rollover|inspect|open|stop|reject|cleanup|case[0-8])$/.exec(request.url)?.[1];
    const from = Number(env.START_MS), until = Number(env.END_MS);
    if (env.STAGE !== 'TEST' || !Number.isSafeInteger(from) || !Number.isSafeInteger(until) ||
        from > receipt || until <= receipt || until - from > 900000) return deny();
    const limit = Math.min(until, receipt + 10000, from + 240000);
    try {
      if (!command) {
        if (receipt >= limit) return deny();
        return await ingress(request, env, envelope => forward('browser', envelope), frame);
      }
      if (request.method !== 'POST' || request.headers.has('Transfer-Encoding') ||
          (request.headers.get('Content-Length') ?? '0') !== '0' || !/^[a-f0-9]{64}$/.test(token) ||
          await digest(token) !== env.OPERATOR_DIGEST || (env.TEST_GATEWAY && command.startsWith('case'))) return deny();
      return await forward(command);
    } catch { return failed(); }

    async function forward(name, envelope) {
      const writer = env.WRITER.getByName(identity);
      const headers = { 'X-Receipt': String(receipt) };
      if (envelope) headers['X-Browser'] = 'TEST';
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
      const response = await writer.fetch('https://test.invalid/' + name, { method: 'POST', headers, body: JSON.stringify(envelope) });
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
    const from = Number(env.START_MS), until = Number(env.END_MS);
    const command = new URL(request.url).pathname.slice(1);
    const token = request.headers.get('X-Operator');
    // Only the private binding can reach this object. Never forward caller headers.
    const browser = request.headers.get('X-Browser') === 'TEST' && env.TEST_GATEWAY &&
      (command === 'browser' || command === 'anchor');
    if (env.STAGE !== 'TEST' || !ctx.id.equals(env.WRITER.idFromName(identity)) ||
        !Number.isSafeInteger(receipt) || receipt < from || observed >= until ||
        (!browser && (!token || await digest(token) !== env.OPERATOR_DIGEST))) return deny();
    if (receipt >= until || observed < from) return deny();
    if (command === 'anchor') return new Response(String(observed), { headers: { 'Cache-Control': 'no-store' } });
    const timing = { receiptDeltaMs: observed - receipt };
    let deadline;
    if (browser || command.startsWith('case')) {
      const anchor = Number(request.headers.get('X-Anchor'));
      const elapsed = Number(request.headers.get('X-Elapsed') ?? NaN);
      const closes = Math.min(until, from + 240000);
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
        this.run = round(db, planner, command === 'install', fetch, env.RECONCILED_USAGE,
          env.TEST_GATEWAY ? input => siteverify(env, input) : undefined);
      }
      const envelope = browser ? await request.json() : undefined;
      const data = await this.run(command, from, until, token, deadline, envelope);
      const end = Date.now();
      if (end < observed || end >= (deadline ?? until)) return failed();
      if (browser) return new Response(data.body, { status: data.status });
      return Response.json({ data, timing, reads: this.reads, writes: this.writes, bytes: ctx.storage.sql.databaseSize },
        { headers: { 'Cache-Control': 'no-store' } });
    } catch { return failed(); }
  }
}
