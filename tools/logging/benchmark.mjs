import { createActivityCrypto } from './crypto.mjs';
import { fixture, password, vault } from '../../tests/activity-crypto-fixtures.mjs';

function distribution(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const percentile = p => sorted[Math.ceil(p * sorted.length) - 1];
  return { n: sorted.length, p50: percentile(0.5), p95: percentile(0.95), max: sorted.at(-1) };
}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function time(operation, measurements) {
  const start = performance.now();
  const value = await operation();
  measurements.push(performance.now() - start);
  return value;
}

async function collect(count, operation) {
  const durations = [];
  for (let index = 0; index < count; index++) {
    await time(() => operation(index), durations);
  }
  return distribution(durations);
}

async function batches(count, width, operation) {
  for (let start = 0; start < count; start += width) {
    await Promise.all(Array.from({ length: Math.min(width, count - start) },
      (_, offset) => operation(start + offset)));
  }
}

export async function benchmark({ samples = 5, rows = 600, exhaustive = false, capacityCheck = false,
  progress = () => {} } = {}) {
  if (!Number.isInteger(samples) || samples < 3 || samples > 30 ||
      !Number.isInteger(rows) || rows < 50 || rows > 2000) throw Error('Invalid benchmark size.');
  const protocol = createActivityCrypto();
  const longTasks = [];
  const lag = [];
  const memory = [];
  const hasLongTasks = globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask');
  const observer = hasLongTasks ? new PerformanceObserver(list => {
    longTasks.push(...list.getEntries().map(entry => entry.duration));
  }) : null;
  observer?.observe({ entryTypes: ['longtask'] });
  let tick = performance.now();
  const interval = setInterval(() => {
    const now = performance.now();
    lag.push(Math.max(0, now - tick - 16));
    tick = now;
    const heap = performance.memory?.usedJSHeapSize;
    if (typeof heap === 'number') memory.push(heap);
  }, 16);
  try {
    progress('Measuring keys and passwords');
    const report = { environment: {
      browser: typeof navigator === 'undefined' ? null : navigator.userAgent,
      runtime: typeof process === 'undefined' ? null : process.versions.node,
      width: 8, samples, corpusRecords: rows, exhaustive, capacityCheck,
    } };
    report.keyPair = await collect(samples, () => protocol.generatePair());
    let descriptor;
    report.setup = await collect(samples, async () => { descriptor = await protocol.setup(password, vault); });
    report.unlock = await collect(samples, async () => {
      (await protocol.unlock(descriptor, vault.namespace, password)).lock();
    });
    report.rewrap = await collect(samples, () => protocol.rewrap(
      descriptor, vault.namespace, password, 'Synthetic replacement password'));
    const writer = await protocol.writer(descriptor, vault.namespace);
    report.individual = {};
    for (const store of ['searchActivity', 'searchActions', 'diagnostics']) {
      let envelope;
      const make = index => fixture(store, index + 1, true);
      const encrypt = await collect(50, async index => {
        const input = make(index);
        envelope = await writer(input.routing, input.payload);
      });
      const reader = await protocol.unlock(descriptor, vault.namespace, password);
      const decrypt = await collect(50, () => reader.open(envelope));
      reader.lock();
      report.individual[store] = { bytes: envelope.metadata.size, encrypt, decrypt };
    }
    report.lockedWrites = {};
    for (const [name, width, paced] of [['sustained', 1, true], ['burst', 8, false]]) {
      const count = paced ? 50 : rows;
      report.lockedWrites[name] = { count, elapsedMs: await collect(samples, () =>
        batches(count, width, async index => {
          const input = fixture(['searchActivity', 'searchActions', 'diagnostics'][index % 3],
            index + 1, true);
          await writer(input.routing, input.payload);
          if (paced) await delay(16);
        })) };
    }
    report.corpora = [];
    for (const store of ['searchActivity', 'diagnostics']) {
      for (const realistic of [true, false]) {
        progress(`Measuring ${store} (${realistic ? 'realistic' : 'high record count'})`);
        const corpus = [];
        await batches(rows, 8, async index => {
          const input = fixture(store, index + 1, realistic);
          corpus[index] = await writer(input.routing, input.payload);
        });
        const bytes = corpus.reduce((total, row) => total + row.metadata.size, 0);
        const reader = await protocol.unlock(descriptor, vault.namespace, password);
        const scan = (count, exportRows) => batches(count, 8, async index => {
          const payload = await reader.open(corpus[index % rows]);
          // Exercise JSON rendering or a no-match content predicate without caching plaintext.
          if (exportRows) JSON.stringify(payload);
          else JSON.stringify(payload).includes('ABSENT_SYNTHETIC_FILTER_VALUE');
        });
        const first50 = await collect(samples, () => scan(50, false));
        const noMatch = await collect(samples, () => scan(rows, false));
        const serialize = await collect(samples, () => scan(rows, true));
        const capacities = (store === 'searchActivity' ? [20_000_000, 100_000_000] :
          [5_000_000, 50_000_000]).map(capacity => {
          const records = Math.floor(capacity / (bytes / rows));
          return { capacity, records, estimatedFilterP95Ms: noMatch.p95 * records / rows,
            estimatedExportP95Ms: serialize.p95 * records / rows };
        });
        if (capacityCheck && realistic && store === 'searchActivity') {
          for (const capacity of capacities) {
            progress(`Validating search export at ${capacity.capacity} accounted bytes`);
            const durations = [];
            await time(() => scan(capacity.records, true), durations);
            capacity.measuredCapacityEquivalentExportMs = durations[0];
          }
        }
        if (exhaustive) {
          // Repeat decrypts at capacity-equivalent counts. The bounded corpus is reused.
          for (const capacity of capacities) {
            capacity.measuredCapacityEquivalentExportMs = await collect(3,
              () => scan(capacity.records, true));
            capacity.measuredCapacityEquivalentFilterMs = await collect(3,
              () => scan(capacity.records, false));
          }
        }
        reader.lock();
        report.corpora.push({ store, realistic, bytes, first50, noMatch, serialize, capacities });
      }
    }
    await delay(100);
    report.responsiveness = { timerLagMs: distribution(lag),
      longTasks: hasLongTasks ? longTasks.length : null,
      longestTaskMs: longTasks.length ? Math.max(...longTasks) : null,
      jsHeapBytes: memory.length ? { min: Math.min(...memory), max: Math.max(...memory) } : null };
    return report;
  } finally {
    clearInterval(interval);
    observer?.disconnect();
  }
}
