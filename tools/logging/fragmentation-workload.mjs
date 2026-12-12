import { exportParts, formats } from './hpke-export.mjs';
import { createActivityCrypto } from './crypto.mjs';
import { batchReader, batchWriter } from './batch-prototype.mjs';
import { fixture, password, vault } from '../../tests/activity-crypto-fixtures.mjs';
import { count, loadPage, loadRelated, openDatabase, removeParent, requestResult,
  setGeneration, writeGroups } from './fragmentation-db.mjs';

async function candidateProtocol(x25519) {
  if (x25519) return (await import('./fragmentation-x25519.mjs')).x25519Protocol;
  return createActivityCrypto();
}

const shapes = {
  packed: { batch: 64, retained: 64, realistic: true, actions: 2, lanes: 4 },
  paced: { batch: 2, retained: 2, realistic: true, actions: 3, lanes: 2 },
  fragmented: { batch: 8, retained: 3, realistic: false, actions: 1, lanes: 4 },
  compact: { batch: 256, retained: 256, realistic: false, actions: 0, lanes: 4 },
  singleton: { batch: 2, retained: 1, realistic: false, actions: 0, lanes: 8 },
  diagnostic: { batch: 256, retained: 256, realistic: false, actions: 0, lanes: 4, diagnostic: true },
  'diagnostic-singleton': { batch: 2, retained: 1, realistic: false, actions: 0, lanes: 8, diagnostic: true },
};

const yieldTask = () => new Promise(resolve => {
  const channel = new MessageChannel();
  channel.port1.onmessage = () => {
    channel.port1.close();
    channel.port2.close();
    resolve();
  };
  channel.port2.postMessage(null);
});
const timestampAt = order => new Date(Date.UTC(2026, 0, 1) + order * 30000).toISOString();

function template(config, lane, ordinal, wave) {
  const order = wave * config.lanes * 256 + ordinal * config.lanes + lane + 1;
  const parent = fixture(config.diagnostic ? 'diagnostics' : 'searchActivity', order, config.realistic);
  parent.routing.timestamp = timestampAt(order);
  if (config.diagnostic) parent.payload.occurredAt = parent.routing.timestamp;
  else parent.payload.submittedAt = parent.routing.timestamp;
  const actions = Array.from({ length: config.actions }, (_, index) => {
    const action = fixture('searchActions', order * 4 + index + 1);
    action.routing.parentId = parent.routing.id;
    action.routing.timestamp = parent.routing.timestamp;
    Object.assign(action.payload, { parentId: parent.routing.id, timestamp: parent.routing.timestamp,
      linkKey: '0'.repeat(32), type: index % 2 ? 'copySucceeded' : 'openInvoked' });
    return action;
  });
  return { order, parent, actions };
}

function wrapStored(batch, members, store) {
  return {
    header: { id: batch.header.id, value: batch.header, refs: members.length },
    rows: members.map(({ order, ordinal }) => ({
      store, order, id: batch.rows[ordinal].metadata.id, batchId: batch.header.id,
      row: batch.rows[ordinal],
    })),
  };
}

async function seedHpke(db, config, cap, progress, limit) {
  const { hpkeVault, hpkeWriter } = await import('./hpke.mjs');
  const descriptor = await hpkeVault.setup(password, vault);
  const write = await hpkeWriter(descriptor, vault.namespace);
  await setGeneration(db, 1);
  let rows = 0;
  let actionCount = 0;
  let accounted = 0;
  let next = 0;
  let done = false;
  const local = { ...config, lanes: 1 };
  const start = performance.now();
  while (!done && rows < limit) {
    const work = Array.from({ length: Math.min(32, limit - rows) }, () =>
      { const index = next++; return template(local, 0, index % 256, Math.floor(index / 256)); });
    const sealed = [];
    for (let offset = 0; offset < work.length; offset += 16) {
      sealed.push(...await Promise.all(work.slice(offset, offset + 16).map(async item => {
        const parent = await write(item.parent);
        const actions = [];
        for (const action of item.actions) actions.push(await write(action));
        return { order: item.order, parent, actions };
      })));
    }
    const storage = [];
    for (const item of sealed) {
      const size = item.parent.metadata.size + item.actions.reduce((sum, action) => sum + action.metadata.size, 0);
      if (accounted + size > cap || rows + 1 > limit) {
        done = true;
        break;
      }
      accounted += size;
      storage.push({ store: 'parents', id: item.parent.metadata.id, order: item.order, batchId: null, row: item.parent });
      for (const action of item.actions) {
        storage.push({ store: 'actions', id: action.metadata.id, order: item.order, batchId: null, row: action });
      }
      rows++;
      actionCount += item.actions.length;
    }
    if (storage.length) await writeGroups(db, [{ rows: storage }], 1);
    if (next % 256 === 0) progress({ phase: 'seed', rows, accounted });
  }
  return { descriptor, seeded: rows, actionCount, bytes: accounted, headerCount: 0,
    seedThroughputRowsPerSecond: (rows + actionCount) * 1000 / (performance.now() - start) };
}

