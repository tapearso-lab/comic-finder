// Local-only scenario chosen by the harness, never the request.
import { qualificationGateway } from '../../gateway/reeces.mjs';
import { searches } from '../../gateway/reeces-cases.mjs';
import { normalizeCriteria } from '../../js/criteria.mjs';
import directory from '../../data/dealers.runtime.json';
import { coordinator } from '../../gateway/cloudflare/coordinator.mjs';
import { createGateway } from '../../gateway/core.mjs';
import { digest, loadPlanner } from '../../gateway/contracts.mjs';
import { dimensions, dealers } from '../../gateway/configuration.mjs';
export { default } from '../../gateway/cloudflare/coordinator.mjs';

const resources = Object.fromEntries(dimensions.map(k => [k, {
  allowance: 100000, opening: 0, external: 1, margin: 1, cost: 1, carry: 0,
}]));
const seed = { from: 0, until: 4000000000000, visibleUntil: 4000000000000, resources, invocation: {
  cpu: { maximum: 10000, cost: 1 }, memory: { maximum: 100, cost: 10 }, subrequests: { maximum: 2, cost: 2 },
} };
export const Coordinator = coordinator(({ STEP }) => {
  let reads = 0, writes = 0;
  const sample = () => {
    const value = [reads, writes];
    reads = writes = 0;
    return value;
  };
  return {
    measure(r, w) { reads += r; writes += w; },
    profile: { environments: ['test'], http: { delayMs: 100, minute: 1, search: 1 } },
    ports: { now: Date.now, protect: (purpose, data) => digest(JSON.stringify([purpose, data])), validate: () => ({ valid: true }) },
    install: ['install', 'reeces'].includes(STEP) && seed,
    async run(service, receipt) {
      if (STEP === 'install') {
        await service.suspendDealer(dealers[0], true);
        await service.suspend(false);
      }
      if (STEP === 'stop') await service.suspend(true);
      const state = await service.inspect();
      if (state.reason) return new Response(null, { status: 503 });
      const authority = service.authorityFor({ environment: 'test', clientId: 'a'.repeat(43) });
      const planner = await loadPlanner('local', directory, 'sha256-E/r/GSBTIeNZc7I5UKEjL93blJ8O5lAuV+a1Erji0kU=');
      if (STEP === 'reeces') {
        await service.suspend(false);
        return Response.json(await reeceCheck(planner, authority));
      }
      if (STEP === 'race') {
        await service.suspendDealer(dealers[0], false);
        const costs = [sample()];
        const result = await race(planner, authority, costs, sample);
        return Response.json({ ...result, costs });
      }
      const handle = createGateway({ release: 'local', planners: [planner], authority });
      const health = await handle({ method: 'GET', path: '/health', body: '' });
      const opened = await authority.open(Date.now());
      return Response.json([state.suspended, health.status, opened.authority?.active(dealers[0]),
        opened.authority?.active(dealers[1]), receipt <= Date.now()]);
    },
  };
});

async function race(planner, authority, costs, sample) {
  const dealerId = dealers[0], criteria = normalizeCriteria({ title: 'Batman' }).criteria;
  const [link] = planner.plan(criteria).dealers.find(d => d.dealerId === dealerId).links;
  const policy = {
    authorized: true, qualified: true, method: 'html', dealerId, generation: 1, methodId: link.methodId,
    endpoint: link.url.split('?')[0], limits: { minute: 1, day: 2, search: 1 },
    parameters: Object.fromEntries([...new URL(link.url).searchParams].map(([k, v]) => [k, { accept: x => x === v }])),
    classify: () => ({ evidence: 'empty', omitted: [], fidelity: 'exact' }),
  };
  let sends = 0;
  const handle = createGateway({ release: 'local', planners: [planner], policies: [policy], authority,
    sendOnce() {
      sends++;
      return { status: 200, body: 'ok', complete: true, transferred: 2, decoded: 2 };
    } });
  const post = (path, fields) => handle({ method: 'POST', path, body: JSON.stringify({
    apiVersion: 1, plannerRevision: 'local', criteria, ...fields,
  }) });
  const { start } = JSON.parse((await handle({ method: 'GET', path: '/v1/capabilities', body: '' })).body);
  const { grant } = JSON.parse((await post('/v1/authorize', {
    start, challenge: 'fixture-' + start, dealerIds: [dealerId],
  })).body);
  costs.push(sample());
  const verification = { grant, dealerId, linkIndex: 0, linkDigest: await digest(link.url) };
  const results = await Promise.all([post('/v1/verify', verification), post('/v1/verify', verification)]);
  costs.push(sample());
  return { sends, statuses: results.map(r => r.status).sort() };
}

async function reeceCheck(planner, authority) {
  const dealerId = dealers[0], criteria = normalizeCriteria(searches[1]).criteria;
  const [link] = planner.plan(criteria).dealers.find(d => d.dealerId === dealerId).links;
  let sends = 0;
  const handle = qualificationGateway({ stage: 'LOCAL', planner, authority, criteria,
    request() {
      sends++;
      return new Response('<input name="title" id="title" value="Action Comics">' +
        '<input name="issue_number" id="issue_number" value="999999">' +
        '<input name="price_min" id="price_min" value=""><input name="price_max" id="price_max" value="">' +
        '<select name="condition_min"></select><select name="condition_max"></select>' +
        '<h1 class="products-title text-uppercase">Search Results</h1>' +
        '<span class="products-sort-results"><strong>0</strong> results</span>' +
        'Your search criteria did not yield any results. Please check your spelling and/or loosen your criteria then try again.</html>',
        { headers: { 'Content-Type': 'text/html' } });
    } });
  const post = (path, fields) => handle({ method: 'POST', path, body: JSON.stringify({
    apiVersion: 1, plannerRevision: 'local', criteria, ...fields,
  }) });
  const { start } = JSON.parse((await handle({ method: 'GET', path: '/v1/capabilities', body: '' })).body);
  const { grant } = JSON.parse((await post('/v1/authorize', {
    start, challenge: 'fixture-' + start, dealerIds: [dealerId],
  })).body);
  const result = await post('/v1/verify', { grant, dealerId, linkIndex: 0, linkDigest: await digest(link.url) });
  return [sends, JSON.parse(result.body).outcome];
}
