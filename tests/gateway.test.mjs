import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeCriteria } from '../js/criteria.mjs';
import { createGateway } from '../gateway/core.mjs';
import { digest, loadPlanner, parseRequest } from '../gateway/contracts.mjs';
import { allowed } from '../gateway/dispatch.mjs';
import { aggregate, normalizeResult } from '../gateway/results.mjs';

const read = name => readFileSync(new URL('../' + name, import.meta.url));
const shell = read('index.html').toString();
const data = read('data/dealers.runtime.json');
const pin = shell.match(/dealer-runtime-integrity" content="([^"]+)"/)[1];
const planner = await loadPlanner('current', data, pin);
const criteria = normalizeCriteria({ title: 'Batman' }).criteria;
const plan = planner.plan(criteria);
const dealerId = 'reeces-rare-comics';
const [link] = plan.dealers.find(d => d.dealerId === dealerId).links;
const base = { criteria, plannerRevision: planner.revision, apiVersion: 1 };
const issue = { ...base, dealerIds: [dealerId], challenge: 'fixture-challenge' };
const verify = { ...base, dealerId, linkIndex: 0, linkDigest: await digest(link.url), grant: 'fixture-grant' };
const post = (value, path = '/v1/verify') => ({ method: 'POST', path, body: JSON.stringify(value) });
const get = path => ({ method: 'GET', path, body: '' });
const auth = post(issue, '/v1/authorize');
const exact = { evidence: 'positive', fidelity: 'exact', omitted: [], count: 3, countComplete: true };
const empty = { ...exact, count: 0, evidence: 'empty' };
const staticResponse = { status: 200, body: 'yes', transferred: 3, decoded: 3, complete: true };
const literal = text => ({ accept: value => value === text });
const html = {
  authorized: true, qualified: true, dealerId, methodId: 'advanced', method: 'html',
  endpoint: 'https://reececomics.com/search', redirectEndpoint: 'https://reececomics.com/next',
  limits: { minute: 10, day: 500, search: 5 },
  parameters: Object.fromEntries([...new URL(link.url).searchParams].map(([k, v]) => [k, literal(v)])),
  classify: body => body === 'yes' ? exact : null,
};
const api = {
  ...html, method: 'api', endpoint: 'https://fixture.invalid/items',
  parametersFor: c => [['q', c.title]], parameters: { q: literal('Batman') },
  limits: { second: 1, minute: 3, day: 10, search: 1 }, quotaQualified: true,
};

function fixture(policies = [html], responses = [staticResponse], overrides = {}) {
  const calls = [], charges = [], diagnostics = [], feedback = [];
  let bindings;
  const handle = createGateway({
    release: 'fixture', planners: [planner], policies, now: () => 100,
    authority: {
      available: () => true,
      issue(input) { bindings = input.bindings; return verify.grant; },
      consume: input => input.grant === verify.grant && bindings?.includes(input.binding) &&
        { searchId: 'one', deadline: 30100 },
    },
    budget: {
      reserve(charge) { charges.push(charge); return charges.length <= charge.limits.search; },
      feedback(value) { feedback.push(value); return true; },
    },
    sendOnce(request) { calls.push(request); return responses.shift(); },
    diagnostic: code => diagnostics.push(code), ...overrides,
  });
  return { handle, calls, charges, diagnostics, feedback,
    async run() {
      assert.equal((await handle(auth)).status, 200);
      const response = await handle(post(verify));
      assert.equal(response.status, 200);
      return JSON.parse(response.body);
    } };
}

test('Node planner, pinned release and independent frontend', async () => {
  assert.equal(globalThis.document, undefined);
  assert.equal(plan.dealers.length, 12);
  assert.doesNotMatch(shell, /gateway\//);
  assert.ok(plan.dealers.find(d => d.dealerId === 'mycomicshop').links[0].url.includes('AffID=85464P01'));
  await assert.rejects(loadPlanner('bad', data.subarray(1), pin));
  const { handle } = fixture([]);
  assert.equal((await handle(get('/health'))).status, 200);
  assert.equal(JSON.parse((await handle(get('/v1/capabilities'))).body).suspended, true);
  assert.equal((await handle(auth)).status, 503);
  assert.deepEqual(planner.plan(criteria), plan);
});

test('closed contracts, canonical criteria, duplicate member rejection and UTF-8 limits', () => {
  for (const [req, limit] of [[auth, 8192], [post(verify), 4096]]) {
    const body = req.body.replace('Batman', 'Résumé');
    const padded = body + ' '.repeat(limit - Buffer.byteLength(body));
    assert.ok(parseRequest({ ...req, body: padded }));
    assert.equal(parseRequest({ ...req, body: padded + ' ' }), undefined);
  }
  const titleFree = normalizeCriteria({ gradeMode: 'exact', gradeMin: '9.8' }).criteria;
  assert.ok(parseRequest(post({ ...verify, criteria: titleFree })));
  for (const patch of [{ title: ' x ' }, { title: '' }, { title: 'x'.repeat(513) }, { companies: 'CGC' },
    { gradeMin: '9.8' }, { includeForeign: 1 }, { priceMin: '01' }, { token: 'private' }])
    assert.equal(parseRequest(post({ ...verify, criteria: { ...criteria, ...patch } })), undefined);
  for (const patch of [{ apiVersion: '1' }, { linkDigest: null }, { linkIndex: -1 }, { grant: '' },
    { url: link.url }, { headers: {} }, { key: 'private' }, { dealerId: '../' }, { method: 'api' }])
    assert.equal(parseRequest(post({ ...verify, ...patch })), undefined);
  for (const req of [{ ...auth, method: 'PUT' }, { ...auth, body: '{' }, { ...auth, headers: {} },
    { ...auth, body: '{"apiVersion":2,' + auth.body.slice(1) }, get('/health?q=x'),
    post({ ...issue, challenge: 'x'.repeat(2049) }, auth.path),
    post({ ...issue, dealerIds: [dealerId, dealerId] }, auth.path)])
    assert.equal(parseRequest(req), undefined);
});

test('grant, version, dealer, link and criteria substitutions never dispatch', async () => {
  const previous = await loadPlanner('previous', data, pin);
  const { handle, calls } = fixture([html], [], { planners: [planner, previous] });
  assert.equal((await handle(auth)).status, 200);
  for (const patch of [{ plannerRevision: 'older' }, { plannerRevision: 'previous' },
    { linkDigest: 'a'.repeat(64) }, { linkIndex: 1 }, { dealerId: 'unknown' }, { grant: 'other' },
    { criteria: { ...criteria, includeForeign: false } }])
    assert.ok((await handle(post({ ...verify, ...patch }))).status >= 400);
  assert.equal((await handle(post({ ...issue, plannerRevision: 'previous' }, auth.path))).status, 200);
  assert.equal(calls.length, 0);
});

test('strict destination, parameter and authority controls', async () => {
  const endpoint = api.endpoint;
  for (const raw of ['http://fixture.invalid/items?q=Batman', 'https://x@fixture.invalid/items?q=Batman',
    endpoint + '/?q=Batman', endpoint + '?q=Batman#x', endpoint + '?q=Batman&q=x',
    endpoint + '?q=%00', endpoint + '?q=Batman&%5Fmethod=POST', endpoint + '?q=Batman&key=x',
    'https://fixture.invalid:8443/items?q=Batman', endpoint + '?q=Batman%26method%3DPOST'])
    assert.equal(allowed(raw, endpoint, api.parameters), false);
  for (const patch of [{ authorized: false }, { qualified: false }, { method: 'POST' }])
    assert.equal((await fixture([{ ...api, ...patch }]).handle(auth)).status, 503);
  const blocked = fixture([{ ...api, parametersFor: () => [['q', 'Batman'], ['_method', 'DELETE']] }]);
  assert.equal((await blocked.run()).reason, 'destination');
  assert.equal(blocked.calls.length, 0);
});

test('HTML uses exact planner bytes and charges every reviewed redirect', async () => {
  const redirect = { ...staticResponse, status: 302, location: html.redirectEndpoint + new URL(link.url).search };
  const f = fixture([html], [redirect, staticResponse]);
  assert.equal((await f.run()).outcome, 'exact-positive');
  assert.deepEqual(f.calls.map(c => c.url), [link.url, redirect.location]);
  assert.equal(f.charges.length, 2);
  assert.equal((await fixture([html], [redirect, redirect]).run()).reason, 'redirect');
  assert.equal((await fixture([html], [{ ...redirect, location: api.endpoint }]).run()).reason, 'redirect');
  const limited = fixture([{ ...html, limits: { ...html.limits, search: 1 } }], [redirect]);
  assert.equal((await limited.run()).reason, 'budget');
  assert.equal(limited.calls.length, 1);
});

test('API preference, isolated credentials, remaining zero and search-wide reservation', async () => {
  const f = fixture([html, api], [{ ...staticResponse, remaining: 0 }]);
  const result = await f.run();
  assert.equal(result.method, 'api');
  assert.equal(result.countComplete, true);
  assert.deepEqual(f.feedback, [{ dealerId, method: 'api', remaining: 0 }]);
  assert.equal(JSON.parse((await f.handle(post(verify))).body).reason, 'budget');
  assert.equal(f.calls.length, 1);
  assert.deepEqual(f.calls[0], { dealerId, url: api.endpoint + '?q=Batman', method: 'GET',
    credentials: 'omit', authentication: 'header', redirect: 'manual', deadline: 10100, maxBytes: 1048576 });
  const redirect = fixture([html, api], [{ ...staticResponse, status: 302, location: link.url }]);
  assert.equal((await redirect.run()).reason, 'redirect');
  assert.equal(redirect.calls.length, 1);
});

test('explicit evidence, independent count completeness and qualified supersets', () => {
  const broad = { fidelity: 'broadened', omitted: ['issue'] };
  for (const [facts, qualified, outcome] of [
    [exact, false, 'exact-positive'], [empty, false, 'confirmed-zero'],
    [{ ...exact, ...broad }, true, 'potential-positive'], [{ ...empty, ...broad }, false, 'partial'],
    [{ ...empty, ...broad }, true, 'confirmed-zero'], [{ ...empty, fidelity: 'partial' }, true, 'partial'],
    [{ ...exact, evidence: 'valid' }, true, 'unverified'], [{ ...empty, count: 2 }, true, 'unverified'],
    [{ ...exact, omitted: ['issue'] }, false, 'unverified'], [null, false, 'unverified'],
  ]) assert.equal(normalizeResult('api', facts, qualified).outcome, outcome);
  const result = normalizeResult('html', { ...exact, countComplete: false, raw: 'private' });
  assert.equal(result.countComplete, false);
  assert.equal(result.count, 3);
  assert.equal(result.raw, undefined);
});

test('no zero on missing, stale, duplicate or partial links and no count summation', () => {
  const a = { binding: 'a', ...normalizeResult('api', empty) };
  const b = { ...a, binding: 'b' };
  const combine = (...values) => aggregate(['a', 'b'], values);
  assert.equal(combine(a, b).outcome, 'confirmed-zero');
  const broad = { ...exact, fidelity: 'broadened', omitted: ['gradeMin'] };
  const potential = { binding: 'a', ...normalizeResult('api', broad, true) };
  assert.deepEqual(combine(potential, b), { outcome: 'potential-positive', partial: false });
  assert.equal(combine({ ...a, coverageComplete: false }, b).outcome, 'partial');
  for (const values of [[], [a], [a, a], [a, { ...b, binding: 'old' }], [a, { ...b, outcome: 'partial' }]])
    assert.notEqual(combine(...values).outcome, 'confirmed-zero');
  assert.deepEqual(combine({ ...a, outcome: 'exact-positive', count: 2 }), { outcome: 'exact-positive', partial: true });
});

test('fail closed on interruption, quota failure, late responses and private errors', async () => {
  for (const patch of [{ status: 403 }, { complete: false }, { transferred: 1048577 },
    { decoded: 1048577 }, { body: '???' }, { remaining: -1 }]) {
    const f = fixture([api], [{ ...staticResponse, ...patch }]);
    assert.equal((await f.run()).outcome, 'unverified');
    assert.equal(f.calls.length, 1);
  }
  let time = 100;
  assert.equal((await fixture([api], [], { now: () => time,
    sendOnce() { time += 10000; return staticResponse; } }).run()).reason, 'timeout');
  const f = fixture([api], [], { sendOnce() { throw new Error('private Batman fixture-grant'); } });
  const result = await f.run();
  assert.deepEqual(f.diagnostics, ['unavailable']);
  assert.doesNotMatch(JSON.stringify(result), /private|Batman|fixture|https|grant/);
  const denied = fixture([api], [], { budget: { reserve() { throw new Error('private'); } } });
  assert.equal((await denied.run()).outcome, 'unverified');
  assert.equal(denied.calls.length, 0);
});

test('capability projection stays bounded and excludes policy internals', async () => {
  const request = get('/v1/capabilities');
  const caps = await fixture([api]).handle(request);
  assert.deepEqual(JSON.parse(caps.body).methods, [{ dealerId, methodId: 'advanced', method: 'api' }]);
  const many = Array.from({ length: 60 }, (_, i) => ({ ...html, methodId: 'fixture-' + i }));
  const response = await fixture(many).handle(request);
  assert.equal(response.status, 503);
  assert.ok(Buffer.byteLength(response.body) <= 2048);
});

test('qualified feedback must be available before dispatch', async () => {
  const f = fixture([api], [], { budget: { reserve: () => true } });
  assert.equal((await f.run()).reason, 'quota');
  assert.equal(f.calls.length, 0);
});

test('two generated links share one search budget and reject swapped digests', async () => {
  const id = 'high-grade-comics';
  const selected = normalizeCriteria({ title: 'Batman', certification: 'certified', companies: ['CGC', 'CBCS'] }).criteria;
  const { links } = planner.plan(selected).dealers.find(d => d.dealerId === id);
  assert.equal(links.length, 2);
  const f = fixture([{ ...api, dealerId: id, classify: () => empty }]);
  const authorization = post({ ...issue, criteria: selected, dealerIds: [id] }, auth.path);
  assert.equal((await f.handle(authorization)).status, 200);
  const request = async (linkIndex, source) => f.handle(post({ ...verify, dealerId: id, criteria: selected,
    linkIndex, linkDigest: await digest(links[source].url) }));
  assert.equal((await request(1, 0)).status, 400);
  const first = JSON.parse((await request(0, 0)).body);
  const second = JSON.parse((await request(1, 1)).body);
  assert.equal(first.outcome, 'confirmed-zero');
  assert.equal(second.reason, 'budget');
  assert.notEqual(first.binding, second.binding);
  assert.equal(aggregate([first.binding, second.binding], [first, second]).outcome, 'partial');
  assert.deepEqual(f.charges.map(c => c.searchId), ['one', 'one']);
  assert.equal(f.calls.length, 1);
});
