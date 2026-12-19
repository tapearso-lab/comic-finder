// #087B-3C-1 / D12. Offline fixtures only. No provider, credentials, real sleeps or dealer traffic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { digest } from '../gateway/contracts.mjs';
import { memoryStore } from '../gateway/transactions.mjs';
import { createAdmission } from '../gateway/admission.mjs';

const client = { clientId: 'A'.repeat(43), environment: 'dev' };
const other = { ...client, clientId: 'B'.repeat(43) };
const limits = { windowMs: 60000, clientStarts: 10, globalStarts: 20, clientOpen: 5,
  globalOpen: 10, maxRows: 50, cleanupBatch: 2, replayMs: 90000, validationMs: 5000 };
const protect = (purpose, value) => digest(JSON.stringify(['fixture', purpose, value]));
const unavailable = { reason: 'unavailable' };
const denied = { reason: 'denied' };
const limited = { reason: 'rate-limited' };
const challenge = 'synthetic-private-challenge';

function setup(configuration = {}, overrides = {}) {
  let time = 1000, next = 0;
  const purposes = [], calls = [], timers = new Set();
  const store = overrides.store ?? memoryStore();
  const options = {
    store, now: () => time, limits: { ...limits, ...configuration }, protect,
    randomBytes(purpose) {
      purposes.push(purpose);
      return Uint8Array.from({ length: 32 }, (_, i) => i + next + 1 + (i === 31 ? ++next : 0));
    },
    schedule(callback, ms) {
      const timer = { callback, ms };
      timers.add(timer);
      return () => timers.delete(timer);
    },
    validate: input => { calls.push(input); return { valid: true }; },
    ...overrides,
  };
  const api = createAdmission(options);
  return { ...api, store, options, calls, purposes, timers, clock: value => { time = value; },
    rows: async () => (await store.transact(tx => [...tx.entries()].filter(([k]) => k !== 'control'))).value,
    async start(context = client) {
      const result = await api.issueStart(context);
      assert.match(result.start, /^[a-zA-Z0-9_-]{43}$/);
      return result.start;
    },
    check: (start, token = challenge, context = client) => api.checkChallenge({ ...context, start, challenge: token }),
  };
}

test('TX1 atomic commit, detached state and rollback after partial writes', async () => {
  const store = memoryStore();
  const input = { count: 1 };
  const first = await store.transact(tx => { tx.set('a', input); return tx.get('a'); });
  assert.deepEqual(first, { status: 'committed', value: input });
  first.value.count++;
  input.count++;
  assert.equal((await store.transact(tx => {
    tx.get('a').count++;
    tx.set('b', 4);
    throw new Error('private');
  })).status, 'aborted');
  assert.deepEqual((await store.transact(tx => [...tx.entries()])).value, [['a', { count: 1 }]]);
  assert.equal((await store.transact(async tx => { tx.delete('a'); })).status, 'aborted');
  assert.equal((await store.transact(tx => tx.get('a'))).value.count, 1);
});

test('TX2 FIFO serializes competing increments and one transition winner', async () => {
  const store = memoryStore();
  const results = await Promise.all(Array.from({ length: 20 }, (_, index) => store.transact(tx => {
    const count = tx.get('counter') ?? 0;
    tx.set('counter', count + 1);
    if (!tx.get('claimed')) tx.set('claimed', index + 1);
    return [count, tx.get('claimed')];
  })));
  assert.deepEqual(results.map(r => r.value), results.map((_, i) => [i, 1]));
});

test('TX3 unavailable, precommit abort and lost acknowledgement never retry', async () => {
  for (const fault of ['unavailable', 'aborted', 'uncertain']) {
    let mode = fault, calls = 0;
    const store = memoryStore({ fault: () => mode });
    const result = await store.transact(tx => { calls++; tx.set('key', true); return 'private'; });
    assert.deepEqual(result, { status: fault });
    assert.equal(calls, fault === 'unavailable' ? 0 : 1);
    mode = null;
    assert.equal((await store.transact(tx => tx.get('key'))).value, fault === 'uncertain' ? true : undefined);
  }
});

