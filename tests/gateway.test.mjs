import { registerHooks } from 'node:module';
import { testWorker } from '../gateway/cloudflare/adapter.mjs';
import { decodeScope, identity } from '../gateway/scope.mjs';
import test from 'node:test';
import { reserveExercise } from './d48/exercise.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeCriteria } from '../js/criteria.mjs';
import { createGateway } from '../gateway/core.mjs';
import { digest, loadPlanner, parseRequest } from '../gateway/contracts.mjs';
import { allowed } from '../gateway/dispatch.mjs';
import { aggregate, normalizeResult, validVerification } from '../gateway/results.mjs';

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
const issue = { ...base, start: 'S'.repeat(43), dealerIds: [dealerId], challenge: 'fixture-challenge' };
const verify = { ...base, dealerId, linkIndex: 0, linkDigest: await digest(link.url), grant: 'G'.repeat(43) };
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
      available: ({ path }) => path === '/v1/capabilities' ? { suspended: false, start: issue.start } : { suspended: false },
      issue(input) { bindings = input.bindings; return bindings.length ? { grant: verify.grant, remainingMs: 30000 } :
        { grant: null, remainingMs: 0 }; },
      consume: input => input.grant === verify.grant && bindings?.includes(input.binding) ?
        { searchId: 'one', deadline: 30100 } : { reason: 'denied' },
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

test('088 owner policy separates complete dealer zeros from filter fidelity', () => {
  const a = { binding: 'a'.repeat(64), method: 'html' };
  const b = { ...a, binding: 'b'.repeat(64) };
  const raw = { ...a, ...normalizeResult('html', { ...empty, fidelity: 'partial', omitted: ['certification'] }) };
  const other = { ...b, ...normalizeResult('html', empty) };
  assert.deepEqual(aggregate([a, b], [other, raw]), { outcome: 'partial', partial: true, dealerZero: true });
  for (const results of [[raw], [raw, raw], [raw, { ...other, binding: 'c'.repeat(64) }],
    [raw, { ...other, countComplete: false }], [raw, { ...other, count: null, countComplete: false }],
    [raw, { ...other, reason: 'match' }], [raw, { ...b, ...normalizeResult('html', null) }],
    [raw, { ...b, ...normalizeResult('html', exact) }]]) {
    assert.notEqual(aggregate([a, b], results).dealerZero, true);
  }
  assert.notEqual(aggregate([a, null], [raw]).dealerZero, true);
});

test('no zero on missing, stale, duplicate or partial links and only validated listing counts', () => {
  const a = { binding: 'a'.repeat(64), ...normalizeResult('api', empty) };
  const b = { ...a, binding: 'b'.repeat(64) };
  const combine = (...values) => aggregate([a, b].map(({ binding, method }) => ({ binding, method })), values);
  assert.equal(combine(a, b).outcome, 'confirmed-zero');
  const broad = { ...exact, fidelity: 'broadened', omitted: ['gradeMin'] };
  const potential = { binding: 'a'.repeat(64), ...normalizeResult('api', broad, true) };
  assert.deepEqual(combine(potential, b), { outcome: 'potential-positive', partial: false, matching: undefined, potential: '3' });
  assert.equal(combine({ ...a, coverageComplete: false }, b).outcome, 'partial');
  for (const values of [[], [a], [a, a], [a, { ...b, binding: 'old' }], [a, { ...b, outcome: 'partial' }]])
    assert.notEqual(combine(...values).outcome, 'confirmed-zero');
  assert.deepEqual(combine({ ...a, outcome: 'exact-positive', reason: 'match', count: 2 }), { outcome: 'exact-positive', partial: true, matching: '2', potential: undefined });
  const first = { binding: a.binding, ...normalizeResult('api', exact) };
  const second = { ...first, binding: b.binding, count: 4, countComplete: false };
  assert.equal(combine(first, second).matching, '7');
  assert.equal(combine(potential, { ...potential, binding: b.binding }).potential, '6');
  assert.deepEqual(combine(potential, second), {
    outcome: 'exact-positive', partial: false, matching: '4', potential: '3',
  });
  assert.equal(combine(first, { ...second, count: null }).matching, '3');
  assert.equal(combine(first, { ...second, count: -1 }).matching, '3');
  assert.equal(combine(first, first).matching, undefined);
  assert.equal(combine({ ...first, count: Number.MAX_SAFE_INTEGER }, second).matching, '9007199254740995');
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
  assert.deepEqual(JSON.parse(caps.body).dealers, [[dealerId, 2, 2]]);
  const many = Array.from({ length: 60 }, (_, i) => ({ ...html, methodId: 'fixture-' + i }));
  const response = await fixture(many).handle(request);
  assert.equal(response.status, 200);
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
  assert.equal(aggregate([first, second].map(({ binding, method }) => ({ binding, method })), [first, second]).outcome, 'partial');
  assert.deepEqual(f.charges.map(c => c.searchId), ['one', 'one']);
  assert.equal(f.calls.length, 1);
});

const synthetic = dealers => [{ revision: 'current', plan: () => ({ dealers }) }];

test('ordered mixed scope, local exclusions, no false zero and strict decoding', async () => {
  const links = ['missing', 'advanced', 'off', 'pause', 'spent', 'advanced', 'duplicate']
    .map(methodId => ({ ...link, methodId }));
  const dealers = [{ dealerId, links }, { dealerId: 'empty', links: [] }];
  const duplicate = { ...html, methodId: 'duplicate' };
  const f = fixture([html, api, { ...html, methodId: 'off', qualified: false },
    { ...api, methodId: 'pause', suspended: true }, { ...api, methodId: 'spent', exhausted: true },
    duplicate, duplicate], [], { planners: synthetic(dealers) });
  const request = { ...issue, dealerIds: ['unknown', dealerId, 'empty'] };
  const data = JSON.parse((await f.handle(post(request, auth.path))).body);
  assert.deepEqual(data.scope, ['!', 'xapsqax', '-']);
  const [, slots] = await decodeScope(dealers, request, data, mask);
  const results = slots.filter(Boolean).map(({ binding }) => ({ binding, ...normalizeResult('api', empty) }));
  assert.equal(aggregate(slots, results).outcome, 'partial');
  assert.equal(aggregate(slots, [{ ...results[0], binding: null }]).outcome, 'unverified');
  for (const row of ['xapsqa', 'xapsqax+', 'xapsqaz', 'bapsqax', '-------'])
    assert.equal(await decodeScope(dealers, request, { ...data, scope: ['!', row, '-'] }, mask), undefined);
  const excluded = await f.handle(post({ ...issue, dealerIds: ['unknown', 'empty'] }, auth.path));
  assert.equal(excluded.status, 200);
  assert.deepEqual(JSON.parse(excluded.body), { scope: ['!', '-'], grant: null, remainingMs: 0 });
  assert.equal(f.calls.length, 0);
});

test('maximal compact rows, 64 bindings across dealers, 65th index excluded', async () => {
  const ids = Array.from({ length: 12 }, (_, i) => String(i).padStart(64, 'd'));
  const dealers = ids.map(dealerId => ({ dealerId, links: Array(65).fill(link) }));
  const f = fixture(ids.map(dealerId => ({ ...html, dealerId })), [], { planners: synthetic(dealers) });
  const request = { ...issue, dealerIds: ids, challenge: '"'.repeat(2048) };
  const response = await f.handle(post(request, auth.path));
  assert.equal(Buffer.byteLength(response.body), 901);
  const data = JSON.parse(response.body);
  assert.deepEqual(data.scope, ['h'.repeat(64) + '+', ...Array(11).fill('b'.repeat(64) + '+')]);
  const masks = ids.map(id => [id, 1, 1]);
  const expected = await decodeScope(dealers, request, data, masks);
  assert.equal(expected.flat().filter(Boolean).length, 64);
  assert.equal(expected[0][64], null);
  data.scope[1] = 'h' + data.scope[1].slice(1);
  assert.equal(await decodeScope(dealers, request, data, masks), undefined);
  assert.ok(Buffer.byteLength((await f.handle(get('/v1/capabilities'))).body) <= 1208);
});

