import { requestResult } from './fragmentation-db.mjs';
import { formats } from './hpke-export.mjs';
import { distribution } from './fragmentation-profile.mjs';

const cases = ['packed', 'paced', 'fragmented', 'compact', 'singleton'];

function workerTask(data, { progress = () => {}, cancelPhase, signal } = {}) {
  signal?.throwIfAborted();
  const worker = new Worker(new URL('./fragmentation-worker.mjs', import.meta.url), { type: 'module' });
  const started = performance.now();
  const samples = [];
  const delays = [];
  let lastProgress = null;
  let progressReports = 0;
  let firstProgressMs = null;
  const longTasks = [];
  const supportsLongTasks = globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask');
  const observer = supportsLongTasks ? new PerformanceObserver(list => {
    longTasks.push(...list.getEntries().map(item => item.duration));
  }) : null;
  observer?.observe({ entryTypes: ['longtask'] });
  let peakHeapBytes = 0;
  let tick = performance.now();
  const timer = setInterval(() => {
    const now = performance.now();
    const lagMs = Math.max(0, now - tick - 16);
    samples.push(lagMs);
    if (lagMs >= 50 && delays.length < 32) delays.push({
      elapsedMs: now - started, lagMs, visibility: document.visibilityState, lastProgress,
    });
    tick = now;
    peakHeapBytes = Math.max(peakHeapBytes, performance.memory?.usedJSHeapSize ?? 0);
  }, 16);

  return new Promise((resolve, reject) => {
    let settled = false;
    const abort = () => finish(null, signal.reason);
    signal?.addEventListener('abort', abort, { once: true });

    function finish(result, error) {
      if (settled) return;
      settled = true;
      signal?.removeEventListener('abort', abort);
      worker.terminate();
      clearInterval(timer);
      if (observer) {
        longTasks.push(...observer.takeRecords().map(item => item.duration));
        observer.disconnect();
      }
      if (error) {
        reject(error);
        return;
      }
      if (result.workerTelemetry) {
        const { startedAtOriginMs, ...measurements } = result.workerTelemetry;
        result.workerTelemetry = {
          ...measurements,
          windowStartOffsetMs: startedAtOriginMs - (performance.timeOrigin + started),
        };
      }
      resolve({ ...result, deliveredElapsedMs: performance.now() - started, progressReports, firstProgressMs,
        responsiveness: { timerLag: distribution(samples), delayedTicks: delays, peakHeapBytes: peakHeapBytes || null,
          longTasks: supportsLongTasks ? longTasks.length : null,
          longestTaskMs: longTasks.length ? Math.max(...longTasks) : null } });
    }
    worker.onerror = event => finish(null, Error(event.message));
    worker.onmessage = ({ data: message }) => {
      if (message.error) finish(null, Error(message.error));
      else if (message.result) finish(message.result);
      else if (message.progress) {
        lastProgress = message.progress;
        progressReports++;
        firstProgressMs ??= performance.now() - started;
        progress(message.progress);
        if (message.progress.phase === cancelPhase) {
          const stop = performance.now();
          worker.onmessage = () => {};
          worker.terminate();
          finish({ canceled: true, rowsBeforeCancellation: message.progress.rows,
            terminationCallMs: performance.now() - stop, exportDelivered: false, resultDelivered: false,
            phase: cancelPhase });
        }
      }
    };
    worker.postMessage(data);
  });
}