test('CFG1 no admission defaults or unsafe limits', () => {
  const { options } = setup();
  for (const name of Object.keys(limits)) {
    for (const value of [undefined, null, 0, -1, 1.5, '1', Infinity])
      assert.throws(() => createAdmission({ ...options, limits: { ...limits, [name]: value } }));
  }
  for (const name of ['store', 'protect', 'validate', 'now', 'limits'])
    assert.throws(() => createAdmission({ ...options, [name]: undefined }));
  assert.throws(() => setup({ replayMs: 29999 }));
  assert.doesNotThrow(() => setup({ replayMs: 30000 }));
  assert.doesNotThrow(() => setup({ replayMs: 30001 }));
});

test('START1 inspection does not allocate, one success preserves ingress deadline', async () => {
  const f = setup();
  for (let i = 0; i < 3; i++) assert.deepEqual(await f.inspect(), { suspended: false });
  assert.deepEqual(await f.rows(), []);
  const start = await f.start();
  f.clock(2000);
  assert.deepEqual(await f.check(start), { validated: true, deadline: 31000 });
  assert.deepEqual(await f.check(start, 'another'), denied);
  assert.equal(f.calls.length, 1);
  assert.deepEqual([...new Set(f.purposes)], ['start', 'claim']);
  assert.equal(f.timers.size, 0);
});

test('START2 wrong client, environment, unknown and malformed start cannot consume', async () => {
  const f = setup();
  const start = await f.start();
  for (const context of [other, { ...client, environment: 'test' }])
    assert.deepEqual(await f.check(start, challenge, context), denied);
  for (const bad of ['', {}, 'x'.repeat(42), 'x'.repeat(43), 'x'.repeat(44)])
    assert.deepEqual(await f.check(bad), denied);
  for (const bad of [{ ...client, clientId: '192.0.2.1' }, { ...client, environment: 'invalid/id' }])
    assert.deepEqual(await f.issueStart(bad), denied);
  assert.equal(f.calls.length, 0);
  assert.equal((await f.check(start)).validated, true);
});

for (const elapsed of [29999, 30000, 30001]) test('START3 age ' + elapsed, async () => {
  const f = setup();
  const start = await f.start();
  f.clock(1000 + elapsed);
  assert.deepEqual(await f.check(start), elapsed < 30000 ? { validated: true, deadline: 31000 } : denied);
  assert.equal(f.calls.length, elapsed < 30000 ? 1 : 0);
});

test('START4 simultaneous consumption with distinct challenges has one winner', async () => {
  const f = setup();
  const start = await f.start();
  const outcomes = await Promise.all(['one', 'two', 'three'].map(t => f.check(start, t)));
  assert.equal(outcomes.filter(x => x.validated).length, 1);
  assert.equal(outcomes.filter(x => x.reason === 'denied').length, 2);
  assert.equal(f.calls.length, 1);
});

test('TIME1 invalid time, rollback and recovery cannot revive an earlier start', async () => {
  for (const value of [NaN, -1, 0.5, Infinity, null, '1000', Number.MAX_SAFE_INTEGER, 999]) {
    const f = setup();
    const start = await f.start();
    f.clock(value);
    assert.deepEqual(await f.check(start), unavailable);
    f.clock(1001);
    assert.deepEqual(await f.check(start), denied);
    assert.equal(f.calls.length, 0);
  }
  assert.deepEqual(await setup({}, { now() { throw Error('private'); } }).issueStart(client), unavailable);
});

test('TIME2 queue delay never shifts initial deadline', async () => {
  const gate = Promise.withResolvers();
  const f = setup({}, { protect: async (...args) => { await gate.promise; return protect(...args); } });
  const pending = f.issueStart(client);
  f.clock(31000);
  gate.resolve();
  assert.deepEqual(await pending, denied);
  assert.deepEqual(await f.rows(), []);
});

test('RNG1 entropy, fingerprint failures and exact byte length fail closed', async () => {
  for (const randomBytes of [() => null, () => 'private', () => new Uint8Array(32),
    () => new Uint8Array(31).fill(1), () => new Uint8Array(33).fill(1), () => { throw Error('private'); }]) {
    const f = setup({}, { randomBytes });
    assert.deepEqual(await f.issueStart(client), unavailable);
    assert.deepEqual(await f.rows(), []);
  }
  assert.deepEqual(await setup({}, { protect: () => 'private' }).issueStart(client), unavailable);
});

