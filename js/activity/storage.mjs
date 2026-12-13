import { hpkeReader, hpkeVault, hpkeWriter, sizeOf } from './hpke.mjs';
import { history, actions, diagnostics, levels, children, discard, expired, openDatabase,
  prune, remove, request, requireState, transaction } from './database.mjs';

import { validateRouting, validatePayload } from './records.mjs';

const categories = [history, diagnostics];
const categoryOf = name => name === actions ? history : name;
const id = () => crypto.randomUUID().replaceAll('-', '');
const encoder = new TextEncoder();

function withoutUrls(payload) {
  return JSON.parse(JSON.stringify(payload, (key, value) => /url/i.test(key) ? undefined : value));
}

function admitted(state, name, severity) {
  const policy = state[name];
  return state.descriptor && policy.enabled && (name === history ||
    (levels.includes(severity) && severity !== 'OFF' && levels.indexOf(severity) >= levels.indexOf(policy.threshold)));
}

function validatePolicy(name, policy) {
  const presets = name === history ? [5, 10, 20, 50, 100] : [1, 5, 10, 25, 50];
  requireState(typeof policy.enabled === 'boolean' && presets.includes(policy.capacity / 1000000) &&
    (policy.days === null || (Number.isSafeInteger(policy.days) && policy.days > 0)) &&
    (name === history || levels.includes(policy.threshold)));
}

async function append(state, store, row, now) {
  const m = row.metadata;
  const name = categoryOf(m.store);
  const policy = state[name];
  await prune(state, store, name, now);
  if (m.store === actions) {
    const parent = await request(store(history).get(m.parentId));
    if (!parent) return false;
    const siblings = await children(store, m.parentId);
    const overflow = async () => {
      const count = await request(store('control').get(m.parentId)) ?? 0;
      store('control').put(Math.min(count + 1, 65535), m.parentId);
    };
    requireState(siblings.every(child => child.metadata.store === actions));
    const first = siblings[0]?.metadata;
    if (siblings.length >= 64 && m.timestamp + m.id < first.timestamp + first.id) {
      await overflow();
      return false;
    }
    const trim = siblings.length >= 64 ? first.size : 0;
    const combined = parent.metadata.size + siblings.reduce((total, item) => total + item.metadata.size, 0);
    // A small earlier parent may free less than one incoming action.
    let deficit = policy.bytes + m.size - trim - policy.capacity;
    if (deficit > 0) {
      const index = store(history).index('time');
      let range = IDBKeyRange.lowerBound([]);
      while (deficit > 0) {
        const older = await request(index.get(range));
        requireState(older && older.metadata.size > 0);
        if (older.metadata.id === m.parentId) break;
        deficit -= older.metadata.size;
        for (const child of await children(store, older.metadata.id)) deficit -= child.metadata.size;
        range = IDBKeyRange.lowerBound([older.metadata.timestamp, older.metadata.id], true);
      }
    }
    if (combined + m.size - trim > 25600 || deficit > 0) {
      await overflow();
      return false;
    }
    if (trim) {
      discard(state, store, siblings[0]);
      await overflow();
    }
  } else if (expired(policy, m.timestamp, now)) return false;
  await request(store(m.store).add(row));
  policy.bytes += m.size;
  policy.count++;
  await prune(state, store, name, now);
  return Boolean(await request(store(m.store).getKey(m.id)));
}