export async function fragmentationBenchmark({ matrix = 'focus', startCase = 0, signal, progress = () => {}, checkpoint = () => {} } = {}) {
  const report = { version: 1, environment: { browser: navigator.userAgent, matrix },
    cases: [], security: null, profile: null };
  const prefix = 'cf-synthetic-fragmentation-' + crypto.randomUUID();
  const run = async (task, name, parameters = {}, options = {}) => {
    progress({ phase: task, name });
    return workerTask({ task, name, ...parameters }, { progress, signal, ...options });
  };
  const securityName = prefix + '-security';
  try {
    report.security = await run('security', securityName);
  } finally {
    await requestResult(indexedDB.deleteDatabase(securityName));
  }
  report.profile = await run('profile', prefix);
  if (matrix === 'profile') return report;
  const hpke = matrix.startsWith('hpke');
  const platformGate = (limit, mb, shape) => {
    const phone = /iPhone|iPod/.test(navigator.userAgent);
    if (limit === 100) return phone ? 3000 : 2000;
    if (mb === (shape.startsWith('diagnostic') ? 5 : 20)) return phone ? 20000 : 10000;
    return phone ? 60000 : 30000;
  };
  const selection = matrix === 'hpke-filter' ? [['compact', 20]] :
    matrix === 'hpke-lag' ? [['compact', 100]] : matrix === 'hpke-smoke' ? [['packed', 0.15, 100], ['diagnostic', 0.15, 100]] :
    matrix === 'hpke-small' ? [['packed', 20, 100], ['diagnostic', 5, 100]] :
    hpke ? [['packed', 20, 100], ['diagnostic', 5, 100], ['packed', 20], ['compact', 20],
      ['diagnostic', 5], ['packed', 100], ['compact', 100], ['diagnostic', 50]] :
    matrix === 'diagnostic' ? [['diagnostic', 5], ['diagnostic', 50],
    ['diagnostic-singleton', 5], ['diagnostic-singleton', 50]] :
    matrix === 'x25519' ? [['singleton', 20], ['singleton', 100], ['compact', 100],
      ['diagnostic-singleton', 50]] :
    matrix === 'tune' ? [['fragmented', 20]] : matrix === 'full' ? cases.flatMap(shape => [[shape, 20], [shape, 100]]) :
    matrix === 'smoke' ? cases.map(shape => [shape, 0.15]) :
    [['packed', 20], ['compact', 100], ['paced', 20], ['fragmented', 20], ['fragmented', 100], ['singleton', 20]];
  if (!Number.isInteger(startCase) || startCase < 0 || startCase >= selection.length) throw Error('Invalid starting case.');
  report.startCase = startCase;
  for (const [shape, mb, limit] of selection.slice(startCase)) {
    const name = prefix + '-' + shape;
    try {
      const seeded = await run('seed', name, { shape, cap: Math.round(mb * 1_000_000),
        candidate: hpke ? 'hpke' : matrix === 'x25519' ? 'x25519' : 'rsa', limit });
      const { descriptor, ...metadata } = seeded;
      if (matrix === 'hpke-filter') {
        const options = { mode: 'filter' };
        const filter = await run('export', name, { descriptor, options });
        const cancellation = await run('cancel', name, { descriptor, options }, { cancelPhase: 'filter' });
        if (filter.rows !== metadata.seeded || filter.matches !== 0 || filter.blobBytes !== null ||
            filter.progressReports < 2 || !cancellation.canceled || cancellation.resultDelivered) {
          throw Error('Filtering progress/cancellation verification failed.');
        }
        report.cases.push({ shape, mb, seed: metadata, filter, cancellation });
        checkpoint(report);
        continue;
      }
      const exportOptions = hpke || matrix === 'x25519' ?
        { serialization: 'page-blobs', ...(matrix === 'hpke-lag' ? { traceLag: true } : {}) } : {};
      const first = await run('export', name, { descriptor, options: { ...exportOptions, first: 50 } });
      const formatRuns = {};
      let exported;
      if (hpke) {
        const sampleTarget = matrix === 'hpke-smoke' ? 1 : matrix === 'hpke-lag' ? 3 :
          limit || ['hpke-acceptance', 'hpke-joint'].includes(matrix) ? 20 : 5;
        const gateMs = platformGate(limit, mb, shape);
        const selectedFormats = matrix === 'hpke-lag' ? ['joint', 'json'] : matrix === 'hpke-joint' ? ['joint'] : formats;
        for (const format of selectedFormats) {
          const samples = [];
          for (let i = 0; i < sampleTarget; i++) {
            const sample = await run('export', name, { descriptor, options: { ...exportOptions, format } });
            if (!sample.firstChunkRedacted || sample.rows !== seeded.seeded ||
                sample.joined !== seeded.actionCount) throw Error('HPKE export fixture verification failed.');
            samples.push(sample);
            // Two misses make a nearest-rank p95 pass impossible for a planned 20-sample run.
            if (samples.filter(item => item.elapsedMs > gateMs).length >= 2) break;
          }
          formatRuns[format] = { sampleTarget, gateMs, samples,
            durationMs: distribution(samples.map(sample => sample.elapsedMs)) };
        }
        exported = (formatRuns.json ?? formatRuns.joint).samples[0];
      } else exported = await run('export', name, { descriptor, options: exportOptions });
      // Measure absent-match work separately on bounded cases, avoiding a second full sparse scan.
      const filter = shape === 'compact' || shape === 'fragmented' || matrix === 'smoke' || (hpke && mb >= 50) ?
        await run('export', name, { descriptor, options: { ...exportOptions, mode: 'filter' } }) : null;
      const tuning = [];
      if (matrix === 'tune') {
        for (const options of [{ width: 1, cacheSize: 1 }, { width: 4, cacheSize: 8 },
          { width: 8, cacheSize: 16, serialization: 'page-blobs' }]) {
          tuning.push(await run('export', name, { descriptor, options }));
        }
      }
      const cancellation = await run('cancel', name, { descriptor }, { cancelPhase: 'export' });
      report.cases.push({ shape, mb, ...(hpke ? { limit: limit ?? null, formatRuns } : {}),
        seed: metadata, first, exported, filter, tuning, cancellation });
      checkpoint(report);
    } finally {
      await requestResult(indexedDB.deleteDatabase(name));
    }
  }
  return report;
}