test('RNG2 collision fails without overwriting or automatic replacement', async () => {
  let draws = 0;
  const f = setup({}, { randomBytes: () => { draws++; return Uint8Array.from({ length: 32 }, (_, i) => i); } });
  const start = await f.start();
  assert.deepEqual(await f.issueStart(other), unavailable);
  assert.equal(draws, 2);
  assert.equal((await f.rows()).length, 1);
  assert.equal((await f.check(start)).validated, true);
  f.clock(100000);
  await f.cleanup();
  assert.notEqual(await f.start(), start);
  assert.deepEqual(await f.check(start, 'next'), denied);
});

for (const key of ['clientStarts', 'globalStarts', 'clientOpen', 'globalOpen', 'maxRows']) {
  test('ADMIT1 last slot, abandonment and recovery — ' + key, async () => {
    const f = setup({ [key]: key === 'maxRows' ? 4 : 2 });
    const first = await f.start();
    const context = key.startsWith('global') ? other : client;
    const results = await Promise.all([f.issueStart(context), f.issueStart(context)]);
    assert.equal(results.filter(x => x.start).length, 1);
    assert.equal(results.filter(x => x.reason === limited.reason).length, 1);
    assert.deepEqual(await f.issueStart(context), limited);
    if (key === 'maxRows') {
      // Fill both reserved slots so physical exhaustion persists past logical start expiry.
      assert.equal((await f.check(first, 'first')).validated, true);
      assert.equal((await f.check(results.find(x => x.start).start, 'second')).validated, true);
      assert.equal((await f.rows()).length, 4);
    }
    if (key.startsWith('client')) await f.start(other);
    f.clock(key.endsWith('Open') ? 30999 : 60999);
    assert.deepEqual(await f.issueStart(context), limited);
    f.clock(key.endsWith('Open') ? 31000 : 61000);
    if (key === 'maxRows') await f.cleanup();
    await f.start(context);
  });
}

test('ADMIT2 overload retains claim headroom and allows suspension and bounded cleanup', async () => {
  const f = setup({ maxRows: 4, cleanupBatch: 1 });
  const starts = [await f.start(), await f.start()];
  assert.deepEqual(await f.issueStart(other), limited);
  for (const start of starts) assert.equal((await f.check(start, start)).validated, true);
  assert.equal((await f.rows()).length, 4);
  assert.deepEqual(await f.suspend(true), { suspended: true });
  assert.deepEqual(await f.issueStart(client), { reason: 'suspended' });
  f.clock(61000);
  assert.deepEqual(await f.cleanup(), { removed: 1 });
  assert.equal((await f.rows()).length, 3);
  assert.deepEqual(await f.cleanup(), { removed: 1 });
  assert.deepEqual(await f.cleanup(), { removed: 0 });
  assert.equal((await f.rows()).length, 2);
  assert.deepEqual(await f.inspect(), { suspended: true });
  await f.suspend(false);
  await f.start();
});

test('ADMIT3 spending frees open capacity but never refunds the admission window', async () => {
  const f = setup({ clientOpen: 1, clientStarts: 2 });
  await f.check(await f.start());
  await f.check(await f.start(), 'other');
  assert.deepEqual(await f.issueStart(client), limited);
});

test('ADMIT4 admission faults, acknowledgement loss and cleanup rollback are conservative', async () => {
  for (const fault of ['unavailable', 'aborted', 'uncertain']) {
    let mode = fault;
    const f = setup({ globalStarts: 1 }, { store: memoryStore({ fault: () => mode }) });
    assert.deepEqual(await f.issueStart(client), unavailable);
    mode = null;
    if (fault === 'uncertain') assert.deepEqual(await f.issueStart(client), limited);
    else await f.start();
    f.clock(61000);
    mode = fault;
    assert.deepEqual(await f.cleanup(), unavailable);
    mode = null;
    assert.equal((await f.rows()).length, fault === 'uncertain' ? 0 : 1);
    await f.cleanup();
    await f.start();
  }
});

test('CLAIM1 simultaneous same token across clients and environments, pending validation and cleanup', async () => {
  const entered = Promise.withResolvers(), release = Promise.withResolvers();
  let calls = 0;
  const f = setup({}, { validate() { calls++; entered.resolve(); return release.promise; } });
  const elsewhere = { ...other, environment: 'test' };
  const first = await f.start(), second = await f.start(elsewhere);
  const pending = f.check(first);
  await entered.promise;
  const peer = createAdmission(f.options);
  const [, duplicate] = await Promise.all([peer.cleanup(), peer.checkChallenge({ ...elsewhere, start: second, challenge })]);
  assert.deepEqual(duplicate, denied);
  assert.deepEqual(await f.check(first, 'different'), denied);
  release.resolve({ valid: true });
  assert.equal((await pending).validated, true);
  assert.deepEqual(await f.check(second, challenge, elsewhere), denied);
  assert.equal(calls, 1);
});

