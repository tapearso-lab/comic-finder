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