export async function seed(name, shape, cap, progress = () => {}, candidate = 'rsa', pacedDelayMs = 0, limit = Infinity) {
  const config = shapes[shape];
  if (!config || !Number.isSafeInteger(cap) || cap < 100_000 || cap > 100_000_000) throw Error('Invalid workload.');
  const db = await openDatabase(name);
  if (candidate === 'hpke') {
    try { return await seedHpke(db, config, cap, progress, limit); } finally { db.close(); }
  }
  const protocol = await candidateProtocol(candidate === 'x25519');
  const descriptor = await protocol.setup(password, vault);
  const write = await batchWriter(descriptor, vault.namespace, { protocol });
  await setGeneration(db, 1);
  let accounted = 0;
  let seeded = 0;
  let discarded = 0;
  let wave = 0;
  let headerCount = 0;
  let actionCount = 0;
  let reached = false;
  try {
    while (!reached) {
      const sealed = await Promise.all(Array.from({ length: config.lanes }, async (_, lane) => {
        const templates = Array.from({ length: config.batch }, (_, ordinal) =>
          template(config, lane, ordinal, wave));
        const candidates = templates.map((item, ordinal) => ({ order: item.order, ordinal }));
        const retained = candidates.filter(({ ordinal }) =>
          (ordinal + wave + lane) % config.batch < config.retained);
        const group = await write(templates.map(item => item.parent));
        const actionInput = templates.flatMap(item => item.actions);
        const actions = actionInput.length ? await write(actionInput) : null;
        return { candidates, retained, group, actions };
      }));
      const writes = [];
      for (const { candidates, retained, group, actions } of sealed) {
        const members = [];
        const actionMembers = [];
        const headerBytes = group.bytes + (actions?.bytes ?? 0);
        let cost = headerBytes;
        for (const member of retained) {
          const children = Array.from({ length: config.actions }, (_, i) => ({
            order: member.order, ordinal: member.ordinal * config.actions + i,
          }));
          const entry = group.rows[member.ordinal].metadata.size + children.reduce((total, child) =>
            total + actions.rows[child.ordinal].metadata.size, 0);
          if (accounted + cost + entry > cap) {
            reached = true;
            break;
          }
          cost += entry;
          members.push(member);
          actionMembers.push(...children);
        }
        if (members.length) {
          writes.push(wrapStored(group, members, 'parents'));
          if (actions) writes.push(wrapStored(actions, actionMembers, 'actions'));
          accounted += cost;
          seeded += members.length;
          discarded += candidates.length - members.length;
          actionCount += actionMembers.length;
        }
        if (reached) break;
      }
      if (writes.length) await writeGroups(db, writes, 1);
      headerCount += writes.length;
      wave++;
      if (wave % 32 === 0) progress({ phase: 'seed', rows: seeded, accounted });
      if (pacedDelayMs > 0 && !reached) await new Promise(resolve => setTimeout(resolve, pacedDelayMs));
    }
    return { descriptor, bytes: accounted, seeded, discarded, headerCount, actionCount,
      config, reopenedCounts: null };
  } finally {
    db.close();
  }
}

function redact(record, actions) {
  const { criteria, correlationId, results, ...safe } = record;
  return results ? { ...safe, results: results.map(({ url, ...item }) => item), actions } : safe;
}

