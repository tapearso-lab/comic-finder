import { count, openDatabase } from './fragmentation-db.mjs';
import { exportHistory, seed, storageSecurity } from './fragmentation-workload.mjs';
import { profileNative } from './fragmentation-profile.mjs';

self.onmessage = async ({ data }) => {
  const { task, name, shape, cap, descriptor, options, candidate, limit } = data;
  const startedAt = performance.now();
  let latestProgress = null;
  let tick = startedAt;
  let maximumLagMs = 0;
  let peakWorkerHeapBytes = null;
  const delayedTicks = [];
  const timer = options?.traceLag ? setInterval(() => {
    const now = performance.now();
    const lagMs = Math.max(0, now - tick - 16);
    tick = now;
    maximumLagMs = Math.max(maximumLagMs, lagMs);
    const heapBytes = performance.memory?.usedJSHeapSize;
    if (Number.isFinite(heapBytes)) peakWorkerHeapBytes = Math.max(peakWorkerHeapBytes ?? 0, heapBytes);
    if (lagMs >= 50 && delayedTicks.length < 32) {
      delayedTicks.push({ elapsedMs: now - startedAt, lagMs, latestProgress });
    }
  }, 16) : null;
  const progress = event => {
    latestProgress = event;
    self.postMessage({ progress: event });
  };
  try {
    let result;
    if (task === 'seed') {
      const started = performance.now();
      result = await seed(name, shape, cap, progress, candidate, 0, limit);
      result.seedMs = performance.now() - started;
    } else if (task === 'export' || task === 'cancel') {
      const db = await openDatabase(name);
      const reopenedCounts = {};
      try {
        for (const store of ['headers', 'parents', 'actions']) reopenedCounts[store] = await count(db, store);
      } finally {
        db.close();
      }
      const { blob, ...metrics } = await exportHistory(name, descriptor, { ...options, progress });
      const prefix = blob && await blob.slice(0, 4096).text();
      result = { ...metrics, reopenedCounts,
        firstChunkRedacted: blob ? !prefix.includes('SYNTHETIC-SECRET') && !prefix.includes('"criteria":{') &&
          !prefix.includes('"url":') : null };
    } else if (task === 'security') {
      result = await storageSecurity(name);
    } else if (task === 'profile') {
      result = await profileNative();
    } else {
      throw Error('Unknown synthetic worker task.');
    }
    if (timer) result.workerTelemetry = {
      startedAtOriginMs: performance.timeOrigin + startedAt,
      maximumLagMs, delayedTicks, peakWorkerHeapBytes,
    };
    self.postMessage({ result });
  } catch (error) {
    self.postMessage({ error: String(error) + (error.stack?.split('\n').slice(1, 2).join(' ') ?? '') });
  } finally {
    if (timer) clearInterval(timer);
  }
};