test('v1 vector retains repeated URL fields and canonicalizes reversed criteria keys', async () => {
  const reversed = Object.fromEntries(Object.entries(criteria).reverse());
  const request = parseRequest(post({ ...issue, criteria: reversed }, auth.path));
  const target = { url: 'https://fixture.invalid/?q=a&q=%20' };
  const { binding } = await identity(request, 'd', 0, target, 'api');
  assert.equal(binding, 'a6d0410ef878faa7deab6377a484a184889cedeccf98ee83ecd3ff7a5844e82d');
  assert.notEqual((await identity(request, 'd', 0, target, 'html')).binding, binding);
});

test('wire errors never dispatch or mutate native plans', async () => {
  const f = fixture();
  for (const [request, limit] of [[auth, 8192], [post(verify), 4096]])
    assert.equal((await f.handle({ ...request, body: ' '.repeat(limit - 1) + 'é' })).status, 413);
  for (const patch of [{ start: undefined }, { start: 'short' }, { plannerRevision: undefined }])
    assert.equal((await f.handle(post({ ...issue, ...patch }, auth.path))).status, 400);
  assert.equal((await f.handle(post({ ...issue, plannerRevision: 'unknown' }, auth.path))).status, 409);
  for (const [reason, status] of [['denied', 403], ['rate-limited', 429], ['private', 503]]) {
    const authority = { available: () => ({ suspended: false }), issue: () => ({ reason }), consume() {} };
    const response = await fixture([api], [], { authority }).handle(auth);
    assert.equal(response.status, status);
    assert.doesNotMatch(response.body, /private/);
  }
  assert.deepEqual(planner.plan(criteria), plan);
  assert.equal(f.calls.length, 0);
});

test('broadened zero requires proof for this search and actual route', async () => {
  const policy = { ...api, supersetQualified: true,
    classify: () => ({ ...empty, fidelity: 'broadened', omitted: ['issue'] }) };
  assert.equal((await fixture([policy]).run()).outcome, 'partial');
  for (const title of ['Batman', 'Other']) {
    const provesSuperset = input => input.criteria.title === title && input.link.url === link.url &&
      input.url === api.endpoint + '?q=Batman' && input.facts.omitted.join() === 'issue';
    assert.equal((await fixture([{ ...policy, provesSuperset }]).run()).outcome,
      title === 'Batman' ? 'confirmed-zero' : 'partial');
  }
});

// #087B-3BR-1. Each case runs through the same in-memory ports as hosted regression.
function authorityForReview() {
  let permitted = [];
  return {
    available: ({ path }) => path === '/v1/capabilities' ? { suspended: false, start: issue.start } : { suspended: false },
    issue({ bindings }) {
      permitted = bindings;
      return { grant: verify.grant, remainingMs: 30000 };
    },
    consume: ({ binding }) => permitted.includes(binding) ? { searchId: 'one', deadline: 30100 } : { reason: 'denied' },
  };
}

for (const [name, source, mutate] of [
  ['API to HTML', api, p => { p.method = 'html'; }],
  ['HTML to API', html, p => { p.method = 'api'; }],
  ['suspended', api, p => { p.suspended = true; }],
  ['generation', api, p => { p.generation++; }],
  ['nested rule', api, p => { p.parameters.q.accept = () => true; }],
  ['nested limit', api, p => { p.limits.search++; }],
  ['endpoint', api, p => { p.endpoint = 'https://other.invalid/items'; }],
]) test('B1 rejects policy mutation during consume — ' + name, async () => {
  const policy = { ...source, generation: 1, limits: { ...source.limits },
    parameters: Object.fromEntries(Object.entries(source.parameters).map(([k, v]) => [k, { ...v }])) };
  const authority = authorityForReview();
  const consume = authority.consume;
  authority.consume = async input => {
    const result = await consume(input);
    mutate(policy);
    return result;
  };
  const f = fixture([policy], [staticResponse], { authority });
  assert.equal((await f.handle(auth)).status, 200);
  const response = await f.handle(post(verify));
  assert.equal(f.calls.length, 0);
  assert.equal(f.charges.length, 0);
  assert.equal(response.status, 503);
});

test('B1 global suspension during consume and policy changes during reserve stop dispatch', async () => {
  for (const during of ['consume', 'reserve']) {
    let suspended = false;
    const policy = { ...api, generation: 1 };
    const authority = authorityForReview();
    authority.available = () => ({ suspended });
    authority.consume = () => {
      suspended = during === 'consume';
      return { searchId: 'one', deadline: 30100 };
    };
    const budget = { reserve() { policy.generation++; return true; }, feedback: () => true };
    const f = fixture([policy], [staticResponse], { authority, budget });
    assert.equal((await f.handle(auth)).status, 200);
    const response = await f.handle(post(verify));
    assert.equal(f.calls.length, 0);
    if (during === 'consume') assert.equal(response.status, 503);
    else assert.equal(JSON.parse(response.body).outcome, 'unverified');
  }
});

test('B1 unchanged selection dispatches once and suspended API cannot redeem as HTML', async () => {
  const policy = { ...api };
  const f = fixture([policy, html], [staticResponse], { authority: authorityForReview() });
  assert.equal((await f.run()).method, 'api');
  assert.equal(f.calls[0].authentication, 'header');
  policy.suspended = true;
  assert.equal((await f.handle(post(verify))).status, 403);
  assert.equal(f.calls.length, 1);
});

const unavailable = { status: 503, body: '{"reason":"unavailable"}' };
async function authorityReply(port, value) {
  const authority = { ...authorityForReview(), [port]: () => value };
  const f = fixture([api], [staticResponse], { authority });
  if (port === 'consume') assert.equal((await f.handle(auth)).status, 200);
  const response = await f.handle(port === 'available' ? get('/v1/capabilities') : port === 'issue' ? auth : post(verify));
  assert.equal(f.calls.length, 0);
  return response;
}

for (const port of ['available', 'issue', 'consume']) {
  const success = {
    available: { suspended: false, start: issue.start },
    issue: { grant: verify.grant, remainingMs: 30000 },
    consume: { searchId: 'one', deadline: 30100 },
  }[port];
  for (const [name, value] of [
    ['extra', { ...success, private: true }], ['contradiction', { ...success, reason: 'denied' }],
    ['array reason', { reason: ['denied'] }], ['false success', { ...success, ok: false, reason: '', suspended: true }],
  ]) test('B2 ' + port + ' rejects ' + name, async () => {
    assert.deepEqual(await authorityReply(port, value), unavailable);
  });
  test('B2 ' + port + ' validates closed denial schema', async () => {
    for (const [reason, status] of Object.entries({ denied: 403, 'rate-limited': 429, suspended: 503, unavailable: 503 }))
      assert.deepEqual(await authorityReply(port, { reason }), { status, body: JSON.stringify({ reason }) });
    for (const value of [null, false, {}, { reason: {} }, { reason: 'private' }, { reason: 'denied', extra: true }])
      assert.deepEqual(await authorityReply(port, value), unavailable);
  });
}