test('CLAIM2 reject malformed tokens before spending a start', async () => {
  for (const n of [2047, 2048, 2049]) {
    const f = setup();
    const start = await f.start();
    for (const token of ['', 'has space', null, 1, ['private']]) assert.deepEqual(await f.check(start, token), denied);
    const result = await f.check(start, 't'.repeat(n));
    assert.equal(f.calls.length, n <= 2048 ? 1 : 0);
    if (n > 2048) assert.deepEqual(result, denied);
    else assert.equal(result.validated, true);
  }
});

test('CLAIM3 explicit denial, malformed or uncertain responses burn both claims', async () => {
  for (const response of [{ valid: false }, true, null, { valid: 1 }, { valid: true, reason: 'private' },
    { valid: true, extra: false }, { reason: 'private' }, new Error('private')]) {
    let calls = 0;
    const f = setup({}, { validate() { calls++; if (response instanceof Error) throw response; return response; } });
    const start = await f.start();
    assert.deepEqual(await f.check(start), response?.valid === false ? denied : unavailable);
    assert.deepEqual(await f.check(start, 'new'), denied);
    assert.deepEqual(await f.check(await f.start()), denied);
    assert.equal(calls, 1);
  }
});

test('CLAIM4 deterministic timeout aborts once and ignores late completion', async () => {
  const entered = Promise.withResolvers(), release = Promise.withResolvers();
  const f = setup({}, { validate({ signal }) { entered.resolve(signal); return release.promise; } });
  const pending = f.check(await f.start());
  const signal = await entered.promise;
  const [timer] = f.timers;
  assert.equal(timer.ms, 5000);
  timer.callback();
  assert.deepEqual(await pending, unavailable);
  assert.equal(signal.aborted, true);
  release.resolve({ valid: true });
  assert.deepEqual(await f.check(await f.start()), denied);
  assert.equal(f.timers.size, 0);
});

for (const elapsed of [89999, 90000, 90001]) test('CLAIM5 replay horizon ' + elapsed, async () => {
  const f = setup();
  await f.check(await f.start());
  f.clock(31000);
  assert.deepEqual(await f.check(await f.start()), denied);
  f.clock(1000 + elapsed);
  await f.cleanup();
  const result = await f.check(await f.start());
  if (elapsed < 90000) assert.deepEqual(result, denied);
  else assert.equal(result.validated, true);
});

test('CLAIM6 stale completion cannot finalize a new claim after cleanup', async () => {
  const entered = Promise.withResolvers(), release = Promise.withResolvers();
  let calls = 0;
  const f = setup({}, { validate() {
    if (++calls === 1) { entered.resolve(); return release.promise; }
    return { valid: true };
  } });
  const old = f.check(await f.start());
  await entered.promise;
  f.clock(91000);
  await f.cleanup();
  assert.equal((await f.check(await f.start())).validated, true);
  release.resolve({ valid: true });
  assert.deepEqual(await old, unavailable);
  assert.deepEqual(await f.check(await f.start()), denied);
});

test('CLAIM7 interrupted claim or finalization never retries or independently validates twice', async () => {
  for (const phase of ['claim', 'finalize']) {
    let fail = false, calls = 0;
    const f = setup({}, {
      store: memoryStore({ fault: () => fail ? 'uncertain' : null }),
      validate() { calls++; fail = true; return { valid: true }; },
    });
    const start = await f.start();
    fail = phase === 'claim';
    assert.deepEqual(await f.check(start), unavailable);
    fail = false;
    assert.deepEqual(await f.check(start, 'other'), denied);
    assert.deepEqual(await f.check(await f.start()), denied);
    assert.equal(calls, phase === 'claim' ? 0 : 1);
  }
});

test('CLAIM8 expiry, validator deadline and suspension during validation', async () => {
  for (const elapsed of [4999, 5000, 5001, 30000, 'pause']) {
    const f = setup({}, { async validate() {
      if (elapsed === 'pause') await f.suspend(true);
      else f.clock(1000 + elapsed);
      return { valid: true };
    } });
    const result = await f.check(await f.start());
    if (elapsed === 4999) assert.equal(result.validated, true);
    else assert.ok(result.reason);
    await f.suspend(false);
    assert.deepEqual(await f.check(await f.start()), denied);
  }
});