export async function openActivity(namespace = new URL('../../', import.meta.url).pathname, now = Date.now, notify = () => {}) {
  requireState(/^\/[a-zA-Z0-9/_-]{0,126}$/.test(namespace));
  const name = 'comic-finder-activity:' + namespace;
  const db = await openDatabase(name);
  let channel;
  try {
    channel = new BroadcastChannel(name);
  } catch (error) {
    db.close();
    throw error;
  }
  const read = callback => transaction(db, false, callback);
  let snapshot;
  let reader;
  let epoch = 0;
  let deadline = 0;
  let idle;
  let closed = false;
  const suspended = new Set();
  const lastRotation = new Map();
  function signal(code, category) {
    if (code === 'storage.rotation') {
      if (now() - (lastRotation.get(category) ?? -Infinity) < 3600000) return;
      lastRotation.set(category, now());
    }
    try { notify(code); } catch { /* Health observers cannot affect commits. */ }
  }
  function suspend(category) {
    if (!suspended.has(category)) signal('storage.failed');
    suspended.add(category);
  }
  const queue = [];
  let draining = false;
  let queuedBytes = 0;
  let drops = 0;
  let peakQueuedBytes = 0;
  let unreadable = 0;

  let listener;
  function changed(reason) {
    try { listener?.(reason); } catch { /* UI observers cannot interrupt storage. */ }
  }
  function localLock() {
    clearTimeout(idle);
    const active = Boolean(reader);
    reader?.lock();
    reader = null;
    epoch++;
    if (active) changed('lock');
  }
  function accept(state) {
    if (snapshot && state.revision < snapshot.revision) return;
    const invalidate = snapshot && state.lock !== snapshot.lock;
    if (snapshot && state.generation !== snapshot.generation) {
      suspended.clear();
      unreadable = 0;
      drops = 0;
    }
    const revised = snapshot && state.revision !== snapshot.revision;
    snapshot = state;
    if (invalidate) localLock();
    if (revised) changed('revision');
  }
  async function refresh() {
    accept(await read(state => state));
  }
  async function write(callback) {
    const { result, state } = await transaction(db, true, async (state, store) => {
      for (const category of categories) validatePolicy(category, state[category]);
      requireState(typeof state.urls === 'boolean' && typeof state.scrub === 'boolean');
      const result = await callback(state, store);
      return { result, state };
    });
    const rotated = snapshot && categories.filter(key => state[key].pruned > snapshot[key].pruned);
    accept(state);
    for (const key of rotated ?? []) signal('storage.rotation', key);
    // A failed notification cannot undo a committed transaction or trigger quota recovery.
    if (!closed) {
      try { channel.postMessage(state.revision); } catch { localLock(); }
    }
    return result;
  }
  function touch() {
    requireState(reader && now() < deadline);
    deadline = now() + 900000;
    clearTimeout(idle);
    idle = setTimeout(localLock, 900000);
  }
  function guard(state, token) {
    requireState(reader && token === epoch && now() < deadline && state.lock === snapshot.lock);
  }
  async function maintain() {
    await write(async (state, store) => {
      for (const category of categories) await prune(state, store, category, now());
    });
  }
  function close() {
    closed = true;
    localLock();
    clearInterval(maintenance);
    channel.close();
    db.close();
    window.removeEventListener('pagehide', localLock);
    window.removeEventListener('pageshow', resume);
    window.removeEventListener('focus', resume);
  }
  function resume() {
    if (now() >= deadline) localLock();
    refresh().catch(localLock);
  }
  channel.onmessage = resume;
  db.onversionchange = close;
  window.addEventListener('pagehide', localLock);
  window.addEventListener('pageshow', resume);
  window.addEventListener('focus', resume);
  const maintenance = setInterval(() => maintain().catch(localLock), 3600000);
  try {
    await maintain();
  } catch (error) {
    close();
    throw error;
  }

  async function record(item) {
    const { name, routing, base } = item;
    let seal;
    try {
      seal = await hpkeWriter(base.descriptor, namespace);
    } catch (error) {
      suspend(name);
      throw error;
    }
    const row = await seal({ routing, payload: item.payload });
    item.payload = null;
    function check(state) {
      requireState(state.generation === base.generation && state[name].generation === base[name].generation &&
        (name !== history || state.urlRevision === base.urlRevision) && admitted(state, name, routing.severity));
    }
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const committed = await write(async (state, store) => {
          check(state);
          const saved = await append(state, store, row, now());
          if (!saved) state[name].dropped++;
          return saved;
        });
        if (attempt && committed) signal('storage.recovered');
        return committed;
      } catch (error) {
        if (error.name !== 'QuotaExceededError') throw error;
        if (attempt) {
          suspend(name);
          return false;
        }
        try {
          const recovered = await write((state, store) => {
            check(state);
            return prune(state, store, name, now(), routing);
          });
          if (recovered === false) return false;
        } catch (failure) {
          suspend(name);
          throw failure;
        }
      }
    }
  }

  async function drain() {
    if (draining) return;
    draining = true;
    while (queue.length) {
      const item = queue[0];
      let saved = false;
      try {
        if (!closed && !suspended.has(item.name)) saved = await record(item);
      } catch (error) {
        if (error.name === 'NotSupportedError' || error.name === 'InvalidStateError') suspend(item.name);
      }
      if (!saved) drops++;
      queue.shift();
      queuedBytes -= item.bytes;
      item.resolve(saved);
    }
    draining = false;
  }

  function enqueue(store, input) {
    const name = categoryOf(store);
    const rejected = () => {
      drops++;
      return null;
    };
    try {
      if (closed || !categories.includes(name) || suspended.has(name) ||
          !admitted(snapshot, name, input.severity)) return rejected();
      const payload = { ...structuredClone(input), schemaVersion: 1, id: id() };
      // Retain only the JSON representation charged to the queue.
      const serialized = JSON.stringify(payload);
      const canonical = JSON.parse(serialized);
      const routing = { store, schemaVersion: 1, id: payload.id, parentId: canonical.parentId ?? null,
        timestamp: canonical.submittedAt ?? canonical.occurredAt ?? canonical.timestamp, severity: canonical.severity ?? null };
      const data = name === history && (!snapshot.urls || snapshot.scrub) ? withoutUrls(canonical) : canonical;
      const bytes = encoder.encode(data === canonical ? serialized : JSON.stringify(data)).length;
      const full = () => queuedBytes + bytes > 262144 ||
        queue.filter(entry => entry.name === name).length >= (name === history ? 32 : 100);
      validateRouting({ ...routing, size: sizeOf(routing, bytes) });
      validatePayload(routing, data);
      if (full() && name === diagnostics && ['WARN', 'ERROR'].includes(routing.severity)) {
        // Choose victims before modifying the queue. Never displace an in-flight seal.
        const victims = [];
        let remaining = queuedBytes;
        let count = queue.filter(entry => entry.name === diagnostics).length;
        for (const level of levels.slice(0, levels.indexOf(routing.severity))) {
          for (let i = queue.length - 1; i >= Number(draining); i--) {
            if (remaining + bytes <= 262144 && count < 100) break;
            const entry = queue[i];
            if (entry.name !== diagnostics || entry.routing.severity !== level) continue;
            victims.push(entry);
            remaining -= entry.bytes;
            count--;
          }
        }
        if (remaining + bytes > 262144 || count >= 100) return rejected();
        for (const entry of victims) {
          queue.splice(queue.indexOf(entry), 1);
          queuedBytes -= entry.bytes;
          entry.resolve(false);
          drops++;
        }
      }
      if (full()) return rejected();
      const done = new Promise(resolve => {
        queue.push({ name, routing, payload: data, base: snapshot, bytes, resolve });
        queuedBytes += bytes;
        peakQueuedBytes = Math.max(peakQueuedBytes, queuedBytes);
      });
      // The first queued entry schedules one drain. It also consumes entries
      // appended while a seal is in flight.
      if (queue.length === 1 && !draining) queueMicrotask(drain);
      return { id: payload.id, done };
    } catch { return rejected(); }
  }

  async function setup(password, preferences) {
    const generation = snapshot.generation;
    const token = epoch;
    const descriptor = await hpkeVault.setup(password, { namespace, generation });
    await write(state => {
      requireState(!state.descriptor && state.generation === generation);
      if (preferences) {
        requireState(token === epoch && typeof preferences.urls === 'boolean');
        state.urls = preferences.urls;
        for (const key of categories) {
          state[key].enabled = preferences[key];
          validatePolicy(key, state[key]);
        }
      }
      state.descriptor = descriptor;
    });
  }
  async function unlock(password) {
    localLock();
    const token = epoch;
    await refresh();
    requireState(token === epoch);
    const base = snapshot;
    deadline = now() + 900000;
    const candidate = await hpkeReader(base.descriptor, namespace, password,
      () => token === epoch && !closed && now() < deadline);
    await refresh();
    requireState(token === epoch && base.lock === snapshot.lock);
    reader = candidate;
    deadline = now() + 900000;
    touch();
    if (snapshot.scrub) {
      try { await scrub(); } catch {
        // Retain the URL barrier while allowing cleanup of an unreadable row.
        guard(snapshot, token);
      }
    }
  }
  async function lock() {
    localLock();
    await write(state => { state.lock++; });
  }
  async function rewrap(password, nextPassword) {
    const token = epoch;
    guard(snapshot, token);
    const descriptor = await hpkeVault.rewrap(snapshot.descriptor, namespace, password, nextPassword,
      () => token === epoch && now() < deadline);
    await write(state => {
      guard(state, token);
      requireState(state.descriptor.revision + 1 === descriptor.revision);
      state.descriptor = descriptor;
      state.lock++;
    });
  }
  function clearCategory(state, store, name) {
    requireState(categories.includes(name));
    store(name).clear();
    if (name === history) {
      store(actions).clear();
      store('control').clear();
      state.scrub = false;
      state.urlRevision++;
    }
    const policy = state[name];
    Object.assign(policy, { bytes: 0, count: 0, pruned: 0, dropped: 0, expiry: 0, quota: 0, capacityPruned: 0 });
    policy.generation++;
  }
  async function reset(confirm) {
    requireState(confirm === true);
    const base = snapshot;
    await write((state, store) => {
      requireState(state.generation === base.generation && state.descriptor &&
        state.descriptor.revision === base.descriptor?.revision);
      for (const category of categories) clearCategory(state, store, category);
      delete state.descriptor;
      state.generation++;
      state.lock++;
    });
    suspended.clear();
  }
  async function configure(name, patch, expected) {
    const token = epoch;
    const base = snapshot;
    requireState(categories.includes(name));
    patch = structuredClone(patch);
    await write(async (state, store) => {
      if (expected !== undefined) {
        guard(state, token);
        requireState(state.revision === expected);
      }
      const policy = state[name];
      requireState(policy.generation === base[name].generation && base.generation === state.generation);
      for (const [key, value] of Object.entries(patch)) {
        if (key === 'urls' && name === history) {
          requireState(typeof value === 'boolean');
          state.urls = value;
          if (!state.scrub) state.urlRevision++;
        } else {
          requireState(['days', 'enabled', 'capacity'].includes(key) || (name === diagnostics && key === 'threshold'));
          policy[key] = value;
        }
      }
      validatePolicy(name, policy);
      policy.generation++;
      await prune(state, store, name, now());
    });
  }
  async function decode(row, token) {
    guard(snapshot, token);
    try {
      return await reader.open(row);
    } catch (error) {
      guard(snapshot, token);
      if (error.name === 'NotSupportedError') throw error;
      unreadable++;
      return null;
    }
  }
  async function get(name, key) {
    requireState(categories.includes(name));
    const token = epoch;
    const found = await read(async (state, store) => {
      guard(state, token);
      const row = await request(store(name).get(key));
      if (!row || expired(state[name], row.metadata.timestamp, now())) return null;
      return { row, state, linked: name === history ? await children(store, key) : [],
        overflow: await request(store('control').get(key)) ?? 0 };
    });
    if (!found) return null;
    requireState(found.row.metadata.store === name);
    const payload = await decode(found.row, token);
    if (!payload) return null;
    if (name === history) {
      payload.actions = [];
      payload.overflow = found.overflow;
      for (const child of found.linked) {
        if (child.metadata.store !== actions) continue;
        const action = await decode(child, token);
        if (action && payload.results.some(result => result.linkKey === action.linkKey)) payload.actions.push(action);
      }
    }
    await read(state => {
      guard(state, token);
      requireState(state.revision === found.state.revision && !expired(state[name], found.row.metadata.timestamp, now()));
    });
    guard(snapshot, token);
    requireState(snapshot.revision <= found.state.revision);
    return found.state.scrub ? withoutUrls(payload) : payload;
  }
  // Optimistic read snapshot. Every page and final handoff must observe the
  // same committed revision. Only opaque chronological keys survive between pages.
  async function selection(name, range) {
    requireState(categories.includes(name));
    const token = epoch;
    const result = await read(async (state, store) => {
      guard(state, token);
      const policy = state[name];
      const lower = policy.days === null ? -Infinity : now() - policy.days * 86400000;
      const start = Math.max(lower + 1, range?.start ?? -Infinity);
      const end = range?.end ?? Infinity;
      const ids = start >= end ? [] : await request(store(name).index('time').getAllKeys(
        IDBKeyRange.bound([Number.isFinite(start) ? new Date(start).toISOString() : ''],
          [Number.isFinite(end) ? new Date(end).toISOString() : []], false, true)));
      return { ids, revision: state.revision, days: policy.days };
    });
    guard(snapshot, token);
    return result;
  }
  async function verify(revision) {
    const token = epoch;
    await refresh();
    guard(snapshot, token);
    requireState(snapshot.revision === revision);
  }
  async function deleteSelection(name, ids, revision, clear = false, disable = false) {
    requireState(categories.includes(name));
    const token = epoch;
    await write(async (state, store) => {
      guard(state, token);
      requireState(state.revision === revision);
      if (clear) {
        if (disable) state[name].enabled = false;
        return clearCategory(state, store, name);
      }
      for (const id of ids) {
        const row = await request(store(name).get(id));
        guard(state, token);
        requireState(row && !expired(state[name], row.metadata.timestamp, now()));
        await remove(state, store, row, name);
      }
    });
  }
  async function erase(name, key) {
    requireState(categories.includes(name));
    const token = epoch;
    await write(async (state, store) => {
      guard(state, token);
      if (key === undefined) return clearCategory(state, store, name);
      const row = await request(store(name).get(key));
      if (row) await remove(state, store, row, name);
    });
  }
  async function scrub(expected) {
    const token = epoch;
    const revision = await write(state => {
      guard(state, token);
      if (expected !== undefined) requireState(state.revision === expected);
      if (!state.scrub) {
        state.scrub = true;
        state.urlRevision++;
      }
      return state.urlRevision;
    });
    const seal = await hpkeWriter(snapshot.descriptor, namespace);
    function check(state) {
      guard(state, token);
      requireState(state.scrub && state.urlRevision === revision);
    }
    let last;
    while (true) {
      const row = await read(async (state, store) => {
        check(state);
        const range = last ? IDBKeyRange.lowerBound(last, true) : IDBKeyRange.lowerBound('');
        return request(store(history).get(range));
      });
      if (!row) break;
      requireState(row.metadata.store === history);
      last = row.metadata.id;
      const payload = await decode(row, token);
      requireState(payload);
      const clean = withoutUrls(payload);
      if (JSON.stringify(clean) === JSON.stringify(payload)) continue;
      const replacement = await seal({ routing: row.metadata, payload: clean });
      await write(async (state, store) => {
        check(state);
        const current = await request(store(history).get(last));
        if (!current) return;
        requireState(current.enc.every((byte, index) => byte === row.enc[index]));
        state[history].bytes += replacement.metadata.size - current.metadata.size;
        store(history).put(replacement);
      });
    }
    await write(state => {
      check(state);
      state.scrub = false;
      state.urlRevision++;
    });
  }
  async function usage() {
    const token = epoch;
    const result = await read(async (state, store) => {
      guard(state, token);
      const result = { unreadable, drops, queuedBytes, peakQueuedBytes, pending: queue.length, scrub: state.scrub };
      for (const name of categories) {
        const first = await request(store(name).index('time').openKeyCursor());
        result[name] = { ...state[name], oldest: first?.key[0] ?? null };
      }
      return result;
    });
    guard(snapshot, token);
    return result;
  }
  function accepts(severity) {
    return !closed && !suspended.has(diagnostics) && Boolean(admitted(snapshot, diagnostics, severity));
  }
  return { accepts, close, setup, lock, unlock, touch, reset, rewrap, configure, enqueue, maintain, get,
    selection, verify, deleteSelection, dismiss: localLock, observe(callback) { listener = callback; },
    erase, scrub, usage, refresh, retry: name => suspended.delete(name),
    status: () => ({ revision: snapshot.revision, preferences: {
      [history]: snapshot[history].enabled, [diagnostics]: snapshot[diagnostics].enabled, urls: snapshot.urls,
      historyDays: snapshot[history].days, diagnosticDays: snapshot[diagnostics].days,
      historyMB: snapshot[history].capacity / 1000000, diagnosticMB: snapshot[diagnostics].capacity / 1000000,
      threshold: snapshot[diagnostics].threshold,
    }, setup: Boolean(snapshot.descriptor), locked: !reader || now() >= deadline,
      history: Boolean(snapshot.descriptor && snapshot[history].enabled && !suspended.has(history)),
      urls: snapshot.urls && !snapshot.scrub, suspended: [...suspended] }) };
}