export async function exportHistory(name, descriptor, { width = 8, cacheSize = 16,
  first = Infinity, mode = 'export', serialization = 'strings', format = 'json', progress = () => {} } = {}) {
  const db = await openDatabase(name);
  const unlockStarted = performance.now();
  const hpke = descriptor.suite === 'HPKE-v4';
  const reader = hpke ? await (await import('./hpke.mjs')).hpkeReader(descriptor, vault.namespace, password) :
    await batchReader(descriptor, vault.namespace, password, () => true,
      { maxOpen: cacheSize, protocol: await candidateProtocol(descriptor.suite === 'X25519-v3') });
  const unlockMs = performance.now() - unlockStarted;
  const cache = new Map();
  const parts = [];
  const formatters = hpke && mode === 'export' ? Object.fromEntries(
    (format === 'joint' ? formats : [format]).map(name => [name, exportParts(name)])) : null;
  const elapsed = { storage: 0, openAndJoin: 0, serialize: 0, blob: 0 };
  let rows = 0;
  let joined = 0;
  let headersOpened = 0;
  let after = 0;
  let lastProgress = performance.now();
  let matches = 0;
  let maxPageChars = 0;
  const start = performance.now();
  try {
    const persistedCount = await count(db, 'parents');
    while (rows < first) {
      const readAt = performance.now();
      const parents = await loadPage(db, after, Math.min(96, first - rows));
      if (!parents.length) break;
      const related = await loadRelated(db, parents[0].order, parents.at(-1).order, parents, cache);
      elapsed.storage += performance.now() - readAt;
      const openAt = performance.now();
      const headers = new Map(related.headers.map(header => [header.id, header.value]));
      const encrypted = [...parents, ...related.actions];
      const buckets = new Map();
      for (const row of encrypted) {
        if (!buckets.has(row.batchId)) buckets.set(row.batchId, []);
        buckets.get(row.batchId).push(row);
      }
      const opened = new Map();
      const groups = Array.from(buckets);
      if (hpke) {
        for (let offset = 0; offset < encrypted.length; offset += width) {
          await Promise.all(encrypted.slice(offset, offset + width).map(async row => {
            const payload = await reader.open(row.row);
            opened.set(row.id + ':' + row.batchId, payload);
          }));
        }
      } else {
        for (let i = 0; i < groups.length; i += width) {
          const window = groups.slice(i, i + width);
          const required = new Set(window.map(([id]) => id));
          const missing = window.filter(([id]) => !cache.has(id)).length;
          for (const [id, view] of cache) {
            if (cache.size + missing <= cacheSize) break;
            if (!required.has(id)) {
              headers.set(id, view.header);
              view.reader.close();
              cache.delete(id);
            }
          }
          await Promise.all(window.map(async ([id, entries]) => {
            let view = cache.get(id);
            if (!view) {
              const header = headers.get(id);
              view = { header, reader: await reader.openBatch(header) };
              headersOpened++;
            } else {
              cache.delete(id);
            }
            cache.set(id, view);
            // Bound total record crypto even when several headers are active in parallel.
            const recordWidth = Math.max(1, Math.floor(16 / width));
            for (let offset = 0; offset < entries.length; offset += recordWidth) {
              await Promise.all(entries.slice(offset, offset + recordWidth).map(async row => {
                opened.set(row.id + ':' + row.batchId, await view.reader.open(row.row));
              }));
            }
          }));
        }
      }
      const actions = new Map();
      for (const row of related.actions) {
        const value = opened.get(row.id + ':' + row.batchId);
        if (!actions.has(row.order)) actions.set(row.order, []);
        actions.get(row.order).push(value);
      }
      const page = parents.map(row => {
        const parent = opened.get(row.id + ':' + row.batchId);
        const children = (actions.get(row.order) ?? []).filter(action => action.parentId === parent.id);
        joined += children.length;
        return redact(parent, children);
      });
      elapsed.openAndJoin += performance.now() - openAt;
      const renderAt = performance.now();
      if (formatters) {
        for (const formatter of Object.values(formatters)) {
          maxPageChars = Math.max(maxPageChars, formatter.append(page));
        }
      }
      else if (mode === 'export') {
        const chunk = page.map(record => JSON.stringify(record)).join(',');
        maxPageChars = Math.max(maxPageChars, chunk.length);
        if (serialization === 'page-blobs') parts.push(new Blob([chunk]));
        else parts.push(chunk);
      }
      else for (const row of parents) {
        const value = opened.get(row.id + ':' + row.batchId);
        const content = String(value.criteria?.title ?? JSON.stringify(value.facts ?? {}));
        if (content.includes('ABSENT_SYNTHETIC_FILTER_VALUE')) matches++;
      }
      elapsed.serialize += performance.now() - renderAt;
      rows += page.length;
      after = parents.at(-1).order;
      if (performance.now() - lastProgress > 1000 || rows === page.length) {
        progress({ phase: mode, rows, elapsedMs: performance.now() - start });
        lastProgress = performance.now();
      }
      await yieldTask();
    }
    const blobStart = performance.now();
    const complete = formatters ? Object.fromEntries(
      Object.entries(formatters).map(([name, formatter]) => [name, formatter.finish()])) : null;
    const blob = complete ? (complete.json ?? Object.values(complete)[0]) : mode === 'export' ? new Blob(['{"exportVersion":1,"records":[',
      ...parts.flatMap((part, index) => index ? [',', part] : [part]), ']}'],
    { type: 'application/json' }) : null;
    elapsed.blob += performance.now() - blobStart;
    const elapsedMs = performance.now() - start;
    return { rows, joined, matches, headersOpened, firstRequested: first === Infinity ? null : first,
      persistedCount, unlockMs, elapsedMs, rowsPerSecond: rows * 1000 / elapsedMs,
      blobBytes: blob?.size ?? null, blobBytesByFormat: complete && Object.fromEntries(
        Object.entries(complete).map(([name, value]) => [name, value.size])), stagesMs: elapsed, maxPageChars, serialization, format, width, cacheSize, blob };
  } finally {
    reader.lock();
    db.close();
  }
}