test('PRIV1 only protected state and bounded failure codes survive', async () => {
  const f = setup({}, { validate() { throw Error(challenge); } });
  const start = await f.start();
  const failure = await f.check(start);
  const state = await f.store.transact(tx => [...tx.entries()]);
  const serialized = JSON.stringify([state, failure]);
  for (const raw of [client.clientId, start, challenge, 'https://', 'criteria', '192.0.2.1'])
    assert.equal(serialized.includes(raw), false);
  assert.deepEqual(failure, unavailable);
});

test('ADMIT5 abandoned claim reservation released only at the logical deadline', async () => {
  const f = setup({ maxRows: 3 });
  await f.start();
  f.clock(30999);
  assert.deepEqual(await f.issueStart(client), limited);
  f.clock(31000);
  await f.start();
  assert.equal((await f.rows()).length, 2);
});

test('TIME3 rollback observed at ingress cannot disappear before transaction time', async () => {
  let rollback = false;
  const f = setup({}, { now() {
    if (rollback) { rollback = false; return 999; }
    return 1000;
  } });
  const start = await f.start();
  rollback = true;
  assert.deepEqual(await f.check(start), unavailable);
  assert.equal(f.calls.length, 0);
  assert.deepEqual(await f.check(start), denied);
});

test('TIME4 expiry during store outage followed by clock rollback must not revive a start', async () => {
  let offline = false;
  const f = setup({}, { store: memoryStore({ fault: () => offline ? 'unavailable' : null }) });
  const start = await f.start();
  offline = true;
  f.clock(31000);
  assert.deepEqual(await f.check(start), unavailable);
  offline = false;
  f.clock(2000);
  assert.deepEqual(await f.check(start), unavailable);
  assert.equal(f.calls.length, 0);
  f.clock(31000);
  assert.deepEqual(await f.check(start), denied);
});

test('ADMIT6 inconsistent retained accounting blocks new allocations', async () => {
  const f = setup();
  await f.start();
  await f.store.transact(tx => {
    const [key, row] = [...tx.entries()].find(([, value]) => value.kind === 'start');
    tx.set(key, { ...row, windowEnd: NaN });
  });
  assert.deepEqual(await f.issueStart(client), unavailable);
});

test('CLAIM9 contradictory hidden fields and accessor replies cannot validate', async () => {
  for (const response of [Object.defineProperty({ valid: true }, 'reason', { value: 'denied' }),
    { get valid() { return true; } }, Object.assign(Object.create({ denied: true }), { valid: true })]) {
    const f = setup({}, { validate: () => response });
    assert.deepEqual(await f.check(await f.start()), unavailable);
    assert.deepEqual(await f.check(await f.start()), denied);
  }
});

test('TX4 reject declared async transactions before any side effects', async () => {
  const store = memoryStore();
  let invoked = false;
  const result = await store.transact(async () => { invoked = true; });
  assert.equal(result.status, 'aborted');
  assert.equal(invoked, false);
  assert.equal((await store.transact(() => Promise.resolve('bad'))).status, 'aborted');
});

test('CLAIM10 unavailable timeout scheduling must not call validator', async () => {
  for (const schedule of [() => { throw Error('private'); }, () => null]) {
    const f = setup({}, { schedule });
    assert.deepEqual(await f.check(await f.start()), unavailable);
    assert.equal(f.calls.length, 0);
    assert.deepEqual(await f.check(await f.start()), denied);
  }
});

test('CLAIM11 interrupted final disposition leaves pending claim spent until horizon', async () => {
  for (const fault of ['unavailable', 'aborted']) {
    let mode = null, calls = 0;
    const f = setup({}, {
      store: memoryStore({ fault: () => mode }),
      validate() { calls++; mode = fault; return { valid: true }; },
    });
    const start = await f.start();
    assert.deepEqual(await f.check(start), unavailable);
    mode = null;
    f.clock(90999);
    await f.cleanup();
    const rows = await f.rows();
    assert.equal(rows.length, 1);
    assert.equal(rows[0][1].state, 'pending');
    assert.deepEqual(await f.check(await f.start()), denied);
    assert.equal(calls, 1);
    f.clock(91000);
    assert.deepEqual(await f.cleanup(), { removed: 1 });
  }
});

