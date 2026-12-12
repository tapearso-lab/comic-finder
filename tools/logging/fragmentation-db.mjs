// Synthetic benchmark database only. No application storage integration.
export const stores = ['meta', 'headers', 'parents', 'actions'];

export function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function transactionDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error ?? Error('Synthetic transaction aborted.'));
  });
}

export function openDatabase(name) {
  const request = indexedDB.open(name, 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore('meta');
    request.result.createObjectStore('headers', { keyPath: 'id' });
    request.result.createObjectStore('parents', { keyPath: 'order' });
    request.result.createObjectStore('actions', { keyPath: 'id' }).createIndex('order', 'order');
  };
  return requestResult(request);
}

export async function setGeneration(db, generation) {
  const tx = db.transaction('meta', 'readwrite');
  const done = transactionDone(tx);
  tx.objectStore('meta').put(generation, 'generation');
  await done;
}

export function writeGroups(db, groups, generation, forceAbort = false) {
  const tx = db.transaction(stores, 'readwrite');
  const done = transactionDone(tx);
  const request = tx.objectStore('meta').get('generation');
  request.onsuccess = () => {
    if (request.result !== generation) {
      tx.abort();
      return;
    }
    for (const group of groups) {
      if (group.header) tx.objectStore('headers').add(group.header);
      for (const { store, ...row } of group.rows) tx.objectStore(store).add(row);
    }
    if (forceAbort) tx.abort();
  };
  return done;
}

export async function loadPage(db, after, limit) {
  const tx = db.transaction('parents');
  return requestResult(tx.objectStore('parents').getAll(IDBKeyRange.lowerBound(after, true), limit));
}

export async function loadRelated(db, first, last, parents, cached) {
  const actions = await requestResult(db.transaction('actions').objectStore('actions').index('order').getAll(
    IDBKeyRange.bound(first, last)));
  const headers = db.transaction('headers').objectStore('headers');
  const ids = new Set([...parents, ...actions].map(row => row.batchId));
  const missing = Array.from(ids).filter(id => id != null && !cached.has(id));
  const pending = missing.map(id => requestResult(headers.get(id)));
  return { actions, headers: await Promise.all(pending) };
}

export async function count(db, name) {
  return requestResult(db.transaction(name).objectStore(name).count());
}

export function removeParent(db, order) {
  const tx = db.transaction(['headers', 'parents', 'actions'], 'readwrite');
  const done = transactionDone(tx);
  const parents = tx.objectStore('parents');
  const actions = tx.objectStore('actions');
  const headers = tx.objectStore('headers');
  const parentLookup = parents.get(order);
  const actionLookup = actions.index('order').getAll(order);
  let ready = 0;
  function remove() {
    if (++ready < 2) return;
    const parent = parentLookup.result;
    if (!parent) {
      tx.abort();
      return;
    }
    const joined = actionLookup.result;
    const byBatch = new Map();
    for (const row of [parent, ...joined]) byBatch.set(row.batchId, (byBatch.get(row.batchId) ?? 0) + 1);
    for (const [id, removed] of byBatch) {
      const lookup = headers.get(id);
      lookup.onsuccess = () => {
        const header = lookup.result;
        if (!header || header.refs < removed) {
          tx.abort();
          return;
        }
        if (header.refs === removed) headers.delete(id);
        else headers.put({ ...header, refs: header.refs - removed });
      };
    }
    parents.delete(order);
    for (const action of joined) actions.delete(action.id);
  }
  parentLookup.onsuccess = remove;
  actionLookup.onsuccess = remove;
  return done;
}