test('B2 rejects unexpected authority scope narrowing', async () => {
  assert.deepEqual(await authorityReply('issue', { grant: verify.grant, remainingMs: 30000, scope: ['s'] }), unavailable);
});

test('B2 authority handle, identifier and time boundaries', async () => {
  for (const n of [42, 43, 44]) {
    const token = 'X'.repeat(n);
    assert.equal((await authorityReply('available', { suspended: false, start: token })).status, n === 43 ? 200 : 503);
    assert.equal((await authorityReply('issue', { grant: token, remainingMs: 1 })).status, n === 43 ? 200 : 503);
  }
  for (const remainingMs of [0, 1, 2, 29999, 30000, 30001, 1.5, '1'])
    assert.equal((await authorityReply('issue', { grant: verify.grant, remainingMs })).status,
      [1, 2, 29999, 30000].includes(remainingMs) ? 200 : 503);
  for (const deadline of [99, 100, 30101, 100.5, '101'])
    assert.deepEqual(await authorityReply('consume', { searchId: 'one', deadline }), unavailable);
  for (const searchId of ['', 'x'.repeat(65), ['one'], 'invalid id'])
    assert.deepEqual(await authorityReply('consume', { searchId, deadline: 101 }), unavailable);
  assert.deepEqual(await authorityReply('available', { suspended: true, start: issue.start }), unavailable);
});

const mask = [[dealerId, 3, 3]];
const issuedScope = { grant: verify.grant, remainingMs: 30000, scope: ['a'] };
const decodeOne = (request = issue, rows = mask, data = issuedScope) => decodeScope(plan.dealers, request, data, rows);

test('S1 decodeScope canonicalizes insertion order and preserves the ordered v1 vector', async () => {
  const reversed = Object.fromEntries(Object.entries(criteria).reverse());
  assert.deepEqual(await decodeOne({ ...issue, criteria: reversed }), await decodeOne());
  const target = { url: 'https://fixture.invalid/?q=a&q=%20' };
  assert.equal((await identity({ ...issue, criteria: reversed }, 'd', 0, target, 'api')).binding,
    'a6d0410ef878faa7deab6377a484a184889cedeccf98ee83ecd3ff7a5844e82d');
  const selected = { ...criteria, certification: 'certified', companies: ['CGC', 'CBCS'] };
  const first = await identity({ ...issue, criteria: selected }, 'd', 0, target, 'api');
  const other = { ...selected, companies: [...selected.companies].reverse() };
  assert.notEqual(first.binding, (await identity({ ...issue, criteria: other }, 'd', 0, target, 'api')).binding);
});

test('S3 enforce independently advertised configured and available methods', async () => {
  for (const rows of [[], [[dealerId, 3, 1]], [[dealerId, 1, 2]], [[dealerId, 2, 0]], [[dealerId, 4, 4]],
    [[dealerId, 3, '3']], [...mask, ...mask], [[dealerId, 3, 3, 0]]])
    assert.equal(await decodeOne(issue, rows), undefined);
  assert.equal(await decodeOne(issue, [[dealerId, 2, 2]], { ...issuedScope, scope: ['h'] }), undefined);
  assert.ok(await decodeOne(issue, [[dealerId, 2, 2]]));
});

const authorized = await identity(issue, dealerId, 0, link, 'api');
const zero = { binding: authorized.binding, ...normalizeResult('api', empty) };
for (const [name, patch] of [
  ['positive count', { count: 5 }], ['partial fidelity', { fidelity: 'partial' }],
  ['unknown fidelity', { fidelity: 'unknown' }], ['negative count', { count: -1 }],
  ['fractional count', { count: 0.5 }], ['unsafe count', { count: Number.MAX_SAFE_INTEGER + 1 }],
  ['incomplete count contract', { count: null, countComplete: true }], ['reason', { reason: 'match' }],
  ['count flag type', { countComplete: 1 }], ['unexpected field', { extra: 1 }],
  ['omitted criterion', { omitted: ['issue'] }], ['S3 method mismatch', { method: 'html' }],
  ['review contradiction', { fidelity: 'partial', count: 5, method: 'html' }],
]) test('S2 reject zero with ' + name, async () => {
  const [slots] = await decodeOne();
  assert.equal(aggregate(slots, [{ ...zero, ...patch }]).outcome, 'unverified');
});

test('S2 accept only complete exact or proven broad zero and retain unresolved exclusions', async () => {
  const [slots] = await decodeOne();
  const broad = { ...zero, fidelity: 'broadened', omitted: ['issue'] };
  for (const valid of [zero, broad, { ...zero, count: null, countComplete: false }]) {
    assert.equal(aggregate(slots, [valid]).outcome, 'confirmed-zero');
    assert.equal(aggregate([null, ...slots, null], [valid]).outcome, 'partial');
  }
  for (const invalid of [{ ...broad, coverageComplete: false }, { ...zero, binding: undefined },
    { ...zero, binding: 'b'.repeat(64) }, { ...broad, omitted: ['issue', 'issue'] },
    { ...broad, omitted: ['unknown'] }, { ...zero, count: '0' }, null])
    assert.equal(aggregate(slots, [invalid]).outcome, 'unverified');
  for (const results of [[], [zero, zero]]) assert.equal(aggregate(slots, results).outcome, 'unverified');
});

test('M1 configurable request and capability limits share 1–12 boundaries', async () => {
  for (const dealerLimit of [0, 13, 1.5, '1']) assert.throws(() => fixture([api], [], { dealerLimit }));
  for (const dealerLimit of [1, 2, 11, 12]) {
    for (const n of [dealerLimit - 1, dealerLimit, dealerLimit + 1]) {
      const ids = Array.from({ length: n }, (_, i) => 'd' + i);
      const req = post({ ...issue, dealerIds: ids }, auth.path);
      assert.equal(Boolean(parseRequest(req, dealerLimit)), n >= 1 && n <= dealerLimit);
      const f = fixture(ids.map(dealerId => ({ ...api, dealerId })), [], { dealerLimit });
      assert.equal((await f.handle(get('/v1/capabilities'))).status, n > dealerLimit ? 503 : 200);
      assert.equal((await f.handle(req)).status, n >= 1 && n <= dealerLimit ? 200 : 400);
    }
  }
});

test('M2 capabilities are advisory for ambiguous routes', async () => {
  const f = fixture([api, api]);
  assert.deepEqual(JSON.parse((await f.handle(get('/v1/capabilities'))).body).dealers, [[dealerId, 2, 2]]);
  assert.deepEqual(JSON.parse((await f.handle(auth)).body), { grant: null, remainingMs: 0, scope: ['x'] });
});

test('B1 fail closed across generations between issue and verify', async () => {
  const policy = { ...api, generation: 4 };
  const f = fixture([policy]);
  assert.equal((await f.handle(auth)).status, 200);
  policy.generation++;
  assert.deepEqual(await f.handle(post(verify)), unavailable);
  assert.equal(f.charges.length + f.calls.length, 0);
});

test('B1 recheck before redirect reservation and preserve the frozen restrictions', async () => {
  const policy = { ...html };
  const location = html.redirectEndpoint + new URL(link.url).search;
  let sends = 0;
  const f = fixture([policy], [], { sendOnce() {
    sends++;
    policy.suspended = true;
    return { ...staticResponse, status: 302, location };
  } });
  assert.equal((await f.run()).outcome, 'unverified');
  assert.equal(sends, 1);
  assert.equal(f.charges.length, 1);
  assert.ok(Object.isFrozen(f.charges[0].limits));
  assert.equal(Object.isFrozen(policy.limits), false);
});

