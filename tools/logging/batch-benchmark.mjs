import { createActivityCrypto } from './crypto.mjs';
import { batchReader, batchWriter } from './batch-prototype.mjs';
import { fixture, password, vault } from '../../tests/activity-crypto-fixtures.mjs';

function summary(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return { n: sorted.length, p50: sorted[Math.ceil(sorted.length * 0.5) - 1],
    p95: sorted[Math.ceil(sorted.length * 0.95) - 1], max: sorted.at(-1) };
}

async function timed(count, work) {
  const values = [];
  for (let index = 0; index < count; index++) {
    const start = performance.now();
    await work();
    values.push(performance.now() - start);
  }
  return summary(values);
}

function collectBatches(rows, size, store, realistic, write, algorithm, byteLimit = Infinity) {
  const inputs = Array.from({ length: rows }, (_, index) => fixture(store, index + 1, realistic));
  const groups = [];
  const encoder = new TextEncoder();
  let group = [];
  let bytes = 0;
  for (const input of inputs) {
    const cost = encoder.encode(JSON.stringify(input)).length;
    if (group.length === size || bytes + cost > byteLimit) {
      groups.push(group);
      group = [];
      bytes = 0;
    }
    group.push(input);
    bytes += cost;
  }
  if (group.length) groups.push(group);
  return async () => {
    const batches = [];
    for (const entries of groups) batches.push(await write(entries, algorithm));
    return batches;
  };
}

function yieldTask() {
  return new Promise(resolve => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      channel.port2.close();
      resolve();
    };
    channel.port2.postMessage(null);
  });
}

async function scan(reader, corpus, count, output) {
  const parts = [];
  let index = 0;
  let batchCount = 0;
  let matched = 0;
  let sliceStart = performance.now();
  while (index < count) {
    const sealed = corpus[batchCount % corpus.length];
    const view = await reader.openBatch(sealed.header);
    try {
      for (let offset = 0; offset < sealed.rows.length && index < count; offset += 16) {
        const rows = sealed.rows.slice(offset, offset + Math.min(16, count - index));
        const decoded = await Promise.all(rows.map(row => view.open(row)));
        if (output) parts.push(decoded.map(record => JSON.stringify(record)).join(','));
        else for (const record of decoded) {
          if (JSON.stringify(record).includes('ABSENT_SYNTHETIC_FILTER_VALUE')) matched++;
        }
        index += rows.length;
        if (performance.now() - sliceStart >= 8) {
          await yieldTask();
          sliceStart = performance.now();
        }
      }
    } finally {
      view.close();
    }
    batchCount++;
  }
  return { batches: batchCount, matches: matched,
    bytes: output ? new Blob(['{"exportVersion":1,"records":[',
      ...parts.flatMap((part, index) => index ? [',', part] : [part]), ']}'],
      { type: 'application/json' }).size : null };
}

function monitor() {
  const delays = [];
  const longTasks = [];
  let heapMax = 0;
  let last = performance.now();
  const available = globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask');
  const observer = available ? new PerformanceObserver(list => {
    longTasks.push(...list.getEntries().map(entry => entry.duration));
  }) : null;
  observer?.observe({ entryTypes: ['longtask'] });
  const interval = setInterval(() => {
    const now = performance.now();
    delays.push(Math.max(0, now - last - 16));
    last = now;
    heapMax = Math.max(heapMax, performance.memory?.usedJSHeapSize ?? 0);
  }, 16);
  return {
    result: () => ({ timerLag: summary(delays), jsHeapPeakBytes: heapMax || null,
      longTasks: available ? longTasks.length : null,
      longestTaskMs: longTasks.length ? Math.max(...longTasks) : null }),
    stop() { clearInterval(interval); observer?.disconnect(); },
  };
}

async function phase(work) {
  const metrics = monitor();
  try {
    const value = await work();
    await new Promise(resolve => setTimeout(resolve, 60));
    return { ...value, responsiveness: metrics.result() };
  } finally {
    metrics.stop();
  }
}

// Screening only. Excludes password lifecycle and payload AEAD, so it is a lower-bound comparator.
async function ecdhProbe() {
  const subtle = crypto.subtle;
  const ecdh = { name: 'ECDH', namedCurve: 'P-256' };
  const recipient = await subtle.generateKey(ecdh, false, ['deriveBits']);
  const info = new TextEncoder().encode('comic-finder/experimental/ecdh-record-wrap/v1');
  async function wrappingKey(publicKey, privateKey, usage) {
    const shared = new Uint8Array(await subtle.deriveBits({ name: 'ECDH', public: publicKey },
      privateKey, 256));
    try {
      const material = await subtle.importKey('raw', shared, 'HKDF', false, ['deriveKey']);
      return await subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info },
        material, { name: 'AES-KW', length: 256 }, false, [usage]);
    } finally {
      shared.fill(0);
    }
  }
  const wrapped = [];
  const writes = await timed(128, async () => {
    const ephemeral = await subtle.generateKey(ecdh, true, ['deriveBits']);
    const key = await wrappingKey(recipient.publicKey, ephemeral.privateKey, 'wrapKey');
    const dataKey = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
    wrapped.push({
      publicPoint: await subtle.exportKey('raw', ephemeral.publicKey),
      key: await subtle.wrapKey('raw', dataKey, key, 'AES-KW'),
    });
  });
  const reads = await timed(5, async () => {
    for (let offset = 0; offset < wrapped.length; offset += 16) {
      await Promise.all(wrapped.slice(offset, offset + 16).map(async item => {
        const point = await subtle.importKey('raw', item.publicPoint, ecdh, false, []);
        const key = await wrappingKey(point, recipient.privateKey, 'unwrapKey');
        await subtle.unwrapKey('raw', item.key, key, 'AES-KW', 'AES-GCM', false, ['decrypt']);
      }));
    }
  });
  return { rows: wrapped.length, writePerRowMs: writes, unwrapScanMs: reads,
    wrappedBytesPerRow: wrapped[0].publicPoint.byteLength + wrapped[0].key.byteLength };
}

