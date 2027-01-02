// #087B-3C-2 / D11–D20. Deterministic ports, no external validation or transport.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createAdmission } from '../gateway/admission.mjs';
import { memoryStore } from '../gateway/transactions.mjs';
import { digest, loadPlanner } from '../gateway/contracts.mjs';
import { createGateway } from '../gateway/core.mjs';
import { decodeScope } from '../gateway/scope.mjs';
import { validVerification } from '../gateway/results.mjs';
import { normalizeCriteria } from '../js/criteria.mjs';

const client = { clientId: 'a'.repeat(43), environment: 'dev' };
const limits = { windowMs: 60000, clientStarts: 20, globalStarts: 120, clientOpen: 5, globalOpen: 50,
  maxRows: 1024, cleanupBatch: 64, replayMs: 360000, validationMs: 10000 };
const denied = { reason: 'denied' }, unavailable = { reason: 'unavailable' };
const ids = Array.from({ length: 65 }, (_, i) => i.toString(16).padStart(64, '0'));
const capabilities = { path: '/v1/capabilities' };
function setup(overrides = {}) {
  let at = 1000, serial = 0;
  const calls = [];
  const options = {
    store: memoryStore(), limits, maxGrants: 8, now: () => at,
    protect: (purpose, value) => digest(JSON.stringify(['fixture', purpose, value])),
    randomBytes: () => new Uint8Array(32).fill(++serial),
    schedule: () => () => {}, validate: input => { calls.push(input); return { valid: true }; },
    ...overrides,
  };
  const service = createAdmission(options);
  const port = service.authorityFor(client);
  async function request(n = 1) {
    const { start } = await port.available(capabilities);
    assert.ok(start);
    return { plannerRevision: 'p1', start, challenge: 'synthetic-' + start,
      bindings: ids.slice(0, n), scope: n ? ['a'.repeat(n)] : ['-'], generations: Array(n).fill(1) };
  }
  return { service, port, request, options, calls, clock: value => { at = value; },
    issue: async n => port.issue(await request(n)),
    rows: async () => (await options.store.transact(tx => [...tx.entries()])).value };
}
function use(grant, index = 0, patch = {}) {
  return { grant, binding: ids[index], plannerRevision: 'p1', method: 'api', generation: 1, ...patch };
}

test('ISS1 spend once, never accept a standalone validation marker or repeated challenge', async () => {
  const f = setup();
  const input = await f.request();
  const marker = await f.service.checkChallenge({ ...client, start: input.start, challenge: input.challenge });
  assert.equal(marker.validated, true);
  assert.deepEqual(await f.port.issue({ ...input, ...marker }), denied);
  assert.deepEqual(await f.port.issue(input), denied);
  assert.deepEqual(await f.port.issue({ ...await f.request(), challenge: input.challenge }), denied);
  assert.equal(f.calls.length, 1);
});

test('ISS2 concurrent issuance of one start or challenge gives one grant', async () => {
  for (const shared of ['start', 'challenge']) {
    const f = setup(), a = await f.request(), b = await f.request();
    const results = await Promise.all([f.port.issue(a), f.port.issue({ ...b, [shared]: a[shared] })]);
    assert.equal(results.filter(r => r.grant).length, 1);
    assert.equal(results.filter(r => r.reason === 'denied').length, 1);
    assert.equal(f.calls.length, 1);
  }
});

test('ISS3 failed, malformed and exceptional validation never issues a grant', async () => {
  for (const validate of [() => ({ valid: false }), () => ({ valid: true, extra: 1 }), () => { throw Error(); }]) {
    const f = setup({ validate });
    const input = await f.request();
    assert.ok((await f.port.issue(input)).reason);
    assert.deepEqual(await f.port.issue(input), denied);
    assert.equal((await f.rows()).some(([, r]) => r.kind === 'grant'), false);
  }
});

test('ISS4 binding counts 0, 1, 63, 64, 65 and malformed scope', async () => {
  const f = setup();
  assert.deepEqual(await f.issue(0), { grant: null, remainingMs: 0 });
  assert.equal(f.calls.length, 0);
  const input = await f.request();
  for (const patch of [{ bindings: ['bad'] }, { bindings: [null] }, { bindings: [ids[0], ids[0]], scope: ['aa'], generations: [1, 1] },
    { scope: ['xx'] }, { scope: ['z'] }, { scope: ['a+'] }, { scope: ['ba'] }, { scope: ['aa'] },
    { plannerRevision: '' }, { generations: [] }, { generations: [-1] }])
    assert.deepEqual(await f.port.issue({ ...input, ...patch }), denied);
  assert.deepEqual(await f.issue(65), denied);
  assert.equal(f.calls.length, 0);
  for (const n of [1, 63, 64]) {
    const issued = await f.issue(n);
    assert.match(issued.grant, /^[a-zA-Z0-9_-]{43}$/);
    assert.equal(issued.remainingMs, 30000);
    const last = await f.port.consume(use(issued.grant, n - 1));
    assert.equal(last.deadline, 31000);
    assert.deepEqual(await f.port.consume(use(issued.grant, n - 1)), denied);
    if (n > 1) assert.deepEqual(await f.port.consume(use(issued.grant)), last);
  }
});

test('ISS5 entropy and collision failures cannot replace retained authority', async () => {
  for (const purpose of ['grant', 'search']) {
    let serial = 0;
    const f = setup({ randomBytes: p => p === purpose ? null : new Uint8Array(32).fill(++serial) });
    const input = await f.request();
    assert.deepEqual(await f.port.issue(input), unavailable);
    assert.deepEqual(await f.port.issue(input), denied);
    const g = setup({ randomBytes: p => new Uint8Array(32).fill(p === purpose ? 100 : ++serial) });
    const first = await g.issue();
    assert.deepEqual(await g.issue(), unavailable);
    assert.equal((await g.port.consume(use(first.grant))).deadline, 31000);
  }
});

test('ISS6 delayed validation cannot change the immutable binding set', async () => {
  const entered = Promise.withResolvers(), gate = Promise.withResolvers();
  const f = setup({ validate() { entered.resolve(); return gate.promise; } });
  const input = await f.request();
  const pending = f.port.issue(input);
  await entered.promise;
  input.bindings[0] = ids[1];
  input.scope[0] = 'h';
  input.plannerRevision = 'p2';
  gate.resolve({ valid: true });
  const { grant } = await pending;
  assert.deepEqual(await f.port.consume(use(grant, 1)), denied);
  assert.equal((await f.port.consume(use(grant))).deadline, 31000);
});

test('ISS7 interrupted or lost grant commit never retries validation or publication', async () => {
  for (const fault of ['unavailable', 'aborted', 'uncertain']) {
    let mode = null, validations = 0;
    const f = setup({ store: memoryStore({ fault: () => mode }), validate() {
      validations++;
      mode = fault;
      return { valid: true };
    } });
    const input = await f.request();
    assert.deepEqual(await f.port.issue(input), unavailable);
    mode = null;
    assert.deepEqual(await f.port.issue(input), denied);
    assert.deepEqual(await f.port.issue({ ...await f.request(), challenge: input.challenge }), denied);
    assert.equal(validations, 1);
    const rows = await f.rows();
    assert.equal(rows.filter(([, r]) => r.kind === 'grant').length, Number(fault === 'uncertain'));
    assert.equal(rows.find(([, r]) => r.kind === 'claim')[1].state, fault === 'uncertain' ? 'validated' : 'pending');
  }
});

test('REDEEM1 concurrent same and distinct bindings across ports share one stable search', async () => {
  const f = setup();
  const { grant } = await f.issue(64);
  const peer = createAdmission(f.options).authorityFor(client);
  const results = await Promise.all(Array.from({ length: 128 }, (_, i) =>
    (i % 2 ? peer : f.port).consume(use(grant, Math.floor(i / 2)))));
  const success = results.filter(r => r.searchId);
  assert.equal(success.length, 64);
  assert.equal(results.filter(r => r.reason === 'denied').length, 64);
  assert.equal(new Set(success.map(r => r.searchId)).size, 1);
  assert.notEqual(success[0].searchId, grant);
  assert.match(success[0].searchId, /^[a-zA-Z0-9_-]{43}$/);
  assert.ok(success.every(r => r.deadline === 31000));
  const next = await f.issue();
  assert.notEqual((await peer.consume(use(next.grant))).searchId, success[0].searchId);
});

test('REDEEM2 client, environment, planner, method, generation, handle and binding substitutions', async () => {
  const f = setup();
  const { grant } = await f.issue();
  for (const patch of [{ clientId: 'b'.repeat(43) }, { environment: 'beta' }])
    assert.deepEqual(await f.service.authorityFor({ ...client, ...patch }).consume(use(grant)), denied);
  for (const patch of [{ grant: 'x'.repeat(43) }, { grant: 'bad' }, { grant: null }, { binding: ids[1] },
    { binding: '' }, { plannerRevision: 'p2' }, { generation: 2 }, { method: 'html' }, { method: 'other' }])
    assert.deepEqual(await f.port.consume(use(grant, 0, patch)), denied);
  assert.equal((await f.port.consume(use(grant))).deadline, 31000);
  assert.deepEqual(await f.port.consume(use(grant)), denied);
});

test('REDEEM3 uncertain redemption stays spent', async () => {
  let mode = null;
  const f = setup({ store: memoryStore({ fault: () => mode }) });
  const { grant } = await f.issue(2);
  mode = 'uncertain';
  assert.deepEqual(await f.port.consume(use(grant)), unavailable);
  mode = null;
  assert.deepEqual(await f.port.consume(use(grant)), denied);
  assert.equal((await f.port.consume(use(grant, 1))).deadline, 31000);
});

test('TIME6 original deadline and minimum remaining grant lifetime', async () => {
  for (const elapsed of [29999, 30000, 30001]) {
    const f = setup();
    const input = await f.request();
    f.clock(1000 + elapsed);
    const result = await f.port.issue(input);
    if (elapsed === 29999) {
      assert.equal(result.remainingMs, 1);
      assert.equal((await f.port.consume(use(result.grant))).deadline, 31000);
    } else assert.deepEqual(result, denied);
    const peer = setup();
    const { grant } = await peer.issue();
    peer.clock(1000 + elapsed);
    const consumed = await peer.port.consume(use(grant));
    if (elapsed === 29999) assert.equal(consumed.deadline, 31000);
    else assert.deepEqual(consumed, denied);
  }
});

test('TIME7 rollback, suspension and policy advance revoke existing authority permanently', async () => {
  for (const mode of ['clock', 'suspend', 'policy']) {
    const f = setup();
    const { grant } = await f.issue();
    const input = await f.request();
    if (mode === 'clock') {
      f.clock(999);
      assert.deepEqual(await f.port.consume(use(grant)), unavailable);
      f.clock(1100);
    } else if (mode === 'suspend') {
      await f.service.suspend(true);
      assert.deepEqual(await f.port.issue(input), { reason: 'suspended' });
      assert.deepEqual(await f.port.consume(use(grant)), { reason: 'suspended' });
      await f.service.suspend(false);
    } else await f.service.advancePolicy();
    assert.deepEqual(await f.port.consume(use(grant)), denied);
    assert.deepEqual(await f.port.issue(input), denied);
  }
});

test('CAP1 explicit separate grant limit and pending reservations', async () => {
  for (const maxGrants of [0, -1, 1.1, '1']) assert.throws(() => setup({ maxGrants }));
  for (const maxGrants of [1, 2, 3]) {
    const gate = Promise.withResolvers(), entered = Promise.withResolvers();
    let calls = 0;
    const f = setup({ maxGrants, validate() {
      if (++calls === maxGrants) { entered.resolve(); return gate.promise; }
      return { valid: true };
    } });
    for (let i = 0; i < maxGrants - 1; i++) assert.ok((await f.issue()).grant);
    const pending = f.issue();
    await entered.promise;
    assert.deepEqual(await f.issue(), { reason: 'rate-limited' });
    assert.equal(calls, maxGrants);
    gate.resolve({ valid: true });
    assert.ok((await pending).grant);
    assert.deepEqual(await f.issue(), { reason: 'rate-limited' });
    f.clock(31000);
    assert.ok((await f.issue()).grant);
  }
});

test('CAP2 cleanup and redemption race, independent replay retention', async () => {
  const f = setup({ maxGrants: 1 });
  const input = await f.request(2);
  const { grant } = await f.port.issue(input);
  const [result] = await Promise.all([f.port.consume(use(grant)), f.service.cleanup()]);
  assert.ok(result.searchId);
  assert.deepEqual(await f.port.consume(use(grant)), denied);
  f.clock(31000);
  await f.service.cleanup();
  assert.deepEqual(await f.port.consume(use(grant, 1)), denied);
  const rows = await f.rows();
  assert.equal(rows.filter(([, r]) => r.kind === 'grant').length, 0);
  assert.equal(rows.filter(([, r]) => r.kind === 'claim').length, 1);
  assert.deepEqual(await f.port.issue({ ...await f.request(), challenge: input.challenge }), denied);
});