test('B2 consume success bounds and closed post-consumption availability', async () => {
  for (const [n, deadline] of [[1, 101], [2, 102], [63, 30099], [64, 30100]]) {
    const authority = authorityForReview();
    authority.consume = () => ({ searchId: 'x'.repeat(n), deadline });
    const f = fixture([html], [staticResponse], { authority });
    assert.equal((await f.run()).outcome, 'exact-positive');
    assert.equal(f.calls[0].deadline, Math.min(deadline, 10100));
  }
  const authority = authorityForReview();
  let consumed = false;
  authority.available = () => consumed ? { suspended: false, start: issue.start } : { suspended: false };
  authority.consume = () => {
    consumed = true;
    return { searchId: 'one', deadline: 30100 };
  };
  const f = fixture([html], [], { authority });
  assert.equal((await f.handle(auth)).status, 200);
  assert.deepEqual(await f.handle(post(verify)), unavailable);
  assert.equal(f.calls.length + f.charges.length, 0);
});

test('B2 all-excluded scope cannot receive usable authority and scope arrays are immutable', async () => {
  const authority = authorityForReview();
  let received;
  authority.issue = ({ scope, bindings }) => {
    received = { scope, bindings };
    return { grant: verify.grant, remainingMs: 1 };
  };
  const f = fixture([html], [], { authority });
  assert.deepEqual(await f.handle(post({ ...issue, dealerIds: ['missing'] }, auth.path)), unavailable);
  assert.deepEqual(received.scope, ['!']);
  assert.ok(Object.isFrozen(received.scope) && Object.isFrozen(received.bindings));
  assert.equal(f.calls.length, 0);
});

test('S1 reject noncanonical criteria at identity and decoding boundaries', async () => {
  const request = { ...issue, criteria: { ...criteria, title: ' Batman' } };
  await assert.rejects(identity(request, dealerId, 0, link, 'html'), /invalid-criteria/);
  assert.equal(await decodeOne(request), undefined);
});

test('S2/S3 closed result validator covers normalized successes and failures', async () => {
  const [[slot]] = await decodeOne();
  for (const facts of [exact, empty, null, { ...exact, fidelity: 'partial' },
    { ...empty, fidelity: 'broadened', omitted: ['priceMax'] }]) {
    const record = { binding: slot.binding, ...normalizeResult(slot.method, facts) };
    assert.equal(validVerification(slot, record), true);
    for (const patch of [{ reason: 'private' }, { binding: 'stale' }, { method: 'html' },
      { outcome: 'invalid' }, { coverageComplete: 1 }, { omitted: null }, { count: NaN }])
      assert.equal(validVerification(slot, { ...record, ...patch }), false);
  }
  assert.equal(validVerification(slot, { ...zero, count: Number.MAX_SAFE_INTEGER }), false);
  for (const count of [1, Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER + 1])
    assert.equal(validVerification(slot, { ...zero, outcome: 'exact-positive', reason: 'match', count }),
      Number.isSafeInteger(count));
  assert.equal(aggregate([slot, slot], [zero]).outcome, 'unverified');
  assert.equal(aggregate([null, null], []).outcome, 'unverified');
});

test('M1/D20 maximum-width release, revision and dealer capability fields', async () => {
  const ids = Array.from({ length: 12 }, (_, i) => String(i).padStart(64, 'd'));
  const f = fixture(ids.flatMap(dealerId => [{ ...api, dealerId }, { ...html, dealerId }]), [], {
    release: 'r'.repeat(64), planners: ids.slice(0, 2).map(revision => ({ ...planner, revision })),
  });
  const caps = await f.handle(get('/v1/capabilities'));
  assert.equal(Buffer.byteLength(caps.body), 1208);
  assert.deepEqual(JSON.parse(caps.body).dealers, ids.map(id => [id, 3, 3]));
});

// #087B-4A D48. Model Wrangler's Data module with exact bytes, without a provider dependency.
const stage = { STAGE: 'TEST' };
const request = ({ path, method, body }) => new Request('https://test.invalid' + path,
  { method, body: method === 'GET' ? undefined : body });
async function loadWorker() {
  const hook = registerHooks({
    load(url, context, next) {
      if (url !== new URL('../data/dealers.runtime.json', import.meta.url).href) return next(url, context);
      return { format: 'module', shortCircuit: true,
        source: `export default Uint8Array.from(atob('${data.toString('base64')}'), c => c.charCodeAt(0)).buffer;` };
    },
  });
  try { return (await import('../gateway/cloudflare/worker.mjs')).default; }
  finally { hook.deregister(); }
}
const worker = await loadWorker();

async function checkResponse(pending, status, expected) {
  const result = await pending;
  assert.equal(result.status, status);
  assert.equal(result.headers.get('Cache-Control'), 'no-store');
  assert.equal(result.headers.get('Content-Type'), 'application/json');
  assert.equal(result.headers.get('Access-Control-Allow-Origin'), null);
  assert.deepEqual(await result.json(), expected);
}

test('D48 isolated configuration and cold Worker package', async () => {
  const config = JSON.parse(read('gateway/cloudflare/wrangler.jsonc'));
  assert.deepEqual(config, {
    name: 'comic-finder-d48-test', main: 'worker.mjs', compatibility_date: '2026-01-01',
    workers_dev: false, preview_urls: false, observability: { enabled: false },
    vars: stage, rules: [{ type: 'Data', globs: ['**/dealers.runtime.json'], fallthrough: true }],
  });
  const health = request(get('/health'));
  await Promise.all([
    checkResponse(worker.fetch(health, stage), 200, { ok: true }),
    checkResponse(worker.fetch(request(get('/v1/capabilities')), stage), 200,
      { release: 'd48-test-1', apiVersion: 1, plannerRevisions: ['planner-898e806'], suspended: true, dealers: [] }),
  ]);
  for (const env of [undefined, {}, { STAGE: 'PROD' }])
    await checkResponse(worker.fetch(health, env), 403, { reason: 'denied' });
  for (const bad of [data.subarray(1), {}, undefined])
    await checkResponse(testWorker(bad).fetch(health, stage), 503, { reason: 'unavailable' });
});

test('D48 suspended wire contracts and raw UTF-8 ceilings', async () => {
  for (const [value, path, limit] of [[issue, '/v1/authorize', 8192], [verify, '/v1/verify', 4096]]) {
    await checkResponse(worker.fetch(request(post(value, path)), stage), 409, { reason: 'incompatible-planner' });
    const json = JSON.stringify({ ...value, plannerRevision: 'planner-898e806',
      criteria: { ...criteria, title: 'Café' } });
    for (const size of [limit - 1, limit, limit + 1]) {
      const body = Buffer.from(json + ' '.repeat(size - Buffer.byteLength(json)));
      const split = body.indexOf(0xc3) + 1;
      const stream = new ReadableStream({ start(controller) {
        controller.enqueue(body.subarray(0, split));
        controller.enqueue(body.subarray(split, limit));
        controller.enqueue(body.subarray(limit));
        controller.close();
      } });
      const input = new Request('https://test.invalid' + path, { method: 'POST', body: stream, duplex: 'half' });
      await checkResponse(worker.fetch(input, stage), size > limit ? 413 : 503,
        { reason: size > limit ? 'request-too-large' : 'suspended' });
    }
  }
});

test('D48 rejects malformed envelopes and stream failures without reflection', async () => {
  const broken = new ReadableStream({ pull(controller) { controller.error(new Error('private')); } });
  for (const input of [request(get('/health?private')), request(get('/unknown')), request(post({})),
    new Request('https://test.invalid/health', { method: 'OPTIONS' }),
    new Request('http://test.invalid/health'),
    new Request('https://test.invalid/health', { headers: { 'Content-Encoding': 'gzip' } }),
    ...[broken, Uint8Array.of(255)].map(body => new Request('https://test.invalid/v1/verify',
      { method: 'POST', body, duplex: 'half' }))])
    await checkResponse(worker.fetch(input, stage), 400, { reason: 'invalid-request' });
});