export async function batchBenchmark({ full = true, progress = () => {} } = {}) {
  const rows = 512;
  const samples = 5;
  const protocol = createActivityCrypto();
  const descriptor = await protocol.setup(password, vault);
  const write = await batchWriter(descriptor, vault.namespace);
  const report = { environment: { browser: globalThis.navigator?.userAgent ?? null,
    runtime: globalThis.process?.versions.node ?? null, width: 16, rows, samples, full },
  comparisons: [], capacities: [] };

  for (const algorithm of ['AES-KW', 'AES-GCM']) {
    for (const size of [1, 16, 64, 256]) {
      progress(`${algorithm}, up to ${size} per batch`);
      const make = collectBatches(rows, size, 'searchActivity', true, write, algorithm);
      // All write samples run before an unlocked reader exists.
      const writes = await phase(async () => ({ elapsed: await timed(samples, make) }));
      const corpus = await make();
      const headerCount = corpus.length;
      const reader = await batchReader(descriptor, vault.namespace, password);
      try {
        const reads = await phase(async () => ({
          first50: await timed(samples, () => scan(reader, corpus, 50, false)),
          noMatch: await timed(samples, () => scan(reader, corpus, rows, false)),
          blob: await timed(samples, () => scan(reader, corpus, rows, true)),
        }));
        const bytes = corpus.reduce((total, batch) => total + batch.bytes +
          batch.rows.reduce((sum, row) => sum + row.metadata.size, 0), 0);
        report.comparisons.push({ algorithm, size, headerCount, bytes, writes, reads,
          sealMs: summary(corpus.map(batch => batch.sealMs)) });
      } finally {
        reader.lock();
      }
    }
  }

  // Short foreground flush policy probe. Four records per group at a 16 ms arrival cadence.
  report.paced = await phase(async () => {
    const arrivals = 64;
    const flushes = [];
    const pending = [];
    for (let i = 1; i <= arrivals; i++) {
      await new Promise(resolve => setTimeout(resolve, 16));
      pending.push(fixture('searchActivity', i, true));
      if (pending.length === 4) {
        const start = performance.now();
        await write(pending.splice(0), 'AES-KW');
        flushes.push(performance.now() - start);
      }
    }
    return { arrivals, flushMs: summary(flushes) };
  });

  const makeActions = collectBatches(64, 16, 'searchActions', true, write, 'AES-KW');
  const actionWrite = await timed(samples, makeActions);
  const actionCorpus = await makeActions();
  const actionReader = await batchReader(descriptor, vault.namespace, password);
  try {
    report.actions = { rows: 64, write: actionWrite,
      open: await timed(samples, () => scan(actionReader, actionCorpus, 64, false)),
      bytes: actionCorpus.reduce((sum, batch) => sum + batch.bytes +
        batch.rows.reduce((total, row) => total + row.metadata.size, 0), 0) };
  } finally {
    actionReader.lock();
  }

  for (const store of ['searchActivity', 'diagnostics']) {
    for (const realistic of [true, false]) {
      progress(`${store}, ${realistic ? 'realistic' : 'compact'} capacity workload`);
      const sparse = await collectBatches(64, 1, store, realistic, write, 'AES-KW')();
      const corpus = await collectBatches(rows, 256, store, realistic, write, 'AES-KW', 256 * 1024)();
      const reader = await batchReader(descriptor, vault.namespace, password);
      try {
        const accounted = corpus.reduce((total, batch) => total + batch.bytes +
          batch.rows.reduce((sum, row) => sum + row.metadata.size, 0), 0);
        const sparseAccounted = sparse.reduce((total, batch) => total + batch.bytes +
          batch.rows[0].metadata.size, 0);
        const noMatch = await timed(samples, () => scan(reader, corpus, rows, false));
        const blob = await timed(samples, () => scan(reader, corpus, rows, true));
        const sparseBlob = await timed(samples, () => scan(reader, sparse, 64, true));
        const capacities = store === 'searchActivity' ? [20_000_000, 100_000_000] : [5_000_000, 50_000_000];
        const workloads = [];
        for (const cap of capacities) {
          const count = Math.floor(cap / (accounted / rows));
          const sparseRecords = Math.floor(cap / (sparseAccounted / 64));
          const workload = { cap, count, sparseRecords, sparseExportEstimateMs: sparseBlob.p95 * sparseRecords / 64,
            noMatchEstimateMs: noMatch.p95 * count / rows, blobEstimateMs: blob.p95 * count / rows };
          if (full) {
            workload.actual = await phase(async () => {
              let result;
              const blobElapsed = await timed(3, async () => { result = await scan(reader, corpus, count, true); });
              const filterElapsed = await timed(3, () => scan(reader, corpus, count, false));
              return { blobElapsed, filterElapsed, ...result };
            });
          }
          workloads.push(workload);
        }
        report.capacities.push({ store, realistic, packedBatchSizes: corpus.map(batch => batch.rows.length), accounted, sparseAccounted, noMatch, blob, sparseBlob, workloads });
      } finally {
        reader.lock();
      }
    }
  }
  report.ecdhScreening = await ecdhProbe();
  return report;
}