test('CAP3 malformed state and transaction responses fail closed', async () => {
  const f = setup();
  const { grant } = await f.issue();
  await f.options.store.transact(tx => {
    const [key, row] = [...tx.entries()].find(([, r]) => r.kind === 'grant');
    tx.set(key, { ...row, spent: 'invalid' });
  });
  assert.deepEqual(await f.port.consume(use(grant)), unavailable);
  for (const value of [null, {}, { status: 'committed' }, { status: 'committed', value: null }]) {
    const g = setup({ store: { transact: () => value } });
    assert.deepEqual(await g.port.available(capabilities), unavailable);
  }
});

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const pin = read('index.html').toString().match(/dealer-runtime-integrity" content="([^"]+)"/)[1];
const planner = await loadPlanner('p1', read('data/dealers.runtime.json'), pin);
const dealerId = 'reeces-rare-comics';
const criteria = normalizeCriteria({ title: 'Batman' }).criteria;
const plan = planner.plan(criteria);
const [link] = plan.dealers.find(d => d.dealerId === dealerId).links;
const linkDigest = await digest(link.url);
const policy = {
  authorized: true, qualified: true, method: 'api', methodId: link.methodId, generation: 1, dealerId,
  endpoint: 'https://fixture.invalid/items', parametersFor: c => [['q', c.title]],
  parameters: { q: { accept: value => value === 'Batman' } },
  limits: { minute: 1, day: 2, search: 1 }, classify: () => ({ evidence: 'empty', omitted: [], fidelity: 'exact' }),
};
function integrated(f, overrides = {}) {
  const sends = [], charges = [], diagnostics = [];
  const handle = createGateway({
    release: 'synthetic', planners: [planner], policies: [policy], authority: f.port,
    budget: { reserve(input) { charges.push(input); return true; } }, now: f.options.now,
    diagnostic: code => diagnostics.push(code),
    sendOnce(input) {
      sends.push(input);
      return { status: 200, body: 'ok', complete: true, transferred: 2, decoded: 2 };
    }, ...overrides,
  });
  const post = (path, fields) => handle({ method: 'POST', path, body: JSON.stringify(fields) });
  const base = { criteria, plannerRevision: 'p1', apiVersion: 1 };
  return { sends, charges, diagnostics, handle,
    async begin(dealerIds = [dealerId]) {
      const caps = JSON.parse((await handle({ path: capabilities.path, method: 'GET', body: '' })).body);
      const input = { ...base, dealerIds, start: caps.start, challenge: 'synthetic-sensitive-' + caps.start };
      const response = await post('/v1/authorize', input);
      return { caps, input, response, issued: JSON.parse(response.body) };
    },
    verify: grant => post('/v1/verify', { ...base, dealerId, linkIndex: 0, linkDigest, grant }),
  };
}

test('FLOW1 full mixed authorization, validated result, deadline caps and privacy', async () => {
  for (const elapsed of [0, 19999, 20000, 20001, 29999]) {
    const f = setup(), g = integrated(f);
    const { caps, input, issued } = await g.begin(['unknown', dealerId]);
    assert.deepEqual(issued.scope, ['!', 'a']);
    const [, [slot]] = await decodeScope(plan.dealers, input, issued, caps.dealers);
    f.clock(1000 + elapsed);
    const response = await g.verify(issued.grant);
    assert.equal(response.status, 200);
    assert.ok(validVerification(slot, JSON.parse(response.body)));
    assert.equal(g.sends[0].authentication, 'header');
    assert.equal(g.sends[0].deadline, Math.min(31000, 11000 + elapsed));
    assert.equal(g.charges[0].method, 'api');
    assert.equal((await g.verify(issued.grant)).status, 403);
    assert.equal(g.sends.length, 1);
    const rows = await f.rows();
    assert.equal(rows.length, 4);
    const serialized = JSON.stringify([rows, g.diagnostics]);
    for (const raw of [issued.grant, input.start, input.challenge, client.clientId, link.url, criteria.title, slot.binding])
      assert.equal(serialized.includes(raw), false);
  }
  assert.deepEqual(planner.plan(criteria), plan);
});

test('FLOW2 all excluded skips challenge and never issues grant', async () => {
  const f = setup(), g = integrated(f);
  const { issued } = await g.begin(['unknown']);
  assert.deepEqual(issued, { grant: null, remainingMs: 0, scope: ['!'] });
  assert.equal(f.calls.length, 0);
  assert.equal((await f.rows()).length, 2);
});

test('FLOW3 dispatch rejection, timeout or uncertain send never refunds redemption', async () => {
  for (const scenario of ['budget', 'timeout', 'send']) {
    const f = setup();
    let reservations = 0;
    const g = integrated(f, {
      budget: { reserve() { reservations++; return scenario !== 'budget'; } },
      sendOnce() {
        if (scenario === 'timeout') f.clock(11000);
        throw Error('private');
      },
    });
    const { issued } = await g.begin();
    assert.equal(JSON.parse((await g.verify(issued.grant)).body).outcome, 'unverified');
    assert.equal((await g.verify(issued.grant)).status, 403);
    assert.equal(reservations, 1);
    assert.ok(!JSON.stringify(g.diagnostics).includes('private'));
  }
});

test('FLOW4 suspension or generation change during validation and reservation', async () => {
  for (const stage of ['validate', 'reserve']) {
    for (const action of ['pause', 'generation']) {
      async function change() {
        if (action === 'pause') { await f.service.suspend(true); await f.service.suspend(false); }
        else await f.service.advancePolicy();
      }
      const f = setup({ async validate() { if (stage === 'validate') await change(); return { valid: true }; } });
      const g = integrated(f, { budget: { async reserve() { await change(); return true; } } });
      const { issued } = await g.begin();
      if (stage === 'validate') assert.equal(issued.grant, undefined);
      else assert.equal(JSON.parse((await g.verify(issued.grant)).body).outcome, 'unverified');
      assert.equal(g.sends.length, 0);
    }
  }
});

test('FLOW5 API authorization never substitutes HTML after suspension', async () => {
  const api = { ...policy };
  const html = { ...policy, method: 'html', endpoint: 'https://reececomics.com/search',
    parameters: Object.fromEntries([...new URL(link.url).searchParams].map(([k, v]) => [k, { accept: x => x === v }])) };
  const f = setup(), g = integrated(f, { policies: [html, api] });
  const { issued } = await g.begin();
  assert.deepEqual(issued.scope, ['a']);
  api.suspended = true;
  assert.equal((await g.verify(issued.grant)).status, 403);
  assert.equal(g.sends.length, 0);
});

test('FLOW6 policy changes during async validation cannot publish stale scope', async () => {
  for (const patch of [{ suspended: true }, { generation: 3 }, { method: 'html' }]) {
    const selected = { ...policy };
    const f = setup({ validate() { Object.assign(selected, patch); return { valid: true }; } });
    const g = integrated(f, { policies: [selected] });
    const { issued } = await g.begin();
    assert.equal(issued.grant, undefined);
    assert.equal((await f.rows()).some(([, r]) => r.kind === 'grant'), false);
  }
});

test('FLOW7 suspension during send discards otherwise complete inventory evidence', async () => {
  const f = setup();
  const g = integrated(f, { async sendOnce() {
    await f.service.suspend(true);
    await f.service.suspend(false);
    return { status: 200, body: 'ok', complete: true, transferred: 2, decoded: 2 };
  } });
  const { issued } = await g.begin();
  const result = JSON.parse((await g.verify(issued.grant)).body);
  assert.equal(result.outcome, 'unverified');
  assert.equal(result.count, null);
});

test('CAP4 missing control or altered expiry cannot restore authority', async () => {
  for (const target of ['control', 'deadline']) {
    const f = setup();
    const { grant } = await f.issue();
    await f.options.store.transact(tx => {
      if (target === 'control') tx.delete('control');
      else for (const [, row] of tx.entries()) if (row.kind === 'grant') row.expires++;
    });
    assert.deepEqual(await f.port.consume(use(grant)), unavailable);
  }
});

test('CAP5 forged store success without a transaction cannot mint a grant', async () => {
  const f = setup({ store: { transact: () => ({ status: 'committed',
    value: { grant: 'x'.repeat(43), remainingMs: 1000 } }) } });
  assert.deepEqual(await f.port.issue({ plannerRevision: 'p1', start: 'S'.repeat(43), challenge: 'x',
    bindings: [ids[0]], scope: ['a'], generations: [1] }), unavailable);
});

test('CAP6 grant capacity is separate from admission and demand cleanup preserves live claims', async () => {
  const f = setup({ limits: { ...limits, maxRows: 4, cleanupBatch: 1 }, maxGrants: 2 });
  const input = await f.request();
  assert.ok((await f.port.issue(input)).grant);
  assert.ok((await f.issue()).grant);
  assert.deepEqual(await f.port.available(capabilities), { reason: 'rate-limited' });
  f.clock(61000);
  await f.service.cleanup();
  await f.service.cleanup();
  const next = await f.request();
  assert.deepEqual(await f.port.issue({ ...next, challenge: input.challenge }), denied);
});

test('FLOW8 full 64-link grant retains compact 901-byte scope and native URL bytes', async () => {
  const f = setup();
  const dealerIds = Array.from({ length: 12 }, (_, i) => String(i).padStart(64, 'd'));
  const dealers = dealerIds.map(id => ({ dealerId: id, links: Array(65).fill(link) }));
  const g = integrated(f, { planners: [{ revision: 'p1', plan: () => ({ dealers }) }],
    policies: dealerIds.map(id => ({ ...policy, dealerId: id })) });
  const { issued, response, input, caps } = await g.begin(dealerIds);
  assert.equal(response.status, 200);
  assert.equal(Buffer.byteLength(response.body), 901);
  assert.ok(Buffer.byteLength(JSON.stringify(caps)) <= 1208);
  const slots = await decodeScope(dealers, input, issued, caps.dealers);
  assert.equal(slots.flat().filter(Boolean).length, 64);
  const rows = await f.rows();
  const grants = rows.filter(([, r]) => r.kind === 'grant');
  assert.equal(grants.length, 1);
  assert.equal(grants[0][1].keys.length, 64);
  assert.equal(grants[0][1].spent.length, 16);
  assert.equal(await digest(link.url), linkDigest);
});

test('CAP7 contradictory final commit acknowledgement cannot return invented grant material', async () => {
  const backing = memoryStore();
  const fake = { grant: 'x'.repeat(43), remainingMs: 999 };
  let corrupt = false;
  const f = setup({ store: { async transact(change) {
    const result = await backing.transact(change);
    return corrupt ? { status: 'committed', value: fake } : result;
  } }, validate() { corrupt = true; return { valid: true }; } });
  const input = await f.request();
  assert.deepEqual(await f.port.issue(input), unavailable);
  corrupt = false;
  assert.deepEqual(await f.port.issue(input), denied);
});

test('CAP8 consumed grant with corrupted deadline cannot outlive its start', async () => {
  const f = setup();
  const { grant } = await f.issue(2);
  await f.port.consume(use(grant));
  await f.options.store.transact(tx => {
    for (const [, row] of tx.entries()) if (row.kind === 'grant') row.expires++;
  });
  f.clock(31000);
  assert.deepEqual(await f.port.consume(use(grant, 1)), unavailable);
});

test('TIME8 capabilities retain trusted ingress even when the admission clock advances', async () => {
  const f = setup();
  let first = true;
  const g = integrated(f, { now() {
    if (first) { first = false; f.clock(1250); return 1000; }
    return f.options.now();
  } });
  const { issued } = await g.begin();
  assert.equal(issued.remainingMs, 29750);
  f.clock(31000);
  assert.equal((await g.verify(issued.grant)).status, 403);
  assert.equal(g.sends.length, 0);
});

test('TIME9 rollback during protection of a pending redemption cannot extend the deadline', async () => {
  let rewind = false;
  const f = setup({ protect: async (purpose, value) => {
    if (rewind) { rewind = false; f.clock(1000); }
    return digest(JSON.stringify([purpose, value]));
  } });
  const { grant } = await f.issue();
  f.clock(31000);
  rewind = true;
  assert.deepEqual(await f.port.consume(use(grant)), unavailable);
  assert.deepEqual(await f.port.consume(use(grant)), unavailable);
  f.clock(31000);
  assert.deepEqual(await f.port.consume(use(grant)), denied);
});

test('FLOW9 new gateway policy generation cannot redeem an older grant', async () => {
  const f = setup();
  const { issued } = await integrated(f).begin();
  const g = integrated(f, { policies: [{ ...policy, generation: 2 }] });
  assert.equal((await g.verify(issued.grant)).status, 403);
  assert.equal(g.sends.length, 0);
});

test('CAP9 provisional admission rows never implicitly enable grants', async () => {
  const f = setup();
  assert.throws(() => createAdmission({ ...f.options, maxGrants: undefined }).authorityFor(client));
  assert.throws(() => f.service.authorityFor({ ...client, clientId: 'invalid' }));
  await f.service.suspend(true);
  assert.deepEqual(await f.port.available(capabilities), { suspended: true });
  assert.equal((await f.rows()).length, 1);
});

test('CAP10 pending uncertain grant reservation persists until expiry with no extra rows', async () => {
  let fault = null;
  const f = setup({ maxGrants: 1, store: memoryStore({ fault: () => fault }) });
  const first = await f.request();
  fault = 'uncertain';
  assert.deepEqual(await f.port.issue(first), unavailable);
  fault = null;
  assert.deepEqual(await f.issue(), { reason: 'rate-limited' });
  f.clock(31000);
  assert.ok((await f.issue()).grant);
  assert.equal((await f.rows()).filter(([, row]) => row.kind === 'claim').length, 2);
});

test('FLOW10 full multi-link dispatch shares one budget identity', async () => {
  const f = setup();
  const dealers = [{ dealerId, links: [link, link] }];
  const g = integrated(f, { planners: [{ revision: 'p1', plan: () => ({ dealers }) }] });
  const { issued } = await g.begin();
  assert.deepEqual(issued.scope, ['aa']);
  const replies = await Promise.all([0, 1].map(linkIndex => g.handle({ method: 'POST', path: '/v1/verify',
    body: JSON.stringify({ apiVersion: 1, plannerRevision: 'p1', criteria, dealerId, linkIndex,
      linkDigest, grant: issued.grant }) })));
  assert.ok(replies.every(r => JSON.parse(r.body).outcome === 'confirmed-zero'));
  assert.equal(g.sends.length, 2);
  assert.equal(g.charges[0].searchId, g.charges[1].searchId);
  assert.notEqual(JSON.parse(replies[0].body).binding, JSON.parse(replies[1].body).binding);
});

// #087B-3C-3 D21–D40. Explicit synthetic capacity, no browser credential transport.
import { configuration } from '../gateway/configuration.mjs';
import { epoch } from '../gateway/sessions.mjs';

const profile = { environments: ['dev', 'other'], maxSessions: 2 };
function sessions(settings = {}, ports = {}) {
  return setup({ limits: undefined, maxGrants: undefined, profile: { ...profile, ...settings }, ...ports });
}

test('CFG1 defaults, strict profiles and D37–40 capacity arithmetic', () => {
  const defaults = configuration({ environments: ['dev'] });
  assert.deepEqual(defaults.limits, { ...limits, maxRows: 2048 });
  assert.equal(defaults.maxGrants, 128);
  assert.equal(defaults.maxGrants + defaults.limits.maxRows + 1, 2177);
  assert.equal(defaults.maxSessions, 0);
  assert.equal(defaults.sessionMs, 10800000);
  for (const [name, upper] of Object.entries({ maxRows: 2048, maxGrants: 128, cleanupBatch: 64,
    clientStarts: 20, globalStarts: 120, clientOpen: 5, globalOpen: 50, validationMs: 10000, sessionMs: 10800000 })) {
    for (const n of [upper - 1, upper]) assert.doesNotThrow(() => sessions({ [name]: n }));
    for (const n of [upper + 1, undefined, 0, -1, 1.5, '1']) assert.throws(() => sessions({ [name]: n }));
  }
  for (const bad of [{ environments: [] }, { environments: ['dev', 'dev'] }, { environments: [''] },
    { maxSessions: -1 }, { maxSessions: Infinity }, { globalStarts: 19 }, { globalOpen: 4 },
    { clientStarts: 4 }, { maxRows: 1 }, { windowMs: 59999 }, { windowMs: 60001 },
    { replayMs: 359999 }, { searchMs: 30001 }, { suspended: false }]) assert.throws(() => sessions(bad));
  assert.doesNotThrow(() => sessions({ replayMs: 360001, maxRows: 2, maxGrants: 1 }));
  assert.throws(() => setup({ profile }));
  assert.throws(() => setup({ maxGrants: 129 }));
  assert.throws(() => setup({ limits: { ...limits, maxRows: 2049 } }));
  assert.throws(() => sessions().service.authorityFor({ ...client, environment: 'prod' }));
});

test('TRUST1 only successful validation enrolls. Session is private, independent and context bound', async () => {
  for (const options of [{ validate: () => ({ valid: false }) }, { validate: () => null }]) {
    const f = sessions({}, options);
    assert.ok((await f.port.issueWithSession(await f.request())).reason);
    assert.ok(!(await f.rows()).some(([, row]) => row.kind === 'session'));
  }
  const f = sessions(), input = await f.request();
  const { session, grant } = await f.port.issueWithSession(input);
  assert.match(session, /^[\w-]{43}$/);
  assert.notEqual(session, grant);
  assert.deepEqual(await f.port.issueWithSession(input), denied);
  const next = await f.request();
  for (const token of [grant, input.start, null, 'bad', 'x'.repeat(43)])
    assert.deepEqual(await f.port.issueTrusted(next, token), denied);
  for (const change of [{ clientId: 'b'.repeat(43) }, { environment: 'other' }]) {
    const port = f.service.authorityFor({ ...client, ...change });
    const { start } = await port.available(capabilities);
    assert.deepEqual(await port.issueTrusted({ ...next, start }, session), denied);
    assert.deepEqual(await port.invalidate(session), denied);
  }
  for (const secret of [session, grant, input.start, input.challenge, client.clientId])
    assert.ok(!JSON.stringify(await f.rows()).includes(secret));
  assert.deepEqual(await f.port.invalidate(session), { invalidated: true });
  assert.deepEqual(await f.port.issueTrusted(next, session), denied);
  assert.equal(f.calls.length, 1);
});

test('TRUST2 fixed duration and logical expiry before physical removal', async () => {
  const f = sessions({ cleanupBatch: 1 });
  const { session } = await f.port.issueWithSession(await f.request());
  f.clock(10800999);
  const next = await f.request();
  assert.ok((await f.port.issueTrusted(await f.request(), session)).grant);
  f.clock(10801000);
  assert.deepEqual(await f.port.issueTrusted(next, session), denied);
  assert.ok((await f.rows()).some(([, row]) => row.kind === 'session'));
  f.clock(10801001);
  assert.deepEqual(await f.port.issueTrusted(next, session), denied);
  assert.deepEqual(await f.service.cleanup(), { removed: 1 });
  assert.ok(!(await f.rows()).some(([, row]) => row.kind === 'session'));
});

test('TRUST3 concurrent last session, single start and binding redemption', async () => {
  const f = sessions({ maxSessions: 1 });
  const results = await Promise.all([await f.request(), await f.request()].map(f.port.issueWithSession));
  assert.ok(results.every(r => r.grant));
  assert.equal(results.filter(r => r.session).length, 1);
  const { session } = results.find(r => r.session);
  const next = await f.request(3);
  f.clock(30999);
  const issued = await Promise.all([1, 2].map(() => f.port.issueTrusted(next, session)));
  assert.equal(issued.filter(r => r.grant).length, 1);
  const { grant, remainingMs } = issued.find(r => r.grant);
  assert.equal(remainingMs, 1);
  const uses = await Promise.all([0, 0, 1].map(i => f.port.consume(use(grant, i))));
  assert.equal(uses.filter(r => r.searchId).length, 2);
  assert.equal(new Set(uses.filter(r => r.searchId).map(r => r.searchId)).size, 1);
  f.clock(31000);
  assert.deepEqual(await f.port.consume(use(grant)), denied);
  assert.deepEqual(await f.port.consume(use(grant, 2)), denied);
  assert.deepEqual(await f.service.suspend(true), { suspended: true });
  assert.ok((await f.service.cleanup()).removed);
  assert.equal((await f.rows()).filter(([, r]) => r.kind === 'claim').length, 2);
});

test('ROT1 Chicago spring gap, fall fold and ordinary 03:00 preserve admission, trust and grants', async () => {
  for (const stamp of ['2026-03-08T08:00Z', '2026-11-01T09:00Z', '2026-01-12T09:00Z']) {
    const at = Date.parse(stamp);
    assert.equal(epoch(at - 1) + 1, epoch(at));
    assert.equal(epoch(at - 1), epoch(at - 7200000));
    assert.equal(epoch(at), epoch(at + 1));
    const f = sessions({ clientStarts: 3, clientOpen: 3 });
    f.clock(at - 1);
    const { session, grant } = await f.port.issueWithSession(await f.request());
    const next = await f.request();
    const before = (await f.rows()).find(([, r]) => r.kind === 'start')[1].client;
    f.clock(at);
    assert.ok((await f.port.consume(use(grant))).searchId);
    assert.ok((await f.port.issueTrusted(next, session)).grant);
    const fresh = await f.request();
    assert.ok((await f.rows()).some(([, r]) => r.kind === 'start' && r.client !== before));
    assert.ok((await f.port.issueTrusted(fresh, session)).grant);
    assert.deepEqual(await f.port.available(capabilities), { reason: 'rate-limited' });
    f.clock(at + 59998);
    assert.deepEqual(await f.port.available(capabilities), { reason: 'rate-limited' });
    f.clock(at + 59999);
    assert.ok((await f.port.available(capabilities)).start);
  }
});

test('TRUST4 uncertainty never publishes secrets or restores spent starts or invalidated trust', async () => {
  for (const step of ['create', 'use', 'invalidate']) {
    let fault = null;
    const f = sessions({}, { store: memoryStore({ fault: () => fault }),
      validate() { if (step === 'create') fault = 'uncertain'; return { valid: true }; } });
    const input = await f.request();
    const result = await f.port.issueWithSession(input);
    if (step === 'create') {
      assert.deepEqual(result, unavailable);
      fault = null;
      assert.deepEqual(await f.port.issueWithSession(input), denied);
      continue;
    }
    const next = await f.request();
    fault = 'uncertain';
    assert.deepEqual(await (step === 'use' ? f.port.issueTrusted(next, result.session) :
      f.port.invalidate(result.session)), unavailable);
    fault = null;
    assert.deepEqual(await f.port.issueTrusted(next, result.session), denied);
  }
});

test('TRUST5 malformed state, policy mismatch, suspension, generation and rollback', async () => {
  for (const action of ['malformed', 'profile', 'pause', 'policy', 'rollback']) {
    const f = sessions();
    const { session } = await f.port.issueWithSession(await f.request());
    const next = await f.request();
    if (action === 'malformed') {
      await f.options.store.transact(tx => { for (const row of tx.values()) if (row.kind === 'session') row.expires++; });
      assert.deepEqual(await f.port.issueTrusted(next, session), unavailable);
      continue;
    }
    if (action === 'profile') {
      assert.deepEqual(await sessions({ maxSessions: 3 }, { store: f.options.store }).service.inspect(), unavailable);
      continue;
    }
    if (action === 'pause') {
      await f.service.suspend(true);
      assert.ok((await f.port.issueTrusted(next, session)).reason);
      await f.service.suspend(false);
    } else if (action === 'policy') await f.service.advancePolicy();
    else {
      f.clock(999);
      assert.deepEqual(await f.port.issueTrusted(next, session), unavailable);
      f.clock(1000);
    }
    assert.deepEqual(await f.port.issueTrusted(await f.request(), session), denied);
  }
});

test('TRUST6 future generation cannot become valid on policy advance', async () => {
  const f = sessions();
  const { session } = await f.port.issueWithSession(await f.request());
  await f.options.store.transact(tx => { for (const row of tx.values()) if (row.kind === 'session') row.generation++; });
  assert.deepEqual(await f.service.advancePolicy(), unavailable);
  assert.deepEqual(await f.port.invalidate(session), unavailable);
});

test('ROT2 challenge spanning rotation enrolls under the new day', async () => {
  const at = Date.parse('2026-11-01T09:00Z');
  const f = sessions({}, { validate() { f.clock(at); return { valid: true }; } });
  f.clock(at - 1);
  const { session } = await f.port.issueWithSession(await f.request());
  assert.ok(session);
  assert.ok((await f.port.issueTrusted(await f.request(), session)).grant);
  const rows = (await f.rows()).map(([, row]) => row);
  assert.equal(rows.find(r => r.kind === 'session').client, rows.findLast(r => r.kind === 'start').client);
});

// #087B-3CR-1
for (const phase of ['authorize', 'verify']) {
  test('B1 ' + phase + ' ingress cannot roll back or be invalid', async () => {
    for (const value of [31000, 31001, 1001, NaN, Infinity, -1, 1.5, '1000']) {
      const f = setup();
      let armed = phase === 'verify' ? false : null;
      const g = integrated(f, { now() {
        if (armed === null) armed = true;
        else if (armed) { armed = false; return value; }
        return 1000;
      } });
      const { response, issued } = await g.begin();
      armed = true;
      const result = phase === 'verify' ? await g.verify(issued.grant) : response;
      assert.equal(result.status, 503);
      assert.equal(g.sends.length, 0);
    }
  });
}

test('B1 dispatch and evidence require valid time below both cutoffs', async () => {
  for (const start of [1000, 25000]) {
    const end = Math.min(start + 10000, 31000);
    for (const at of [end - 1, end, end + 1, NaN, start - 1]) {
      for (const before of [true, false]) {
        const f = setup();
        let time = 1000, sent = 0;
        function advance() {
          time = at;
          if (at === end - 1) f.clock(at);
        }
        const g = integrated(f, { now: () => time,
          budget: { reserve() { if (before) advance(); return true; } },
          sendOnce() {
            sent++;
            advance();
            return { status: 200, body: 'ok', complete: true, transferred: 2, decoded: 2 };
          } });
        const { issued } = await g.begin();
        time = start;
        f.clock(start);
        const result = JSON.parse((await g.verify(issued.grant)).body);
        assert.equal(sent, Number(!before || at === end - 1));
        assert.equal(result.outcome === 'unverified', at !== end - 1);
      }
    }
  }
});

test('S1 D41–42 ceilings independent of other pools', () => {
  for (const maxSessions of [1023, 1024]) {
    const p = configuration({ environments: ['dev'], maxSessions });
    assert.equal(p.maxSessions + p.maxGrants + p.limits.maxRows + 1, maxSessions + 2177);
  }
  for (const maxRows of [2, 2048]) assert.throws(() => sessions({ maxSessions: 1025, maxRows }));
});

for (const [kind, field] of [['start', 'deadline'], ['claim', 'expires'], ['grant', 'issued'],
  ['session', 'issued'], ['start', 'windowEnd'], ['claim', 'reserveUntil']]) {
  test('S2 corrupt ' + kind + ' ' + field + ' blocks use and cleanup', async () => {
    const f = sessions(), input = await f.request();
    const result = kind === 'start' ? null : await f.port.issueWithSession(input);
    if (kind === 'claim') f.clock(2000);
    const next = await f.request();
    await f.options.store.transact(tx => {
      const row = [...tx.values()].find(r => r.kind === kind);
      if (field === 'expires') row.expires = 31000;
      else if (field === 'issued') { row.issued = 1001; if (kind === 'session') row.expires++; }
      else row[field]++;
    });
    f.clock(kind === 'start' ? 31000 : kind === 'claim' ? 31001 : 1002);
    const action = kind === 'start' ? f.port.issue(input) : kind === 'claim' ?
      f.port.issue({ ...next, challenge: input.challenge }) : kind === 'session' ?
        f.port.issueTrusted(next, result.session) : f.port.consume(use(result.grant));
    assert.deepEqual(await action, unavailable);
    f.clock(20000000);
    assert.deepEqual(await f.service.cleanup(), unavailable);
  });
}

test('S3 malformed commit never publishes credentials', async () => {
  for (const alter of [
    r => Object.defineProperty(r, 'reason', { value: 'aborted' }),
    r => Object.assign(r, { [Symbol()]: false }),
    r => Object.defineProperty(r, 'value', { get: () => true }),
    r => Object.defineProperty(r, 'status', { enumerable: false }),
    r => Object.assign(Object.create({ aborted: true }), r),
  ]) {
    const store = memoryStore();
    let armed = false;
    const f = sessions({}, { store: { async transact(change) {
      const result = await store.transact(change);
      return armed ? alter(result) : result;
    } }, validate() { armed = true; return { valid: true }; } });
    const input = await f.request();
    assert.deepEqual(await f.port.issueWithSession(input), unavailable);
    armed = false;
    assert.deepEqual(await f.port.issueWithSession(input), denied);
  }
});

test('B1 delayed commit cannot publish expired grant or extend remaining time', async () => {
  for (const at of [999, NaN, 30999, 31000, 31001]) {
    const store = memoryStore();
    let delay = false;
    const f = setup({ store: { async transact(change) {
      const result = await store.transact(change);
      if (delay) f.clock(at);
      return result;
    } }, validate() { delay = true; return { valid: true }; } });
    const result = await f.issue();
    if (at === 30999) assert.equal(result.remainingMs, 1);
    else assert.deepEqual(result, unavailable);
  }
});

test('S1 mixed pools saturate concurrently and drain in bounded batches', async () => {
  const f = sessions({ maxSessions: 1, maxRows: 4, maxGrants: 2, cleanupBatch: 1, sessionMs: 30000 });
  const inputs = [await f.request(), await f.request()];
  const results = await Promise.all(inputs.map(f.port.issueWithSession));
  assert.equal(results.filter(r => r.session).length, 1);
  assert.equal(results.filter(r => r.grant).length, 2);
  assert.equal((await f.rows()).length, 8);
  assert.deepEqual(await f.port.available(capabilities), { reason: 'rate-limited' });
  f.clock(31000);
  assert.deepEqual(await f.port.consume(use(results[0].grant)), denied);
  assert.deepEqual(await f.port.invalidate(results.find(r => r.session).session), denied);
  assert.equal((await f.rows()).length, 8);
  for (let i = 0; i < 3; i++) assert.deepEqual(await f.service.cleanup(), { removed: 1 });
  assert.deepEqual(await f.service.cleanup(), { removed: 0 });
  f.clock(361000);
  for (let i = 0; i < 4; i++) assert.deepEqual(await f.service.cleanup(), { removed: 1 });
  assert.equal((await f.rows()).length, 1);
  assert.ok((await f.port.issueWithSession(await f.request())).session);
});

test('S3 transaction faults at enrollment, trusted issuance, redemption and invalidation', async () => {
  for (const step of ['enroll', 'issue', 'redeem', 'invalidate']) {
    for (const mode of ['throw', 'aborted', 'unavailable', 'uncertain', 'hidden']) {
      let armed = false, attempts = 0;
      const store = memoryStore({ fault: () => armed ? mode : null });
      const f = sessions({}, { store: { async transact(change) {
        if (armed) attempts++;
        if (armed && mode === 'throw') throw Error('offline');
        const r = await store.transact(change);
        return armed && mode === 'hidden' ? Object.defineProperty(r, 'failed', { value: true }) : r;
      } }, validate() { armed = step === 'enroll'; return { valid: true }; } });
      const input = await f.request();
      const first = await f.port.issueWithSession(input);
      const committed = ['uncertain', 'hidden'].includes(mode);
      if (step === 'enroll') {
        assert.deepEqual(first, unavailable);
        armed = false;
        assert.equal((await f.rows()).some(([, r]) => r.kind === 'session'), committed);
      } else {
        const next = await f.request();
        const action = () => step === 'issue' ? f.port.issueTrusted(next, first.session) :
          step === 'redeem' ? f.port.consume(use(first.grant)) : f.port.invalidate(first.session);
        armed = true;
        assert.deepEqual(await action(), unavailable);
        armed = false;
        const retry = await action();
        if (committed) assert.deepEqual(retry, denied);
        else assert.ok(retry.grant || retry.searchId || retry.invalidated);
      }
      assert.equal(attempts, 1);
    }
  }
});

test('TRUST7 invalidation, suspension and advancement during grant preparation', async () => {
  for (const step of ['invalidate', 'suspend', 'advance']) {
    const gate = Promise.withResolvers(), entered = Promise.withResolvers();
    let armed = false;
    const f = sessions({}, { async protect(purpose, value) {
      if (armed && purpose === 'grant') { entered.resolve(); await gate.promise; }
      return digest(JSON.stringify([purpose, value]));
    } });
    const { session, grant } = await f.port.issueWithSession(await f.request());
    armed = true;
    const pending = f.port.issueTrusted(await f.request(), session);
    await entered.promise;
    if (step === 'invalidate') assert.deepEqual(await f.port.invalidate(session), { invalidated: true });
    else if (step === 'suspend') await f.service.suspend(true);
    else await f.service.advancePolicy();
    gate.resolve();
    assert.deepEqual(await pending, denied);
    assert.equal(Boolean((await f.port.consume(use(grant))).searchId), step === 'invalidate');
  }
});

test('TRUST8 session entropy, protection and retained key collision abort publication', async () => {
  for (const fault of ['entropy', 'protection', 'collision']) {
    let serial = 0;
    const f = sessions({}, {
      randomBytes: purpose => new Uint8Array(32).fill(purpose === 'session' && fault === 'entropy' ? 0 : ++serial),
      protect: (purpose, value) => purpose === 'session' ?
        (fault === 'protection' ? null : ids[0]) : digest(JSON.stringify([purpose, value])),
    });
    const prior = fault === 'collision' && await f.port.issueWithSession(await f.request());
    const input = await f.request();
    assert.deepEqual(await f.port.issueWithSession(input), unavailable);
    assert.deepEqual(await f.port.issueWithSession(input), denied);
    assert.equal((await f.rows()).filter(([, r]) => r.kind === 'grant').length, Number(Boolean(prior)));
    if (prior) assert.ok((await f.port.issueTrusted(await f.request(), prior.session)).grant);
  }
});

test('ROT3 repeated hour and rotation during asynchronous session identity derivation', async () => {
  for (const stamp of ['2026-11-01T07:00Z', '2026-11-01T09:00Z']) {
    const at = Date.parse(stamp);
    let enrolling = false;
    const f = sessions({}, { async protect(purpose, value) {
      if (purpose === 'session') enrolling = true;
      if (purpose === 'client' && enrolling) f.clock(at);
      return digest(JSON.stringify([purpose, value]));
    } });
    f.clock(at - 1);
    const outstanding = await f.request();
    const result = await f.port.issueWithSession(await f.request());
    assert.equal(Boolean(result.session), epoch(at - 1) === epoch(at));
    assert.ok((await f.port.consume(use(result.grant))).searchId);
    assert.ok((await f.port.issue(outstanding)).grant);
  }
});

test('B1 aborted clock quarantine cannot revive a grant after recovery', async () => {
  let mode;
  const f = setup({ store: memoryStore({ fault: () => mode }) });
  const { grant } = await f.issue();
  mode = 'aborted';
  f.clock(NaN);
  assert.deepEqual(await f.port.consume(use(grant)), unavailable);
  mode = null;
  f.clock(1001);
  assert.deepEqual(await f.port.consume(use(grant)), unavailable);
  assert.deepEqual(await f.port.consume(use(grant)), denied);
});

test('B1 delayed authorization response respects original capabilities deadline', async () => {
  const f = setup();
  const g = integrated(f, { authority: { ...f.port,
    async available(input) {
      const result = await f.port.available(input);
      if (input.path === capabilities.path) f.clock(30000);
      return result;
    },
    async issue(...args) {
      const result = await f.port.issue(...args);
      assert.equal(result.remainingMs, 1000);
      f.clock(31000);
      return result;
    },
  } });
  const { response, issued } = await g.begin();
  assert.equal(response.status, 503);
  assert.deepEqual(issued, unavailable);
});

// #087B-3CR-3B. Interrupt after commit, before the acknowledgement reaches admission.
for (const boundary of [4, 5]) {
  for (const event of ['suspend', 'generation', 'pending', 'committed', 'aborted', 'uncertain', 'expiry']) {
    test('B2 delayed verification transaction ' + boundary + ' / ' + event, async () => {
      let mode, count;
      const backing = memoryStore({ fault: () => mode });
      const f = setup({ store: { async transact(change) {
        const reply = await backing.transact(change);
        if (++count === boundary) {
          const peer = createAdmission(f.options);
          if (event === 'suspend') await peer.suspend(true);
          else if (event === 'generation') await peer.advancePolicy();
          else if (event === 'pending') f.port.observe(NaN);
          else if (event === 'expiry') f.clock(11000);
          else {
            mode = event;
            f.clock(NaN);
            await peer.inspect();
            f.clock(1000);
            mode = null;
          }
        }
        return reply;
      } } });
      const g = integrated(f);
      const { issued } = await g.begin();
      count = 0;
      const result = await g.verify(issued.grant);
      assert.ok(count >= boundary);
      assert.equal(g.sends.length, boundary - 4);
      assert.equal(JSON.parse(result.body).outcome, 'unverified');
    });
  }
}

test('B3 rejected ingress survives rollback and admission recreation', async () => {
  for (const at of [30999, 31000, 31001, NaN]) {
    for (const body of ['{}', 'x'.repeat(4097)]) {
      const f = setup(), g = integrated(f);
      const { issued } = await g.begin();
      const size = (await f.rows()).length;
      f.clock(at);
      const response = await g.handle({ path: '/v1/verify', method: 'POST', body });
      assert.equal(response.status, body === '{}' ? 400 : 413);
      assert.equal((await f.rows()).length, size);
      f.clock(1000);
      const next = integrated(f, { authority: createAdmission(f.options).authorityFor(client) });
      await next.verify(issued.grant);
      assert.equal(next.sends.length, 0);
    }
  }
});

test('S4 paired claim shift blocks consumption and cleanup until trusted restore', async () => {
  for (const at of [380999, 381000, 381001]) {
    const f = setup(), input = await f.request();
    f.clock(21000);
    const { grant } = await f.port.issue(input);
    const [key, original] = (await f.rows()).find(([, row]) => row.kind === 'claim');
    await f.options.store.transact(tx => tx.set(key, { ...original, claimed: 1000, expires: 361000 }));
    assert.deepEqual(await f.port.consume(use(grant)), unavailable);
    f.clock(361000);
    assert.deepEqual(await f.service.cleanup(), unavailable);
    assert.ok((await f.rows()).some(([id]) => id === key));
    await f.options.store.transact(tx => tx.set(key, original));
    f.clock(at);
    await f.service.cleanup();
    const restored = setup({ store: f.options.store });
    restored.clock(at);
    const result = await restored.port.issue({ ...await restored.request(), challenge: input.challenge });
    assert.equal(Boolean(result.grant), at >= 381000);
    assert.equal(restored.calls.length, Number(at >= 381000));
  }
});

test('S5 delayed enrollment omits expired trust without losing the grant', async () => {
  for (const at of [1001, 1002, 1003]) {
    const backing = memoryStore();
    let delay = false;
    const f = sessions({ sessionMs: 2 }, { store: { async transact(change) {
      const result = await backing.transact(change);
      if (delay) f.clock(at);
      return result;
    } }, validate() { delay = true; return { valid: true }; } });
    const result = await f.port.issueWithSession(await f.request());
    assert.ok(result.grant);
    assert.equal(Object.hasOwn(result, 'session'), at < 1002);
    assert.equal(result.remainingMs, 31000 - at);
  }
});

test('B2 suspension after authority returns still fences send and evidence', async () => {
  for (const boundary of [2, 3]) {
    const f = setup();
    let checks = 0;
    const g = integrated(f, { authority: { ...f.port, async available(input) {
      const result = await f.port.available(input);
      if (input.redemption && ++checks === boundary) await f.service.suspend(true);
      return result;
    } } });
    const { issued } = await g.begin();
    const response = await g.verify(issued.grant);
    assert.equal(g.sends.length, boundary - 2);
    assert.equal(JSON.parse(response.body).outcome, 'unverified');
  }
});

test('S4 clipped validation retains the original replay horizon after parent cleanup', async () => {
  const f = setup(), input = await f.request();
  f.clock(30000);
  assert.ok((await f.port.issue(input)).grant);
  f.clock(61000);
  await f.service.cleanup();
  const [key, row] = (await f.rows()).find(([, value]) => value.kind === 'claim');
  await f.options.store.transact(tx => tx.set(key, { ...row, claimed: 29000, expires: 389000 }));
  f.clock(389000);
  assert.deepEqual(await f.service.cleanup(), unavailable);
  assert.ok((await f.rows()).some(([id]) => id === key));
});

test('B3 rejected clock quarantine survives unavailable storage and admission recreation', async () => {
  for (const fault of ['aborted', 'uncertain', 'unavailable']) {
    let mode;
    const f = setup({ store: memoryStore({ fault: () => mode }) });
    const { grant } = await f.issue();
    mode = fault;
    f.clock(NaN);
    assert.equal((await integrated(f).handle({ path: '/v1/authorize', method: 'POST', body: '{}' })).status, 400);
    mode = null;
    f.clock(1000);
    const peer = createAdmission(f.options).authorityFor(client);
    assert.deepEqual(await peer.consume(use(grant)), unavailable);
    assert.deepEqual(await peer.consume(use(grant)), denied);
  }
});

test('B3 health observes time without allocating authority', async () => {
  const f = setup(), g = integrated(f);
  const health = () => g.handle({ path: '/health', method: 'GET', body: '' });
  assert.equal((await health()).status, 200);
  assert.equal((await f.rows()).length, 0);
  const { issued } = await g.begin();
  f.clock(31000);
  await health();
  f.clock(1000);
  await g.verify(issued.grant);
  assert.equal(g.sends.length, 0);
});

test('S4 challenge grant requires its unexpired replay record', async () => {
  const f = setup();
  const { grant } = await f.issue();
  const [key] = (await f.rows()).find(([, row]) => row.kind === 'claim');
  await f.options.store.transact(tx => tx.delete(key));
  assert.deepEqual(await f.port.consume(use(grant)), unavailable);
});

test('B2 delayed capability response respects the original deadline', async () => {
  for (const at of [30999, 31000, 31001]) {
    const f = setup();
    const g = integrated(f, { authority: { ...f.port, async available(input) {
      const result = await f.port.available(input);
      f.clock(at);
      return result;
    } } });
    const response = await g.handle({ ...capabilities, method: 'GET', body: '' });
    assert.equal(response.status, at < 31000 ? 200 : 503);
    assert.equal(Object.hasOwn(JSON.parse(response.body), 'start'), at < 31000);
  }
});

test('B2 delayed inspection cannot report available through suspension', async () => {
  const backing = memoryStore();
  let pause = true;
  const f = setup({ store: { async transact(change) {
    const result = await backing.transact(change);
    if (pause) {
      pause = false;
      await createAdmission(f.options).suspend(true);
    }
    return result;
  } } });
  assert.deepEqual(await f.service.inspect(), unavailable);
});

test('S5 HTTP beta accepts challenge only and never enrolls trust', async () => {
  const f = sessions({ maxSessions: 0 }), g = integrated(f);
  const { issued, input } = await g.begin();
  assert.ok(issued.grant);
  assert.equal(Object.hasOwn(issued, 'session'), false);
  assert.equal(f.calls.length, 1);
  assert.deepEqual(await f.port.issueWithSession(await f.request()), denied);
  assert.deepEqual(await f.port.issueTrusted(await f.request(), 'x'.repeat(43)), denied);
  const response = await g.handle({ path: '/v1/authorize', method: 'POST',
    body: JSON.stringify({ ...input, session: 'x'.repeat(43) }) });
  assert.equal(response.status, 400);
  assert.ok(!(await f.rows()).some(([, row]) => row.kind === 'session'));
});

test('S4 disposition checks retained timing against the original pending claim', async () => {
  const f = setup({ async validate() {
    await f.options.store.transact(tx => {
      for (const row of tx.values()) if (row.kind === 'claim') {
        row.claimed--;
        row.validationEnd--;
        row.expires--;
      }
    });
    return { valid: true };
  } });
  const input = await f.request();
  f.clock(2000);
  assert.deepEqual(await f.port.issue(input), unavailable);
  assert.ok(!(await f.rows()).some(([, row]) => row.kind === 'grant'));
});

// #087B-3D-B1. The only HTTP transport here is integrated()'s synthetic recorder.
const htmlRoute = { ...policy, method: 'html', endpoint: link.url.split('?')[0],
  redirectEndpoint: 'https://reececomics.com/next', limits: { minute: 10, day: 500, search: 5 },
  parameters: Object.fromEntries([...new URL(link.url).searchParams].map(([k, v]) => [k, { accept: x => x === v }])) };
function httpSetup(http = {}, options = {}) {
  const profile = { environments: ['dev', 'test'], http: { delayMs: 100, ...http } };
  return setup({ limits: undefined, maxGrants: undefined, profile, ...options });
}
const dimensions = ['requests', 'invocations', 'cpu', 'duration', 'reads', 'writes', 'storage', 'monitoring'];
function seed(opening = 0, until = 2000000000000) {
  const resources = Object.fromEntries(dimensions.map(k => [k, { allowance: 100000, opening,
    external: 1, margin: 1, cost: 1, carry: 0 }]));
  return { from: 0, until, visibleUntil: until, resources, invocation: {
    cpu: { maximum: 10000, cost: 1 }, memory: { maximum: 100, cost: 10 },
    subrequests: { maximum: 2, cost: 2 },
  } };
}
async function boot(f, bounds = seed()) {
  assert.deepEqual(await f.service.install(bounds), { suspended: true });
  assert.deepEqual(await f.service.suspend(false), { suspended: false });
  return integrated(f, { policies: [htmlRoute] });
}
const ledger = async f => (await f.options.store.transact((_, q) => [...q])).value;
test('QP1 last global unit spends exactly one grant across environments', async () => {
  const f = httpSetup({ globalDay: 1, ipMinute: 1, ipHour: 1 });
  const a = await boot(f);
  const b = integrated(f, { policies: [htmlRoute], authority: f.service.authorityFor({
    clientId: 'b'.repeat(43), environment: 'test' }) });
  const grants = await Promise.all([a.begin(), b.begin()]);
  const results = await Promise.all([a, b].map((g, i) => g.verify(grants[i].issued.grant)));
  assert.deepEqual(results.map(r => r.status).sort(), [200, 429]);
  assert.equal(a.sends.length + b.sends.length, 1);
  assert.deepEqual((await f.rows()).filter(([, r]) => r.kind === 'grant').map(([, r]) => r.spent).sort(),
    ['0000000000000000', '0000000000000001']);
});

test('QP2 precharge time does not replace ingress or cause a false rollback', async () => {
  let now = 1000;
  const f = httpSetup({}, { now: () => ++now });
  const g = await boot(f);
  const { issued } = await g.begin();
  assert.ok(issued.grant);
  assert.equal((await g.verify(issued.grant)).status, 200);
  assert.equal(g.sends.length, 1);
});

test('QP5 aborted stop cannot restore old grants through release', async () => {
  let fail;
  const f = httpSetup({}, { store: memoryStore({ fault: () => fail }) });
  const g = await boot(f);
  const { issued } = await g.begin();
  fail = 'aborted';
  assert.deepEqual(await f.service.suspendDealer(dealerId, true), unavailable);
  fail = null;
  await f.service.suspendDealer(dealerId, false);
  await g.verify(issued.grant);
  assert.equal(g.sends.length, 0);
});

const quotaMap = async f => new Map(await ledger(f));
const editQuota = async (f, edit) => {
  const result = await f.options.store.transact((tx, q) => { edit(q, tx); return true; });
  assert.equal(result.status, 'committed');
};
const verified = async (g, grant) => JSON.parse((await g.verify(grant)).body);
const ok = { status: 200, body: 'ok', complete: true, transferred: 2, decoded: 2 };
const redirect = { ...ok, status: 302, location: htmlRoute.redirectEndpoint + new URL(link.url).search };
function responder(f, sendOnce, route = htmlRoute) {
  return integrated(f, { policies: [route], sendOnce });
}

test('QP2 closed configuration and resource seed, HTTP-only admission', async () => {
  for (const [key, max] of Object.entries({ minute: 10, day: 500, search: 5, ipMinute: 20,
    ipHour: 120, globalDay: 5000, delayMs: 10000 })) {
    for (const n of [max - 1, max]) assert.ok(httpSetup({ [key]: n }));
    for (const n of [max + 1, 0, NaN, -1, 1.5, '1', Number.MAX_SAFE_INTEGER + 1])
      assert.throws(() => httpSetup({ [key]: n }));
  }
  for (const patch of [{ unknown: true }, { ipHour: 19 }, { globalDay: 119 }, { day: 9 }, { minute: 4 }])
    assert.throws(() => httpSetup(patch));
  assert.throws(() => httpSetup({}, { profile: { environments: ['dev'], maxSessions: 1, http: { delayMs: 1 } } }));
  const f = httpSetup();
  assert.deepEqual(await f.service.inspect(), unavailable);
  for (const patch of [{ from: -1 }, { until: 0 }, { resources: {} }, { extra: 1 }])
    assert.deepEqual(await f.service.install({ ...seed(), ...patch }), unavailable);
  await boot(f);
  assert.deepEqual(await f.service.install(seed()), unavailable);
  assert.equal((await integrated(f).begin()).caps.suspended, true);
  assert.equal(f.port.issueWithSession, undefined);
  const other = createAdmission({ ...f.options, profile: { ...f.options.profile, http: { delayMs: 101 } } });
  assert.deepEqual(await other.inspect(), unavailable);
});

for (const [family, max, window] of [['ipMinute', 20, 60000], ['ipHour', 120, 3600000],
  ['globalDay', 5000, 86400000], ['minute', 10, 60100], ['day', 500, 86400100]]) {
  test('QP1/QP3 last unit and reset -1/0/+1 ' + family, async () => {
    const f = httpSetup(), g = await boot(f);
    const at = Date.parse('2026-12-20T11:00:00Z');
    f.clock(at);
    const initial = await g.begin();
    await g.verify(initial.issued.grant);
    const clientKey = [...(await quotaMap(f)).keys()].find(k => k.startsWith('client:'));
    const outbound = ['minute', 'day'].includes(family);
    const key = outbound ? dealerId : family === 'globalDay' ? 'global' : clientKey;
    await editQuota(f, q => {
      const times = Array(max - 1).fill(at);
      // Place older units outside the shorter subwindow.
      if (family === 'ipHour' || family === 'day') times.fill(at - 61000, 0, max - 2);
      q.get(key).times = times;
    });
    const a = await g.begin(), b = await g.begin();
    const results = await Promise.all([a, b].map(x => g.verify(x.issued.grant)));
    assert.equal(g.sends.length, 2);
    assert.equal((await quotaMap(f)).get(key).times.length, max);
    assert.equal(results.filter(r => outbound ? JSON.parse(r.body).reason === 'budget' : r.status === 429).length, 1);
    const reset = at + window - (family === 'ipHour' || family === 'day' ? 61000 : 0);
    for (const delta of [-1, 0, 1]) {
      f.clock(reset + delta);
      const { issued } = await g.begin();
      const before = g.sends.length;
      await g.verify(issued.grant);
      assert.equal(g.sends.length - before, Number(delta >= 0));
    }
  });
}

test('QP6 verification counts cross both Chicago DST rotations without identity disclosure', async () => {
  for (const at of [Date.parse('2026-03-08T08:00Z'), Date.parse('2026-11-01T09:00Z')]) {
    const f = httpSetup({ ipMinute: 1 }), g = await boot(f);
    f.clock(at - 1);
    const a = await g.begin(), b = await g.begin();
    assert.equal((await g.verify(a.issued.grant)).status, 200);
    f.clock(at);
    assert.equal((await g.verify(b.issued.grant)).status, 429);
    assert.equal(g.sends.length, 1);
    const stored = JSON.stringify([await ledger(f), await f.rows(), g.diagnostics]);
    for (const marker of [a.input.start, a.input.challenge, a.issued.grant, link.url, client.clientId, criteria.title])
      assert.equal(stored.includes(marker), false);
  }
});

test('QP3 hop charging, exact redirect, duplicate operation, no refund and five per search', async () => {
  const f = httpSetup();
  await boot(f);
  let sends = 0;
  const g = responder(f, () => ++sends % 2 ? redirect : ok);
  const { issued } = await g.begin();
  assert.equal((await verified(g, issued.grant)).outcome, 'confirmed-zero');
  assert.equal((await g.verify(issued.grant)).status, 403);
  assert.equal(sends, 2);
  const q = await quotaMap(f);
  assert.equal(q.get('global').times.length, 1);
  assert.equal(q.get(dealerId).times.length, 2);
  const search = [...q.values()].find(r => r.operations);
  assert.deepEqual(search.operations.map(o => o.hop), [0, 1]);
  const { reserve } = await import('../gateway/quotas.mjs');
  const row = new Map(await f.rows()).get(search.grant);
  const limits = { ...htmlRoute.limits, delayMs: 100 };
  const attempt = (slot, hop) => reserve(q, row, { dealerId, grant: search.grant, epoch: 0,
    slot, hop, cutoff: 11000, policy: limits }, 1000, limits);
  row.keys = ids.slice(0, 6);
  row.spent = '000000000000003f';
  assert.equal(attempt(0, 0), false);
  assert.equal(attempt(0, 1), false);
  assert.equal(attempt(1, 1), false);
  for (let slot = 1; slot <= 4; slot++) assert.equal(attempt(slot, 0), slot < 4);
  assert.equal(q.get(dealerId).times.length, 5);
  const bad = responder(f, () => ({ ...redirect, location: redirect.location + '&bad=1' }));
  assert.equal((await verified(bad, (await bad.begin()).issued.grant)).reason, 'redirect');
  assert.equal((await quotaMap(f)).get(dealerId).times.length, 3);
});

// Verification transaction ordinals: precharge, inspect, redeem, membership, reserve,
// membership, publication. Delay acknowledgement without interrupting the writer.
function intercepted() {
  let action, count = 0, mode;
  const backing = memoryStore({ fault: () => mode });
  const f = httpSetup({}, { store: { async transact(change) {
    const event = action?.(++count);
    mode = event?.mode;
    const result = await backing.transact(change);
    mode = undefined;
    await event?.after?.();
    return result;
  } } });
  return { f, at(n, event) { count = 0; action = i => i === n ? event : undefined; } };
}

for (const boundary of [1, 3, 5]) {
  for (const mode of ['aborted', 'uncertain']) {
    test('QP1/QP3 atomic ' + mode + ' at ' + boundary, async () => {
      const { f, at } = intercepted(), g = await boot(f);
      const { issued } = await g.begin();
      at(boundary, { mode });
      const response = await g.verify(issued.grant);
      assert.equal(response.status, boundary === 5 ? 200 : 503);
      if (boundary === 5) assert.equal(JSON.parse(response.body).outcome, 'unverified');
      assert.equal(g.sends.length, 0);
      const q = await quotaMap(f);
      const spent = boundary > 3 || (boundary === 3 && mode === 'uncertain');
      assert.equal(q.get('resource').envelopes, boundary === 1 && mode === 'aborted' ? 2 : 3);
      assert.equal(q.get('global').times.length, Number(spent));
      assert.equal([...q.keys()].filter(k => k.startsWith('client:')).length, Number(spent));
      assert.equal(q.get(dealerId).times.length, Number(boundary === 5 && mode === 'uncertain'));
      assert.equal((await g.verify(issued.grant)).status, spent ? 403 : 200);
    });
  }
}

for (const boundary of [1, 2, 3, 4, 5, 6, 7]) {
  test('QP5 independent stop/release during verification ' + boundary, async () => {
    const { f, at } = intercepted(), g = await boot(f);
    const { issued } = await g.begin();
    const peer = createAdmission(f.options);
    at(boundary, { async after() {
      await peer.suspendDealer(dealerId, true);
      await peer.suspendDealer(dealerId, false);
    } });
    const result = await verified(g, issued.grant);
    assert.notEqual(result.outcome, 'confirmed-zero');
    assert.equal(g.sends.length, Number(boundary === 7));
    assert.equal((await g.verify(issued.grant)).status, 403);
    assert.equal((await g.verify((await g.begin()).issued.grant)).status, 200);
  });
}

test('QP3 abandon delayed permit, retain charges and bound both body measures', async () => {
  for (const delay of [99, 100, 101]) {
    const { f, at } = intercepted(), g = await boot(f);
    const { issued } = await g.begin();
    at(6, { after: () => f.clock(1000 + delay) });
    const result = await verified(g, issued.grant);
    assert.equal(result.outcome, delay === 99 ? 'confirmed-zero' : 'unverified');
    assert.equal(g.sends.length, Number(delay === 99));
    assert.equal((await quotaMap(f)).get(dealerId).times.length, 1);
  }
  for (const field of ['transferred', 'decoded']) {
    for (const n of [1048575, 1048576, 1048577]) {
      const f = httpSetup();
      await boot(f);
      const g = responder(f, () => ({ ...ok, [field]: n, body: field === 'decoded' ? 'x'.repeat(n) : 'ok' }));
      assert.equal((await verified(g, (await g.begin()).issued.grant)).outcome,
        n <= 1048576 ? 'confirmed-zero' : 'unverified');
    }
  }
});

test('QP4 restrictions precede redirects and evidence, independent manual and automatic holds', async () => {
  for (const response of [{ ...redirect, restricted: true }, { ...ok, status: 429 },
    { ...ok, remaining: -1 }, { ...ok, retryAfter: '?' }, { ...ok, status: 403 }]) {
    const f = httpSetup();
    await boot(f);
    let sends = 0;
    const g = responder(f, () => { sends++; return response; });
    const { issued } = await g.begin();
    await f.service.suspendDealer('superworld-comics', true);
    assert.equal((await verified(g, issued.grant)).outcome, 'unverified');
    assert.equal(sends, 1);
    assert.equal((await g.begin()).issued.scope[0], 's');
    await f.service.suspendDealer(dealerId, true);
    assert.deepEqual(await f.service.reconcileDealer(dealerId), { suspended: true });
    assert.equal((await g.begin()).caps.dealers[0][2], 0);
    await f.service.suspendDealer(dealerId, false);
    assert.equal((await g.begin()).caps.dealers[0][2], 1);
  }
});

test('QP2 warning/stop projected on every envelope, latched until verified rollover', async () => {
  for (const projected of [69999, 70000, 70001, 79999, 80000, 80001]) {
    const f = httpSetup(), bounds = seed(0, 2000);
    bounds.resources.writes.opening = projected - 3;
    const g = integrated(f, { policies: [htmlRoute] });
    assert.deepEqual(await f.service.install(bounds), { suspended: true });
    assert.deepEqual(await f.service.suspend(false), projected >= 80000 ? unavailable : { suspended: false });
    assert.equal((await g.handle({})).status, projected >= 80000 ? 503 : 400);
    assert.equal(g.diagnostics.includes('resource-warning'), projected >= 70000 && projected < 80000);
    const row = (await quotaMap(f)).get('resource');
    assert.equal(row.envelopes, Number(projected < 80000));
    assert.equal(row.stopped, projected >= 80000);
    const status = await f.service.status(dealerId);
    assert.equal(status.warning, projected >= 70000);
    assert.equal(status.headroom, projected + 1 < 80000);
    assert.equal(status.stopped, row.stopped);
    assert.deepEqual(await f.service.status('invalid'), denied);
    f.clock(2000);
    assert.equal((await g.handle({})).status, 503);
    assert.deepEqual(await f.service.suspend(false), unavailable);
    assert.deepEqual(await f.service.rollover(seed()), denied);
    assert.deepEqual(await f.service.rollover({ ...seed(10), from: 2000 }, true), { suspended: true });
    assert.deepEqual(await f.service.inspect(), { suspended: true });
    await f.service.suspend(false);
    assert.equal((await g.handle({})).status, 400);
  }
});

test('QP2 reject corrupt quota state before cleanup, including expired rows', async () => {
  for (const corrupt of [
    q => q.delete('resource'), q => q.get('manifest').clients++, q => q.get('global').v++,
    q => q.get(dealerId).times.push(1001), q => q.get('global').times.push(999),
    q => q.set('unknown', {}), q => q.get('resource').bounds.resources.cpu.margin = 0,
    q => q.get(dealerId).extra = true, q => q.get(dealerId).epoch = -1,
    (_, tx) => tx.clear(), (_, tx) => [...tx.values()].find(r => r.kind === 'grant').spent = '0000000000000000',
    (q, _, r) => r.operations.push(r.operations[0]), (q, _, r) => r.operations[0].slot = 64,
    (q, _, r) => r.operations[0].hop = 1, (q, _, r) => r.operations[0].cutoff = 1000,
  ]) {
    const f = httpSetup(), g = await boot(f);
    await g.verify((await g.begin()).issued.grant);
    await editQuota(f, (q, tx) => corrupt(q, tx, [...q.values()].find(r => r.operations)));
    f.clock(4000000);
    assert.deepEqual(await f.service.cleanup(), unavailable);
  }
});

test('QP2 shared 64-row drain, expired dependent after grant cleanup and idle pseudonyms', async () => {
  const f = httpSetup(), g = await boot(f);
  await g.verify((await g.begin()).issued.grant);
  await editQuota(f, q => {
    for (let i = 0; i < 63; i++) q.set('client:' + ids[i], { v: 1, times: [0] });
    q.get('manifest').clients += 63;
  });
  f.clock(3601000);
  assert.deepEqual(await f.service.cleanup(), { removed: 64 });
  assert.deepEqual(await f.service.cleanup(), { removed: 4 });
  const q = await quotaMap(f);
  assert.deepEqual(q.get('manifest'), { v: 1, clients: 0, searches: 0 });
  assert.equal(q.get('global').times.length, 1);
  assert.equal(q.get(dealerId).times.length, 1);
});

test('QP2 missing control cannot reinitialize an installed quota store', async () => {
  const f = httpSetup();
  await boot(f);
  await editQuota(f, (_, tx) => tx.clear());
  assert.deepEqual(await f.service.inspect(), unavailable);
});

test('QP2 resource stop races for final unit and manual hold survives period reset', async () => {
  const f = httpSetup(), g = await boot(f, seed(79996, 2000));
  const results = await Promise.all([g.handle({}), g.handle({})]);
  // The second projection fences even the first pending acknowledgement.
  assert.deepEqual(results.map(r => r.status), [503, 503]);
  assert.equal((await quotaMap(f)).get('resource').envelopes, 1);
  await f.service.suspend(true);
  f.clock(2000);
  await f.service.rollover({ ...seed(), from: 2000 }, true);
  assert.deepEqual(await f.service.inspect(), { suspended: true });
});

test('QP5 switch during validation or transport never publishes stale evidence', async () => {
  for (const phase of ['validation', 'send', 'throw', 'timeout']) {
    const f = httpSetup({}, { async validate() {
      if (phase === 'validation') await f.service.suspendDealer(dealerId, true);
      return { valid: true };
    } });
    await boot(f);
    const g = responder(f, async () => {
      if (phase === 'throw') throw Error('private-marker');
      if (phase === 'timeout') f.clock(11000);
      if (phase === 'send') await f.service.suspend(true);
      return ok;
    });
    const { issued } = await g.begin();
    if (phase === 'validation') assert.deepEqual(issued, unavailable);
    else {
      const result = await verified(g, issued.grant);
      assert.equal(result.outcome, 'unverified');
      assert.equal(result.count, null);
      assert.equal((await quotaMap(f)).get(dealerId).times.length, 1);
    }
  }
});

test('QP2 held limit replacement preserves history and invalidates previous policy', async () => {
  const f = httpSetup(), g = await boot(f);
  const next = { delayMs: 100, ipMinute: 1 };
  await g.verify((await g.begin()).issued.grant);
  assert.deepEqual(await f.service.replaceLimits(next), denied);
  await f.service.suspend(true);
  assert.deepEqual(await f.service.replaceLimits({ delayMs: 99 }), denied);
  assert.deepEqual(await f.service.replaceLimits(next), { generation: 2 });
  assert.deepEqual(await f.service.suspend(false), unavailable);
  const peer = createAdmission({ ...f.options, profile: { ...f.options.profile, http: next } });
  assert.deepEqual(await peer.suspend(false), { suspended: false });
  const h = integrated(f, { authority: peer.authorityFor(client), policies: [htmlRoute] });
  assert.equal((await h.verify((await h.begin()).issued.grant)).status, 429);
  assert.equal((await quotaMap(f)).get(dealerId).times.length, 1);
});

test('QP2 logical mutations by transaction, no refunds and one ledger increment per envelope', async () => {
  for (const redirectFirst of [false, true]) {
    let now = 1000, sends = 0;
    const backing = memoryStore(), counts = [];
    const f = httpSetup({}, { now: () => ++now, store: { transact(change) {
      return backing.transact((tx, q) => {
        const before = structuredClone(new Map([...tx, ...q]));
        const result = change(tx, q);
        const after = new Map([...tx, ...q]);
        const keys = new Set([...before.keys(), ...after.keys()]);
        counts.push([...keys].filter(k => JSON.stringify(before.get(k)) !== JSON.stringify(after.get(k))).length);
        return result;
      });
    } } });
    await boot(f);
    const g = responder(f, () => ++sends === 1 && redirectFirst ? redirect : ok);
    counts.length = 0;
    const { issued } = await g.begin();
    assert.deepEqual(counts.splice(0), [2, 2, 2, 1, 3, 3]);
    assert.equal((await verified(g, issued.grant)).outcome, 'confirmed-zero');
    assert.deepEqual(counts.splice(0), [2, 1, 5, 1, 4, 1, ...redirectFirst ? [1, 3, 1] : [], 1]);
    assert.equal((await g.verify(issued.grant)).status, 403);
    assert.deepEqual(counts.splice(0), [2, 1, 1]);
    assert.equal((await quotaMap(f)).get('resource').envelopes, 4);
  }
});

test('QP5 validation cannot start after dealer revocation during claim acknowledgement', async () => {
  const { f, at } = intercepted(), g = await boot(f);
  at(5, { after: () => f.service.suspendDealer(dealerId, true) });
  assert.deepEqual((await g.begin()).issued, unavailable);
  assert.equal(f.calls.length, 0);
});

test('QP4 uncertain restriction acknowledgement holds until confirmed reconciliation', async () => {
  const { f, at } = intercepted();
  await boot(f);
  const g = responder(f, () => ({ ...ok, status: 429 }));
  const { issued } = await g.begin();
  let observations = 0;
  f.options.store.recordRestriction = () => { observations++; };
  at(7, { mode: 'uncertain' });
  assert.equal((await verified(g, issued.grant)).outcome, 'unverified');
  assert.equal(observations, 0);
  assert.equal((await g.begin()).issued.scope[0], 's');
  assert.deepEqual(await f.service.reconcileDealer(dealerId), { suspended: false });
  assert.equal((await g.begin()).issued.scope[0], 'h');
});

test('QP3 six bindings compete for five sends in one search, replay cannot claim another slot', async () => {
  const f = httpSetup();
  await boot(f);
  const synthetic = { revision: 'p1', plan: () => ({ dealers: [{ dealerId, links: Array(6).fill(link) }] }) };
  const g = integrated(f, { planners: [synthetic], policies: [htmlRoute] });
  const { issued } = await g.begin();
  assert.deepEqual(issued.scope, ['hhhhhh']);
  const verifySlot = linkIndex => g.handle({ method: 'POST', path: '/v1/verify',
    body: JSON.stringify({ apiVersion: 1, plannerRevision: 'p1', criteria, dealerId, linkIndex,
      linkDigest, grant: issued.grant }) });
  const results = await Promise.all([0, 0, 1, 2, 3, 4, 5].map(verifySlot));
  assert.equal(results.filter(r => r.status === 403).length, 1);
  assert.equal(results.filter(r => JSON.parse(r.body).outcome === 'confirmed-zero').length, 5);
  assert.equal(results.filter(r => JSON.parse(r.body).reason === 'budget').length, 1);
  assert.equal(g.sends.length, 5);
  const q = await quotaMap(f);
  assert.equal(q.get('global').times.length, 6);
  assert.equal(q.get(dealerId).times.length, 5);
  assert.equal(q.get('manifest').searches, 1);
});

test('QP1 verify receipt deadline includes precharge queue and preserves unspent authority', async () => {
  for (const delay of [9999, 10000, 10001]) {
    const { f, at } = intercepted(), g = await boot(f);
    const { issued } = await g.begin();
    at(1, { after: () => f.clock(1000 + delay) });
    await g.verify(issued.grant);
    assert.equal(g.sends.length, Number(delay === 9999));
    assert.equal((await quotaMap(f)).get('global').times.length, Number(delay === 9999));
  }
});

test('QP2 retained client rows at the physical cap reject allocation until expiry', async () => {
  const f = httpSetup(), g = await boot(f);
  await editQuota(f, q => {
    for (let i = 0; i < 5000; i++) q.set('client:' + i.toString(16).padStart(64, '0'), { v: 1, times: [0] });
    q.get('manifest').clients = 5000;
  });
  assert.equal((await g.verify((await g.begin()).issued.grant)).status, 429);
  f.clock(3600000);
  assert.deepEqual(await f.service.cleanup(), { removed: 64 });
  assert.equal((await g.verify((await g.begin()).issued.grant)).status, 200);
  assert.equal(g.sends.length, 1);
});

test('QP2 synthetic invocation ceilings, stale visibility and carry on verified rollover', async () => {
  for (const key of ['cpu', 'memory', 'subrequests']) {
    for (const delta of [-1, 0, 1]) {
      const f = httpSetup(), bounds = seed();
      const pair = bounds.invocation[key];
      pair.cost = pair.maximum + delta;
      bounds.resources.cpu.cost = bounds.invocation.cpu.cost;
      assert.deepEqual(await f.service.install(bounds), delta > 0 ? unavailable : { suspended: true });
    }
  }
  const f = httpSetup(), g = await boot(f, { ...seed(0, 3000), visibleUntil: 2000 });
  f.clock(1999);
  assert.equal((await g.handle({})).status, 400);
  f.clock(2000);
  assert.equal((await g.handle({})).status, 503);
  f.clock(3000);
  const next = { ...seed(), from: 3000 };
  next.resources.storage.carry = 79997;
  assert.deepEqual(await f.service.rollover(next), denied);
  assert.deepEqual(await f.service.rollover(next, true), { suspended: true });
  assert.deepEqual(await f.service.suspend(false), unavailable);
  assert.equal((await g.handle({})).status, 503);
});

test('QP2 rollback revokes HTTP grants and persists a hold through clock recovery', async () => {
  const f = httpSetup(), g = await boot(f);
  const { issued } = await g.begin();
  f.clock(999);
  assert.equal((await g.verify(issued.grant)).status, 503);
  f.clock(1001);
  assert.deepEqual(await f.service.inspect(), { suspended: true });
  await f.service.suspend(false);
  assert.equal((await g.verify(issued.grant)).status, 403);
  assert.equal(g.sends.length, 0);
});

test('QP5 overlapping confirmed manual and automatic stops release independently', async () => {
  const f = httpSetup();
  await boot(f);
  let manual;
  const g = responder(f, () => {
    manual = f.service.suspendDealer(dealerId, true);
    return { ...ok, status: 429 };
  });
  assert.equal((await verified(g, (await g.begin()).issued.grant)).outcome, 'unverified');
  assert.deepEqual(await manual, { suspended: true });
  assert.deepEqual(await f.service.suspendDealer(dealerId, false), { suspended: true });
  assert.equal((await g.begin()).issued.scope[0], 's');
  assert.deepEqual(await f.service.reconcileDealer(dealerId), { suspended: false });
  assert.equal((await g.begin()).issued.scope[0], 'h');
});

// #087B-3D-B2. Exercise the same SQL and synchronous callback contract on local SQLite.
import { DatabaseSync } from 'node:sqlite';
import { sqliteStore } from '../gateway/sqlite.mjs';
const sqlProfile = { environments: ['dev', 'test'], http: { delayMs: 100 } };
function database(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const port = {
    writes: 0, reads: 0,
    exec(sql, ...args) {
      const rows = db.prepare(sql).all(...args);
      port.reads += rows.length;
      if (/^(INSERT|UPDATE|DELETE)/.test(sql)) {
        port.writes += db.prepare('SELECT changes() AS n').get().n;
        if (port.fail === port.writes) throw Error('rollback');
      }
      return rows;
    },
    atomic(run) {
      db.exec('BEGIN');
      try {
        const result = run();
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    async sync() { if (port.lost) throw Error('unknown'); },
  };
  return port;
}

test('B2 identical redemption, replay and redirect traces with row deltas', async t => {
  for (const redirectFirst of [false, true]) {
    const db = database(t);
    async function trace(store) {
      let now = 1000, sends = 0;
      const f = httpSetup({}, { now: () => ++now, store });
      await boot(f);
      const g = responder(f, () => ++sends === 1 && redirectFirst ? redirect : ok);
      const costs = [];
      function record() {
        costs.push([db.reads, db.writes]);
        db.reads = db.writes = 0;
      }
      record();
      const { issued } = await g.begin();
      record();
      const outcome = await verified(g, issued.grant);
      record();
      const replay = await g.verify(issued.grant);
      record();
      return { outcome, replay, costs, sends };
    }
    const expected = await trace(memoryStore());
    const actual = await trace(sqliteStore(db, sqlProfile, true));
    assert.deepEqual({ ...actual, costs: [] }, { ...expected, costs: [] });
    assert.deepEqual(actual.costs.slice(1).map(c => c[1]), [13, redirectFirst ? 20 : 15, 4]);
    t.diagnostic(JSON.stringify(actual.costs));
  }
});

test('B2 workerd SQLite cold restart and fixed writer routing', async t => {
  const { createRequire } = await import('node:module');
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, cpSync, readdirSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { basename, join } = await import('node:path');
  const require = createRequire(import.meta.url);
  const { Miniflare, convertV4MiniflareOptions: convert } = createRequire(require.resolve('wrangler'))('miniflare');
  const cwd = mkdtempSync(join(tmpdir(), 'writer-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const file of ['gateway', 'js', 'tests/d48', 'data/dealers.runtime.json'])
    cpSync(new URL('../' + file, import.meta.url), join(cwd, file), {
      recursive: true, filter: path => !basename(path).startsWith('.'),
    });
  const config = 'tests/d48/sqlite.jsonc', settings = JSON.parse(read(config));
  const out = join(cwd, 'out');
  const cli = join(require.resolve('wrangler/package.json'), '..', 'bin', 'wrangler.js');
  execFileSync(process.execPath, [cli, 'deploy', '--dry-run', '--config', config, '--outdir', out], {
    cwd, env: { PATH: process.env.PATH, HOME: cwd, WRANGLER_SEND_METRICS: 'false' },
  });
  const binary = readdirSync(out).find(name => name.endsWith('.runtime.json'));
  const [{ name, class_name: className }] = settings.durable_objects.bindings;
  assert.deepEqual(settings.migrations, [{ tag: 'v1', new_sqlite_classes: [className] }]);
  let outbound = 0;
  async function run(STEP) {
    const runtime = new Miniflare({ ...convert({
      cf: false, host: '127.0.0.1', compatibilityDate: settings.compatibility_date,
      bindings: { ...settings.vars, STEP }, modulesRoot: out, modules: [
        { type: 'ESModule', path: join(out, 'sqlite.js') }, { type: 'Data', path: join(out, binary) },
      ], durableObjects: { [name]: { className, useSQLite: true } },
      outboundService() { outbound++; throw Error('egress'); },
    }), resourcePersistencePath: join(cwd, STEP === 'reeces' ? 'qualification' : 'state') });
    try {
      const response = await runtime.dispatchFetch('https://test.invalid/?step=ignored');
      return response.ok ? response.json() : response.status;
    } finally { await runtime.dispose(); }
  }
  const overlay = JSON.parse(read('gateway/cloudflare/reeces-test.overlay.json'));
  const { main, ...base } = JSON.parse(read('gateway/cloudflare/wrangler.jsonc'));
  assert.deepEqual(overlay, { ...base, main: "functional.mjs", durable_objects: settings.durable_objects, migrations: settings.migrations });
  assert.deepEqual(await run('reeces'), [1, 'confirmed-zero']);
  assert.equal(await run('inspect'), 503);
  assert.deepEqual(await run('install'), [false, 200, false, true, true]);
  assert.deepEqual(await run('inspect'), [false, 200, false, true, true]);
  for (const expected of [1, 0]) {
    const result = await run('race');
    t.diagnostic(JSON.stringify(result));
    assert.equal(result.sends, expected);
    assert.deepEqual(result.statuses, [200, 403]);
    assert.ok(result.costs.every(([r, w]) => r >= 0 && w > 0));
  }
  assert.deepEqual(await run('stop'), [true, 200, true, true, true]);
  assert.deepEqual(await run('inspect'), [true, 200, true, true, true]);
  assert.equal(outbound, 0);
});

function reopen(db, install = false, profile = sqlProfile) {
  return httpSetup({}, { store: sqliteStore(db, profile, install), profile });
}
function quotaRow(db, key) {
  return JSON.parse(db.exec('SELECT body FROM quota WHERE k=?', key)[0].body);
}
const spentRows = db => db.exec("SELECT body FROM authority WHERE k LIKE 'grant:%'").map(r => JSON.parse(r.body).spent);

test('B2 competing redemption and shared last dealer reservation across environments', async t => {
  const db = database(t);
  const profile = { ...sqlProfile, http: { delayMs: 100, minute: 1, search: 1 } };
  const f = reopen(db, true, profile), a = await boot(f);
  const b = integrated(f, { policies: [htmlRoute], authority: f.service.authorityFor({ ...client, environment: 'test' }) });
  const [one, two] = await Promise.all([a.begin(), b.begin()]);
  const replies = await Promise.all([a.verify(one.issued.grant), a.verify(one.issued.grant), b.verify(two.issued.grant)]);
  assert.equal(replies.filter(r => r.status === 403).length, 1);
  assert.equal(a.sends.length + b.sends.length, 1);
  assert.equal(quotaRow(db, 'global').times.length, 2);
  assert.equal(quotaRow(db, dealerId).times.length, 1);
  assert.equal(spentRows(db).filter(s => s.endsWith('1')).length, 2);
  const next = reopen(db, false, profile);
  const g = integrated(next, { policies: [htmlRoute] });
  for (const elapsed of [60099, 60100, 60101]) {
    next.clock(1000 + elapsed);
    await g.verify((await g.begin()).issued.grant);
    assert.equal(g.sends.length, Number(elapsed >= 60100));
  }
});

test('B2 rollback and lost confirmation at consume and reserve never send or split charges', async t => {
  for (const phase of [3, 5]) for (const lost of [false, true]) {
    const db = database(t);
    let counter = 0;
    const store = sqliteStore(db, sqlProfile, true);
    const f = httpSetup({}, { store: { transact(callback) {
      if (++counter === phase) {
        db.fail = db.writes + 2;
        if (lost) { db.fail = undefined; db.lost = true; }
      }
      return store.transact(callback);
    } } });
    counter = -100;
    const g = await boot(f), { issued } = await g.begin();
    counter = 0;
    await g.verify(issued.grant);
    db.lost = false;
    db.fail = undefined;
    assert.equal(g.sends.length, 0);
    const consumed = lost || phase === 5;
    assert.equal(quotaRow(db, 'global').times.length, Number(consumed));
    assert.equal(spentRows(db)[0].endsWith('1'), consumed);
    assert.equal(quotaRow(db, dealerId).times.length, Number(lost && phase === 5));
    assert.equal(quotaRow(db, 'manifest').searches, Number(lost && phase === 5));
    assert.equal((await g.verify(issued.grant)).status, consumed ? 403 : 200);
    assert.equal(quotaRow(db, 'resource').envelopes, 4);
  }
});

test('B2 cold validation rejects partial, malformed and incompatible storage before sweep', async t => {
  for (const sql of [
    "DELETE FROM authority WHERE k='control'", "DELETE FROM authority WHERE k LIKE 'start:%'",
    "DELETE FROM quota WHERE k='manifest'", "DELETE FROM quota WHERE k='resource'",
    "DELETE FROM quota WHERE k LIKE 'client:%'", "DELETE FROM quota WHERE k='global'",
    "UPDATE quota SET body='{}' WHERE k LIKE 'search:%'", "UPDATE quota SET end=0 WHERE k LIKE 'client:%'",
    "UPDATE authority SET body='{' WHERE k LIKE 'grant:%'", 'DROP TABLE schema_version',
    'DELETE FROM schema_version', 'DROP INDEX expiry',
  ]) {
    const db = database(t), g = await boot(reopen(db, true));
    await g.verify((await g.begin()).issued.grant);
    db.exec(sql);
    const f = reopen(db);
    f.clock(4000000);
    const before = db.writes;
    assert.deepEqual(await f.service.inspect(), unavailable, sql);
    assert.deepEqual(await f.service.cleanup(), unavailable, sql);
    assert.deepEqual(await reopen(db, true).service.install(seed()), unavailable);
    assert.equal(db.writes, before);
  }
});

test('B2 retained references, invalid results, sync ordering and interrupted confirmation', async t => {
  const db = database(t), f = reopen(db, true);
  await boot(f);
  const store = f.options.store;
  for (const fn of [async () => true, () => Promise.reject(Error()), () => ({}), () => false,
    tx => { tx.delete('control'); return true; }, (_, q) => { q.set('extra', {}); return true; }])
    assert.deepEqual(await store.transact(fn), { status: 'aborted' });
  let release, retained, second = false;
  const barrier = Promise.withResolvers();
  db.sync = () => new Promise(resolve => { release = resolve; barrier.resolve(); });
  const first = store.transact(tx => { retained = tx.get('control'); return true; });
  const next = store.transact(() => { second = true; return true; });
  await barrier.promise;
  assert.equal(second, false);
  retained.suspended = true;
  db.sync = async () => {};
  release();
  assert.deepEqual(await first, { status: 'committed', value: true });
  assert.deepEqual(await next, { status: 'committed', value: true });
  assert.deepEqual(await f.service.inspect(), { suspended: false });
});

test('B2 exact logical expiry and shared bounded drain survive wake', async t => {
  const db = database(t), f = reopen(db, true), g = await boot(f);
  await g.verify((await g.begin()).issued.grant);
  const { issued } = await g.begin();
  f.clock(31000);
  assert.equal((await g.verify(issued.grant)).status, 403);
  assert.deepEqual(await f.options.store.transact((_, q) => {
    for (let i = 0; i < 65; i++) q.set('client:' + ids[i], { v: 1, times: [0] });
    q.get('manifest').clients += 65;
    return true;
  }), { status: 'committed', value: true });
  const next = reopen(db);
  next.clock(3599999);
  assert.deepEqual(await next.service.cleanup(), { removed: 7 });
  next.clock(3600000);
  db.reads = db.writes = 0;
  assert.deepEqual(await next.service.cleanup(), { removed: 64 });
  assert.deepEqual([db.reads, db.writes], [64, 66]);
  assert.deepEqual(await next.service.cleanup(), { removed: 1 });
  next.clock(3601000);
  assert.deepEqual(await next.service.cleanup(), { removed: 1 });
  assert.deepEqual(quotaRow(db, 'manifest'), { v: 1, clients: 0, searches: 0 });
  assert.equal(quotaRow(db, dealerId).times.length, 1);
});

test('B2 restart preserves independent stops, generation, stale policy rejection and resource latch', async t => {
  const db = database(t), f = reopen(db, true);
  await boot(f);
  const g = responder(f, () => ({ ...ok, status: 429 }));
  const old = await g.begin();
  await g.verify((await g.begin()).issued.grant);
  await f.service.suspendDealer(dealerId, true);
  await f.service.suspend(true);
  const cold = reopen(db);
  assert.deepEqual(await cold.service.inspect(), { suspended: true });
  assert.deepEqual(await cold.service.reconcileDealer(dealerId), { suspended: true });
  assert.deepEqual(await cold.service.suspendDealer(dealerId, false), { suspended: false });
  const http = { delayMs: 100, day: 499 };
  assert.ok((await cold.service.replaceLimits(http)).generation);
  assert.deepEqual(await reopen(db).service.inspect(), unavailable);
  const current = reopen(db, false, { ...sqlProfile, http });
  assert.deepEqual(await current.service.suspend(false), { suspended: false });
  assert.equal((await integrated(current, { policies: [htmlRoute] }).verify(old.issued.grant)).status, 403);
  assert.equal(quotaRow(db, dealerId).times.length, 1);
  current.clock(2000000000000);
  await current.port.open(2000000000000);
  assert.equal(quotaRow(db, 'resource').stopped, true);
  assert.deepEqual(await reopen(db, false, { ...sqlProfile, http }).service.suspend(false), unavailable);
});

test('B2 maximum authorization population loads once, warm inspection avoids SQL rescans', async t => {
  const db = database(t), f = reopen(db, true), g = await boot(f);
  await g.begin();
  const populated = await f.options.store.transact(tx => {
    const row = kind => [...tx.values()].find(r => r.kind === kind);
    const start = row('start'), claim = row('claim'), grant = row('grant');
    const id = n => n.toString(16).padStart(64, '0');
    for (let i = 1; i < 1920; i++) {
      const startKey = 'start:' + id(i);
      tx.set(startKey, { ...start });
      if (i < 128) {
        tx.set('challenge:' + id(i), { ...claim, startKey });
        tx.set('grant:' + id(i), { ...grant, startKey, searchId: id(i).slice(-43), keys: ids.slice(0, 64) });
      }
    }
    return tx.size === 2177;
  });
  assert.equal(populated.status, 'committed');
  const cold = reopen(db);
  for (const label of ['wake', 'warm']) {
    db.reads = db.writes = 0;
    const before = process.cpuUsage(), start = performance.now();
    assert.deepEqual(await cold.service.inspect(), { suspended: false });
    const elapsed = performance.now() - start, cpu = process.cpuUsage(before);
    t.diagnostic(JSON.stringify({ label, elapsed, cpu, rows: [db.reads, db.writes] }));
    assert.equal(db.reads, label === 'wake' ? 2177 + 7 + 5 : 0);
    assert.equal(db.writes, 0);
  }
});

test('B2 ambiguous transaction return reloads before reuse and never publishes a decision', async t => {
  const db = database(t), f = reopen(db, true);
  const g = await boot(f);
  const { issued, input } = await g.begin();
  const atomic = db.atomic;
  db.atomic = change => { atomic(change); throw Error('after commit'); };
  assert.deepEqual(await f.options.store.transact((_, q) => {
    q.get('resource').envelopes++;
    return true;
  }), { status: 'uncertain' });
  db.atomic = atomic;
  db.reads = 0;
  assert.deepEqual(await f.service.inspect(), { suspended: false });
  assert.ok(db.reads > 0);
  await g.verify(issued.grant);
  assert.equal(quotaRow(db, 'resource').envelopes, 4);
  const persisted = JSON.stringify(db.exec('SELECT * FROM authority UNION ALL SELECT * FROM quota'));
  for (const marker of [input.challenge, issued.grant, input.start, client.clientId, criteria.title, link.url])
    assert.ok(!persisted.includes(marker));
});

import { searches, rawSearches } from '../gateway/reeces-cases.mjs';
import { classifyReece, qualificationGateway, reecePolicy, reeceTransport } from '../gateway/reeces.mjs';
import { normalizeResult as normalizeReece } from '../gateway/results.mjs';

// #087C-HTTP-1A reduced structures from the local HTTP observations.
function reecePage(c, labels = []) {
  const inputs = Object.entries({ title: c.title, issue_number: c.issue, price_min: '', price_max: '' })
    .map(([k,v]) => `<input name="${k}" id="${k}" value="${v}">`).join('');
  const grades = ['min', 'max'].map(side => `<select name="condition_${side}">` +
    (c.gradeMin ? '<option value="' + (side === 'min' ? c.gradeMin : c.gradeMax) + '" selected>Grade</option>' : '') + '</select>').join('');
  const rows = labels.map((label, i) =>
    `<article class="entry product-entry" sku="${i}" aria-label="${label}">` +
    `<a href="https://reececomics.com/product/example"><h2 class="entry-title">${label}</h2></a></article>`);
  return inputs + grades + '<h1 class="products-title text-uppercase">Search Results</h1>' +
    `<span class="products-sort-results"><strong>${rows.length}</strong> results</span>` +
    (rows.length ? '<div class="products-listing">' + rows.join('') + '</div>' :
      'Your search criteria did not yield any results. Please check your spelling and/or loosen your criteria then try again.') +
    '</html>';
}

test('087C five standard and four raw gateway searches use SQLite, bounded identity HTML and one redemption each', async t => {
  for (const input of [...searches, ...rawSearches]) {
    const c = normalizeCriteria(input).criteria;
    const f = httpSetup({}, { store: sqliteStore(database(t), sqlProfile, true), now: Date.now });
    await boot(f);
    let calls = 0;
    const [target] = planner.plan(c).dealers.find(d => d.dealerId === dealerId).links;
    const handle = qualificationGateway({ stage: 'LOCAL', planner, criteria: c, authority: f.port,
      request(url, options) {
        calls++;
        assert.equal(url, target.url);
        assert.equal(options.redirect, 'manual');
        assert.equal(options.credentials, 'omit');
        const labels = c.issue === '999999' ? [] : c.certification === 'raw' ?
          (c.gradeMin ? ['THOR #148 6.5'] : ['THOR #148 6.5', 'THOR #148 CGC 9.4']) : (c.companies.length ? c.companies : ['CGC', 'CBCS'])
          .map(g => 'ACTION COMICS #520 ' + g + ' 9.8 WHITE PAGES');
        return new Response(reecePage(c, labels), { headers: { 'Content-Type': 'text/html' } });
      } });
    const post = (path, fields) => handle({ method: 'POST', path, body: JSON.stringify({
      criteria: c, plannerRevision: 'p1', apiVersion: 1, ...fields }) });
    const { start } = JSON.parse((await handle({ method: 'GET', path: '/v1/capabilities', body: '' })).body);
    const { grant } = JSON.parse((await post('/v1/authorize', {
      start, challenge: 'fixture-' + start, dealerIds: [dealerId] })).body);
    const payload = { grant, dealerId, linkIndex: 0, linkDigest: await digest(target.url) };
    const result = await post('/v1/verify', payload);
    const facts = JSON.parse(result.body);
    if (c.certification === 'raw') {
      assert.equal(facts.outcome, c.issue === '999999' ? 'partial' : 'potential-positive');
      assert.deepEqual(facts.omitted, ['certification']);
      assert.equal(facts.coverageComplete, false);
      assert.ok(!target.url.includes('grading_company'));
    } else assert.equal(facts.outcome, c.issue === '999999' ? 'confirmed-zero' : 'exact-positive', result.body);
    assert.equal((await post('/v1/verify', payload)).status, 403);
    assert.equal(calls, 1);
  }
});

test('087C ambiguous responses never prove absence or exact grading', () => {
  const c = normalizeCriteria(searches[0]).criteria, zero = reecePage(c);
  const outcome = (page, scope = c) => normalizeReece('html', classifyReece(page, scope)).outcome;
  // #088. An explicit empty needs both markers. A slab alone cannot confirm raw stock.
  assert.equal(outcome(zero), 'confirmed-zero');
  assert.equal(outcome(reecePage(c, ['ACTION COMICS #520 CGC 9.8']),
    { ...c, certification: 'raw' }), 'potential-positive');
  for (const bad of [zero.replace('products-sort-results', 'unknown'), 'challenge-platform' + zero,
    zero.slice(0,-1), zero.replace('520','521'), '<!--' + zero + '--></html>',
    zero.replace('Your search', '<script>Your search').replace('again.', 'again.</script>'), zero.replace('did not','did'),
    zero.replace('0</strong>', '1</strong>'), 'access denied' + zero, zero + zero,
    zero.replace('</html>', '<article></article></html>')]) assert.equal(outcome(bad), 'unverified');
  for (const extra of [{ certification: 'raw' }, { includeForeign: false }, searches[2]]) {
    const scope = normalizeCriteria({ ...c, ...extra }).criteria;
    assert.equal(outcome(reecePage(scope), scope), 'partial');
    assert.equal(outcome(reecePage(scope, ['ACTION COMICS #520 CBCS 9.8']), scope), 'potential-positive');
  }
  assert.throws(() => qualificationGateway({ stage: 'PUBLIC' }));
  assert.throws(() => qualificationGateway({ stage: 'TEST', authority: { open() {} }, criteria }), /unreviewed/);
  const positive = reecePage(c, ['ACTION COMICS #520 CGC 9.8']);
  assert.equal(outcome(positive.replace('</article>', '')), 'unverified');
  assert.equal(outcome(positive.replace('sku=', 'invalid=')), 'unverified');
  assert.equal(outcome(positive.replace('1</strong>', '2</strong>')), 'potential-positive');
  assert.throws(() => reecePolicy({ ...link, url: link.url + '&redirect=x' }));
});

test('087C transport bounds, restricted traffic, encoding, cancellation and destination', async () => {
  const input = { url: link.url, deadline: Date.now() + 5000, maxBytes: 10 };
  const send = (body, headers = {}) => reeceTransport(link, null, () =>
    new Response(body, { headers: { 'Content-Type': 'text/html', ...headers } }))(input);
  for (const n of [9,10,11]) assert.equal((await send('x'.repeat(n))).complete, n <= 10);
  assert.ok((await send('', { 'Retry-After': '1' })).restricted);
  assert.ok(!(await send('', { 'Content-Encoding': 'gzip' })).complete);
  assert.ok(!(await send('', { 'Content-Length': '1' })).complete);
  await assert.rejects(send(Uint8Array.of(255)));
  const blocked = reeceTransport(link, AbortSignal.abort(), () => assert.fail());
  await assert.rejects(blocked(input), { name: 'AbortError' });
  await assert.rejects(blocked({ ...input, url: 'https://other.invalid/' }), /invalid-dispatch/);
});

test('OP11–17 functional TEST package, private gate, SQLite, replay and suspension', async t => {
  const { createRequire } = await import('node:module');
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, cpSync, readdirSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { basename, join } = await import('node:path');
  const require = createRequire(import.meta.url);
  const { Miniflare, convertV4MiniflareOptions: convert } = createRequire(require.resolve('wrangler'))('miniflare');
  const cwd = mkdtempSync(join(tmpdir(), 'writer-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const file of ['gateway', 'js', 'tests/d48', 'data/dealers.runtime.json'])
    cpSync(new URL('../' + file, import.meta.url), join(cwd, file), {
      recursive: true, filter: path => !basename(path).startsWith('.'),
    });
  const config = 'gateway/cloudflare/reeces-test.overlay.json', settings = JSON.parse(read(config));
  const out = join(cwd, 'out');
  const cli = join(require.resolve('wrangler/package.json'), '..', 'bin', 'wrangler.js');
  execFileSync(process.execPath, [cli, 'deploy', '--dry-run', '--config', config, '--outdir', out], {
    cwd, env: { PATH: process.env.PATH, HOME: cwd, WRANGLER_SEND_METRICS: 'false' },
  });
  const binary = readdirSync(out).find(name => name.endsWith('.runtime.json'));
  const token = 'a'.repeat(64);
  const now = Date.now();
  let sends = 0;
  const bindings = { ...settings.vars, START_MS: String(now), END_MS: String(now + 900000),
    OPERATOR_DIGEST: await digest(token) };
  let challengeStart, validations = 0, widget = 'widget-token';
  async function launch() {
    const runtime = new Miniflare({ ...convert({
      cf: false, host: '127.0.0.1', compatibilityDate: settings.compatibility_date, bindings,
      modulesRoot: out, modules: [
        { type: 'ESModule', path: join(out, 'functional.js') }, { type: 'Data', path: join(out, binary) },
      ], durableObjects: { WRITER: { className: 'Coordinator', useSQLite: true } },
      async outboundService(req) {
        if (req.url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
          validations++;
          const form = new URLSearchParams(await req.text());
          assert.equal(form.get('secret'), 'server-only');
          assert.equal(form.get('response'), widget);
          return Response.json({ success: true, hostname: 'gateway.invalid', action: 'reeces', cdata: challengeStart });
        }
        sends++;
        if (req.url === 'https://www.dalerobertscomics.com/search?q=batman+%23130') {
          assert.equal(bindings.DALE_ROBERTS_HTTP, 'enabled');
          assert.equal(req.method, 'GET');
          return new Response(read('tests/dale-3.txt'), { headers: drcHeaders });
        }
        if (req.url === drcUrl) {
          assert.equal(req.method, 'GET');
          assert.equal(bindings.DRC16_WINDOW, bindings.START_MS);
          return new Response(null, { status: 301, headers: { Location: drcUrl.replace('/search?', '/search/?') } });
        }
        if (req.url.startsWith(superworldEndpoint)) {
          assert.equal(bindings.SUPERWORLD_HTTP, 'enabled');
          assert.equal(req.method, 'GET');
          assert.equal(req.url, worldCase('67').link.url);
          return new Response(read('tests/superworld-67.txt'), { headers: { 'Content-Type': 'text/html' } });
        }
        if (new URL(req.url).hostname === 'www.highgradecomics.com') {
          assert.equal(bindings.HIGH_GRADE_HTTP, 'enabled');
          assert.equal(req.method, 'GET');
          if (widget === 'unique-high-grade-decimal') {
            const { link, page } = filteredCase(4);
            assert.equal(req.url, link.url.replace('min_price=1350', 'min_price=1349'));
            return new Response(page.replaceAll('min_price=1350', 'min_price=1349'),
              { headers: { 'Content-Type': 'text/html' } });
          }
          if (widget === 'unique-high-grade-filtered') {
            const { link, page } = filteredCase(4);
            assert.equal(req.url, link.url);
            return new Response(page, { headers: { 'Content-Type': 'text/html' } });
          }
          assert.equal(new URL(req.url).searchParams.get('issue_numbers'), '999999');
          return new Response(read('tests/high-grade-999999.txt'), { headers: { 'Content-Type': 'text/html' } });
        }
        assert.equal(new URL(req.url).hostname, 'reececomics.com');
        if (widget === 'unique-reece-filter') {
          const c = normalizeCriteria(rawSearches[0]).criteria;
          assert.equal(req.url, planner.plan(c).dealers.find(d => d.dealerId === dealerId).links[0].url);
          return new Response(reeceCapture(c), { headers: { 'Content-Type': 'text/html' } });
        }
        if (widget === 'unique-reece-price') {
          const params = new URL(req.url).searchParams;
          assert.equal(params.get('price_max'), '');
          assert.equal(params.get('price_min'), '');
          assert.equal(params.get('condition_min'), '4.5');
          assert.equal(params.get('condition_max'), '4.5');
          assert.equal(params.has('grading_company[]'), false);
          return new Response(reecePage(batmanRaw), { headers: { 'Content-Type': 'text/html' } });
        }
        const c = normalizeCriteria(searches[0]).criteria;
        return new Response(reecePage(c, ['ACTION COMICS #520 CGC 9.8']), { headers: { 'Content-Type': 'text/html' } });
      },
    }), resourcePersistencePath: join(cwd, bindings.TEST_GATEWAY ? 'browser' : 'state') });
    const call = async (path, key = token) => {
      const r = await runtime.dispatchFetch('https://test.invalid/' + path,
        { method: 'POST', headers: { 'X-Operator': key } });
      return r.ok ? (await r.json()).data : r.status;
    };
    async function receipt(offset, sameDomain = false) {
      const namespace = await runtime.getDurableObjectNamespace('WRITER');
      const stub = namespace.get(namespace.idFromName('shared-http-v1'));
      const response = await stub.fetch('https://test.invalid/' + (sameDomain ? 'case0' : 'reject'), { method: 'POST',
        headers: { 'X-Operator': token, 'X-Receipt': String(now + offset),
          'X-Anchor': String(now + 800000), 'X-Elapsed': '1' } });
      const body = await response.json();
      return [response.status, response.ok ? body.data : body];
    }
    return { call, receipt, browser: (path, init) => runtime.dispatchFetch((bindings.GATEWAY_ORIGIN ?? bindings.TEST_GATEWAY) + path, init), close: () => runtime.dispose() };
  }
  const a = await launch();
  try {
    assert.equal(await a.call('install', 'b'.repeat(64)), 403);
    assert.equal(await a.call('case9'), 403);
    assert.deepEqual(await a.call('install'), { suspended: true });
    assert.deepEqual(await a.call('rollover'), { reason: 'denied' });
    assert.deepEqual(await a.call('reject'), { rejected: 400 });
    assert.deepEqual(await a.receipt(800000), [200, { rejected: 400 }]);
    assert.deepEqual(await a.receipt(0), [200, { rejected: 400 }]);
    assert.deepEqual(await a.receipt(0, true), [503, { reason: 'clock' }]);
    assert.deepEqual(await Promise.allSettled([a.call('reject'), a.call('reject')]),
      Array.from({ length: 2 }, () => ({ status: 'fulfilled', value: { rejected: 400 } })));
    assert.equal(await a.call('case0'), 503);
    assert.equal(sends, 0);
  } finally { await a.close(); }
  const b = await launch();
  try {
    assert.deepEqual(await b.call('inspect'), { suspended: true });
    assert.deepEqual(await b.call('open'), { suspended: false });
    const result = await b.call('case0');
    assert.equal(result.outcome, 'exact-positive', JSON.stringify(result));
    assert.equal(result.sends, 1);
    assert.equal(await b.call('case0'), 503);
    assert.deepEqual(await b.call('stop'), { suspended: true });
    assert.equal((await b.call('cleanup')).removed, 0);
    assert.equal(sends, 1);
  } finally { await b.close(); }
  // Reuse the stopped SQLite ledger with one charged send.
  const priorStage = bindings.STAGE;
  Object.assign(bindings, { STAGE: 'BETA', GATEWAY_ORIGIN: 'https://gateway.invalid' });
  const migration = await launch();
  try {
    assert.equal(await migration.call('limit-500', 'b'.repeat(64)), 403);
    assert.equal((await migration.call('status')).dealerDay, 20);
    assert.ok((await migration.call('limit-500')).generation);
    const migrated = await migration.call('status');
    assert.deepEqual([migrated.dealerDay, migrated.dealerUsed, migrated.suspended], [500, 1, true]);
    assert.ok((await migration.call('limit-20')).generation);
    assert.equal((await migration.call('status')).dealerDay, 20);
    assert.equal(sends, 1);
  } finally { await migration.close(); }
  bindings.STAGE = priorStage;
  delete bindings.GATEWAY_ORIGIN;
  // FE-2. Same bundled Worker and writer, isolated TEST state and synthetic outbound ports.
  const tester = 'c'.repeat(64);
  Object.assign(bindings, { TEST_GATEWAY: 'https://gateway.invalid', TEST_ORIGIN: 'https://app.invalid',
    SITE_KEY: 'public', TURNSTILE_SECRET: 'server-only', TESTER_DIGEST: await digest(tester) });
  const d = await launch();
  const headers = { Origin: bindings.TEST_ORIGIN, Authorization: 'Bearer ' + tester };
  const caps = '/v1/capabilities';
  try {
    assert.deepEqual(await d.call('install'), { suspended: true });
    assert.deepEqual(await d.call('open'), { suspended: false });
    assert.equal(await d.call('case0'), 403);
    assert.equal(await d.call('case-drc16'), 403);
    for (const change of [{ Origin: 'https://other.invalid' }, { Authorization: 'Bearer ' + token },
      { 'X-Operator': token }, { Authorization: '' }])
      assert.equal((await d.browser(caps, { headers: { ...headers, ...change } })).status, 403);
    const frame = await d.browser('/challenge');
    assert.match(frame.headers.get('content-security-policy'), /frame-ancestors https:\/\/app.invalid/);
    assert.doesNotMatch(await frame.text(), /server-only/);
    const c = normalizeCriteria(searches[0]).criteria;
    const dealer = planner.plan(c).dealers.find(d => d.dealerId === dealerId);
    const result = await verifyDealer(dealer, c, { plannerRevision: 'http-1c',
      challenge(start) { challengeStart = start; return 'widget-token'; },
      async send({ method, path, body }) {
        const pre = await d.browser(path, { method: 'OPTIONS', headers: { Origin: headers.Origin,
          'Access-Control-Request-Method': method,
          'Access-Control-Request-Headers': body ? 'authorization, content-type' : 'authorization' } });
        assert.equal(pre.status, 204);
        const response = await d.browser(path, { method, headers: { ...headers, 'Content-Type': 'application/json' },
          body: body || undefined });
        assert.equal(response.headers.get('Access-Control-Allow-Origin'), headers.Origin);
        return { status: response.status, body: await response.text() };
      } }, new AbortController().signal);
    assert.equal(result.matching, '1', JSON.stringify(result));
    assert.equal(validations, 1);
    assert.equal(sends, 2);
    assert.deepEqual(await d.call('stop'), { suspended: true });
  } finally { await d.close(); }
  const restarted = await launch();
  try {
    assert.equal((await restarted.browser(caps, { headers })).status, 503);
    assert.equal(sends, 2);
  } finally { await restarted.close(); }
  bindings.END_MS = String(now + 900001);
  const c = await launch();
  try { assert.equal(await c.call('open'), 403); } finally { await c.close(); }
  // FE-3. Promote the same bundle and existing private ledger. No fresh install.
  const { clientIdentity } = await import('../gateway/browser.mjs');
  delete bindings.TEST_GATEWAY;
  delete bindings.TESTER_DIGEST;
  Object.assign(bindings, { APP_ORIGIN: headers.Origin, GATEWAY_ORIGIN: 'https://gateway.invalid',
    CLIENT_KEY: 'f'.repeat(64), BUDGET_FROM_MS: String(now),
    BUDGET_UNTIL_MS: String(Math.min(now + 900000, Math.ceil(now / 86400000) * 86400000)),
    END_MS: String(now + 900000) });
  const ip = '192.0.2.9';
  const primary = '2001:db8::9', extraKey = 'e'.repeat(64);
  bindings.TEST_CLIENT = await clientIdentity(primary, bindings.CLIENT_KEY);
  bindings.TEST_IPV4 = extraKey + ':' + await clientIdentity(ip, extraKey);
  const regular = { Origin: headers.Origin, 'CF-Connecting-IP': ip };
  const liveCriteria = normalizeCriteria(searches[0]).criteria;
  const liveDealer = planner.plan(liveCriteria).dealers.find(d => d.dealerId === dealerId);
  async function search(worker, target = liveDealer, input = liveCriteria) {
    const seen = [];
    const answer = await verifyDealer(target, input, { plannerRevision: 'http-1c',
      challenge(start) { challengeStart = start; return widget; },
      async send({ method, path, body }) {
        const response = await worker.browser(path, { method, headers: { ...regular,
          ...(body && { 'Content-Type': 'application/json' }) }, body: body || undefined });
        seen.push([path, response.status]);
        return { status: response.status, body: await response.text() };
      } }, new AbortController().signal);
    return { answer, seen };
  }
  for (const stage of ['TEST', 'BETA']) {
    bindings.STAGE = stage;
    if (stage === 'BETA') {
      delete bindings.TEST_CLIENT;
      delete bindings.TEST_IPV4;
    }
    const control = await launch();
    try {
      assert.deepEqual(await control.call('inspect'), { suspended: true });
      assert.equal((await control.browser(caps, { headers })).status, 403);
      if (stage === 'TEST') assert.equal((await control.browser(caps,
        { headers: { ...regular, 'CF-Connecting-IP': '192.0.2.8' } })).status, 403);
      for (const address of [primary, ip, '2001:db8::8', '192.0.2.8']) {
        const preflight = await control.browser('/v1/authorize', { method: 'OPTIONS',
          headers: { ...regular, 'CF-Connecting-IP': address, 'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'content-type' } });
        assert.equal(preflight.status, stage === 'BETA' || [primary, ip].includes(address) ? 204 : 403);
      }
      // DOM-3 private controls must never become public gateway routes.
      for (const name of ['status', 'hold-reeces', 'resume-reeces', 'reconcile-reeces',
        'status-high-grade', 'hold-high-grade', 'resume-high-grade', 'reconcile-high-grade',
        'status-superworld', 'hold-superworld', 'resume-superworld', 'reconcile-superworld']) {
        assert.equal(await control.call(name, 'b'.repeat(64)), 403);
        assert.equal((await control.browser('/' + name, { method: 'POST', headers: regular })).status, 403);
      }
      assert.equal(await control.call('hold-other'), 403);
      assert.deepEqual(await control.call('hold-superworld'), { suspended: true });
      assert.equal((await control.call('status-superworld')).manual, true);
      assert.equal((await control.call('status-high-grade')).manual, false);
      assert.deepEqual(await control.call('reconcile-superworld'), { suspended: true });
      assert.deepEqual(await control.call('resume-superworld'), { suspended: false });
      assert.deepEqual(await control.call('hold-high-grade'), { suspended: true });
      assert.equal((await control.call('status-high-grade')).manual, true);
      assert.equal((await control.call('status')).manual, false);
      assert.deepEqual(await control.call('reconcile-high-grade'), { suspended: true });
      assert.deepEqual(await control.call('resume-high-grade'), { suspended: false });
      assert.deepEqual(await control.call('hold-reeces'), { suspended: true });
      assert.deepEqual(await control.call('reconcile-reeces'), { suspended: true });
      const state = await control.call('status');
      assert.equal(state.manual, true);
      assert.equal(state.automatic, false);
      assert.equal(state.suspended, true);
      assert.equal(state.warning, false);
      assert.equal(state.headroom, true);
      assert.deepEqual(await control.call('open'), { suspended: false });
    } finally { await control.close(); }
    const held = await launch();
    try {
      assert.equal((await held.call('status')).manual, true);
      assert.deepEqual(await held.call('resume-reeces'), { suspended: false });
      assert.equal((await held.call('status')).manual, false);
    } finally { await held.close(); }
    delete bindings.START_MS;
    delete bindings.END_MS;
    const ordinary = await launch();
    try {
      assert.equal(await ordinary.call('open'), 403);
      assert.equal(await ordinary.call('resume-reeces'), 403);
      await new Promise(resolve => setTimeout(resolve, 1050));
      widget = 'unique-' + stage;
      const first = await search(ordinary);
      assert.equal(first.answer.matching, '1', JSON.stringify(first));
      const replay = await search(ordinary);
      assert.equal(replay.seen.at(-1)[1], 403, JSON.stringify(replay));
      assert.equal(replay.answer.outcome, 'unverified');
      if (stage === 'BETA') {
        await new Promise(resolve => setTimeout(resolve, 1050));
        widget += '-second';
        const next = await search(ordinary);
        assert.equal(next.answer.matching, '1', JSON.stringify(next));
      }
    } finally { await ordinary.close(); }
    Object.assign(bindings, { START_MS: String(now), END_MS: String(now + 900000) });
    const stop = await launch();
    try {
      assert.deepEqual(await stop.call('stop'), { suspended: true });
      assert.equal((await search(stop)).seen.length, 1);
    } finally { await stop.close(); }
  }
  assert.equal(validations, 4);
  assert.equal(sends, 5);

  // 090-B. Offline Worker only. Reuse the same stopped writer, then return it to suspension.
  bindings.HIGH_GRADE_HTTP = 'enabled';
  bindings.SUPERWORLD_HTTP = 'enabled';
  const enabled = await launch();
  try {
    assert.deepEqual(await enabled.call('open'), { suspended: false });
    widget = 'unique-high-grade';
    const c = normalizeCriteria({ title: 'Batman', issue: '999999' }).criteria;
    const target = planner.plan(c).dealers.find(d => d.dealerId === highGradeId);
    const port = { plannerRevision: 'http-1c',
      challenge(start) { challengeStart = start; return widget; },
      async send({ method, path, body }) {
        const response = await enabled.browser(path, { method, headers: { ...regular,
          ...(body && { 'Content-Type': 'application/json' }) }, body: body || undefined });
        return { status: response.status, body: await response.text() };
      } };
    const answer = await verifyDealer(target, c, port, new AbortController().signal);
    assert.equal(answer.outcome, 'confirmed-zero');
    assert.equal(validations, 5);
    assert.equal(sends, 6);
    assert.equal((await enabled.call('status-high-grade')).dealerUsed, 1);
    // Unequal certified grade bounds remain outside Reece’s scope.
    await new Promise(resolve => setTimeout(resolve, 1050));
    widget = 'unique-high-grade-filtered';
    const priced = filteredCase(4).c;
    const outcomes = new Map();
    await verifyDealers(planner.plan(priced).dealers, priced, port, new AbortController().signal,
      (d, value) => outcomes.set(d.dealerId, value));
    assert.equal(outcomes.get(highGradeId).matching, '1');
    assert.equal(outcomes.get(dealerId).outcome, 'unverified');
    assert.equal(validations, 6);
    assert.equal(sends, 7);
    assert.equal((await enabled.call('status-high-grade')).dealerUsed, 2);
    await new Promise(resolve => setTimeout(resolve, 1050));
    widget = 'unique-superworld';
    const world = worldCase('67');
    const result = await verifyDealer(world.dealer, world.c, port, new AbortController().signal);
    assert.equal(result.outcome, 'exact-positive');
    assert.equal(validations, 7);
    assert.equal(sends, 8);
    assert.equal((await enabled.call('status-superworld')).dealerUsed, 1);
    assert.equal(await enabled.call('case-drc16'), 403);
    assert.deepEqual(await enabled.call('stop'), { suspended: true });
  } finally { await enabled.close(); }

  // #092-A. Private opt-in is scoped to this operator window only.
  bindings.DRC16_WINDOW = bindings.START_MS;
  const privateRound = await launch();
  try {
    assert.equal(await privateRound.call('case-drc16', 'b'.repeat(64)), 403);
    assert.equal(await privateRound.call('case0'), 403);
    assert.equal((await privateRound.browser('/case-drc16', { method: 'POST', headers: regular })).status, 403);
    assert.deepEqual(await privateRound.call('open'), { suspended: false });
    const advertised = await (await privateRound.browser(caps, { headers: regular })).json();
    assert.ok(advertised.dealers.every(([id]) => id !== daleId));
    assert.deepEqual(await privateRound.call('case-drc16'), { observation: 'redirect-slash', sends: 1, status: 301 });
    assert.equal(await privateRound.call('case-drc16'), 503);
    assert.equal((await privateRound.call('status-dale-roberts')).dealerUsed, 1);
    assert.equal(sends, 9);
    assert.equal(validations, 7);
    assert.deepEqual(await privateRound.call('stop'), { suspended: true });
  } finally { await privateRound.close(); }

  // #092-D. The public route needs its own explicit binding, independent of private opt-in.
  await new Promise(resolve => setTimeout(resolve, 1050));
  delete bindings.DRC16_WINDOW;
  bindings.DALE_ROBERTS_HTTP = 'enabled';
  const canonicalRound = await launch();
  try {
    assert.deepEqual(await canonicalRound.call('open'), { suspended: false });
    assert.equal(await canonicalRound.call('case-drc16'), 403);
    widget = 'unique-dale';
    const { c } = daleCase(3);
    const target = planner.plan(c).dealers.find(d => d.dealerId === daleId);
    const { answer } = await search(canonicalRound, target, c);
    assert.equal(answer.matching, '2');
    assert.equal(validations, 8);
    assert.equal(sends, 10);
    assert.equal((await canonicalRound.call('status-dale-roberts')).dealerUsed, 2);

    // #094-B1. The captured $1,350 listing is outside the original interval.
    await new Promise(resolve => setTimeout(resolve, 1050));
    widget = 'unique-high-grade-decimal';
    const decimal = { ...filteredCase(4).c, priceMin: '1349.01', priceMax: '1349.99' };
    const high = planner.plan(decimal).dealers.find(d => d.dealerId === highGradeId);
    const filtered = await search(canonicalRound, high, decimal);
    assert.equal(filtered.answer.outcome, 'confirmed-zero');
    assert.equal(validations, 9);
    assert.equal(sends, 11);
    assert.equal((await canonicalRound.call('status-high-grade')).dealerUsed, 3);
    await new Promise(resolve => setTimeout(resolve, 1050));
    widget = 'unique-reece-price';
    const reece = planner.plan(batmanRaw).dealers.find(d => d.dealerId === dealerId);
    assert.equal(new URL(reece.links[0].url).searchParams.get('price_max'), '99.99');
    const before = (await canonicalRound.call('status')).dealerUsed;
    const raw = await search(canonicalRound, reece, batmanRaw);
    assert.equal(raw.answer.dealerZero, true);
    assert.equal(raw.answer.outcome, 'partial');
    assert.equal(validations, 10);
    assert.equal(sends, 12);
    assert.equal((await canonicalRound.call('status')).dealerUsed, before + 1);
    await new Promise(resolve => setTimeout(resolve, 1050));
    widget = 'unique-reece-filter';
    const thor = normalizeCriteria({ ...rawSearches[0], priceMin: '50.00', priceMax: '84.99' }).criteria;
    const pricedThor = planner.plan(thor).dealers.find(d => d.dealerId === dealerId);
    const { answer: matches } = await search(canonicalRound, pricedThor, thor);
    assert.equal(matches.outcome, 'potential-positive');
    assert.equal(matches.potential, '2');
    assert.equal(validations, 11);
    assert.equal(sends, 13);
    assert.equal((await canonicalRound.call('status')).dealerUsed, before + 2);
    assert.deepEqual(await canonicalRound.call('stop'), { suspended: true });
  } finally { await canonicalRound.close(); }
});

import { advanceBrowser, round } from '../gateway/test-round.mjs';

test('087C-FE-2 one durable ordered attempt, original search cutoff and rollover', t => {
  for (const end of [29999, 30000, 30001]) {
    const db = database(t);
    const advance = (path, now, from = 1) => advanceBrowser(db, from, '/v1/' + path, now + 10000, now);
    assert.throws(() => advance('authorize', 1), /spent/);
    assert.equal(advance('capabilities', 0), 10000);
    assert.throws(() => advance('capabilities', 1), /spent/);
    assert.throws(() => advance('verify', 1), /spent/);
    assert.equal(advance('authorize', 21000), 30000);
    if (end < 30000) {
      assert.equal(advance('verify', end), 30000);
      assert.throws(() => advance('verify', end), /spent/);
    } else assert.throws(() => advance('verify', end), /expired/);
    assert.equal(advance('capabilities', 40000, 40000), 50000);
    assert.throws(() => advance('capabilities', 41000), /spent/);
  }
});

test('HTTP-1B-M1 suspended recovery keeps SQLite state and defers planner work', async t => {
  const db = database(t);
  let loads = 0;
  const load = async () => { loads++; return planner; };
  const now = Date.UTC(2026, 11, 22, 12);
  t.mock.method(Date, 'now', () => now);
  const first = round(db, load, true, assert.fail);
  assert.deepEqual(await first('install', now - 120000, now - 1), { suspended: true });
  const prior = quotaRow(db, 'resource');
  const from = now, until = now + 60000;
  const zero = Object.fromEntries(dimensions.map(k => [k, 0]));
  const usage = { from, until, opening: { ...zero, storage: 32768 }, carry: { ...zero, requests: 19 } };
  const resume = data => round(db, load, false, assert.fail, JSON.stringify(data))('rollover', from, until);
  for (const input of [undefined, {}, { ...usage, from: from - 1 }, { ...usage, opening: zero },
    { ...usage, carry: { ...zero, writes: -1 } },
    ...[49500, 49501, 59499, 59500, 59501].map(writes => ({ ...usage, carry: { ...zero, writes } }))])
    assert.deepEqual(await resume(input), { reason: 'denied' });
  assert.deepEqual(quotaRow(db, 'resource'), prior);
  // 20,000 external + margin, 500 first charge, 49,499 carried = 69,999/100,000.
  usage.carry.writes = 49499;
  assert.deepEqual(await resume(usage), { suspended: true });
  assert.equal(quotaRow(db, 'resource').bounds.resources.requests.carry, 19);
  assert.deepEqual(await resume(usage), { reason: 'denied' });
  const restored = round(db, load, false, assert.fail);
  assert.deepEqual(await restored('inspect'), { suspended: true });
  assert.deepEqual(await restored('cleanup'), { removed: 0 });
  assert.equal(loads, 0);
  assert.deepEqual(await restored('reject'), { rejected: 400 });
  assert.equal(loads, 1);
  assert.equal(quotaRow(db, 'resource').envelopes, 1);
});

import { caseDeadline } from '../gateway/test-round.mjs';

test('D58–60 preflight and delivery delays consume the original case deadline', () => {
  for (const elapsed of [0, 1, 75, 9999]) {
    const anchor = 50000, deadline = anchor + 10000 - elapsed;
    assert.deepEqual(caseDeadline(anchor, elapsed, deadline - 1, 70000), { deadline });
    for (const time of [deadline, deadline + 1])
      assert.deepEqual(caseDeadline(anchor, elapsed, time, 70000), { reason: 'expired' });
  }
  for (const elapsed of [10000, 10001])
    assert.equal(caseDeadline(50000, elapsed, 50000, 70000).reason, 'expired');
  assert.equal(caseDeadline(50000, -1, 50000, 70000).reason, 'clock');
  assert.equal(caseDeadline(50000, 10, 49999, 70000).reason, 'clock');
  assert.equal(caseDeadline(50000, 10, 50000, 50001).deadline, 50001);
  assert.equal(caseDeadline(50000, 10, 50001, 50001).reason, 'expired');
});

test('D59 earlier Worker window remains binding across sample and dispatch', () => {
  assert.deepEqual(caseDeadline(900, 25, 974, 90000, 100), { deadline: 975 });
  assert.equal(caseDeadline(900, 25, 975, 90000, 100).reason, 'expired');
  assert.equal(caseDeadline(900, 25, 976, 90000, 100).reason, 'expired');
  assert.equal(caseDeadline(900, 0, 900, 90000, 10001).reason, 'clock');
});

import { verifyDealer } from '../js/verification.mjs';

test('087C-FE-1 local Reece gateway with SQLite and synthetic HTML', async t => {
  for (const input of [...searches, ...rawSearches]) {
    const c = normalizeCriteria(input).criteria;
    const dealer = planner.plan(c).dealers.find(d => d.dealerId === dealerId);
    const f = httpSetup({}, { store: sqliteStore(database(t), sqlProfile, true), now: Date.now });
    await boot(f);
    const empty = c.issue === '999999';
    const raw = c.certification === 'raw';
    let calls = 0;
    const send = qualificationGateway({ stage: 'LOCAL', planner, criteria: c, authority: f.port,
      request() {
        calls++;
        const labels = empty ? [] : raw ? ['THOR #148 6.5'] :
          ['ACTION COMICS #520 ' + (c.companies[0] ?? 'CGC') + ' 9.8 WHITE PAGES'];
        return new Response(reecePage(c, labels), { headers: { 'Content-Type': 'text/html' } });
      } });
    const result = await verifyDealer(dealer, c, { send, plannerRevision: 'p1',
      challenge: start => 'fixture-' + start }, new AbortController().signal);
    assert.equal(calls, 1);
    assert.equal(result.matching, !empty && !raw ? '1' : undefined);
    assert.equal(result.potential, !empty && raw ? '1' : undefined);
    assert.equal(result.outcome, raw ? (empty ? 'partial' : 'potential-positive') :
      (empty ? 'confirmed-zero' : 'exact-positive'));
  }
});

import { compose } from '../gateway/test-round.mjs';

test('FE-3 charged ingress, client and stage isolation, transit and independent budget rollover', async t => {
  const db = database(t);
  const now = Date.UTC(2026, 11, 23, 12);
  t.mock.method(Date, 'now', () => now);
  const loader = () => loadPlanner('http-1c', read('data/dealers.runtime.json'), pin);
  const admin = round(db, loader, true, assert.fail);
  await admin('install', now - 100000, now - 1);
  const zero = Object.fromEntries(dimensions.map(k => [k, 0]));
  const usage = { from: now, until: now + 600000, opening: { ...zero, storage: 32768 }, carry: zero };
  let calls = 0;
  const host = (stage, from = now) => compose(db, loader, false, assert.fail, JSON.stringify(usage),
    () => { calls++; return { valid: true }; }, { stage, from, until: usage.until });
  const first = host('TEST');
  for (const command of ['resume-reeces', 'reconcile-reeces']) {
    for (const elapsed of [239999, 240000, 240001])
      assert.deepEqual(await first.operator(command, now - elapsed, now + 30000),
        elapsed < 240000 ? { suspended: false } : { reason: 'expired' });
  }
  assert.deepEqual(await first.operator('rollover', now, now + 30000), { suspended: true });
  assert.deepEqual(await first.operator('open', now, now + 30000), { suspended: false });
  const caps = { path: '/v1/capabilities', method: 'GET', body: '' };
  const client = 'a'.repeat(43);
  const { start } = JSON.parse((await first.handle(caps, client, now + 9000)).body);
  const issue = { path: '/v1/authorize', method: 'POST', body: JSON.stringify({ start, challenge: 'one',
    apiVersion: 1, plannerRevision: 'http-1c', dealerIds: [dealerId],
    criteria: normalizeCriteria({ title: 'Batman', issue: '412' }).criteria }) };
  assert.equal((await first.handle(issue, 'b'.repeat(43), now + 10000)).status, 403);
  const prior = quotaRow(db, 'resource');
  assert.equal((await host('BETA').handle(issue, client, now + 10000)).status, 403);
  assert.deepEqual(quotaRow(db, 'resource'), prior);
  assert.equal(calls, 0);
  const grant = await host('TEST').handle(issue, client, now + 10000);
  assert.equal(JSON.parse(grant.body).remainingMs, 29000);
  assert.equal(calls, 1);
  assert.equal((await host('TEST', now - 1).handle(caps, client, now + 10000)).status, 503);
  assert.equal(quotaRow(db, 'resource').envelopes, 4); // Only TEST still reserves.
});

test('BETA Reece’s suspended 20 to 500 migration preserves rolling usage and rollback', async t => {
  const db = database(t);
  const now = Date.UTC(2026, 11, 27, 12);
  t.mock.method(Date, 'now', () => now);
  const from = now - 1000, until = now + 60000;
  await round(db, assert.fail, true, assert.fail)('install', from, until);
  const route = quotaRow(db, dealerId);
  route.times = [now - 86400000, now - 86399999, now - 5000];
  db.exec('UPDATE quota SET body=? WHERE k=?', JSON.stringify(route), dealerId);
  const rows = () => db.exec('SELECT * FROM quota ORDER BY ordinal');
  const prior = rows();
  const run = (command, stage = 'BETA', start = from) =>
    compose(db, assert.fail, false, assert.fail, undefined, assert.fail, { stage, from, until })
      .operator(command, start, until);
  const check = async (day, suspended) => {
    const status = await run('status');
    assert.deepEqual([status.dealerDay, status.dealerUsed, status.suspended], [day, 2, suspended]);
    assert.deepEqual(rows(), prior);
  };
  await check(20, true);
  assert.deepEqual(await run('limit-500', 'TEST'), denied);
  assert.deepEqual(await run('limit-500', 'BETA', now - 240000), denied);
  await run('open');
  assert.deepEqual(await run('limit-500'), denied);
  await check(20, false);
  await run('stop');
  assert.ok((await run('limit-500')).generation);
  await check(500, true);
  assert.deepEqual(await run('limit-500'), denied);
  await run('open');
  await check(500, false);
  assert.deepEqual(await run('limit-20'), denied);
  await run('stop');
  assert.ok((await run('limit-20')).generation);
  await check(20, true);
});

test('BETA 499 additional Reece’s searches cross UTC midnight without budget gating or quota reset', async t => {
  const db = database(t);
  const midnight = Date.UTC(2026, 11, 28);
  const from = midnight - 2100000;
  let now = from, sends = 0, challenges = 0;
  t.mock.method(Date, 'now', () => now);
  const model = await loadPlanner('http-1c', read('data/dealers.runtime.json'), pin);
  const criteria = normalizeCriteria(searches[0]).criteria;
  const dealer = model.plan(criteria).dealers.find(d => d.dealerId === dealerId);
  await round(db, assert.fail, true, assert.fail)('install', from, midnight);
  const connect = () => compose(db, () => model, false, () => {
    sends++;
    return new Response(reecePage(criteria, ['ACTION COMICS #520 CGC 9.8']),
      { headers: { 'Content-Type': 'text/html' } });
  }, undefined, () => ({ valid: true }), { stage: 'BETA', from, until: midnight });
  let host = connect();
  const command = name => host.operator(name, now, now + 60000);
  assert.ok((await command('limit-500')).generation);
  host = connect();
  assert.deepEqual(await command('open'), { suspended: false });
  const search = i => verifyDealer(dealer, criteria, { plannerRevision: 'http-1c',
    challenge: () => 'offline-' + (++challenges),
    send: envelope => host.handle(envelope, (i % 3 ? 'a' : 'b').repeat(43), now + 10000)
  }, new AbortController().signal);
  const legacy = quotaRow(db, 'resource');
  for (let i = 0; i < 500; i++) {
    now = from + i * 21000;
    if (now === midnight) {
      now--;
      assert.deepEqual(await command('stop'), { suspended: true });
      assert.deepEqual(await command('hold-reeces'), { suspended: true });
      now++;
      host = connect();
      assert.deepEqual(await command('rollover'), denied);
      assert.equal((await command('status')).manual, true);
      assert.deepEqual(await command('resume-reeces'), { suspended: false });
      assert.equal((await search(i)).outcome, 'unverified');
      assert.equal((await command('status')).dealerUsed, i);
      assert.deepEqual(await command('open'), { suspended: false });
    }
    const answer = await search(i);
    assert.equal(answer.matching, '1', 'search ' + (i + 1) + ' ' + JSON.stringify(answer));
  }
  now += 21000;
  assert.equal((await search(500)).outcome, 'unverified');
  assert.equal(sends, 500);
  const status = await command('status');
  assert.deepEqual([status.dealerUsed, status.suspended, status.monitoringOnly], [500, false, true]);
  assert.deepEqual(quotaRow(db, 'resource'), legacy);
  db.exec("DELETE FROM quota WHERE k='global'");
  host = connect();
  assert.equal((await command('open')).reason, 'unavailable');
  assert.equal((await search(501)).outcome, 'unverified');
  assert.equal(sends, 500);
});

import { highGradeId, highGradeParameters, classifyHighGrade, highGradePolicy } from '../gateway/high-grade.mjs';
import { permitted } from '../gateway/browser.mjs';
import { reecesGateway } from '../gateway/reeces.mjs';
import { verifyDealers } from '../js/verification.mjs';

test('090-A High Grade advanced route, closed ingress and evidence boundaries', () => {
  for (const input of [searches[0], searches[2], searches[3], ...rawSearches]) {
    const c = normalizeCriteria(input).criteria;
    const [target] = planner.plan(c).dealers.find(d => d.dealerId === highGradeId).links;
    assert.equal(highGradePolicy(target, c).qualified, false);
    for (const url of [target.url + '#x', target.url + '&submit=Search', target.url + '&url=x',
      target.url.replace('www.', 'other.'), target.url.replace('search-results/', 'search/'),
      target.url.replace('publisher_id=0', 'publisher_id=1'), target.url.replace('issue_numbers=', 'issue_numbers=9')])
      assert.throws(() => highGradeParameters({ ...target, url }, c));
    const facts = { url: target.url, complete: true, empty: true, total: 0, rows: [] };
    const classify = patch => classifyHighGrade({ ...facts, ...patch }, c, target);
    assert.equal(classify({}).fidelity, c.certification === 'raw' && c.gradeMin ? 'partial' : 'exact');
    const row = { id: 'a', title: c.title, issue: c.issue, variant: false, dollars: '250' };
    const positive = { rows: [row], total: 1, empty: false };
    assert.equal(classify(positive).evidence, 'positive');
    for (const change of [{ variant: true }, { title: c.title + ' Annual' }])
      assert.equal(classify({ ...positive, rows: [{ ...row, ...change }] }).fidelity, 'partial');
    for (const patch of [{ complete: false }, { url: '' }, { total: -1 }, { empty: false },
      { ...positive, rows: [{ ...row, issue: '1' }] }, { ...positive, rows: [{ ...row, title: 'Other' }] },
      { rows: [row] }, { ...positive, rows: [row, row], total: 2 }, { ...positive, rows: [{}] }])
      assert.equal(classify(patch), null);
    const auth = ids => ({ method: 'POST', path: '/v1/authorize', body: JSON.stringify({
      apiVersion: 1, plannerRevision: 'http-1c', start: 'S'.repeat(43), challenge: 'fixture',
      criteria: c, dealerIds: ids }) });
    const verifyHigh = linkIndex => ({ method: 'POST', path: '/v1/verify', body: JSON.stringify({
      apiVersion: 1, plannerRevision: 'http-1c', grant: 'G'.repeat(43), dealerId: highGradeId,
      criteria: c, linkIndex, linkDigest: 'a'.repeat(64) }) });
    for (const index of [-1, 0, 1])
      assert.equal(permitted(verifyHigh(index), true, true), index === 0);
    const both = auth([dealerId, highGradeId]);
    assert.equal(permitted(both, true), false);
    assert.equal(permitted(both, true, true), true);
    assert.equal(permitted(both, false, true), false);
    assert.equal(permitted(auth([highGradeId, 'other']), true, true), false);
  }
});

test('090-A shared challenge, independent SQLite reservations, failure and suspension', async t => {
  const c = normalizeCriteria({ title: 'Batman', issue: '73' }).criteria;
  const variant = read('tests/high-grade-73.txt').toString().replace('Description', 'Variant');
  const dealers = planner.plan(c).dealers;
  const [target] = dealers.find(d => d.dealerId === highGradeId).links;
  for (const mode of ['both', 'held', 'restricted', 'reeces-down', 'ambiguous', 'bad-high', 'bad-reece']) {
    const db = database(t);
    const f = httpSetup({ search: 1 }, { store: sqliteStore(db, { ...sqlProfile, http: { delayMs: 100, search: 1 } }, true), now: Date.now });
    await boot(f);
    if (mode === 'held') await f.service.suspendDealer(highGradeId, true);
    let challenges = 0;
    const sent = [];
    const invalid = mode === 'bad-high' ? highGradeId : mode === 'bad-reece' ? dealerId : null;
    const local = { revision: planner.revision, plan() {
      return { dealers: dealers.map(d => d.dealerId !== invalid ? d :
        { ...d, links: d.links.map(link => ({ ...link, url: link.url + '&extra=1' })) }) };
    } };
    const send = reecesGateway({ planner: local, criteria: c, authority: f.port,
      highGrade: true,
      request(url, options) {
        if (url === target.url) {
          sent.push(url);
          if (options.redirect !== 'manual' || options.credentials !== 'omit') throw Error('transport');
          return new Response(mode === 'ambiguous' ? 'unknown' : variant, { status: mode === 'restricted' ? 429 : 200,
            headers: { 'Content-Type': 'text/html' } });
        }
        sent.push(dealerId);
        if (mode === 'reeces-down') throw Error('offline');
        return new Response(reecePage(c), { headers: { 'Content-Type': 'text/html' } });
      } });
    const results = new Map();
    await verifyDealers(dealers, c, { send, plannerRevision: 'p1',
      challenge(start) { challenges++; return 'fixture-' + start; } }, new AbortController().signal,
      (dealer, value) => results.set(dealer.dealerId, value.outcome));
    assert.equal(challenges, 1);
    assert.equal(f.calls.length, 1);
    assert.equal(results.get(dealerId), mode === 'reeces-down' || invalid === dealerId ? 'unverified' : 'confirmed-zero', mode);
    assert.equal(results.get(highGradeId), ['both', 'reeces-down', 'bad-reece'].includes(mode) ?
      'potential-positive' : 'unverified', mode);
    const skipHigh = mode === 'held' || invalid === highGradeId;
    const expected = invalid === dealerId ? [] : [dealerId];
    if (!skipHigh) expected.push(target.url);
    assert.deepEqual(sent.sort(), expected.sort());
    const reece = await f.service.status(dealerId);
    const grade = await f.service.status(highGradeId);
    assert.equal(reece.dealerUsed, invalid === dealerId ? 0 : 1);
    assert.equal(reece.automatic, false);
    assert.equal(grade.dealerUsed, skipHigh ? 0 : 1);
    assert.equal(grade.automatic, mode === 'restricted');
    if (grade.automatic) assert.deepEqual({ ...db.exec('SELECT dealer,status,signal FROM last_restriction')[0] },
      { dealer: highGradeId, status: 429, signal: 'http-status' });
  }
});

test('090-A delayed High Grade cannot delay Reece or publish a stale result', async () => {
  const c = normalizeCriteria(searches[0]).criteria;
  const dealers = planner.plan(c).dealers;
  const f = httpSetup({}, { now: Date.now });
  await boot(f);
  const blocked = Promise.withResolvers();
  const ready = Promise.withResolvers();
  const controller = new AbortController();
  const send = reecesGateway({ planner, criteria: c, authority: f.port,
    highGrade: true,
    request: url => url.startsWith('https://www.highgradecomics.com/') ? blocked.promise :
      new Response(reecePage(c), { headers: { 'Content-Type': 'text/html' } }) });
  const seen = [];
  const task = verifyDealers(dealers, c, { send, plannerRevision: 'p1', challenge: () => 'fixture' },
    controller.signal, (dealer, value) => {
      seen.push([dealer.dealerId, value.outcome]);
      if (dealer.dealerId === dealerId) ready.resolve();
    });
  await ready.promise;
  assert.deepEqual(seen, [[daleId, 'unverified'], [superworldId, 'unverified'], [dealerId, 'confirmed-zero']]);
  controller.abort();
  await task;
  blocked.resolve(new Response('late'));
  assert.deepEqual(seen.at(-1), [highGradeId, 'unverified']);
});

test('090-A split High Grade links remain native under one-send limits', async () => {
  const c = normalizeCriteria(searches[4]).criteria;
  const dealers = planner.plan(c).dealers;
  const high = dealers.find(d => d.dealerId === highGradeId);
  assert.equal(high.links.length, 2);
  const seen = [];
  await verifyDealers(dealers, c, { plannerRevision: 'p1', challenge: () => 'fixture',
    send({ path, body }) {
      if (path === '/v1/capabilities') return { status: 200, body: JSON.stringify({
        release: 'fixture', apiVersion: 1, plannerRevisions: ['p1'], suspended: false,
        start: 'S'.repeat(43), dealers: [[dealerId, 1, 1], [highGradeId, 1, 1]] }) };
      seen.push(JSON.parse(body).dealerIds);
      return { status: 403 };
    } }, new AbortController().signal, () => {});
  assert.deepEqual(seen, [[dealerId]]);
});

import { htmlTransport } from '../gateway/html-transport.mjs';
import { highGradeEndpoint } from '../gateway/high-grade.mjs';
import { deployment as inventoryDeployment } from '../gateway/configuration.mjs';

// #090-B. Reduced captures from the two authorized unrestricted GETs.
// See docs/HTTP_BETA_READINESS.md#090-b-response-evidence.
test('090-B authenticated query reflection and complete positive or explicit empty inventory', () => {
  for (const issue of ['73', '999999']) {
    const c = normalizeCriteria({ title: 'Batman', issue }).criteria;
    const [link] = planner.plan(c).dealers.find(d => d.dealerId === highGradeId).links;
    const page = read('tests/high-grade-' + issue + '.txt').toString();
    const policy = highGradePolicy(link, c, true);
    const classify = text => normalizeReece('html', policy.classify(text, c, link));
    const result = classify(page);
    const positive = issue === '73';
    assert.equal(result.outcome, positive ? 'exact-positive' : 'confirmed-zero');
    assert.equal(result.count, positive ? 3 : 0);
    assert.equal(result.countComplete, true);
    assert.equal(highGradePolicy(link, c).classify(page, c, link), null);
    for (const [from, to] of [
      ['</body>', ''], ['<!-- END ARTICLE -->', ''], ['<main', '<template><main'],
      ['<main', '<!-- <main'], ['<main', '<div class="g-recaptcha"></div><main'],
      ['<center>', '<center hidden>'], ['name="grader"', 'name="other"'],
      ['value=0 selected', 'value=1 selected'], ['name="new_only"', 'name="new_only" checked'],
      ['title_starts_with=Batman', 'title_starts_with=Other'], ['issue_numbers=' + issue, 'issue_numbers=9'],
      ['min_price=&', 'min_price=50&'], ['tp_grader_id=0', 'tp_grader_id=2'],
      ['i <= ', 'i <= 5'], ['</form>', '</form><a href="/book-details/1/">#1</a>'],
      ...(positive ? [['3 matches', '2 matches'], ['3 matches', '4 matches'], ['158390', '158391'],
        ['#73', '#74'], ['Batman</h2>', 'Other</h2>'], ['</table>', ''],
        ['Description', 'Our inventory currently does not include any books']] :
        [['does not include', 'may include'], ['</form>', '</form><template>'],
          ['class="callout"></p>', 'class="callout">1 match</p>']]),
    ]) {
      const changed = page.replace(from, to);
      assert.notEqual(changed, page, from);
      assert.equal(classify(changed).outcome, 'unverified', from);
    }
    if (positive) {
      for (const changed of [page.replace('Description', 'Variant cover'),
        page.replace('Batman</h2>', 'Batman Annual</h2>').replaceAll('batman-73-', 'batman-annual-73-')])
        assert.equal(classify(changed).outcome, 'potential-positive');
    }
  }
});

test('090-B deployment opt-in, restricted feedback and unsupported scope', async () => {
  for (const value of [undefined, 'false', 'true', 'enabled']) {
    const env = { GATEWAY_ORIGIN: 'https://gateway.invalid', HIGH_GRADE_HTTP: value };
    assert.equal(inventoryDeployment(env).highGrade, value === 'enabled');
  }
  for (const input of [searches[2], searches[3], ...rawSearches]) {
    const c = normalizeCriteria(input).criteria;
    const [link] = planner.plan(c).dealers.find(d => d.dealerId === highGradeId).links;
    assert.equal(highGradePolicy(link, c).qualified, false);
    assert.equal(highGradePolicy(link, c, true).qualified, true);
  }
  const link = { url: highGradeEndpoint + '?fixture' };
  for (const left of ['-1', '0', '1', '999', '1000', '1001', '', 'invalid', null]) {
    const headers = { 'Content-Type': 'text/html; charset=UTF-8', 'X-WS-RateLimit-Limit': '1000' };
    if (left !== null) headers['X-WS-RateLimit-Remaining'] = left;
    const send = htmlTransport(link, highGradeEndpoint, undefined, () => new Response('text', { headers }));
    const answer = await send({ url: link.url, deadline: Date.now() + 10000, maxBytes: 32 });
    if (['1', '999', '1000'].includes(left)) assert.equal(answer.complete, true);
    else assert.equal(answer.restricted, true);
  }
});

// #090-C. Keep only the changing sections of the eight observed pages.
// The common shell and four repeated filter URL pairs come from #090-B.
const filteredPages = JSON.parse(read('tests/high-grade-filtered.json'));
function filteredCase(index) {
  const { input, query, count, content, options, summary } = filteredPages[index];
  const c = normalizeCriteria(input).criteria;
  const [link] = planner.plan(c).dealers.find(d => d.dealerId === highGradeId).links;
  assert.equal(link.url, highGradeEndpoint + '?' + query);
  const page = read('tests/high-grade-' + (count ? '73' : '999999') + '.txt').toString()
    .replace(/dynamic=search_results&[^"]*?submit=Search/g, query)
    .replace(/Our inventory currently contains 3 matches against your search criteria\./, summary)
    .replace(/<option[\s\S]*?<\/select>/, options + '</select>')
    .replace(/i <= \d+/g, 'i <= ' + count)
    .replace(/<\/form>[\s\S]*?<script/, () => '</form>' + content + '<script');
  return { c, page, link };
}

test('090-C eight filtered captures, one challenge, independent authority and matching evidence', async () => {
  const releasePlanner = await loadPlanner('http-1c', read('data/dealers.runtime.json'), pin);
  for (const [i, expected] of [1, 2, 1, 1, 1, 0, 1, 1].entries()) {
    const { c, page, link } = filteredCase(i);
    const f = httpSetup({}, { now: Date.now });
    await boot(f);
    const sent = [], ids = [], permissions = [];
    const both = i === 0 || i === 5;
    const send = reecesGateway({ planner: releasePlanner, criteria: c, authority: f.port, highGrade: true,
      request(url) {
        sent.push(url);
        return new Response(url === link.url ? page : reecePage(c), { headers: { 'Content-Type': 'text/html' } });
      } });
    const results = new Map();
    await verifyDealers(releasePlanner.plan(c).dealers, c, { plannerRevision: 'http-1c',
      challenge: start => 'fixture-' + start, send(envelope) {
        permissions.push(permitted(envelope, true, true));
        if (envelope.path === '/v1/authorize') ids.push(...JSON.parse(envelope.body).dealerIds);
        return send(envelope);
      } }, new AbortController().signal, (d, value) => results.set(d.dealerId, value));
    assert.equal(f.calls.length, 1);
    assert.deepEqual(ids.sort(), both ? [highGradeId, dealerId] : [highGradeId]);
    assert.deepEqual(permissions, Array(2 + ids.length).fill(true));
    assert.equal(sent.length, ids.length);
    assert.equal(sent.filter(url => url === link.url).length, 1);
    const result = results.get(highGradeId);
    assert.equal(result.outcome, !expected ? 'confirmed-zero' : i === 1 ? 'potential-positive' : 'exact-positive', String(i));
    assert.equal(result.matching ?? result.potential, expected ? String(expected) : undefined);
    if (!both) {
      const forged = { method: 'POST', path: '/v1/authorize', body: JSON.stringify({ apiVersion: 1,
        plannerRevision: 'http-1c', criteria: c, start: 'S'.repeat(43), challenge: 'fixture', dealerIds: [dealerId, highGradeId] }) };
      assert.equal(permitted(forged, true, true), false);
    }
  }
});

test('090-C conflicting reflection, grade, holder or price cannot establish inventory', () => {
  for (const [i, from, to] of [
    [0, 'Pr</td>', 'CGC 4.5 VG+</td>'], [0, '1 match against', '1 matches against'],
    [1, 'CGC 5.5 F-', 'Pr'], [2, 'CGC 5.5 F-', 'CGC 4.5 VG+'],
    [3, 'CGC 4.5 VG+', 'CGC 5.5 F-'], [3, 'CGC 4.5 VG+', 'CGC 4.5 F-'],
    [4, '$1,350', '$1' + ',000'.repeat(22)], [4, '$1,350', '$1,349'], [4, '$1,350', '$1,351'], [4, '$1,350', '$13,50'],
    [4, 'min_price=1350', 'min_price=1'], [4, 'max_price=1350', 'max_price=2000'],
    [5, 'tp_grader_id=2', 'tp_grader_id=-1'], [5, 'min_grade_index=5', 'min_grade_index=0'],
    [5, 'max_grade_index=5', 'max_grade_index=0'], [5, 'value=-1 selected', 'value=1 selected'],
    [6, 'cbcs-9-4-nm', 'cgc-9-4-nm'], [6, 'cbcs-9-4-nm', 'cbcs-9-8-nm'],
    [6, 'CBCS 9.4 NM', 'CGC 9.4 NM'], [7, 'PGX 9.8 NM/M', 'PSA 9.8 NM/M'],
  ]) {
    const { c, page, link } = filteredCase(i);
    const changed = page.replace(from, to);
    assert.notEqual(changed, page, from);
    assert.equal(highGradePolicy(link, c, true).classify(changed, c, link), null, from);
  }
});

import { reecesScope, highGradeSearch } from '../js/reeces-scope.mjs';

test('090-C supported boundaries, native-only cases and partial empty scope', () => {
  const base = { title: 'Batman', issue: '73' };
  for (const change of [{ title: '' }, { issue: '1A' }, { includeForeign: false },
    ...[['PSA'], ['Other'], ['CGC', 'CBCS'], ['CGC', 'Other']].map(companies =>
      ({ certification: 'certified', companies }))])
    assert.equal(highGradeSearch(normalizeCriteria({ ...base, ...change }).criteria), false);
  const [min, max] = JSON.parse(read('docs/research/dealers/high-grade-comics-options.json'));
  const { page, link } = filteredCase(0);
  for (const [key, value, valid] of [['priceMin', '250', true], ['priceMin', '251', false],
    ['priceMax', '250', true], ['priceMax', '249', false], ['priceMin', '9007199254740993', false]]) {
    const c = normalizeCriteria({ ...base, certification: 'raw', [key]: value }).criteria;
    const [target] = planner.plan(c).dealers.find(d => d.dealerId === highGradeId).links;
    const body = page.replaceAll(new URL(link.url).search, new URL(target.url).search);
    assert.equal(Boolean(highGradePolicy(target, c, true).classify(body, c, target)), valid);
  }
  const zero = filteredCase(5);
  for (const filter of [{ certification: 'raw', gradeMode: 'exact', gradeMin: '0.5' },
    { certification: 'certified' }]) {
    const c = normalizeCriteria({ ...base, ...filter }).criteria;
    const [target] = planner.plan(c).dealers.find(d => d.dealerId === highGradeId).links;
    let body = zero.page.replaceAll(new URL(zero.link.url).search, new URL(target.url).search);
    if (filter.certification === 'raw') body = body.replace(filteredPages[5].options, filteredPages[0].options);
    assert.equal(highGradePolicy(target, c, true).classify(body, c, target).fidelity, 'partial');
  }
  let covered = 0;
  for (const { label, value } of min.options) {
    if (!max.options.some(o => o.label === label && o.value === value)) continue;
    const normalized = normalizeCriteria({ ...base, certification: 'raw', gradeMode: 'exact', gradeMin: value });
    if (normalized.errors) continue;
    const c = normalized.criteria;
    const [target] = planner.plan(c).dealers.find(d => d.dealerId === highGradeId).links;
    const body = page.replaceAll(new URL(link.url).search, new URL(target.url).search).replace('>Pr</td>', '>' + label + '</td>');
    assert.equal(highGradePolicy(target, c, true).classify(body, c, target)?.fidelity, 'partial', label);
    covered++;
  }
  assert.equal(covered, 25);
});

import { superworldId, superworldSearch } from '../js/reeces-scope.mjs';
import { superworldPolicy, superworldEndpoint, classifySuperworld } from '../gateway/superworld.mjs';

function worldCase(issue) {
  const c = normalizeCriteria({ title: 'Batman', issue }).criteria;
  const dealers = planner.plan(c).dealers;
  const dealer = dealers.find(d => d.dealerId === superworldId);
  return { c, dealers, dealer, link: dealer.links[0], page: read('tests/superworld-' + issue + '.txt').toString() };
}

test('091-A Superworld requires the custom Contains destination, unrestricted defaults and explicit enablement', () => {
  const { c, link } = worldCase('67');
  assert.equal(superworldPolicy(link, c).authorized, false);
  assert.equal(superworldPolicy(link, c, true).limits.search, 1);
  for (const key of new URL(link.url).searchParams.keys()) {
    const url = new URL(link.url);
    url.searchParams.set(key, 'other');
    assert.throws(() => superworldPolicy({ ...link, url: url.href }, c, true));
  }
  for (const url of [link.url + '&title_contains=Batman', link.url + '&extra=1',
    link.url.replace('www.', 'other.'), link.url.replace('book-results', 'custom-search')])
    assert.throws(() => superworldPolicy({ ...link, url }, c, true));
  const auth = criteria => ({ method: 'POST', path: '/v1/authorize', body: JSON.stringify({
    apiVersion: 1, plannerRevision: 'http-1c', start: 'S'.repeat(43), challenge: 'fixture',
    criteria, dealerIds: [dealerId, highGradeId, superworldId] }) });
  assert.equal(permitted(auth(c), true, true), false);
  assert.equal(permitted(auth(c), false, true, true), false);
  assert.equal(permitted(auth(c), true, true, true), true);
  for (const patch of [{ priceMin: '2' }, { priceMax: '20' }, { issue: '67A' }, { issue: '' },
    { certification: 'certified', companies: ['PGX'] }, { certification: 'certified' }, { gradeMin: '4.0' }, { includeForeign: false }]) {
    assert.equal(superworldSearch({ ...c, ...patch }), false);
    assert.equal(permitted(auth({ ...c, ...patch }), true, true, true), false);
  }
});

test('091-A Superworld reflected controls, listing identity, related titles and explicit notice', () => {
  for (const issue of ['67', '999999']) {
    const { page, c } = worldCase(issue);
    const parse = html => classifySuperworld(html, c);
    assert.deepEqual(parse(page), { evidence: issue === '67' ? 'positive' : 'empty',
      count: Number(issue === '67'), countComplete: true, fidelity: 'exact', omitted: [] });
    for (const broken of [page.slice(0, -9), '<template>' + page, 'cf-turnstile' + page,
      page.replace('title_contains=Batman', 'title_contains=Other'), page.replace('sortSelect2', 'sortSelect1'),
      page.replace('tp_grader_id=0', 'tp_grader_id=1'), page.replace('<div style="clear:both;"></div>', '<p>Error</p>'),
      page.replace('</main>', "<div class='item-row'></div></main>")])
      assert.equal(parse(broken), null);
    if (issue === '999999') {
      assert.equal(parse(page.replace('match your search criteria', 'unknown')), null);
      continue;
    }
    for (const broken of ['Other #67', 'Batman #68', 'Batman #67A'])
      assert.equal(parse(page.replace('Batman #67', broken)), null);
    assert.equal(parse(page.replace('180304', '123')), null);
    assert.equal(parse(page.replace('1 item', '2 items')), null);
    assert.equal(parse(page.replace('Batman #67', 'Batman Annual #67')).fidelity, 'partial');
    assert.equal(parse(page.replace('description', 'Variant')).fidelity, 'partial');
  }
});

test('091-A three dealers share a grant with independent accounting and restriction handling', async t => {
  for (const mode of ['67', '999999', 'restricted', 'unknown', 'held']) {
    const { c, dealers, page, link } = worldCase(mode === '999999' ? mode : '67');
    const db = database(t);
    const f = httpSetup({ search: 1 }, { store: sqliteStore(db,
      { ...sqlProfile, http: { delayMs: 100, search: 1 } }, true), now: Date.now });
    await boot(f);
    if (mode === 'held') await f.service.suspendDealer(superworldId, true);
    const sent = [];
    const send = reecesGateway({ planner, criteria: c, authority: f.port, highGrade: true, superworld: true,
      request(url) {
        sent.push(url);
        const headers = { 'Content-Type': 'text/html' };
        if (url === link.url) return new Response(mode === 'unknown' ? '?' : page, { headers: { ...headers,
          'X-WS-RateLimit-Limit': '1000', 'X-WS-RateLimit-Remaining': mode === 'restricted' ? '0' : '999' } });
        return new Response(url.includes('highgradecomics.com') ?
          read('tests/high-grade-999999.txt').toString().replaceAll('999999', c.issue) : reecePage(c), { headers });
      } });
    const results = new Map();
    await verifyDealers(dealers, c, { send, plannerRevision: 'p1', challenge: start => 'fixture-' + start },
      new AbortController().signal, (d, value) => results.set(d.dealerId, value.outcome));
    assert.equal(f.calls.length, 1);
    assert.equal(results.get(dealerId), 'confirmed-zero', mode);
    assert.equal(results.get(highGradeId), 'confirmed-zero', mode);
    assert.equal(results.get(superworldId), mode === '67' ? 'exact-positive' :
      mode === '999999' ? 'confirmed-zero' : 'unverified', mode);
    assert.equal(sent.filter(url => url === link.url).length, Number(mode !== 'held'));
    for (const id of [dealerId, highGradeId, superworldId]) {
      const state = await f.service.status(id);
      assert.equal(state.dealerUsed, Number(id !== superworldId || mode !== 'held'));
      assert.equal(state.automatic, id === superworldId && mode === 'restricted');
      if (state.automatic) assert.deepEqual({ ...db.exec('SELECT dealer,status,signal FROM last_restriction')[0] },
        { dealer: superworldId, status: 200, signal: 'ws-exhausted' });
    }
  }
});

const worldFilters = [
  ['Batman', '', 'raw', 'range', '4.0', '5.0'],
  ['Batman', '72', 'raw', 'exact', '4.5'],
  ['Wonder Woman', '750', 'CGC', 'min', '9.9'],
  ['', '', 'CBCS'],
  ['Web of Mystery', '2', 'CBCS', 'max', '', '1.8'],
  ['Spawn', '1', 'PSA', 'exact', '9.6'],
  ['Batman', '67', 'PGX'],
  ['Batman', '67', 'raw', 'range', '4.5', '5.0'],
  ['Marvel', '1', 'raw'],
];

function worldFilter(n) {
  const [title, issue, grader, gradeMode = 'any', gradeMin, gradeMax] = worldFilters[n - 1];
  const raw = grader === 'raw';
  const c = normalizeCriteria({ title, issue, gradeMode, gradeMin, gradeMax,
    certification: raw ? 'raw' : 'certified', companies: raw ? [] : [grader] }).criteria;
  const page = read('tests/superworld-b' + n + '.txt').toString();
  return { c, page };
}

test('091-B authentic filtered pages require matching request defaults, both echoes and listing evidence', () => {
  for (const [n, count, fidelity] of [[2, 1, 'exact'], [3, 1, 'partial'], [5, 1, 'exact'],
    [6, 1, 'partial'], [8, 0, 'exact'], [9, 17, 'partial']]) {
    const { c, page } = worldFilter(n);
    const [link] = planner.plan(c).dealers.find(d => d.dealerId === superworldId).links;
    assert.equal(superworldPolicy(link, c, true).authorized, true);
    assert.deepEqual(classifySuperworld(page, c), { evidence: count ? 'positive' : 'empty',
      count, countComplete: true, fidelity, omitted: [] });
    for (const field of ['tp_grader_id', 'min_grade_index', 'max_grade_index', 'issue_numbers']) {
      const url = new URL(link.url);
      url.searchParams.set(field, '99');
      assert.throws(() => superworldPolicy({ ...link, url: url.href }, c, true));
      const halves = page.split('id="sortSelect2"');
      for (let i = 0; i < 2; i++) {
        const broken = halves.map((s, j) => i === j ? s.replace(field + '=', field + '=99') : s);
        assert.equal(classifySuperworld(broken.join('id="sortSelect2"'), c), null);
      }
    }
  }
  for (const [n, source, changes] of [
    [2, '>VG+<', ['>VG<', '>CGC 4.5 VG+<', '>???<']],
    [3, 'CGC 9.9 Mint', ['CBCS 9.9 Mint', 'CGC 9.6 NM+', 'CGC 9.9 NM+', 'Mint']],
    [5, 'CBCS 1.8 G-', ['CBCS 3.5 VG-', 'PSA 1.8 G-', 'G-']],
    [5, '171988.jpg', ['171989.jpg']],
    [6, 'PSA 9.6 NM+', ['PSA 9.4 NM', 'CGC 9.6 NM+']],
    [9, '17 items', ['16 items', '18 items']],
    [9, '1 - 17', ['1 - 10', '2 - 17']],
    [9, 'item-row-alt', ['item-row', 'unknown']],
    [9, 'Captain Marvel #1', ['Captain Marvel #2', 'Other #1']],
  ]) {
    const { c, page } = worldFilter(n);
    for (const change of changes) assert.equal(classifySuperworld(page.replace(source, change), c), null, change);
  }
  const { page, c } = worldFilter(9);
  const [first, second] = [...page.matchAll(/item-title'><a href='\/detail-page\/\?id=(\d+)/g)].map(m => m[1]);
  assert.equal(classifySuperworld(page.replaceAll(second, first), c), null);
  assert.equal(classifySuperworld(page.replace(/<div class='item-row-alt'>.*?<div class='item-row'>/, "<div class='item-row'>"), c), null);
});

test('091-B unsupported and split searches retain native links without a Superworld challenge', async () => {
  const cases = [1, 4, 7].map(n => worldFilter(n));
  for (const filter of [{ priceMax: '500' }, { certification: 'certified' },
    { certification: 'certified', companies: ['CGC', 'CBCS'] }, { gradeMode: 'min', gradeMin: '4.0' }])
    cases.push({ c: normalizeCriteria({ title: 'Batman', issue: '67', ...filter }).criteria });
  for (const { c, page } of cases) {
    const d = planner.plan(c).dealers.find(d => d.dealerId === superworldId);
    const links = structuredClone(d.links);
    assert.equal(links.length, c.companies.length === 2 ? 2 : 1);
    assert.equal(superworldSearch(c), false);
    assert.throws(() => superworldPolicy(d.links[0], c, true));
    if (page) assert.equal(classifySuperworld(page, c), null);
    let challenged = false;
    const result = await verifyDealer(d, c, { plannerRevision: 'p1',
      challenge() { challenged = true; },
      send: () => ({ status: 200, body: JSON.stringify({ release: 'fixture', apiVersion: 1,
        plannerRevisions: ['p1'], suspended: false, start: 'S'.repeat(43), dealers: [[superworldId, 1, 1]] }) }),
    }, new AbortController().signal);
    assert.equal(result.outcome, 'unverified');
    assert.equal(challenged, false);
    assert.deepEqual(d.links, links);
  }
});

test('091-B filtered grants isolate Superworld, including PSA alone and shared raw verification', async t => {
  const release = await loadPlanner('http-1c', read('data/dealers.runtime.json'), pin);
  for (const [n, outcome, expected] of [[2, 'exact-positive', 3], [3, 'potential-positive', 2],
    [5, 'exact-positive', 2], [6, 'potential-positive', 1], [8, 'confirmed-zero', 3], [9, 'potential-positive', 3]]) {
    const { c, page } = worldFilter(n);
    const dealers = release.plan(c).dealers;
    const [target] = dealers.find(d => d.dealerId === superworldId).links;
    const f = httpSetup({ search: 1 }, { store: sqliteStore(database(t),
      { ...sqlProfile, http: { delayMs: 100, search: 1 } }, true), now: Date.now });
    await boot(f);
    const sent = [];
    const gateway = reecesGateway({ planner: release, criteria: c, authority: f.port, highGrade: true, superworld: true,
      request(url) {
        sent.push(url);
        return new Response(url === target.url ? page : 'unknown', { headers: { 'Content-Type': 'text/html' } });
      } });
    const results = new Map();
    const denied = [];
    await verifyDealers(dealers, c, { plannerRevision: 'http-1c', challenge: start => 'fixture-' + start,
      send(envelope) {
        if (!permitted(envelope, true, true, true)) denied.push(envelope.path);
        return gateway(envelope);
      } }, new AbortController().signal, (d, value) => results.set(d.dealerId, value));
    assert.deepEqual(denied, []);
    assert.equal(f.calls.length, 1);
    assert.equal(sent.length, expected, n);
    assert.equal(sent.filter(url => url === target.url).length, 1);
    assert.equal(results.get(superworldId).outcome, outcome, n);
    if (n === 9) assert.equal(results.get(superworldId).potential, '17');
    for (const id of [dealerId, highGradeId]) assert.equal(results.get(id).outcome, 'unverified');
  }
});

test('091-B inclusive raw range with distinct copies and a single out-of-range row', () => {
  // Synthetic combination of the observed B1 endpoint labels and B9 alternating rows.
  const { page, c } = worldFilter(9);
  const range = { ...c, gradeMode: 'range', gradeMin: '4.0', gradeMax: '5.0' };
  const copies = page.replaceAll('min_grade_index=0&max_grade_index=0', 'min_grade_index=4&max_grade_index=5')
    .replace(/item-grade-content'>[^<]+/g, "item-grade-content'>VG")
    .replace("item-grade-content'>VG", "item-grade-content'>VG/F")
    .replace(/item-title'><a href='([^']+)'>[^<]+/g, "item-title'><a href='$1'>Marvel #1");
  assert.deepEqual(classifySuperworld(copies, range),
    { evidence: 'positive', count: 17, countComplete: true, fidelity: 'exact', omitted: [] });
  for (const outside of ['VG-', 'F'])
    assert.equal(classifySuperworld(copies.replace('>VG/F<', '>' + outside + '<'), range), null);
});

// #091-D2. Reduced inventory regions plus the recorded WS pair. No network port.
import { restriction } from '../gateway/restrictions.mjs';

function transportFixture(endpoint, page, extra = {}, status = 200) {
  const url = endpoint + '?fixture';
  const headers = { 'Content-Type': 'text/html; charset=UTF-8', ...extra };
  const send = htmlTransport({ url }, endpoint, undefined, () => new Response(page, { status, headers }));
  return send({ url, deadline: Date.now() + 10000, maxBytes: 1048576 });
}

test('091-D2 retained WS inventory regions pass the complete transport before extraction', async () => {
  const headers = { 'X-WS-RateLimit-Limit': '1000', 'X-WS-RateLimit-Remaining': '999' };
  const wsPage = async (endpoint, page) => {
    const response = await transportFixture(endpoint, page, headers);
    assert.equal(restriction(response), undefined);
    assert.equal(response.complete, true);
    assert.equal(response.body, page);
    return response.body;
  };
  for (const issue of ['67', '999999']) {
    const { page, c } = worldCase(issue);
    const facts = classifySuperworld(await wsPage(superworldEndpoint, page), c);
    assert.equal(facts.count, issue === '67' ? 1 : 0);
    assert.equal(facts.fidelity, 'exact');
  }
  for (let n = 1; n <= 9; n++) {
    const { page, c } = worldFilter(n);
    const facts = classifySuperworld(await wsPage(superworldEndpoint, page), c);
    assert.equal(Boolean(facts), ![1, 4, 7].includes(n));
  }
  for (const issue of ['73', '999999'])
    await wsPage(highGradeEndpoint, read('tests/high-grade-' + issue + '.txt').toString());
  for (let i = 0; i < filteredPages.length; i++)
    await wsPage(highGradeEndpoint, filteredCase(i).page);
});

test('091-D2 transport identifies headers, status and inert content without relaxing any guard', async () => {
  const { page } = worldCase('67');
  const reece = htmlRoute.endpoint;
  for (const endpoint of [reece, highGradeEndpoint, superworldEndpoint]) {
    const probe = async (headers, text = page, status) => restriction(await transportFixture(endpoint, text, headers, status));
    for (const key of ['X-RateLimit-Remaining', 'RateLimit-Remaining', 'Retry-After', 'CF-Mitigated']) {
      for (const value of ['', '999', 'private-value'])
        assert.deepEqual(await probe({ [key]: value }), { status: 200, signal: key.toLowerCase() });
    }
    for (const status of [401, 403, 407, 429, 503])
      assert.deepEqual(await probe({}, page, status), { status, signal: 'http-status' });
    assert.deepEqual(await probe({ 'CF-Mitigated': 'challenge' }, page, 403),
      { status: 403, signal: 'cf-mitigated' });
    for (const status of [302, 404, 500]) assert.equal(await probe({}, page, status), undefined);
    const ws = endpoint !== reece;
    for (const [left, limit, signal] of [['0','1000','ws-exhausted'], ['7',null,'ws-invalid'],
      [null,'1000','ws-invalid'], ['1','0','ws-invalid'], ['2','1','ws-invalid'],
      ['1.0','10','ws-invalid'], ['1','9007199254740992','ws-invalid']]) {
      const h = {};
      if (left !== null) h['X-WS-RateLimit-Remaining'] = left;
      if (limit !== null) h['X-WS-RateLimit-Limit'] = limit;
      assert.deepEqual(await probe(h), ws ? { status: 200, signal } : undefined);
    }
    for (const [marker, signal, wsOnly] of [['challenge-platform','challenge-platform'],
      ['Access Denied','access-denied'], ['Too many requests','too-many-requests'],
      ['<title>Test CAPTCHA</title>','captcha-title'], ['g-recaptcha','recaptcha-marker',true],
      ['cf-turnstile','turnstile-marker',true], ['Verify you are human','human-check',true]]) {
      const inert = '<!-- ' + marker + ' -->' + page;
      assert.deepEqual(await probe({}, inert), wsOnly && !ws ? undefined : { status: 200, signal });
    }
    assert.equal(await probe({}, '<p>captcha</p>'), undefined);
  }
  for (const status of [undefined, '403', NaN, 99, 600, 200.1])
    assert.deepEqual(restriction({ status }), { signal: 'invalid-status', status: null });
  assert.equal(restriction({ status: 200, remaining: 'private' }).signal, 'remaining-feedback');
  assert.equal(restriction({ status: 200, retryAfter: 'private' }).signal, 'retry-feedback');
  assert.equal(restriction({ status: 200, restricted: null }).signal, 'restricted');
});

test('091-D2 only confirmed automatic holds write private fixed fields, latest epoch wins across restart', async t => {
  const db = database(t);
  const store = sqliteStore(db, sqlProfile, true);
  const f = httpSetup({}, { store });
  await boot(f);
  const absent = () => db.exec("SELECT name FROM sqlite_master WHERE name='last_restriction'").length === 0;
  await f.service.suspendDealer(highGradeId, true);
  assert.ok(absent());
  const readCause = () => db.exec('SELECT * FROM last_restriction').map(row => ({ ...row }));
  const g = responder(f, () => ({ status: 403, restricted: true, signal: 'untrusted-private',
    body: 'untrusted-private', headers: 'untrusted-private' }));
  const answer = await verified(g, (await g.begin()).issued.grant);
  assert.equal(answer.outcome, 'unverified');
  assert.doesNotMatch(JSON.stringify(answer), /untrusted|403|http-status|observed_ms/);
  const first = { dealer: dealerId, epoch: 1, observed_ms: 1000, status: 403, signal: 'restricted' };
  assert.deepEqual(readCause(), [first]);
  assert.equal((await f.service.status(dealerId)).automatic, true);
  assert.equal((await f.service.status(highGradeId)).automatic, false);
  assert.equal((await f.service.status(superworldId)).automatic, false);
  const restart = httpSetup({}, { store: sqliteStore(db, sqlProfile) });
  assert.equal((await restart.service.status(dealerId)).automatic, true);
  assert.equal((await restart.service.status(dealerId)).dealerUsed, 1);
  assert.equal((await restart.service.status(highGradeId)).manual, true);
  assert.deepEqual(await restart.service.reconcileDealer(dealerId), { suspended: false });
  restart.clock(3000);
  const next = responder(restart, () => ({ status: 429 }));
  assert.equal((await verified(next, (await next.begin()).issued.grant)).outcome, 'unverified');
  const event = { id: dealerId, time: 4000, epoch: 3 };
  for (const cause of [{ status: 200, signal: 'untrusted' }, { status: 'private', signal: 'restricted' },
    { status: 600, signal: 'restricted' }, { status: null, signal: 'http-status' }])
    await store.recordRestriction(event, cause);
  await store.recordRestriction({ ...event, id: 'private' }, { status: 403, signal: 'http-status' });
  await store.recordRestriction({ ...event, epoch: 1 }, { status: 403, signal: 'http-status' });
  assert.deepEqual(readCause(), [{ ...first, epoch: 2, observed_ms: 3000, status: 429, signal: 'http-status' }]);
});

test('091-D2 failed diagnostic storage cannot undo a hold or refund a charge', async t => {
  const db = database(t);
  const exec = db.exec;
  db.exec = (sql, ...args) => {
    if (sql.includes('last_restriction')) throw Error('diagnostic unavailable');
    return exec(sql, ...args);
  };
  const f = httpSetup({}, { store: sqliteStore(db, sqlProfile, true) });
  await boot(f);
  const g = responder(f, () => ({ status: 503 }));
  assert.equal((await verified(g, (await g.begin()).issued.grant)).outcome, 'unverified');
  const fresh = httpSetup({}, { store: sqliteStore(db, sqlProfile) });
  const status = await fresh.service.status(dealerId);
  assert.equal(status.automatic, true);
  assert.equal(status.dealerUsed, 1);
  assert.equal((await fresh.service.status(highGradeId)).automatic, false);
});

// #092-A. DRC-16 URL from the private replay. All HTML below is synthetic.
const daleId = 'dale-roberts-comics';
const drcNative = 'https://www.dalerobertscomics.com/advanced-search?label=raw&title=batman&condition=4.0&condition_max=5.0&price=129.99&price_max=149.99';
const drcUrl = 'https://www.dalerobertscomics.com/search?q=batman&label=raw&condition=4.0&condition_max=5.0&price=129.99&price_max=149.99';
const drcPage = text => '<html><body><h1>Search Results</h1>' + text + '</body></html>';
const drcHeaders = { 'Content-Type': 'text/html; charset=UTF-8' };

async function drcHost(t, reply) {
  const db = database(t);
  const from = Date.now() - 1000, until = from + 900000;
  const deployment = { stage: 'BETA', from, until, drc16Window: String(from) };
  await round(db, assert.fail, true, assert.fail)('install', from, until);
  const sends = [];
  const connect = (patch = {}, model = planner) => {
    const host = compose(db, async () => model, false, async (url, options) => {
      sends.push([url, options.method, options.redirect, options.credentials, options.headers]);
      return reply();
    }, undefined, assert.fail, { ...deployment, ...patch });
    return (command = 'case-drc16', time = from, deadline = Date.now() + 10000) =>
      host.operator(command, time, until, 'a'.repeat(64), deadline);
  };
  assert.deepEqual(await connect()('limit-500'), { generation: 1 });
  const run = connect();
  assert.deepEqual(await run('open'), { suspended: false });
  return { connect, run, sends, db, from };
}

test('092-C3 only the observed DRC-16 path, order and title key change', () => {
  const source = new URL(drcNative);
  const target = new URL(drcUrl);
  assert.equal(target.origin, source.origin);
  assert.equal(target.pathname, '/search');
  assert.deepEqual([...target.searchParams], ['title', 'label', 'condition', 'condition_max', 'price', 'price_max']
    .map(key => [key === 'title' ? 'q' : key, source.searchParams.get(key)]));
});

test('092-A one charged private DRC-16 observation, no follow, fixed outputs and independent holds', async t => {
  const match = drcPage('Batman #114 VG $129.99');
  const html = (body, headers = {}) => () => new Response(body, { headers: { ...drcHeaders, ...headers } });
  const redirect = location => () => new Response(null, { status: 302, headers: { location } });
  const slash = drcUrl.replace('/search?', '/search/?');
  for (const [response, observation, status = 200, signal] of [
    [html(match), 'listing-marker'],
    [html(drcPage('<h2>Search Results for "Batman"</h2>')), 'keyword-marker'],
    [html(drcPage('<h2>Search Results for Batman Beyond</h2>')), 'unsupported'],
    [html(drcPage('<script><h2>Search Results for Batman</h2></script>')), 'unsupported'],
    [redirect(drcNative), 'redirect-path-query', 302],
    [html(drcPage('No books found')), 'empty-marker'],
    [html(drcPage('No results found. Batman #114 $129.99')), 'unsupported'],
    [html(drcPage('<script>Batman #114 $129.99</script>')), 'unsupported'],
    [html(drcPage('4 books')), 'unsupported'],
    [html(drcPage('<script>Batman #114 $129.99')), 'incomplete'],
    [html('<html><title>Search Results</title><body>No books found</body></html>'), 'unsupported'],
    [html('<html><body>Search Results Batman #114 $129.99'), 'incomplete'],
    [html(match, { 'Content-Encoding': 'gzip' }), 'incomplete'],
    [html(match, { 'Content-Length': '3' }), 'incomplete'],
    [html('x'.repeat(1048577)), 'incomplete'],
    [() => { throw Error('private'); }, 'transport-failure', 0],
    [() => new Response(null, { status: 500 }), 'http-failure', 500],
    [redirect(slash), 'redirect-slash', 302],
    [redirect(drcUrl), 'redirect-loop', 302],
    [redirect('/results?' + new URL(drcUrl).search.slice(1)), 'redirect-path', 302],
    [redirect('/search?private=value'), 'redirect-query', 302],
    [redirect('/results?private=value'), 'redirect-path-query', 302],
    [redirect('https://unrelated.invalid/private'), 'redirect-origin', 302],
    [redirect('https://['), 'redirect-unknown', 302],
    [html(match, { 'Retry-After': '60' }), 'restricted', 200, 'retry-after'],
    [html(drcPage('cf-turnstile')), 'restricted', 200, 'turnstile-marker'],
    [() => new Response(null, { status: 403 }), 'restricted', 403, 'http-status'],
    [() => new Response(null, { status: 302, headers: { location: slash, 'CF-Mitigated': 'challenge' } }),
      'restricted', 302, 'cf-mitigated'],
  ]) {
    const { run, sends, db } = await drcHost(t, response);
    await run('hold-superworld');
    assert.deepEqual(await run(), { observation, status, sends: 1 });
    assert.deepEqual(sends, [[drcUrl, 'GET', 'manual', 'omit', { 'Accept-Encoding': 'identity' }]]);
    const state = await run('status-dale-roberts');
    assert.equal(state.dealerUsed, 1);
    assert.equal(state.automatic, Boolean(signal));
    if (signal) assert.deepEqual({ ...db.exec('SELECT dealer,status,signal FROM last_restriction')[0] },
      { dealer: daleId, status, signal });
    assert.equal((await run('status-superworld')).manual, true);
    for (const command of ['status', 'status-high-grade']) {
      const other = await run(command);
      assert.equal(other.automatic, false);
      assert.equal(other.dealerUsed, 0);
    }
  }
});

test('092-A window opt-in, exact route, clock, suspension and replay survive writer restart', async t => {
  const { run, connect, sends, from } = await drcHost(t, () => new Response(drcPage('No results found'), { headers: drcHeaders }));
  for (const patch of [{ stage: 'TEST' }, { drc16Window: undefined }, { drc16Window: String(from - 1) }])
    await assert.rejects(connect(patch)(), /restricted/);
  await assert.rejects(run('case0'), /restricted/);
  await assert.rejects(run('case-drc16', from, Date.now() - 1), /expired/);
  const expired = Date.now() - 240000;
  await assert.rejects(connect({ drc16Window: String(expired) })('case-drc16', expired), /expired/);
  for (const url of [drcUrl, drcNative + '&extra=1', drcNative.replace('www.', 'other.'),
    drcNative.replace('/advanced-search?', '/search?'), drcNative.replace('title=', 'q='),
    drcNative.replace('batman', '%62atman'), drcNative + '&label=raw', drcNative + '#fragment',
    ...[...new URL(drcNative).searchParams.keys()].map(key => {
      const changed = new URL(drcNative);
      changed.searchParams.set(key, 'other');
      return changed.href;
    })]) {
    const invalid = { revision: planner.revision, plan(c) {
      return { dealers: planner.plan(c).dealers.map(d => d.dealerId === daleId ?
        { ...d, links: [{ ...d.links[0], url }] } : d) };
    } };
    await assert.rejects(connect({}, invalid)(), /invalid-route/);
  }
  await run('stop');
  await assert.rejects(run(), /start/);
  await run('open');
  await run('hold-dale-roberts');
  await assert.rejects(run(), /grant/);
  await run('resume-dale-roberts');
  assert.equal(sends.length, 0);
  const attempts = await Promise.allSettled([run(), run()]);
  assert.equal(attempts.filter(a => a.status === 'fulfilled').length, 1);
  await assert.rejects(connect()(), /grant/);
  assert.equal(sends.length, 1);
  assert.equal((await connect()('status-dale-roberts')).dealerUsed, 1);
});

import { daleSearch } from '../js/reeces-scope.mjs';
import { daleRoute, classifyDale } from '../gateway/dale.mjs';

const daleCases = {
  1: { certification: 'raw', gradeMode: 'range', gradeMin: '4.0', gradeMax: '5.0', priceMin: '129.99', priceMax: '149.99' },
  3: { issue: '130' },
  4: { issue: '999999' },
  6: { issue: '130', certification: 'raw', gradeMode: 'exact', gradeMin: '4.5', priceMax: '99.99' },
  8: { certification: 'certified', companies: ['CGC', 'CBCS'], gradeMode: 'min', gradeMin: '9.6', priceMin: '49.99' },
  9: { certification: 'certified', companies: ['CGC'], gradeMode: 'max', gradeMax: '4.0' },
  10: { title: '', certification: 'certified', companies: ['CBCS'] },
  11: {},
  12: { issue: '130', certification: 'certified', companies: ['CBCS'], gradeMode: 'range',
    gradeMin: '4.0', gradeMax: '5.0', priceMin: '129.99', priceMax: '149.99' },
};
function daleCase(n) {
  const c = normalizeCriteria({ title: 'batman', ...daleCases[n] }).criteria;
  const [link] = planner.plan(c).dealers.find(d => d.dealerId === daleId).links;
  return { c, link, page: read('tests/dale-' + n + '.txt').toString() };
}

test('092-D bounded native grant and canonical GET preserve all mapped criteria', async () => {
  for (const [n, query] of [[1, drcUrl.split('?')[1]], [3, 'q=batman+%23130'], [4, 'q=batman+%23999999'],
    [6, 'q=batman+%23130&label=raw&condition=4.5&condition_max=4.5&price_max=99.99'],
    [8, 'q=batman&label=cgc_cbcs&condition=9.6&price=49.99'], [9, 'q=batman&label=cgc&condition_max=4.0'],
    [12, 'q=batman+%23130&label=cbcs&condition=4.0&condition_max=5.0&price=129.99&price_max=149.99']]) {
    const { c, link, page } = daleCase(n);
    const sent = [];
    const route = daleRoute(link, c, undefined, (url, init) => {
      sent.push([url, init.method, init.redirect, init.credentials]);
      return new Response(page, { headers: drcHeaders });
    });
    assert.equal(route.policy.limits.search, 1);
    assert.throws(() => route.send({ url: link.url + '&extra=1' }), /invalid-dispatch/);
    const reply = await route.send({ url: link.url, deadline: Date.now() + 5000, maxBytes: 1048576 });
    assert.equal(reply.complete, true);
    assert.deepEqual(sent, [['https://www.dalerobertscomics.com/search?' + query, 'GET', 'manual', 'omit']]);
    for (const key of new URL(link.url).searchParams.keys()) {
      const url = new URL(link.url);
      url.searchParams.set(key, 'other');
      assert.equal(daleRoute({ ...link, url: url.href }, c), undefined);
    }
    for (const url of [link.url + '&q=batman', link.url + '#test', link.url.replace('www.', 'other.'), sent[0][0]])
      assert.equal(daleRoute({ ...link, url }, c), undefined);
  }
});

test('092-D distinct copies, partial keyword counts, uncounted inventory and explicit empty', () => {
  for (const [n, count, fidelity] of [[1, 4, 'partial'], [3, 2, 'exact'], [4, 0, 'partial'],
    [6, 2, 'exact'], [8, 6, 'partial'], [9, undefined, 'partial'], [12, 0, 'partial']]) {
    const { page, c } = daleCase(n);
    const facts = classifyDale(page, c);
    assert.equal(facts.evidence, count === 0 ? 'empty' : 'positive', n);
    assert.equal(facts.count, count, n);
    assert.equal(facts.fidelity, fidelity, n);
    assert.equal(classifyDale(page.slice(0, -15), c), null);
    assert.equal(classifyDale(page.replace('name="q"', 'name="other"'), c), null);
  }
  for (const n of [10, 11]) {
    const { c, page } = daleCase(n);
    assert.equal(daleSearch(c), false);
    assert.equal(classifyDale(page, c), null);
  }
  const { c, page } = daleCase(6);
  for (const [before, after] of [['value="raw"', 'value="cgc"'], ['value="4.5"', 'value="5.0"'],
    ['Unslabbed Only', 'CGC Only'], ['value="99.99"', 'value="99.98"'], ['2<!-- -->', '3<!-- -->'], ['2 books', '1 book'],
    ['Add to Cart', 'Sold'], ['</body>', '<a href="?page=2">next</a></body>'],
    ['VG+ (4.5)', 'VG (4.0)'], ['26685', '15770'], ['>$99.99', '>$100.00']]) {
    const broken = page.replaceAll(before, after);
    assert.notEqual(broken, page, before);
    assert.equal(classifyDale(broken, c), null, before);
  }
  assert.equal(classifyDale(page.replaceAll('Batman #130', 'Batman #130 (Newsstand)'), c).fidelity, 'partial');
  const mixed = daleCase(8);
  assert.equal(classifyDale(mixed.page.replaceAll('CGC 9.6', 'CBCS 9.6'), mixed.c).count, 6);
  assert.equal(classifyDale(mixed.page.replaceAll('CGC 9.6', 'CGC 9.4'), mixed.c), null);
  assert.equal(classifyDale(mixed.page.replaceAll('CGC 9.6', 'PGX 9.6'), mixed.c), null);
  const rec = daleCase(12);
  assert.equal(classifyDale(rec.page.replace('Add to Cart', 'Sold'), rec.c)?.count, 0);
  const empty = daleCase(4);
  for (const altered of [empty.page.replace('no products', 'some products'),
    empty.page.replace('</article>', 'Add to Cart</article>'), empty.page.replace('999999', '130')])
    assert.equal(classifyDale(altered, empty.c), null);
  for (const patch of [{ issue: '130A' }, { includeForeign: false }, { certification: 'certified', companies: [] },
    { certification: 'certified', companies: ['CGC', 'PSA'] }]) assert.equal(daleSearch({ ...c, ...patch }), false);
});

test('092-D one challenge, opt-in ingress, independent holds and charged canonical dispatch', async t => {
  const release = await loadPlanner('http-1c', read('data/dealers.runtime.json'), pin);
  const { c, page, link } = daleCase(3);
  for (const mode of ['disabled', 'enabled', 'restricted', 'redirect', 'held', 'invalid', 'broken-store', 'blocked-store']) {
    const db = database(t);
    if (mode.endsWith('-store')) db.exec('CREATE TABLE last_verification_failure (broken TEXT)');
    const f = httpSetup({ search: 1 }, { store: sqliteStore(db,
      { ...sqlProfile, http: { delayMs: 100, search: 1 } }, true), now: Date.now });
    await boot(f);
    await f.service.suspendDealer(superworldId, true);
    if (mode === 'held') await f.service.suspendDealer(daleId, true);
    const sent = [], results = new Map(), envelopes = [];
    const gateway = reecesGateway({ planner: release, criteria: c, authority: f.port, highGrade: true,
      superworld: true, dale: mode !== 'disabled', request(url) {
        sent.push(url);
        const headers = drcHeaders;
        if (url.includes('dalerobertscomics.com')) return new Response(
          ['invalid', 'broken-store'].includes(mode) ? page.replace('Best match', 'PRIVATE-MARKER') : page, { headers,
          status: ['restricted', 'blocked-store'].includes(mode) ? 403 : mode === 'redirect' ? 308 : 200 });
        return new Response(url.includes('highgradecomics.com') ?
          read('tests/high-grade-999999.txt').toString().replaceAll('999999', c.issue).replaceAll('Batman', 'batman') :
          reecePage(c), { headers });
      } });
    await verifyDealers(release.plan(c).dealers, c, { plannerRevision: release.revision,
      challenge: start => 'fixture-' + start, send(envelope) {
        envelopes.push(envelope);
        return gateway(envelope);
      } }, new AbortController().signal, (d, value) => results.set(d.dealerId, value));
    assert.equal(f.calls.length, 1);
    assert.ok(envelopes.every(e => permitted(e, true, true, true, mode !== 'disabled')));
    const charged = !['disabled', 'held'].includes(mode);
    if (charged) assert.ok(envelopes.some(e => !permitted(e, true, true, true)));
    assert.equal(sent.includes(link.url), false);
    assert.equal(sent.filter(url => url.endsWith('/search?q=batman+%23130')).length, Number(charged));
    assert.equal(results.get(daleId).outcome, mode === 'enabled' ? 'exact-positive' : 'unverified');
    assert.equal(results.get(dealerId).outcome, 'confirmed-zero');
    assert.equal(results.get(highGradeId).outcome, 'confirmed-zero');
    assert.equal((await f.service.status(superworldId)).dealerUsed, 0);
    const state = await f.service.status(daleId);
    assert.equal(state.dealerUsed, Number(charged));
    assert.equal(state.automatic, ['restricted', 'blocked-store'].includes(mode));
    if (mode === 'invalid') {
      const [row] = db.exec('SELECT * FROM last_verification_failure');
      assert.deepEqual({ ...row }, { dealer: daleId, observed_ms: row.observed_ms, status: 200,
        body_bytes: Buffer.byteLength(page.replace('Best match', 'PRIVATE-MARKER')),
        stage: 'extraction', category: 'document', reason: 'sort', implementation: 'dale-b6n-1' });
      assert.doesNotMatch(JSON.stringify(results.get(daleId)), /PRIVATE-MARKER|sort|extraction|dale-b6e/);
    }
    if (!charged || mode === 'enabled')
      assert.equal(db.exec("SELECT name FROM sqlite_master WHERE name='last_verification_failure'").length, 0);
    if (state.automatic) assert.deepEqual({ ...db.exec('SELECT dealer,status,signal FROM last_restriction')[0] },
      { dealer: daleId, status: 403, signal: 'http-status' });
  }
});

test('094-B1 verify original prices against complete outward High Grade results', async () => {
  const source = filteredCase(0); // Captured raw Batman #73 at $250.
  function example(bounds) {
    const c = { ...source.c, ...bounds };
    const [link] = planner.plan(c).dealers.find(d => d.dealerId === highGradeId).links;
    const page = source.page.replaceAll(new URL(source.link.url).search, new URL(link.url).search);
    return { c, link, page, classify: body => highGradePolicy(link, c, true).classify(body, c, link) };
  }
  for (const [bounds, count] of [
    [{ priceMin: '249.99', priceMax: '250.01' }, 1], [{ priceMin: '250.00', priceMax: '250' }, 1],
    [{ priceMin: '250.01' }, 0], [{ priceMax: '249.99' }, 0],
    [{ priceMin: '249.99', priceMax: '249.99' }, 0], [{ priceMin: '250.0001' }, 0],
  ]) {
    const { c, link, page, classify } = example(bounds);
    assert.equal(highGradeSearch(c), true);
    assert.deepEqual(classify(page), { evidence: count ? 'positive' : 'empty', fidelity: 'exact',
      count, countComplete: true, omitted: [] });
    assert.throws(() => highGradeParameters({ ...link, url: link.url.replace('min_price=', 'min_price=8') }, c));
  }
  const { c, link, page, classify } = example({ priceMax: '99.99' });
  // Different original limits can generate the same URL but cannot share a grant binding.
  const { identity } = await import('../js/verification-wire.mjs');
  const slot = ({ c, link }) => identity({ plannerRevision: 'http-1c', criteria: c }, highGradeId, 0, link, 'html');
  const original = await slot({ c, link });
  const changed = await slot(example({ priceMax: '99.98' }));
  assert.equal(original.linkDigest, changed.linkDigest);
  assert.notEqual(original.binding, changed.binding);
  const response = page.replace('$250', '$100');
  assert.equal(classify(response).count, 0);
  assert.equal(classify(response.replace('$100', '$99')).count, 1);
  for (const replacement of ['', '$101', '$99 $100', '$99.90'])
    assert.equal(classify(response.replace('$100', replacement)), null);
  assert.equal(classify(response.replace('1 match against', '2 matches against')), null);
  assert.equal(classify(response.replace('Filter the list', 'Page 1 of 2. Filter the list')), null);
  assert.equal(classify(response.replace('batman-73-pr', 'batman-73-pr-variant')).fidelity, 'partial');
  const partial = example({ priceMax: '249.99', gradeMode: 'exact', gradeMin: '0.5', gradeMax: '0.5' });
  assert.deepEqual(partial.classify(partial.page), { evidence: 'empty', fidelity: 'partial',
    omitted: [], count: null, countComplete: false });
  for (const field of ['priceMin', 'priceMax']) {
    for (const value of [null, '0', '0.01', '0.99', '1.00', '1.01', '99.99']) {
      const criteria = { ...source.c, [field]: value };
      const valid = value === null || !value.startsWith('0');
      assert.equal(highGradeSearch(criteria), valid);
      assert.equal(reecesScope(criteria), valid);
      assert.equal(permitted({ method: 'POST', path: '/v1/authorize', body: JSON.stringify({
        apiVersion: 1, plannerRevision: 'http-1c', start: 'S'.repeat(43), challenge: 'fixture',
        criteria, dealerIds: [highGradeId] }) }, true, true), valid);
    }
  }
  const pair = filteredCase(1);
  const limited = { ...pair.c, priceMax: '1749.99' };
  const [target] = planner.plan(limited).dealers.find(d => d.dealerId === highGradeId).links;
  const mixed = pair.page.replaceAll(new URL(pair.link.url).search, new URL(target.url).search);
  assert.deepEqual(highGradePolicy(target, limited, true).classify(mixed, limited, target),
    { evidence: 'positive', fidelity: 'partial', omitted: [], count: 1, countComplete: true });
  for (const priceMax of ['-1', '1.', 'NaN', '1e2', '01', 1])
    assert.equal(highGradeSearch({ ...c, priceMax }), false);
  assert.equal(highGradeSearch({ ...c, priceMin: '100' }), false);

  const release = await loadPlanner('http-1c', read('data/dealers.runtime.json'), pin);
  const f = httpSetup({}, { now: Date.now });
  await boot(f);
  const sent = [], results = new Map(), envelopes = [];
  const gateway = reecesGateway({ planner: release, criteria: c, authority: f.port, highGrade: true,
    request(url) {
      sent.push(url);
      return new Response(response, { headers: { 'Content-Type': 'text/html' } });
    } });
  await verifyDealers(release.plan(c).dealers, c, { plannerRevision: release.revision,
    challenge: start => 'fixture-' + start, send(envelope) {
      envelopes.push(envelope);
      return gateway(envelope);
    } }, new AbortController().signal, (d, value) => results.set(d.dealerId, value));
  assert.equal(results.get(highGradeId).outcome, 'confirmed-zero');
  assert.equal(results.get(dealerId).outcome, 'unverified');
  const broad = planner.plan(source.c).dealers.find(d => d.dealerId === dealerId).links[0];
  assert.deepEqual(sent.sort(), [link.url, broad.url].sort());
  assert.equal(f.calls.length, 1);
  assert.ok(envelopes.every(e => permitted(e, true, true)));
  assert.deepEqual(envelopes.filter(e => e.body).map(e => JSON.parse(e.body).criteria.priceMax), ['99.99', '99.99', '99.99']);
});

const batmanRaw = normalizeCriteria({ title: 'Batman', issue: '130', certification: 'raw',
  gradeMode: 'exact', gradeMin: '4.5', priceMax: '99.99', includeForeign: true }).criteria;

test('094-B2 only a complete explicit Reece empty survives missing asking-price evidence', async () => {
  for (const input of [...searches, ...rawSearches, batmanRaw]) {
    for (const bounds of [{ priceMin: '75' }, { priceMax: '99.99' },
      { priceMin: '74.99', priceMax: '75.01' }, { priceMin: '75', priceMax: '75' }]) {
      const c = normalizeCriteria({ ...input, priceMax: null, ...bounds }).criteria;
      const target = criteria => planner.plan(criteria).dealers.find(d => d.dealerId === dealerId).links[0];
      const native = target(c), broad = target({ ...c, priceMin: null, priceMax: null });
      assert.notEqual(native.url, broad.url);
      const calls = [];
      const transport = reeceTransport(native, null, url => {
        calls.push(url);
        return new Response(reecePage(c), { headers: { 'Content-Type': 'text/html' } });
      });
      const args = { deadline: Date.now() + 5000, maxBytes: 8192 };
      await assert.rejects(transport({ ...args, url: broad.url }), /invalid-dispatch/);
      const response = await transport({ ...args, url: native.url });
      assert.deepEqual(calls, [broad.url]);
      const facts = classifyReece(response.body, c);
      assert.equal(facts.count, 0);
      assert.equal(facts.countComplete, true);
      assert.equal(facts.fidelity, c.certification === 'any' ? 'broadened' : 'partial');
      assert.deepEqual(facts.omitted, [...Object.keys(bounds), ...(c.certification === 'raw' ? ['certification'] : [])]);
      assert.throws(() => reeceTransport({ ...native, url: native.url + '&price_min=1' }), /invalid-route/);
    }
  }
  const zero = reecePage(batmanRaw);
  for (const page of [zero.slice(0, -1), zero.replace('130', '131'), zero.replace('did not', 'did'),
    zero.replace('price_max" value=""', 'price_max" value="99.99"'),
    zero.replace('</html>', 'Page 1 of 2</html>'), zero.replace('</html>', '<article></article></html>')])
    assert.equal(classifyReece(page, batmanRaw), null);
  const mixed = reecePage(batmanRaw, ['BATMAN #130 4.5', 'BATMAN #130 CGC 4.5',
    'BATMAN RELATED #130 4.5', 'BATMAN #130 VARIANT']);
  for (const text of ['', '$99.98', '$99.99', '$100.00', '$100.01', '$99 $125'])
    assert.equal(classifyReece(mixed.replaceAll('</article>', text + '</article>'), batmanRaw), null);
  assert.equal(classifyReece(mixed, { ...batmanRaw, priceMax: null }).fidelity, 'partial');
});

test('094-B2 price-only broadening proves an unrestricted empty and preserves the original grant', async () => {
  const c = normalizeCriteria({ ...searches[0], priceMin: '74.99', priceMax: '75.01' }).criteria;
  const target = planner.plan(c).dealers.find(d => d.dealerId === dealerId);
  const f = httpSetup({}, { now: Date.now });
  await boot(f);
  const sent = [];
  const handle = reecesGateway({ planner, criteria: c, authority: f.port, request(url) {
    sent.push(url);
    return new Response(reecePage(c), { headers: { 'Content-Type': 'text/html' } });
  } });
  const answer = await verifyDealer(target, c, { plannerRevision: planner.revision,
    challenge: start => 'fixture-' + start, send(envelope) {
      if (envelope.body) assert.deepEqual(JSON.parse(envelope.body).criteria, c);
      return handle(envelope);
    } }, new AbortController().signal);
  assert.equal(answer.outcome, 'confirmed-zero');
  assert.deepEqual(sent, [target.links[0].url.replace('74.99', '').replace('75.01', '')]);
});

// Reduced direct GET articles inside the existing reflected-form fixture.
function reeceCapture(c, articles = read('tests/reeces-' + c.issue + '.txt').toString().trim().split('\n')) {
  return reecePage(c, articles.map(() => 'placeholder'))
    .replace(/<article[\s\S]*<\/article>/, () => articles.join('\n'));
}

test('094-B2 complete direct Reece captures, price boundaries and partial fidelity', () => {
  const thor = normalizeCriteria({ title: 'thor', issue: '148' }).criteria;
  const action = normalizeCriteria(searches[0]).criteria;
  const check = (c, bounds) => classifyReece(reeceCapture(c), { ...c, ...bounds });
  for (const [c, prices] of [[thor, [450, 350, 75, 85, 50, 40]], [action, [150, 150]]]) {
    assert.equal(check(c, {}).count, prices.length);
    for (const price of new Set(prices)) {
      const below = (price - 1) + '.99', at = price + '.00', above = price + '.01';
      for (const [bounds, n] of [
        [{ priceMin: at }, prices.filter(p => p >= price).length],
        [{ priceMax: at }, prices.filter(p => p <= price).length],
        [{ priceMin: above }, prices.filter(p => p > price).length],
        [{ priceMax: below }, prices.filter(p => p < price).length],
        [{ priceMin: below, priceMax: above }, prices.filter(p => p === price).length],
        [{ priceMin: at, priceMax: at }, prices.filter(p => p === price).length],
      ]) {
        const facts = check(c, bounds);
        assert.equal(facts.count, n);
        assert.equal(facts.countComplete, true);
        assert.equal(facts.evidence, n ? 'positive' : 'empty');
        assert.deepEqual(facts.omitted, []);
      }
    }
  }
  const batmanRow = read('tests/reeces-148.txt').toString().split('\n')[2]
    .replaceAll('THOR #148 6.5', 'BATMAN #130 4.5').replaceAll('thor-148-65', 'batman-130-45')
    .replace('$75.00', '$99.99');
  const batmanPage = reeceCapture(batmanRaw, [batmanRow]);
  assert.equal(classifyReece(batmanPage, batmanRaw).count, 1);
  assert.equal(classifyReece(batmanPage.replace('$99.99', '$100.00'), batmanRaw).count, null);
  const raw = { ...thor, certification: 'raw' };
  assert.deepEqual(check(raw, { priceMax: '350' }), { evidence: 'positive', fidelity: 'partial',
    omitted: ['certification'], count: 5, countComplete: true });
  assert.equal(check(raw, { priceMax: '39.99' }).count, null);
  const certified = normalizeCriteria(searches[4]).criteria;
  assert.equal(check(certified, { priceMin: '150' }).fidelity, 'exact');
  assert.equal(check(certified, { priceMin: '150.01' }).count, 0);
  assert.equal(check({ ...certified, companies: ['CGC'] }, { priceMax: '150' }).fidelity, 'partial');
  const c = { ...action, priceMax: '149.99' }, page = reeceCapture(c);
  assert.equal(classifyReece(page.replace('$150.00', '$149.99'), c).count, 1);
  for (const bad of [page.replace('entry-price', 'shipping'), page.replace('entry-price', 'old-price'),
    page.replace('$150.00', '$149.99 $150.00'), page.replace('$150.00', '<del>$150.00</del>'),
    page.replace('$150.00', '$150'), page.replace('$150.00', ''), page.replace('2</strong>', '3</strong>'),
    page.replace('data-product-id="67982"', 'data-product-id="0"'), page.replace('product/action', 'product/other'),
    page.replace('</html>', 'Page 1 of 2</html>'), page.replace('</article>', ''),
    page.replace('</article>', '<p class="entry-price"><strong>$1.00</strong></p></article>')])
    assert.equal(classifyReece(bad, c), null);
  for (const title of ['ACTION COMICS ANNUAL', 'ACTION COMICS VARIANT'])
    assert.notEqual(classifyReece(page.replaceAll('ACTION COMICS', title), c)?.count, 0);
});

const thorCases = {
  a: { issue: '148', priceMin: '49.99', priceMax: '84.99' },
  c: { issue: '999999', certification: 'raw', gradeMode: 'range', gradeMin: '4.0', gradeMax: '6.5' },
  a0: { issue: '148' },
};
for (const [id, input] of Object.entries(thorCases)) {
  test('094-B6a Dale Thor ' + id + ' preserves keywords, native link and coverage', async () => {
    const c = normalizeCriteria({ title: 'Thor', includeForeign: true, ...input }).criteria;
    const page = read('tests/dale-' + id + '.txt').toString();
    const [link] = planner.plan(c).dealers.find(d => d.dealerId === daleId).links;
    const original = link.url;
    const sent = [];
    const route = daleRoute(link, c, undefined, url => {
      sent.push(new URL(url).search);
      return new Response(page, { headers: drcHeaders });
    });
    const reply = await route.send({ url: original, deadline: Date.now() + 5000, maxBytes: 1048576 });
    assert.deepEqual(sent, [{ a: '?q=Thor+%23148&price=49.99&price_max=84.99',
      c: '?q=Thor+%23999999&label=raw&condition=4.0&condition_max=6.5', a0: '?q=Thor+%23148' }[id]]);
    assert.equal(link.url, original);
    assert.equal(route.policy.limits.search, 1);
    const facts = route.policy.classify(reply.body, c);
    const result = normalizeReece('html', facts);
    assert.equal(result.outcome, id === 'a0' ? 'exact-positive' : 'partial');
    assert.equal(result.count, id === 'a0' ? 3 : 0);
    assert.equal(result.coverageComplete, id === 'a0');
    assert.deepEqual(classifyDale(page, { ...c, title: 'thor' }), facts);
    for (const bad of [null, '', page.slice(0, -20), page.replace('value="thor #', 'value="other #'),
      page.replace('for thor #', 'for other #'), page.replace('Best match', 'Other')])
      assert.equal(classifyDale(bad, c), null);
    if (id === 'c') {
      for (const bad of [page.replace('6.5', '6.0'), page.replace('value="raw"', 'value="cgc"'),
        page.replace('no products', 'some products'), page.replace('</body>', 'Add to Cart</body>')])
        assert.equal(classifyDale(bad, c), null);
    }
  });
}

test('094-B6a Dale distinguishes recommendations from qualifying and contradictory stock', () => {
  const c = normalizeCriteria({ title: 'thor', ...thorCases.a }).criteria;
  const page = read('tests/dale-a.txt').toString();
  const unrelated = page.replaceAll('Thor #148', 'Thor #146').replaceAll('thor-148-', 'thor-146-');
  assert.equal(classifyDale(unrelated, c)?.count, 0);
  for (const [from, to] of [['49.99"', '50.00"'], ['#148</b>', '#147</b>'],
    ['Thor (1962-1996) #148', 'Other (1962-1996) #148'],
    ['<div data-intro="default">', '<div>Add to Cart</div><div data-intro="default">'],
    ['</article></article>', '</article>'],
    ['</body>', '1 book</body>'], ['Vintage comic', 'Comics matching &quot;thor #148&quot;: 2 books'],
    ['right now.', 'right now. in stock right now.']]) {
    assert.ok(page.includes(from), from);
    assert.equal(classifyDale(page.replaceAll(from, to), c), null, from);
  }
});

import { failureRecord } from '../gateway/failures.mjs';
import { dispatch as dispatchObservation } from '../gateway/dispatch.mjs';

test('094-B6e private rejection vocabulary on authentic Thor variations', () => {
  for (const [id, changes] of Object.entries({
    c: [['</html>', '', 'termination'], ['value="thor #', 'value="private', 'form-query'],
      ['for thor #', 'for private', 'title-query'], ['value="raw"', 'value="other"', 'certification'],
      ['value="4.0" selected', 'value="other" selected', 'grade-min'],
      ['value="6.5" selected', 'value="other" selected', 'grade-max'],
      ['</body>', 'page=2</body>', 'pagination'], ['</body>', 'Add to Cart</body>', 'empty-conflict']],
    a: [['49.99"', '50.00"', 'price-min'], ['84.99"', '84.98"', 'price-max'],
      ['#148</b>', '#147</b>', 'notice-identity'], ['right now.', 'right now!', 'notice-format'],
      ['1962-1996', '1996-1962', 'series-years'],
      ['right now.', 'right now. in stock right now.', 'notice-multiple'],
      ['<div data-intro="default">', '<aside>Ad</aside><div>', 'articles'],
      ['<div data-intro="default">', '<div role="complementary">', 'notice-context'],
      ['</body>', '1 book</body>', 'stock-conflict']],
  })) {
    const c = normalizeCriteria({ title: 'Thor', includeForeign: true, ...thorCases[id] }).criteria;
    const page = read('tests/dale-' + id + '.txt').toString();
    for (const [from, to, reason] of changes) {
      const observation = {};
      assert.equal(classifyDale(page.replaceAll(from, to), c, null, observation), null, from);
      assert.deepEqual(observation, { reason }, from);
      assert.equal(failureRecord(daleId, 1, observation)[6], reason);
    }
  }
});

test('094-B6e bounded private SQLite writes survive restart and v1 wake', async t => {
  const db = database(t);
  const store = sqliteStore(db, sqlProfile, true);
  const f = httpSetup({}, { store, now: Date.now });
  await boot(f);
  const event = { reason: 'sort', status: 200, size: 42, extra: 'PRIVATE' };
  const start = Date.now();
  store.recordFailure(dealerId, start, event);
  store.recordFailure(daleId, start, { reason: 'PRIVATE' });
  assert.equal(db.exec("SELECT name FROM sqlite_master WHERE name='last_verification_failure'").length, 0);
  store.recordFailure(daleId, start, event);
  const before = db.writes;
  const restart = sqliteStore(db, sqlProfile);
  for (const delta of [-1, 0, 59999, 60000, 3599999]) restart.recordFailure(daleId, start + delta, event);
  assert.equal(db.writes, before);
  restart.recordFailure(daleId, start + 3600000, event);
  for (const delta of [59999, 60000, 60001])
    restart.recordFailure(daleId, start + 3600000 + delta, { reason: 'termination', status: 'PRIVATE', size: -1 });
  assert.equal(db.writes, before + 2);
  const rows = db.exec('SELECT * FROM last_verification_failure');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].observed_ms, start + 3660000);
  assert.equal(rows[0].status, null);
  assert.equal(rows[0].body_bytes, null);
  assert.doesNotMatch(JSON.stringify(rows), /PRIVATE/);
  assert.equal((await httpSetup({}, { store: restart, now: Date.now }).service.status(daleId)).dealerUsed, 0);
});

test('094-B6e transport, normalization and thrown errors stay private', async () => {
  const { c, link } = daleCase(3);
  for (const [reason, body, headers, classify] of [
    ['content-encoding', 'x', { 'content-encoding': 'gzip' }],
    ['length', 'x', { 'content-length': '9' }], ['utf8', Uint8Array.of(255)],
    ['result', 'x', {}, () => ({})], ['internal', 'x', {}, () => { throw Error('PRIVATE'); }],
  ]) {
    const route = daleRoute(link, c, undefined, () => new Response(body,
      { headers: { 'content-type': 'text/html', ...headers } }));
    const ports = { now: Date.now, available: () => true, current: () => true,
      budget: { reserve: () => true }, sendOnce: route.send };
    const run = dispatchObservation({ ...route.policy, ...(classify && { classify }) }, link, c,
      { method: 'html' }, ports, Date.now() + 5000);
    if (['utf8', 'internal'].includes(reason)) await assert.rejects(run);
    else assert.equal((await run).outcome, 'unverified');
    assert.equal(ports.observation.reason, reason);
    assert.doesNotMatch(JSON.stringify(ports.observation), /PRIVATE/);
  }
});

test('094-B6g unrelated shelf variants never count or change filtered evidence', () => {
  // Synthetic title and matching image changes on real shelves. No live C shelf was captured.
  const thor = read('tests/dale-a.txt').toString();
  const c = normalizeCriteria({ title: 'Thor', includeForeign: true, ...thorCases.a }).criteria;
  const batman = daleCase(12);
  const marker = '<div data-intro="default">';
  const filtered = read('tests/dale-c.txt').toString().split(marker)[0] + marker +
    thor.split(marker)[1].replace('#148</b>', '#999999</b>');
  const raw = normalizeCriteria({ title: 'Thor', includeForeign: true, ...thorCases.c }).criteria;
  const newsstand = daleCase(8).page.match(/Batman #323 (\(Newsstand\))/)[1];
  for (const suffix of [newsstand, 'Variant', 'Variant Cover A', '(Cover B)', 'Direct Edition',
    '(Second Printing)', 'Limited Edition', '2nd Printing']) {
    const page = thor.replaceAll('Thor #147', 'Thor #147 ' + suffix);
    assert.deepEqual(classifyDale(page, c), { evidence: 'empty', count: 0, countComplete: true,
      fidelity: 'partial', omitted: [] }, suffix);
    assert.deepEqual(classifyDale(filtered.replaceAll('Thor #147', 'Thor #147 ' + suffix), raw),
      { evidence: 'empty', count: 0, countComplete: true, fidelity: 'partial', omitted: [] });
    assert.equal(classifyDale(batman.page.replaceAll('Batman #131', 'Batman #131 ' + suffix), batman.c)?.count, 0);
  }
});

test('094-B6k synthetic Thor #999999 notice needs no recommendation or filter controls', () => {
  const c = normalizeCriteria({ title: 'Thor', includeForeign: true, ...thorCases.c }).criteria;
  const generic = read('tests/dale-c.txt').toString();
  const thor = read('tests/dale-a.txt').toString();
  const marker = '<div data-intro="default">';
  const page = generic.split(marker)[0] + marker + thor.split(marker)[1].replace('#148</b>', '#999999</b>');
  const odd = page.replaceAll('Thor #147', 'Thor #999999 Mystery Edition X');
  assert.equal(classifyDale(odd, c)?.count, 0);
  const bare = page.slice(0, page.lastIndexOf('<article')) + '</article></body></html>';
  assert.equal(classifyDale(bare, c)?.count, 0);
  const omit = html => html.replace(/<select[^>]*>[^]*?<\/select>/g, block => block.includes('Best match') ? block : '');
  assert.equal(classifyDale(omit(bare), c)?.count, 0);
  assert.equal(classifyDale(bare.replace('Thor (1962-1996)', 'THOR (1962)'), c)?.count, 0);
  assert.equal(classifyDale(bare.replace('#999999</b>', '#0999999</b>'), c), null);
  assert.equal(classifyDale(bare.replace('right now.', 'right now. in stock right now.'), c), null);
  assert.equal(classifyDale(omit(generic), c), null);
  const defaults = html => html.replaceAll(' selected=""', '');
  assert.equal(classifyDale(defaults(bare), c)?.count, 0);
  assert.equal(classifyDale(defaults(generic), c), null);
  const shelf = page.slice(page.lastIndexOf('<article'), page.lastIndexOf('</article>'));
  const different = shelf.replace(/<h4>[^]*?<\/h4>/, '<h4>Other comics in stock</h4>')
    .replace(/<div data-height="sml">[^]*?<\/article>/, '<aside>More</aside></article>');
  assert.notEqual(shelf, different);
  assert.equal(classifyDale(page.replace(shelf, different), c)?.count, 0);
  assert.equal(classifyDale(generic.replace('</article>', different + '</article>'), c)?.count, 0);
  assert.equal(classifyDale(bare.replace('value="6.5" selected', 'value="6.0" selected'), c), null);
  assert.equal(classifyDale(bare.replace('</article>', '/itm/123</article>'), c), null);
  assert.equal(classifyDale(bare.replace('</article>', generic.split(marker)[1]), c), null);
});

test('094-B6k shelf changes leave primary zero intact without private failures', () => {
  const c = normalizeCriteria({ title: 'Thor', includeForeign: true, ...thorCases.a }).criteria;
  const thor = read('tests/dale-a.txt').toString();
  for (const [from, to] of [
    ['1962-1996) in stock', '1962) in stock'],
    ['Price from" value="49.99"', 'Price from" value=""'],
    ['data-height="sml"', 'data-height="other"'],
    ['Add to Cart', 'Sold'], ['18940', '18915'],
    ['Thor #148', 'Thor #148 Variant'], ['Thor #148', 'Other #148'],
    ['VF- (7.5)', 'private'], ['149.99', 'private'],
    ['<img alt="Thor', '<img alt="private'],
    ['thor-148-vf-7-5', 'BAD'], ['$149.99', '$49.99'],
    ['Thor #147', 'Thor #147A'], ['Thor #147', 'Thor #147/148'], ['Thor #148', 'Thor #148 (Newsstand)'],
    ['$119.99', '$84.99'], ['$149.99', '$74.99</div><div>$149.99'],
    ['</article></article>', '<div>more</div></article></article>'],
  ]) {
    assert.ok(thor.includes(from), from);
    const observation = {};
    assert.equal(classifyDale(thor.replaceAll(from, to), c, null, observation)?.count, 0, from);
    assert.deepEqual(observation, {});
  }
});

test('094-B6n primary paragraph survives presentation and separate merchandising changes', () => {
  const c = normalizeCriteria({ title: 'Thor', ...thorCases.a }).criteria;
  const page = read('tests/dale-a.txt').toString();
  const start = page.indexOf('<div data-intro=');
  const shelf = page.indexOf('<article', start);
  const paragraph = page.slice(start, shelf).match(/<p>.*?<\/p>/)[0];
  const prefix = page.slice(0, start), tail = page.slice(page.lastIndexOf('</article>'));
  const cases = {
    paragraph, layout: '<div role="status">' + paragraph + '</div>', trailing: paragraph + '<div>Check back later</div>',
    attributes: '<div data-intro="new">' + paragraph + '</div><div data-intro="extra"></div>',
    spaces: paragraph.replace('<p><b>', '<p lang="en"> \n <b dir="ltr"> ').replace(' #148', '  #148 ')
      .replace('in stock', 'in\n stock').replace('</p>', ' </p>'),
    heading: paragraph + '<article><h2>More</h2><a href="/itm/1">Thor #148 Mystery X</a></article>\n',
    nested: paragraph + '<aside><article>page=2 Add to Cart</article></aside><footer>More</footer>',
    quantity: paragraph + '<article>1 book</article><article>2 books</article>',
    single: paragraph.replace('1962-1996', '1962').replace('Thor', 'THOR'),
  };
  const failures = [];
  for (const [name, body] of Object.entries(cases)) {
    const observation = {};
    if (classifyDale(prefix + body + tail, c, null, observation)?.count !== 0)
      failures.push([name, observation.reason]);
  }
  assert.deepEqual(failures, []);
});

test('094-B6n reject incidental, conflicting and incomplete primary notices', () => {
  const c = normalizeCriteria({ title: 'Thor', ...thorCases.a }).criteria;
  const page = read('tests/dale-a.txt').toString();
  const prefix = page.slice(0, page.indexOf('<div data-intro='));
  const tail = page.slice(page.lastIndexOf('</article>'));
  const p = page.slice(prefix.length).match(/<p>.*?<\/p>/)[0];
  for (const body of ['<article>' + p + '</article>', '<aside>' + p + '</aside>',
    '<script>' + p + '</script>', '<!--' + p + '-->', '<p>Advertisement</p>' + p,
    '<div class="advertisement">' + p + '</div>', p.replace('<p>', '<p hidden>'),
    '<div role="complementary">' + p + '</div>', p.replace('</p>', ''), p.replace('Thor', 'Other'),
    p.replace('#148', '#147'), p + p.replace('#148', '#147'), p + '<div>1 book</div>',
    p + '<article>More</article>Add to Cart', p + '<article>unfinished'])
    assert.equal(classifyDale(prefix + body + tail, c), null, body);
});