export async function storageSecurity(name) {
  const db = await openDatabase(name);
  const other = await openDatabase(name);
  const result = {};
  const make = id => [{
    header: { id, refs: 1, value: 'synthetic' },
    rows: [{ store: 'parents', id, order: id, batchId: id }],
  }];
  try {
    await setGeneration(db, 1);
    const concurrent = await Promise.allSettled([writeGroups(db, make(1), 1), writeGroups(other, make(2), 1)]);
    result.concurrentUnique = concurrent.every(item => item.status === 'fulfilled') &&
      await count(db, 'parents') === 2;
    try { await writeGroups(db, make(3), 1, true); } catch { /* Intentional crash-equivalent transaction abort. */ }
    result.abortedAtomic = await count(db, 'parents') === 2 && await count(db, 'headers') === 2;
    await setGeneration(other, 2);
    try { await writeGroups(db, make(4), 1); } catch { /* Stale connection. */ }
    result.staleGeneration = await count(db, 'parents') === 2;
    await removeParent(db, 1);
    result.lastReferenceDeleted = await count(db, 'parents') === 1 && await count(db, 'headers') === 1;
    await writeGroups(other, [{ header: { id: 9, refs: 2, value: 'synthetic' }, rows: [
      { store: 'parents', id: 9, order: 9, batchId: 9 },
      { store: 'parents', id: 10, order: 10, batchId: 9 },
    ] }], 2);
    await removeParent(db, 9);
    const survivor = await requestResult(other.transaction('headers').objectStore('headers').get(9));
    result.partialDeletionPreservedHeader = survivor?.refs === 1;
    await removeParent(db, 10);
    result.finalSurvivorRemovedHeader = await requestResult(
      other.transaction('headers').objectStore('headers').get(9)) === undefined;

    const raw = crypto.getRandomValues(new Uint8Array(32));
    const key = await crypto.subtle.importKey('raw', raw, 'AES-KW', false, ['wrapKey']);
    raw.fill(0);
    const store = db.transaction('meta', 'readwrite').objectStore('meta');
    await requestResult(store.put(key, 'wrap-only-probe'));
    const persisted = await requestResult(other.transaction('meta').objectStore('meta').get('wrap-only-probe'));
    result.reloadedWrapOnly = persisted.extractable === false && persisted.usages.join(',') === 'wrapKey';
    const dataKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
    const wrapped = await crypto.subtle.wrapKey('raw', dataKey, persisted, 'AES-KW');
    const permissions = await Promise.allSettled([
      crypto.subtle.exportKey('raw', persisted),
      crypto.subtle.unwrapKey('raw', wrapped, persisted, 'AES-KW', 'AES-GCM', false, ['decrypt']),
    ]);
    result.apiRefusedExportAndUnwrap = permissions.every(item => item.status === 'rejected');
    await requestResult(db.transaction('meta', 'readwrite').objectStore('meta').delete('wrap-only-probe'));
    return result;
  } finally {
    db.close();
    other.close();
  }
}