test('CLAIM12 expired and failed dispositions survive cleanup beside open starts', async () => {
  const f = setup({}, { validate: () => ({ valid: false }) });
  assert.deepEqual(await f.check(await f.start()), denied);
  f.clock(61000);
  const live = await f.start();
  const [cleanup, result] = await Promise.all([f.cleanup(), f.check(live)]);
  assert.deepEqual(cleanup, { removed: 1 });
  assert.deepEqual(result, denied);
  const claims = (await f.rows()).filter(([, row]) => row.kind === 'claim');
  assert.equal(claims.length, 1);
  assert.equal(claims[0][1].state, 'failed');
});

test('ADMIT7 outage while claiming and administrative holds never invoke validation', async () => {
  let offline = false;
  const f = setup({}, { store: memoryStore({ fault: () => offline ? 'unavailable' : null }) });
  const start = await f.start();
  offline = true;
  assert.deepEqual(await f.check(start), unavailable);
  assert.deepEqual(await f.inspect(), unavailable);
  offline = false;
  assert.deepEqual(await f.suspend('false'), denied);
  await f.suspend(true);
  assert.deepEqual(await f.check(start), { reason: 'suspended' });
  await f.suspend(false);
  assert.deepEqual(await f.check(start), denied);
  assert.equal(f.calls.length, 0);
});

test('RNG3 secure default uses fresh Web Crypto draws for distinct purposes', async t => {
  const draws = t.mock.method(crypto, 'getRandomValues', bytes => bytes.fill(17));
  const f = setup({}, { randomBytes: undefined });
  const start = await f.start();
  await f.check(start);
  assert.equal(draws.mock.callCount(), 2);
  const claim = (await f.rows()).find(([, row]) => row.kind === 'claim')[1];
  assert.match(claim.owner, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(start, claim.owner);
});

test('START5 shared instance protects a start across repeated inspections', async () => {
  const f = setup();
  const start = await f.start();
  const peer = createAdmission(f.options);
  const before = await f.rows();
  for (let i = 0; i < 3; i++) assert.equal((await peer.inspect()).suspended, false);
  assert.deepEqual(await f.rows(), before);
  const results = await Promise.all([f.check(start), peer.checkChallenge({ ...client, start, challenge: 'different' })]);
  assert.equal(results.filter(r => r.validated).length, 1);
  assert.equal(f.calls.length, 1);
});

test('PRIV2 environment and client context are protected even when mislabelled', async () => {
  const f = setup();
  const context = { ...client, environment: '192.0.2.1' };
  const result = await f.issueStart(context);
  if (result.start) assert.deepEqual(await f.check(result.start, challenge, client), denied);
  assert.equal(JSON.stringify(await f.rows()).includes(context.environment), false);
});

test('CLEAN1 cleanup deletes below, at or above batch size and leaves live replay records', async () => {
  for (const count of [1, 2, 3]) {
    const f = setup();
    for (let n = 0; n < count; n++) await f.check(await f.start(), 't' + n);
    f.clock(61000);
    assert.deepEqual(await f.cleanup(), { removed: Math.min(count, 2) });
    assert.equal((await f.rows()).filter(([, r]) => r.kind === 'claim').length, count);
    assert.deepEqual(await f.cleanup(), { removed: Math.max(count - 2, 0) });
    f.clock(91001);
    assert.deepEqual(await f.cleanup(), { removed: Math.min(count, 2) });
  }
});

test('TIME5 admission windows expire logically without cleanup', async () => {
  for (const elapsed of [59999, 60000, 60001]) {
    const f = setup({ globalStarts: 1 });
    await f.start();
    f.clock(1000 + elapsed);
    const result = await f.issueStart(client);
    assert.equal(Boolean(result.start), elapsed >= 60000);
  }
});

test('RNG4 broken claim entropy never invokes the validator or commits a partial spend', async () => {
  const f = setup({}, { randomBytes: purpose => purpose === 'start' ? new Uint8Array(32).fill(27) : null });
  const start = await f.start();
  assert.deepEqual(await f.check(start), unavailable);
  const rows = await f.rows();
  assert.equal(rows.length, 1);
  assert.equal(rows[0][1].spent, false);
  assert.equal(f.calls.length, 0);
});