if (document.querySelector('#fragmentation')) {
  const button = document.querySelector('#fragmentation');
  const status = document.querySelector('#status');
  const results = document.querySelector('#results');
  const stop = document.querySelector('#cancel-fragmentation');
  let controller;
  stop.addEventListener('click', () => controller?.abort());
  button.addEventListener('click', async () => {
    const controls = [...document.querySelectorAll('button')];
    controls.forEach(control => { control.disabled = true; });
    controller = new AbortController();
    stop.disabled = false;
    try {
      const result = await fragmentationBenchmark({
        signal: controller.signal,
        matrix: document.querySelector('#fragmentation-matrix').value,
        startCase: Number(button.dataset.startCase ?? 0),
        checkpoint: partial => {
          results.textContent = JSON.stringify(partial, null, 2);
          document.querySelector('#save-fragmentation').disabled = false;
        },
        progress: event => {
          status.textContent = [event.phase, event.name?.split('-').at(-1), event.rows].filter(Boolean).join(' ');
        },
      });
      results.textContent = JSON.stringify(result, null, 2);
      status.textContent = 'Fragmentation benchmark complete';
      document.querySelector('#save-fragmentation').disabled = false;
    } catch (error) {
      status.textContent = controller.signal.aborted ? 'Benchmark canceled. Pending results discarded.' :
        'Fragmentation benchmark failed (' + error.message + ')';
    } finally {
      controller = null;
      stop.disabled = true;
      controls.filter(control => !['save-fragmentation', 'cancel-fragmentation'].includes(control.id))
        .forEach(control => { control.disabled = false; });
    }
  });
  document.querySelector('#save-fragmentation').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([results.textContent], { type: 'application/json' }));
    const download = document.createElement('a');
    download.href = url;
    download.download = 'comic-finder-fragmentation-benchmark.json';
    download.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  button.dataset.ready = 'true';
}
