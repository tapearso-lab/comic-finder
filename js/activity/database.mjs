export const history = 'searchActivity';
export const actions = 'searchActions';
export const diagnostics = 'diagnostics';
export const levels = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'OFF'];
const names = ['control', history, actions, diagnostics];
const order = ['metadata.timestamp', 'metadata.id'];

export function requireState(condition) {
  if (!condition) throw Error('Invalid or stale activity operation');
}

export function request(operation) {
  return new Promise((resolve, reject) => {
    operation.onsuccess = () => resolve(operation.result);
    operation.onerror = () => reject(operation.error);
  });
}

function category(days, capacity) {
  return { enabled: true, days, capacity, generation: 1, bytes: 0, count: 0, pruned: 0, dropped: 0 };
}

export async function openDatabase(name) {
  const opening = indexedDB.open(name, 1);
  let blocked = false;
  opening.onupgradeneeded = () => {
    if (blocked) return opening.transaction.abort();
    const db = opening.result;
    db.createObjectStore('control').add({
      policyVersion: 1, generation: 1, lock: 0, revision: 0, urlRevision: 0, urls: true, scrub: false,
      [history]: category(90, 20000000), [diagnostics]: { ...category(30, 5000000), threshold: 'INFO' },
    }, 'state');
    for (const name of names.slice(1)) {
      const store = db.createObjectStore(name, { keyPath: 'metadata.id' });
      if (name === actions) store.createIndex('parent', ['metadata.parentId', ...order]);
      else store.createIndex('time', order);
      if (name === diagnostics) store.createIndex('priority', ['metadata.severity', ...order]);
    }
  };
  return new Promise((resolve, reject) => {
    opening.onblocked = () => {
      blocked = true;
      reject(Error('Activity upgrade blocked'));
    };
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      db.onversionchange = () => db.close();
      if (blocked) db.close();
      else resolve(db);
    };
  });
}

// Only IndexedDB request promises may be awaited inside this callback.
export async function transaction(db, write, operation) {
  const tx = db.transaction(names, write ? 'readwrite' : 'readonly');
  const done = new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error ?? Error('Activity transaction aborted'));
  });
  const store = name => tx.objectStore(name);
  try {
    const state = await request(store('control').get('state'));
    requireState(state?.policyVersion === 1 && Number.isSafeInteger(state.generation) &&
      (!state.descriptor || state.descriptor.generation === state.generation));
    for (const value of [state.revision, state.lock, state.urlRevision, state.generation]) {
      requireState(Number.isSafeInteger(value) && value >= 0 && value < Number.MAX_SAFE_INTEGER);
    }
    for (const category of [history, diagnostics]) {
      const policy = state[category];
      for (const value of [policy.bytes, policy.count, policy.generation]) {
        requireState(Number.isSafeInteger(value) && value >= 0);
      }
    }
    const result = await operation(state, store);
    if (write) {
      state.revision++;
      store('control').put(state, 'state');
    }
    await done;
    return result;
  } catch (error) {
    try { tx.abort(); } catch { /* Already aborted. */ }
    await done.catch(() => {});
    throw error;
  }
}

export const expired = (policy, timestamp, now) =>
  policy.days !== null && Date.parse(timestamp) <= now - policy.days * 86400000;

export function children(store, id) {
  return request(store(actions).index('parent').getAll(IDBKeyRange.bound([id], [id, []])));
}

export function discard(state, store, row) {
  const { id, store: name, size } = row.metadata;
  const policy = state[name === actions ? history : name];
  requireState(Number.isSafeInteger(size) && size > 0 && policy.bytes >= size && policy.count > 0);
  store(name).delete(id);
  policy.bytes -= size;
  policy.count--;
}

export async function remove(state, store, row, expected) {
  requireState(row.metadata.store === expected);
  if (row.metadata.store === history) {
    for (const child of await children(store, row.metadata.id)) {
      requireState(child.metadata.store === actions);
      discard(state, store, child);
    }
    store('control').delete(row.metadata.id);
  }
  discard(state, store, row);
}

export async function prune(state, store, name, now, incoming = null) {
  const policy = state[name];
  const rows = store(name);
  const timeRange = IDBKeyRange.lowerBound([]);
  let priority = 0;
  while (policy.count) {
    let row = await request(rows.index('time').get(timeRange));
    requireState(row);
    const overdue = expired(policy, row.metadata.timestamp, now);
    if (!overdue) {
      if (!incoming && policy.bytes <= policy.capacity) break;
      if (name === diagnostics) {
        while (priority < 4) {
          const level = levels[priority];
          row = await request(rows.index('priority').get(IDBKeyRange.bound([level], [level, []])));
          if (row) break;
          priority++;
        }
        requireState(row);
      }
    }
    if (incoming && !overdue) {
      const current = row.metadata;
      if (name === diagnostics && levels.indexOf(current.severity) > levels.indexOf(incoming.severity)) return false;
      if (incoming.store === actions) {
        if (current.id === incoming.parentId || !await request(rows.getKey(incoming.parentId))) return false;
      } else if (current.severity === incoming.severity &&
          incoming.timestamp + incoming.id < current.timestamp + current.id) return false;
    }
    await remove(state, store, row, name);
    const reason = overdue ? 'expiry' : incoming ? 'quota' : 'capacityPruned';
    policy[reason] = Math.min((policy[reason] ?? 0) + 1, Number.MAX_SAFE_INTEGER);
    policy.pruned++;
    if (incoming) break;
  }
}
