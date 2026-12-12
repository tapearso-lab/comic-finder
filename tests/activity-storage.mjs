import { openActivity } from '../js/activity/storage.mjs';
import { history, actions, diagnostics, openDatabase, transaction, request, prune } from '../js/activity/database.mjs';
import { fixture, password, timestamp } from './activity-crypto-fixtures.mjs';

// Independent byte oracle for v4. The tag is included in ciphertext.
function accounted(row) {
  const m = row.metadata;
  const aad = ['cf-hpke-record', 4, m.schemaVersion, m.store, m.id, m.parentId, m.timestamp, m.severity, 0];
  return 128 + row.enc.byteLength + row.ciphertext.byteLength +
    new TextEncoder().encode(JSON.stringify(aad)).byteLength;
}

async function compactBoundary(vault, inspect, check) {
  const linkKey = '1'.repeat(32);
  const parent = vault.enqueue(history, {
    submittedAt: timestamp, state: 'planned', criteria: {}, validationCodes: [], results: [{ linkKey }],
  });
  check(vault.status().locked && await parent.done, 'compact locked parent');
  const row = await inspect((_, store) => request(store(history).get(parent.id)));
  const parentBytes = accounted(row);
  const actionBytes = 528;
  const limit = Math.floor((25600 - parentBytes) / actionBytes);
  check(limit === 47 && row.metadata.size === parentBytes, 'compact maximum');
  const retained = [];
  for (let attempt = 1; attempt <= 65; attempt++) {
    // Include an out-of-order arrival before saturation and a delayed oldest at 65.
    const offset = attempt === 65 ? 1 : attempt === 3 ? 2 : attempt <= 47 ? 3 : attempt;
    const at = new Date(Date.parse(timestamp) + offset).toISOString();
    const item = vault.enqueue(actions, { timestamp: at, parentId: parent.id, linkKey, type: 'openInvoked' });
    const saved = await item.done;
    if (saved) retained.push({ id: item.id, timestamp: at });
    if (saved !== (attempt <= limit)) throw Error('Unexpected compact admission at ' + attempt);
    if (![limit, limit + 1, 63, 64, 65].includes(attempt)) continue;
    await inspect(async (state, store) => {
      const rows = await request(store(actions).index('parent').getAll());
      const expected = retained.map(entry => entry.timestamp + entry.id).sort();
      check(rows.length === limit && rows.every((action, i) =>
        action.metadata.timestamp + action.metadata.id === expected[i] &&
        action.metadata.size === actionBytes && accounted(action) === actionBytes), 'ordered rows ' + attempt);
      check(state[history].count === limit + 1 && state[history].bytes === parentBytes + limit * actionBytes,
        'exact compact accounting ' + attempt);
      check((await request(store('control').get(parent.id)) ?? 0) === attempt - limit,
        'compact overflow ' + attempt);
    });
  }
  check(vault.status().locked, 'all compact writes locked');
  await vault.unlock(password);
  const joined = await vault.get(history, parent.id);
  check(joined.actions.length === limit && joined.overflow === 65 - limit, 'compact joined overflow');
  await vault.erase(history, parent.id);
  await inspect(async (state, store) => {
    check(!state[history].count && !state[history].bytes && !await request(store(history).count()) &&
      !await request(store(actions).count()) && await request(store('control').get(parent.id)) === undefined,
      'compact cascade and counter cleanup');
  });
  await vault.lock();
  return { parentBytes, actionBytes, limit };
}