test('D48 stops oversized streams without waiting for EOF or making subrequests', async t => {
  const outbound = t.mock.method(globalThis, 'fetch', () => { throw new Error('unexpected egress'); });
  let cancelled = false;
  const body = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(4097)); },
    cancel() { cancelled = true; },
  });
  const input = new Request('https://test.invalid/v1/verify', { method: 'POST', body, duplex: 'half' });
  await checkResponse(worker.fetch(input, stage), 413, { reason: 'request-too-large' });
  assert.equal(cancelled, true);
  const cold = testWorker(data);
  for (const value of [issue, verify]) {
    const path = value === issue ? '/v1/authorize' : '/v1/verify';
    const synthetic = post({ ...value, plannerRevision: 'planner-898e806' }, path);
    await checkResponse(cold.fetch(request(synthetic), stage), 503, { reason: 'suspended' });
  }
  assert.equal(outbound.mock.callCount(), 0);
});

// #087B-4A-1. Execute the actual dry-run artifacts with Wrangler's locked runtime.
test('D48 workerd package and suspended HTTP contract', async t => {
  const { createRequire } = await import('node:module');
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, mkdirSync, cpSync, readdirSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { basename, join } = await import('node:path');
  const require = createRequire(import.meta.url);
  const { Miniflare, convertV4MiniflareOptions: convert } = createRequire(require.resolve('wrangler'))('miniflare');
  const cwd = mkdtempSync(join(tmpdir(), 'd48-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const config = 'gateway/cloudflare/wrangler.jsonc';
  const settings = JSON.parse(read(config));
  const out = join(cwd, 'out');
  mkdirSync(out);
  for (const file of ['gateway', 'js', 'data/dealers.runtime.json']) {
    cpSync(new URL('../' + file, import.meta.url), join(cwd, file), {
      recursive: true, filter: path => !basename(path).startsWith('.'),
    });
  }
  const cli = join(require.resolve('wrangler/package.json'), '..', 'bin', 'wrangler.js');
  execFileSync(process.execPath, [cli,
    'deploy', '--dry-run', '--config', config, '--outdir', out], {
    cwd, env: { PATH: process.env.PATH, HOME: cwd, WRANGLER_SEND_METRICS: 'false' },
  });
  const names = readdirSync(out);
  const binary = names.find(name => /^[a-f0-9]+-dealers\.runtime\.json$/.test(name));
  assert.ok(binary);
  assert.deepEqual(names.sort(), [binary, 'README.md', 'worker.js', 'worker.js.map'].sort());
  const bytes = readFileSync(join(out, binary));
  assert.deepEqual(bytes, data);
  const source = readFileSync(join(out, 'worker.js'));
  let outbound = 0;
  const options = {
    cf: false, host: '127.0.0.1', compatibilityDate: settings.compatibility_date,
    bindings: settings.vars, modulesRoot: out, modules: [
      { type: 'ESModule', path: join(out, 'worker.js'), contents: source.toString() },
      { type: 'Data', path: join(out, binary), contents: bytes },
    ],
    outboundService() { outbound++; throw new Error('unexpected egress'); },
  };
  const runtime = new Miniflare(convert(options));
  try {
    await runtime.ready;
    const send = (path, body) => runtime.dispatchFetch('https://test.invalid' + path,
      body === undefined ? {} : { method: 'POST', body });
    const health = () => checkResponse(send('/health'), 200, { ok: true });
    const start = performance.now();
    await Promise.all([health(), checkResponse(send('/v1/capabilities'), 200,
      { release: 'd48-test-1', apiVersion: 1, plannerRevisions: ['planner-898e806'], suspended: true, dealers: [] })]);
    const first = performance.now() - start;
    const warm = [];
    for (let i = 0; i < 20; i++) {
      const before = performance.now();
      await health();
      warm.push(performance.now() - before);
    }
    warm.sort((a, b) => a - b);
    t.diagnostic(`First pair ${first.toFixed(2)} ms, warm median ${((warm[9] + warm[10]) / 2).toFixed(2)} ms, p95 ${warm[18].toFixed(2)} ms`);
    for (const [value, path, limit] of [[issue, '/v1/authorize', 8192], [verify, '/v1/verify', 4096]]) {
      await checkResponse(send(path, JSON.stringify(value)), 409, { reason: 'incompatible-planner' });
      await checkResponse(send(path, 'bad'), 400, { reason: 'invalid-request' });
      const json = JSON.stringify({ ...value, plannerRevision: 'planner-898e806' });
      for (const size of [limit - 1, limit, limit + 1]) {
        const body = json + ' '.repeat(size - Buffer.byteLength(json));
        await checkResponse(send(path, body), size > limit ? 413 : 503,
          { reason: size > limit ? 'request-too-large' : 'suspended' });
      }
    }
    await runtime.setOptions(convert({ ...options, bindings: { STAGE: 'PROD' } }));
    await checkResponse(send('/health'), 403, { reason: 'denied' });
    await runtime.setOptions(convert({ ...options, modules: [options.modules[0],
      { ...options.modules[1], contents: bytes.subarray(1) }] }));
    await checkResponse(send('/health'), 503, { reason: 'unavailable' });
    // OP7. Run both Workers in workerd with a real private service binding.
    const driver = JSON.parse(read('tests/d48/wrangler.jsonc'));
    assert.deepEqual(driver, {
      name: 'comic-finder-d48-driver', main: 'driver.mjs', compatibility_date: settings.compatibility_date,
      workers_dev: false, preview_urls: false, observability: { enabled: false },
      vars: { STAGE: 'TEST', CLOSE_MS: '0' }, services: [{ binding: 'TARGET', service: settings.name }],
    });
    const { cf, host, ...gateway } = options;
    const pair = bindings => convert({ cf, host, workers: [
      { name: driver.name, compatibilityDate: driver.compatibility_date, bindings,
        modules: [{ type: 'ESModule', path: driver.main, contents: read('tests/d48/driver.mjs').toString() }],
        serviceBindings: { TARGET: settings.name }, outboundService: options.outboundService },
      { ...gateway, name: settings.name },
    ] });
    const probe = index => runtime.dispatchFetch('https://driver.invalid/' + index);
    await runtime.setOptions(pair(driver.vars));
    assert.equal((await probe(0)).status, 403);
    await runtime.setOptions(pair({ ...driver.vars, CLOSE_MS: String(Date.now() + 60000) }));
    let completed = 0;
    const exercise = reserveExercise(async index => {
      assert.equal(index, completed);
      const result = await probe(index);
      assert.equal(result.status, 204, 'OP7 fixture ' + index);
      assert.equal(result.headers.get('Cache-Control'), 'no-store');
      assert.equal(await result.clone().text(), '');
      completed++;
      return result;
    }, () => true);
    await exercise();
    assert.equal(completed, 12);
    await runtime.setOptions(pair(driver.vars));
    await assert.rejects(exercise(), /reservation spent/);
    assert.equal((await probe(11)).status, 403);
    assert.equal(outbound, 0);
  } finally { await runtime.dispose(); }
});

// #087B-4A-OP OP7. No remote account or remote binding in regression.
test('OP7 private driver rejects bad ingress and never retries or reflects failures', async t => {
  const { default: driver } = await import('./d48/driver.mjs');
  t.mock.method(Date, 'now', () => 100000);
  let calls = 0;
  const env = { STAGE: 'TEST', CLOSE_MS: '160000', TARGET: { fetch() { calls++; throw Error('private'); } } };
  const input = (suffix = '0', init = {}) => new Request('https://driver.invalid/' + suffix, init);
  for (const request of [input('12'), input('13'), input('-1'), input('00'), input('0?x'), input('0', { method: 'POST' }),
    input('0', { method: 'POST', body: 'private' }), new Request('https://other.invalid/0')])
    assert.equal((await driver.fetch(request, env)).status, 403);
  for (const overrides of [{ STAGE: 'PROD' }, ...['99999', '100000', '160001', 'bad', '0'].map(CLOSE_MS => ({ CLOSE_MS }))])
    assert.equal((await driver.fetch(input(), { ...env, ...overrides })).status, 403);
  assert.equal(calls, 0);
  for (const CLOSE_MS of ['100001', '159999', '160000']) {
    const result = await driver.fetch(input(), { ...env, CLOSE_MS });
    assert.equal(result.status, 502);
    assert.equal(await result.text(), '');
  }
  assert.equal(calls, 3);
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  for (const response of [new Response('private', { headers }), Response.redirect('https://other.invalid'),
    new Response('{"ok":true}', { headers: { ...headers, 'Set-Cookie': 'private' } })]) {
    const TARGET = { fetch(request) {
      assert.equal(request.redirect, 'manual');
      return response;
    } };
    assert.equal((await driver.fetch(input(), { ...env, TARGET })).status, 502);
  }
});

test('OP7 single caller burns the whole reservation before asynchronous dispatch', async () => {
  assert.throws(() => reserveExercise(null), /missing transport/);
  for (const failure of [null, 0, 5, 11]) {
    const calls = [];
    const run = reserveExercise(async index => {
      calls.push(index);
      if (index === failure) throw Error('lost acknowledgement');
      return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
    }, () => true);
    const pending = run();
    await assert.rejects(run(), /reservation spent/);
    if (failure === null) await pending;
    else await assert.rejects(pending, /lost acknowledgement/);
    await assert.rejects(run(), /reservation spent/);
    assert.deepEqual(calls, Array.from({ length: failure === null ? 12 : failure + 1 }, (_, i) => i));
  }
  for (const response of [new Response(null, { status: 502 }), new Response(null, { status: 204 })]) {
    let calls = 0;
    const run = reserveExercise(() => { calls++; return response; }, () => true);
    await assert.rejects(run(), /qualification failed/);
    await assert.rejects(run(), /reservation spent/);
    assert.equal(calls, 1);
  }
});

test('OP7 requires external admission across callers, restarts and uncertain outcomes', async () => {
  let spent = false;
  let calls = 0;
  // Local substitute only. Neither Worker owns this decision.
  async function spendOnce(...args) {
    assert.deepEqual(args, ['087B-4A-OP', 12, 24]);
    if (spent) return false;
    spent = true;
    return true;
  }
  const probe = () => {
    assert.ok(spent);
    calls++;
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  };
  assert.throws(() => reserveExercise(probe), /missing admission/);
  const first = reserveExercise(probe, spendOnce)();
  await assert.rejects(reserveExercise(probe, spendOnce)(), /admission denied/);
  await first;
  await assert.rejects(reserveExercise(probe, spendOnce)(), /admission denied/);
  for (const answer of [false, null, undefined, 1, 'true'])
    await assert.rejects(reserveExercise(probe, () => answer)(), /admission denied/);
  const ambiguous = reserveExercise(probe, async () => { throw Error('lost admission'); });
  await assert.rejects(ambiguous(), /lost admission/);
  await assert.rejects(ambiguous(), /reservation spent/);
  assert.equal(calls, 12);
});

test('087C HTTP 1A permits only the reviewed Reece’s array key', () => {
  const key = 'grading_company[]', rules = { [key]: { ...literal('CGC'), repeat: true } };
  const query = '?grading_company%5B%5D=CGC';
  assert.ok(allowed(html.endpoint + query, html.endpoint, rules));
  assert.ok(!allowed(api.endpoint + query, api.endpoint, rules));
  assert.ok(!allowed(html.endpoint + '?q[]=CGC', html.endpoint, { 'q[]': literal('CGC') }));
});

import { disposition, liveCases } from './d48/live.mjs';

test('D54 scoped TEST caller stops on incomplete qualification and separates failure categories', async () => {
  const yes = { sends: 1, status: 200, outcome: 'exact-positive', reason: 'match', count: 42,
    coverageComplete: true, countComplete: true };
  const zero = { ...yes, outcome: 'confirmed-zero', reason: 'explicit-empty', count: 0 };
  const config = JSON.parse(read('tests/d48/live.jsonc'));
  assert.deepEqual(config.services, [{ binding: 'TARGET', service: 'comic-finder-d48-test', remote: true }]);
  assert.equal(config.workers_dev, false);
  assert.equal(config.preview_urls, false);
  for (const budget of ['0', '6', '05', '', undefined])
    await assert.rejects(liveCases(budget, assert.fail, assert.fail), /invalid-budget/);
  for (const budget of ['1', '4', '5']) {
    const calls = [];
    await liveCases(budget, async name => {
      calls.push(name);
      return Response.json({ data: calls.length % 2 ? yes : zero });
    }, () => {});
    assert.deepEqual(calls, Array.from({ length: Number(budget) }, (_, i) => 'case' + i));
  }
  for (const [change, category] of [[{ sends: 2 }, 'incomplete'], [{ status: 429 }, 'access-restriction'],
    [{ status: 503 }, 'external-availability'], [{ outcome: 'partial' }, 'incomplete'],
    [{ outcome: 'potential-positive' }, 'fidelity-incomplete'], [{ count: 0 }, 'contract-defect']])
    assert.equal(disposition({ ...yes, ...change }), category);
  for (const invoke of [() => Response.json({ data: null }), () => new Response(null, { status: 403 }),
    () => { throw Error('offline'); }]) {
    const events = [];
    await assert.rejects(liveCases('5', invoke, (i, status) => events.push([i, status])), /incomplete/);
    assert.equal(events.length, 2);
    assert.deepEqual(events[0], [0, 'reserved']);
    assert.equal(events[1][0], 0);
  }
});

import { rejectionPair } from './d48/exercise.mjs';

test('HTTP-1B-M1 concurrent rejection records both outcomes before teardown', async () => {
  for (const first of [0, 1]) {
    const events = [];
    const outcome = rejectionPair(async index => {
      if (index === first) return Response.json({ reason: 'clock' }, { status: 503 });
      await new Promise(resolve => setImmediate(resolve));
      return Response.json({ data: { rejected: 400 }, reads: 12, writes: 30, bytes: 32768 });
    }, record => events.push(record));
    await assert.rejects(outcome, /rejection-pair/);
    assert.deepEqual(events.map(e => e.index), [first, 1 - first]);
    assert.equal(events[0].reason, 'clock');
    assert.equal(events[1].rejected, 400);
  }
  const records = [];
  await assert.rejects(rejectionPair(i => {
    if (i) throw Error('private');
    return new Response(null, { status: 403 });
  }, record => records.push(record)), /rejection-pair/);
  assert.equal(records.length, 2);
  assert.deepEqual(records.map(r => r.status).sort(), [403, null]);
  assert.doesNotMatch(JSON.stringify(records), /private/);
  const ok = { data: { rejected: 400 }, reads: 10, writes: 29, bytes: 32768 };
  const recorded = [];
  await rejectionPair(() => Response.json(ok), event => recorded.push(event));
  assert.equal(recorded.length, 2);
  for (const bytes of [9999999, 10000000, 10000001]) {
    const pair = rejectionPair(() => Response.json({ ...ok, bytes }), () => {});
    if (bytes < 10000000) await pair;
    else await assert.rejects(pair, /rejection-pair/);
  }
});

import { verifyDealer } from '../js/verification.mjs';

test('087C-FE-1 rejects failed, malformed, contradictory and stale verification', async () => {
  const dealer = plan.dealers.find(d => d.dealerId === dealerId);
  const run = (send, signal = new AbortController().signal, target = dealer, started) =>
    verifyDealer(target, criteria, { send, plannerRevision: 'current', challenge: () => issue.challenge }, signal, started);
  let calls = 0;
  const count = () => { calls++; };
  await run(count, undefined, { ...dealer, dealerId: 'other' });
  await run(count, undefined, dealer, performance.now() - 30000);
  assert.equal(calls, 0);
  for (const [path, fail] of [
    ['/v1/capabilities', () => { throw Error('offline'); }],
    ['/v1/authorize', () => ({ status: 403 })],
    ['/v1/verify', () => ({ status: 200, body: '{' })],
    ['/v1/verify', r => ({ ...r, body: r.body.replace('"count":3', '"count":0') })],
    ['/v1/verify', r => ({ ...r, body: '{"count":0,' + r.body.slice(1) })],
  ]) {
    const f = fixture();
    const paths = [];
    const result = await run(async request => {
      paths.push(request.path);
      const reply = await f.handle(request);
      return request.path === path ? fail(reply) : reply;
    });
    assert.equal(result.outcome, 'unverified');
    assert.deepEqual(paths, ['/v1/capabilities', '/v1/authorize', '/v1/verify'].slice(0, paths.indexOf(path) + 1));
  }
  const abort = new AbortController();
  const late = Promise.withResolvers();
  let active;
  const pending = run((_, signal) => { active = signal; return late.promise; }, abort.signal);
  abort.abort();
  assert.ok(active.aborted);
  assert.equal((await pending).outcome, 'unverified');
  late.resolve(await fixture().handle(get('/v1/capabilities')));
});

test('087C-FE-1 individual timeout and two active verification slots', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const dealer = { dealerId, links: [link, link, link] };
  const signals = [];
  const ready = Promise.withResolvers();
  const f = fixture();
  const result = verifyDealer(dealer, criteria, { plannerRevision: 'current', challenge: () => issue.challenge,
    async send(request, signal) {
      if (request.path === '/v1/capabilities') return f.handle(request);
      if (request.path === '/v1/authorize') return { status: 200,
        body: JSON.stringify({ grant: verify.grant, remainingMs: 30000, scope: ['hhh'] }) };
      signals.push(signal);
      if (signals.length === 2) ready.resolve();
      if (signals.length === 3) throw Error('offline');
      return new Promise(() => {});
    } }, new AbortController().signal);
  await ready.promise;
  t.mock.timers.tick(9999);
  assert.equal(signals.length, 2);
  assert.ok(signals.every(s => !s.aborted));
  t.mock.timers.tick(1);
  assert.ok(signals.every(s => s.aborted));
  assert.equal((await result).outcome, 'unverified');
  assert.equal(signals.length, 3);
});

test('087C-FE-1 suspended capabilities skip challenge and overall deadline stops stalled authorization', async t => {
  const dealer = plan.dealers.find(d => d.dealerId === dealerId);
  const parent = new AbortController();
  let challenges = 0;
  const gateway = { plannerRevision: 'current', send: fixture([]).handle, challenge() { challenges++; } };
  assert.equal((await verifyDealer(dealer, criteria, gateway, parent.signal)).outcome, 'unverified');
  assert.equal(challenges, 0);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const started = Promise.withResolvers();
  gateway.send = fixture().handle;
  gateway.challenge = (_, signal) => {
    started.resolve(signal);
    return new Promise(() => {});
  };
  const result = verifyDealer(dealer, criteria, gateway, parent.signal);
  const signal = await started.promise;
  t.mock.timers.tick(29999);
  assert.ok(!signal.aborted);
  t.mock.timers.tick(1);
  assert.ok(signal.aborted);
  t.mock.timers.tick(1);
  assert.equal((await result).outcome, 'unverified');
});

import { ingress, permitted, criteria as reviewed } from '../gateway/browser.mjs';
import { frame, siteverify } from '../gateway/cloudflare/browser.mjs';

test('087C-FE-2 exact TEST ingress, no administration, sessions or scope expansion', async () => {
  const key = 'd'.repeat(64);
  const env = { STAGE: 'TEST', TEST_ORIGIN: 'https://app.invalid', TEST_GATEWAY: 'https://gateway.invalid',
    SITE_KEY: 'public', TURNSTILE_SECRET: 'private', TESTER_DIGEST: await digest(key) };
  const headers = { Origin: env.TEST_ORIGIN, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
  const path = '/v1/authorize';
  const valid = { ...issue, criteria: reviewed, plannerRevision: 'http-1c' };
  const envelope = changes => ({ method: 'POST', path, body: JSON.stringify({ ...valid, ...changes }) });
  assert(permitted(envelope({})));
  for (const change of [{ criteria }, { dealerIds: ['hipcomic'] }, { dealerIds: [dealerId, 'hipcomic'] },
    { plannerRevision: 'old' }, { plannerRevision: 'http-1b' }, { session: 'fake' }]) assert(!permitted(envelope(change)));
  for (const suffix of ['/open', '/v1/session', path + '?query', '/case0', '/inspect', '/health']) {
    assert.equal((await ingress(new Request(env.TEST_GATEWAY + suffix,
      { method: 'POST', body: envelope({}).body, headers }), env, assert.fail)).status, 403);
  }
  for (const change of [{ STAGE: 'LIVE' }, { TEST_GATEWAY: env.TEST_ORIGIN }, { TURNSTILE_SECRET: '' },
    { OPERATOR_DIGEST: env.TESTER_DIGEST }, { TEST_ORIGIN: '*' }]) {
    assert.equal((await ingress(new Request(env.TEST_GATEWAY + path, { method: 'POST', body: envelope({}).body,
      headers }), { ...env, ...change }, assert.fail)).status, 403);
  }
  for (const names of ['authorization, x-operator', 'content-type']) {
    assert.equal((await ingress(new Request(env.TEST_GATEWAY + path, { method: 'OPTIONS', headers: {
      Origin: headers.Origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': names,
    } }), env, assert.fail)).status, 403);
  }
});

test('087C-FE-2 Siteverify binds start, action and hostname and never follows or retries', async () => {
  const env = { TEST_GATEWAY: 'https://gateway.invalid', TURNSTILE_SECRET: 'secret' };
  const good = { success: true, cdata: issue.start, hostname: 'gateway.invalid', action: 'reeces' };
  for (const invalid of [{ success: false }, { cdata: 'different' }, { hostname: 'app.invalid' }, { action: 'other' }])
    assert.deepEqual(await siteverify(env, issue, () => Response.json({ ...good, ...invalid })), { valid: false });
  for (const size of [4095, 4096, 4097]) {
    const check = siteverify(env, issue, () => new Response(JSON.stringify(good).padEnd(size)));
    if (size > 4096) await assert.rejects(check);
    else assert.deepEqual(await check, { valid: true });
  }
  let calls = 0;
  await assert.rejects(siteverify(env, issue, (_, init) => {
    calls++;
    assert.equal(init.redirect, 'manual');
    return Response.redirect(env.TEST_GATEWAY);
  }), /validation/);
  assert.equal(calls, 1);
});

import { clientIdentity } from '../gateway/browser.mjs';
import { searches as qualified, rawSearches as rawQualified } from '../gateway/reeces-cases.mjs';

test('FE-3 anonymous edge identity, TEST restriction and exact JSON preflight', async () => {
  const key = 'c'.repeat(64);
  const client = await clientIdentity('2001:db8::1', key);
  assert.match(client, /^[a-zA-Z0-9_-]{43}$/);
  assert.equal(await clientIdentity('2001:0db8:0:0:0:0:0:1', key), client);
  assert.notEqual(await clientIdentity('2001:db8::2', key), client);
  assert.notEqual(await clientIdentity('2001:db8::1', 'd'.repeat(64)), client);
  for (const value of ['', null, '127.1', '300.2.3.4', '192.0.2.1,192.0.2.2', '::g'])
    await assert.rejects(clientIdentity(value, key));
  for (const length of [63, 65]) await assert.rejects(clientIdentity('192.0.2.2', 'c'.repeat(length)));
  const env = { STAGE: 'TEST', APP_ORIGIN: 'https://app.invalid', GATEWAY_ORIGIN: 'https://gateway.invalid',
    SITE_KEY: 'public', TURNSTILE_SECRET: 'private', CLIENT_KEY: key, TEST_CLIENT: client };
  const headers = { Origin: env.APP_ORIGIN, 'CF-Connecting-IP': '2001:db8::1',
    'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' };
  const pre = (change, config) => ingress(new Request(env.GATEWAY_ORIGIN + '/v1/verify',
    { method: 'OPTIONS', headers: { ...headers, ...change } }), { ...env, ...config }, assert.fail);
  for (const change of [{ 'CF-Worker': 'other' }, { 'CF-Connecting-IP': '2001:db8::2' },
    { Origin: 'https://other.invalid' }, { 'Access-Control-Request-Headers': 'authorization,content-type' }])
    assert.equal((await pre(change)).status, 403);
  assert.equal((await pre({}, { TEST_CLIENT: '' })).status, 403);
  // DOM-4: one additional exact IPv4 address alongside the original IPv6 identity.
  const address = '192.0.2.19', secret = 'a'.repeat(64);
  const ipv4 = { 'CF-Connecting-IP': address };
  const binding = secret + ':' + await clientIdentity(address, secret);
  const dual = { TEST_IPV4: binding };
  assert.equal((await pre(ipv4)).status, 403);
  assert.equal((await pre(ipv4, dual)).status, 204);
  assert.equal((await pre({}, dual)).status, 204);
  for (const other of ['192.0.2.18', '192.0.2.20', '2001:db8::2', '::ffff:192.0.2.19', '192.0.2.19/32'])
    assert.equal((await pre({ 'CF-Connecting-IP': other, 'X-Forwarded-For': address }, dual)).status, 403);
  for (const bad of ['', binding.slice(1), binding + 'a', binding + ':' + binding, binding.replace(':', ',')])
    assert.equal((await pre(ipv4, { TEST_IPV4: bad })).status, 403);
  assert.equal((await pre(ipv4, { ...dual, TEST_CLIENT: '' })).status, 403);
  assert.equal((await pre({ ...ipv4, 'CF-Worker': 'other' }, dual)).status, 403);
  const caps = new Request(env.GATEWAY_ORIGIN + '/v1/capabilities', { headers: { Origin: env.APP_ORIGIN, ...ipv4 } });
  const expected = await clientIdentity(address, key);
  for (const STAGE of ['TEST', 'BETA']) {
    const answer = await ingress(caps, { ...env, ...dual, STAGE }, (_, identity) => {
      assert.equal(identity, expected);
      return { status: 200, body: '{}' };
    });
    assert.equal(answer.status, 200);
  }
  for (const STAGE of ['TEST', 'BETA']) {
    const r = await pre({}, { STAGE });
    assert.equal(r.status, 204);
    assert.equal(r.headers.get('Access-Control-Allow-Headers'), 'content-type');
    assert.equal(r.headers.get('Access-Control-Allow-Origin'), env.APP_ORIGIN);
  }
});

test('FE-3 reviewed shapes, independent titles and issues, price bounds within existing grade scope', () => {
  const permit = input => permitted({ method: 'POST', path: '/v1/authorize',
    body: JSON.stringify({ ...issue, plannerRevision: 'http-1c', criteria: normalizeCriteria(input).criteria }) }, true);
  for (const input of [...qualified, ...rawQualified])
    for (const bounds of [{ priceMin: '1' }, { priceMax: '99.99' },
      { priceMin: '74.99', priceMax: '75.01' }, { priceMin: '75', priceMax: '75.00' }])
      assert(permit({ ...input, ...bounds }));
  for (const input of [...qualified, ...rawQualified, { title: 'Batman', issue: '412' }]) assert(permit(input));
  for (const change of [{ issue: '' }, { issue: '1A' }, { title: '' }, { includeForeign: false },
    { certification: 'certified' }, { gradeMode: 'exact', gradeMin: '9.8' }])
    assert(!permit({ ...qualified[0], ...change }));
});

import { deployment, windowFor } from '../gateway/configuration.mjs';

test('FE-3 continuous BETA retains private expiry and TEST stays within a UTC day', () => {
  const env = { STAGE: 'BETA', GATEWAY_ORIGIN: 'https://gateway.invalid', BUDGET_FROM_MS: '1000' };
  for (const end of [86399999, 86400000, 86400001]) {
    const budget = deployment({ ...env, BUDGET_UNTIL_MS: String(end) });
    assert.equal(windowFor(env, budget).closes, Number.MAX_SAFE_INTEGER);
    const restricted = { ...env, STAGE: 'TEST', BUDGET_UNTIL_MS: String(end) };
    assert.equal(windowFor(restricted, deployment(restricted)).closes, end <= 86400000 ? end : undefined);
  }
  for (const duration of [899999, 900000, 900001])
    assert.equal(windowFor({ ...env, START_MS: '1', END_MS: String(duration + 1) }).closes,
      duration <= 900000 ? 240001 : undefined);
  for (const from of [-1, 1000, 1001, NaN])
    assert.deepEqual(windowFor(env, { from, until: 1000 }), {});
  assert.deepEqual(windowFor(env), {});
});

test('088 isolated widget only signals interactive presentation to opted-in parents', async () => {
  const host = 'https://app.invalid';
  const html = await frame({ TEST_ORIGIN: host, SITE_KEY: 'public' }).text();
  for (const hash of ['', '#interaction-v1']) {
    const messages = [];
    const parent = { postMessage: (value, target) => {
      assert.equal(target, host);
      messages.push(value);
    } };
    let receive, options;
    const script = html.split('<script>')[1].split('</script>')[0];
    Function('parent', 'location', 'addEventListener', 'turnstile', script)(
      parent, { hash }, (_, fn) => { receive = fn; }, { render: (_, config) => { options = config; } });
    const event = { source: parent, origin: host, data: 'S'.repeat(43) };
    for (const change of [{ source: {} }, { origin: 'https://other.invalid' }, { data: [event.data] }])
      receive({ ...event, ...change });
    assert.equal(options, undefined);
    receive(event);
    assert.equal(options.appearance, 'interaction-only');
    assert.deepEqual(messages.splice(0), hash ? [{ interactive: false }] : []);
    options['before-interactive-callback']();
    options['after-interactive-callback']();
    options.callback('fixture');
    assert.deepEqual(messages, hash ? [{ interactive: true }, { interactive: false }, 'fixture'] : ['fixture']);
  }
});