export async function testStorage(stage) {
  const namespace = '/synthetic/';
  const name = 'comic-finder-activity:' + namespace;
  let time = Date.parse(timestamp);
  const open = () => openActivity(namespace, () => time);
  const messages = [];
  const channel = new BroadcastChannel(name);
  channel.onmessage = event => messages.push(event.data);
  const check = (condition, label) => {
    if (!condition) throw Error(label);
    passed++;
  };
  let passed = 0;
  async function rejects(operation, label) {
    let rejected = false;
    try { await operation(); } catch { rejected = true; }
    check(rejected, label);
  }
  const search = fixture(history, 1, true).payload;
  const diagnostic = fixture(diagnostics).payload;
  const db = await openDatabase(name);
  const inspect = op => transaction(db, false, op);
  let a = await open();
  if (stage === 'prepare') {
    check(!a.enqueue(history, search), 'pre-setup');
    await a.setup(password);
    check(await a.enqueue(history, search).done, 'initial write');
    a.close();
    channel.close();
    db.close();
    return { stage, passed };
  }
  check(a.status().setup && a.status().locked, 'process restart');
  const restarted = a.enqueue(history, search);
  check(await restarted.done, 'public write after process restart');
  await a.unlock(password);
  check((await a.usage()).searchActivity.count === 2, 'durable across process restart');
  const isolated = await openActivity('/other/');
  check(!isolated.status().setup, 'namespace isolation');
  isolated.close();
  await a.reset(true);
  await a.setup(password);
  const compact = await compactBoundary(a, inspect, check);
  const parent = a.enqueue(history, search);
  const action = { ...fixture(actions).payload, parentId: parent.id };
  const child = a.enqueue(actions, action);
  check(await parent.done && await child.done, 'parent ordering');
  await rejects(() => a.get(history, parent.id), 'locked');
  a.close();
  a = await open();
  check(a.status().locked && await a.enqueue(diagnostics, diagnostic).done, 'restart');
  await rejects(() => a.unlock('wrong'), 'wrong password');
  await a.unlock(password);
  check((await a.get(history, parent.id)).actions.length === 1, 'joined action');
  const b = await open();
  await b.unlock(password);
  await a.lock();
  await rejects(() => b.get(history, parent.id), 'cross-connection lock');
  await a.unlock(password);
  await a.rewrap(password, 'replacement');
  await rejects(() => a.unlock(password), 'old password');
  await a.unlock('replacement');
  check((await a.get(history, parent.id)).criteria.title === 'SYNTHETIC-SECRET', 'rewrap');
  const decrypt = SubtleCrypto.prototype.decrypt;
  const entered = Promise.withResolvers();
  const release = Promise.withResolvers();
  SubtleCrypto.prototype.decrypt = async function (...args) {
    const bytes = await decrypt.apply(this, args);
    entered.resolve();
    await release.promise;
    return bytes;
  };
  try {
    const blocked = a.get(history, parent.id);
    await entered.promise;
    await a.lock();
    release.resolve();
    await rejects(() => blocked, 'lock suppresses pending plaintext');
  } finally {
    SubtleCrypto.prototype.decrypt = decrypt;
    release.resolve();
  }
  await a.unlock('replacement');
  const oldEnc = await inspect((_, store) => request(store(history).get(parent.id)));
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...args) {
    if (this.name === history) throw Error('scrub interruption');
    return put.apply(this, args);
  };
  try {
    await rejects(() => a.scrub(), 'scrub interruption');
    check((await a.usage()).scrub && !(await a.get(history, parent.id)).results[0].url, 'scrub barrier');
  } finally {
    IDBObjectStore.prototype.put = put;
  }
  await a.lock();
  await a.unlock('replacement');
  const newEnc = await inspect((_, store) => request(store(history).get(parent.id)));
  check(oldEnc.enc.some((byte, index) => byte !== newEnc.enc[index]), 'fresh scrub key');
  check(!(await a.get(history, parent.id)).results[0].url, 'scrub');
  await b.refresh();
  const historyBurst = Array.from({ length: 33 }, () => a.enqueue(history, {
    ...search, submittedAt: new Date(time - 100).toISOString(),
  }));
  check(historyBurst.filter(Boolean).length === 32, 'history queue bound');
  await Promise.all(historyBurst.filter(Boolean).map(item => item.done));
  const historyUsage = await a.usage();
  check(historyUsage.searchActivity.count === 34, 'history burst committed');
  await transaction(db, true, async (state, store) => {
    const policy = state.searchActivity;
    const original = policy.capacity;
    const first = await request(store(history).index('time').getKey(IDBKeyRange.lowerBound([])));
    policy.capacity = policy.bytes - 1;
    await prune(state, store, history, time);
    check(!await request(store(history).get(first)), 'history oldest tie');
    policy.capacity = original;
  });
  for (const item of historyBurst.filter(Boolean)) await a.erase(history, item.id);
  const notify = BroadcastChannel.prototype.postMessage;
  BroadcastChannel.prototype.postMessage = () => { throw new DOMException('fixture', 'QuotaExceededError'); };
  try {
    check(await a.enqueue(diagnostics, diagnostic).done, 'notification failure after commit');
  } finally {
    BroadcastChannel.prototype.postMessage = notify;
  }
  await a.unlock('replacement');
  check((await a.usage()).diagnostics.count === 2, 'no repeated write after notification failure');
  await a.erase(diagnostics);
  await a.configure(diagnostics, { threshold: 'DEBUG' });
  const low = a.enqueue(diagnostics, { ...diagnostic, severity: 'DEBUG' });
  const normal = Array.from({ length: 99 }, () => a.enqueue(diagnostics, diagnostic));
  const warning = a.enqueue(diagnostics, { ...diagnostic, severity: 'WARN' });
  check(!await low.done && await warning.done, 'evict queued DEBUG first');
  check((await Promise.all(normal.map(item => item.done))).every(Boolean), 'preserve INFO');
  await a.erase(diagnostics);
  const large = fixture(history).payload;
  const baseBytes = new TextEncoder().encode(JSON.stringify(large)).length;
  large.criteria.padding = 'x'.repeat(23780 - baseBytes - 13);
  const held = Array.from({ length: 11 }, () => a.enqueue(history, large));
  const retainedInfo = a.enqueue(diagnostics, diagnostic);
  check(held.every(Boolean) && retainedInfo, 'combined byte workload');
  check(!a.enqueue(diagnostics, { ...diagnostic, severity: 'ERROR', facts: { text: 'x'.repeat(1000) } }),
    'byte limit rejects impossible admission');
  check(await retainedInfo.done, 'failed admission preserves queue');
  for (const item of held) await a.erase(history, item.id);
  await b.refresh();
  const start = performance.now();
  const writes = [];
  for (let i = 0; i < 100; i++) writes.push((i % 2 ? a : b).enqueue(diagnostics, diagnostic).done);
  check((await Promise.all(writes)).every(Boolean), 'concurrent recording');
  const elapsed = performance.now() - start;
  const usage = await a.usage();
  check(usage.diagnostics.count === 101 && usage.pending === 0 && !usage.queuedBytes, 'accounting');
  const encrypt = SubtleCrypto.prototype.encrypt;
  const sealing = Promise.withResolvers();
  const proceed = Promise.withResolvers();
  SubtleCrypto.prototype.encrypt = async function (...args) {
    sealing.resolve();
    await proceed.promise;
    return encrypt.apply(this, args);
  };
  try {
    const active = a.enqueue(diagnostics, diagnostic);
    await sealing.promise;
    const queued = Array.from({ length: 99 }, () => a.enqueue(diagnostics, diagnostic));
    check(queued.every(Boolean) && !a.enqueue(diagnostics, diagnostic), 'in-flight seal counts');
    const urgent = a.enqueue(diagnostics, { ...diagnostic, severity: 'ERROR' });
    proceed.resolve();
    check(await active.done && await urgent.done, 'protect in-flight seal');
    check((await Promise.all(queued.map(item => item.done))).filter(Boolean).length === 98, 'one victim');
  } finally {
    proceed.resolve();
    SubtleCrypto.prototype.encrypt = encrypt;
  }
  const burst = Array.from({ length: 101 }, () => a.enqueue(diagnostics, diagnostic));
  check(burst.filter(Boolean).length === 100, 'queue bound');
  const urgent = a.enqueue(diagnostics, { ...diagnostic, severity: 'ERROR' });
  check(await urgent.done && (await Promise.all(burst.filter(Boolean).map(x => x.done))).filter(Boolean).length === 99, 'queue priority');
  await a.configure(diagnostics, { enabled: false });
  check(!a.enqueue(diagnostics, diagnostic), 'disabled');
  await a.configure(diagnostics, { enabled: true, threshold: 'DEBUG' });
  await a.erase(diagnostics);
  for (const threshold of ['DEBUG', 'INFO', 'WARN', 'ERROR', 'OFF']) {
    await a.configure(diagnostics, { threshold });
    const levels = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'OFF'];
    for (const severity of levels.slice(0, 4)) {
      const admitted = a.enqueue(diagnostics, { ...diagnostic, severity });
      check(Boolean(admitted) === (levels.indexOf(severity) >= levels.indexOf(threshold)), threshold + severity);
      if (admitted) await admitted.done;
    }
  }
  await a.configure(diagnostics, { threshold: 'DEBUG' });
  await a.erase(diagnostics);
  const samples = {};
  for (const severity of ['WARN', 'ERROR', 'DEBUG', 'INFO']) {
    const item = a.enqueue(diagnostics, { ...diagnostic, severity });
    await item.done;
    samples[severity] = item.id;
  }
  // Exercise production pruning at byte boundaries in an isolated transaction.
  await transaction(db, true, async (state, store) => {
    const policy = state.diagnostics;
    const original = policy.capacity;
    policy.capacity = policy.bytes;
    await prune(state, store, diagnostics, time);
    check(policy.count === 4, 'exact capacity');
    for (const level of ['DEBUG', 'INFO', 'WARN', 'ERROR']) {
      policy.capacity = policy.bytes - 1;
      await prune(state, store, diagnostics, time);
      check(!await request(store(diagnostics).get(samples[level])), 'priority ' + level);
    }
    policy.capacity = original;
  });
  await rejects(() => transaction(db, true, (_, store) => {
    store(history).clear();
    throw Error('interrupt');
  }), 'abort');
  check(await a.get(history, parent.id), 'rollback');
  const corrupted = await inspect((_, store) => request(store(history).get(parent.id)));
  await rejects(() => transaction(db, true, async (state, store) => {
    corrupted.metadata.store = diagnostics;
    store(history).put(corrupted);
    state.searchActivity.capacity = 1;
    await prune(state, store, history, time);
  }), 'store substitution aborts prune');
  check(await a.get(history, parent.id), 'corrupt prune rolled back');
  const originalAdd = IDBObjectStore.prototype.add;
  let failures = 1;
  IDBObjectStore.prototype.add = function (...args) {
    if (this.name === diagnostics && failures-- > 0) throw new DOMException('fixture', 'QuotaExceededError');
    return originalAdd.apply(this, args);
  };
  try {
    check(await a.enqueue(diagnostics, diagnostic).done, 'quota retry');
    failures = 1;
    const earlier = { ...diagnostic, occurredAt: new Date(time - 1).toISOString() };
    check(!await a.enqueue(diagnostics, earlier).done, 'older incoming quota victim');
    check((await a.usage()).diagnostics.count === 1, 'quota preserves newer resident');
    failures = 2;
    check(!await a.enqueue(diagnostics, { ...diagnostic, occurredAt: new Date(time + 1).toISOString() }).done && a.status().suspended.includes(diagnostics), 'quota suspension');
  } finally {
    IDBObjectStore.prototype.add = originalAdd;
  }
  for (let i = 0; i < 66; i++) {
    await a.enqueue(actions, { ...action, timestamp: new Date(time + i + 1).toISOString() }).done;
  }
  const joined = await a.get(history, parent.id);
  const bounds = await a.usage();
  check(bounds.searchActivity.bytes <= 25600 && bounds.peakQueuedBytes <= 262144, 'byte bounds');
  check(joined.actions.length <= 64 && joined.actions.length + joined.overflow === 67, 'action bound');
  await inspect(async (_, store) => {
    for (const key of ['control', history, actions, diagnostics]) {
      const text = JSON.stringify(await request(store(key).getAll()));
      check(!text.includes('SYNTHETIC-SECRET') && !text.includes('example.invalid') &&
        !text.includes(password) && !text.includes('replacement'), 'storage privacy ' + key);
    }
  });
  check(messages.length && messages.every(Number.isSafeInteger), 'revision messages');
  check(!a.enqueue(diagnostics, { ...diagnostic, facts: { text: 'x'.repeat(2048) } }), 'oversize');
  const stale = a.enqueue(history, search);
  await a.configure(history, { enabled: false });
  check(!await stale.done, 'stale write');
  await a.configure(history, { enabled: true, urls: false });
  const hidden = a.enqueue(history, search);
  await hidden.done;
  check(!(await a.get(history, hidden.id)).results[0].url, 'url control');
  await transaction(db, true, async (_, store) => {
    const row = await request(store(history).get(hidden.id));
    row.ciphertext[0] ^= 1;
    store(history).put(row);
  });
  check(await a.get(history, hidden.id) === null && (await a.usage()).unreadable === 1, 'bad tag isolated');
  check(await a.get(history, parent.id), 'healthy parent');
  await a.erase(history, hidden.id);
  await a.erase(history, parent.id);
  check((await a.usage()).searchActivity.bytes === 0 && !await a.enqueue(actions, action).done, 'cascade');
  await a.configure(diagnostics, { days: null });
  a.retry(diagnostics);
  const retained = a.enqueue(diagnostics, diagnostic);
  check(await retained.done, 'retry');
  const expiring = a.enqueue(history, search);
  await expiring.done;
  time += 90 * 86400000;
  await rejects(() => a.usage(), 'idle');
  await a.unlock('replacement');
  check(!await a.get(history, expiring.id), 'expiry boundary');
  await a.maintain();
  check(!(await a.usage()).searchActivity.count, 'expiry sweep');
  check(await a.get(diagnostics, retained.id), 'independent retention');
  const pending = a.unlock('replacement');
  const locking = a.lock();
  await rejects(() => pending, 'stale unlock');
  await locking;
  await rejects(() => a.reset(false), 'reset confirmation');
  await a.reset(true);
  check(!a.status().setup && !a.enqueue(history, search), 'reset');
  a.close();
  b.close();
  db.close();
  channel.close();
  return { passed, compact, peakQueuedBytes: bounds.peakQueuedBytes, actions: joined.actions.length,
    overflow: joined.overflow, parentBytes: bounds.searchActivity.bytes, concurrentWrites: 100, elapsed, rowsPerSecond: 100000 / elapsed, messages: messages.length };
}
