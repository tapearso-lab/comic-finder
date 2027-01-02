// Local-only Chromium benchmark. Requires a Node runtime with native fetch and WebSocket.
import { createServer } from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { readFile, stat, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect } from './chromium-cdp.mjs';

const chrome = process.env.CHROME_BINARY ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = new URL('../', import.meta.url);
const mount = process.argv[3] ?? '/';
if (!['/', '/comic-finder/'].includes(mount)) throw Error('Use / or /comic-finder/ for the deployment path');
const resources = new Map([
  ['index.html', 'text/html'], ['styles.css', 'text/css'], ['favicon.svg', 'image/svg+xml'],
  ['data/dealers.runtime.json', 'application/json'], ['tests/performance-page.mjs', 'text/javascript'],
  ...['app', 'activity/capture', 'activity/destinations', 'activity/storage', 'activity/database',
    'activity/hpke', 'activity/recipient', 'activity/records', 'runtime-directory', 'criteria', 'disclosures', 'logger', 'search', 'planner-core', 'view', 'reeces', 'dale-roberts',
    'high-grade-comics', 'qualitycomix', 'superworld', 'mycomicshop', 'comicconnect', 'comiclink', 'worldwide-comics', 'heritage-auctions', 'hipcomic', 'wtc-comics'].map(name => [`js/${name}.mjs`, 'text/javascript']),
]);
const captureMode = process.argv[2] === '--capture';
const baseline = new Map();
const candidate = new Map();
let before = false;
if (captureMode) {
  for (const name of resources.keys()) {
    if (!name.startsWith('js/') || name.includes('activity/')) continue;
    candidate.set(name, await readFile(new URL(name, root)));
    // The historical search module still contains its planner.
    if (name === 'js/planner-core.mjs') continue;
    baseline.set(name, execFileSync('git', ['show', 'cd5ea5ebf84cd605bb4b1c1f56ccbc1b5243d907:' + name]));
  }
}
// #094-C1. Serve the verification imports even with verification OFF.
// These modules were absent from the historical capture baseline.
for (const name of ['browser-gateway', 'reeces-scope', 'verification', 'verification-results', 'verification-wire']) {
  resources.set('js/' + name + '.mjs', 'text/javascript');
}
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const name = pathname.startsWith(mount) ? (pathname.slice(mount.length) || 'index.html') : null;
  const type = resources.get(name);
  if (!type) {
    response.writeHead(404).end();
    return;
  }
  try {
    const file = new URL(name, root);
    const modified = (await stat(file)).mtime.toUTCString();
    const headers = { 'Content-Type': type, 'Last-Modified': modified };
    if (request.headers['if-modified-since'] === modified) response.writeHead(304, headers).end();
    else response.writeHead(200, headers).end(((before ? baseline : candidate).get(name) ?? await readFile(file)));
  } catch {
    response.writeHead(500).end();
  }
});

function observeStartup(measureBody) {
  const supported = PerformanceObserver.supportedEntryTypes;
  const perf = globalThis.__comicFinderStartup = {
    ready: null, lcp: null, metadataJson: null, taskEntries: supported.includes('longtask') ? [] : null,
  };
  const json = Response.prototype.json;
  Response.prototype.json = async function (...args) {
    if (!this.url.endsWith('/data/dealers.runtime.json')) return json.apply(this, args);
    const start = performance.now();
    try {
      return await json.apply(this, args);
    } finally {
      perf.metadataJson = performance.now() - start;
    }
  };
  // Keep body-through-parse timing for the split directory loader in the
  // general benchmark. The paired readiness probe uses neither this hook nor its timing.
  if (measureBody) {
    const text = Response.prototype.text;
    Response.prototype.text = async function (...args) {
      if (!this.url.endsWith('/data/dealers.runtime.json')) return text.apply(this, args);
      const start = performance.now();
      const body = await text.apply(this, args);
      Response.prototype.text = text;
      const parse = JSON.parse;
      JSON.parse = function (source, ...options) {
        if (source !== body) return parse(source, ...options);
        JSON.parse = parse;
        try { return parse(source, ...options); }
        finally { perf.metadataJson = performance.now() - start; }
      };
      return body;
    };
  }
  if (supported.includes('largest-contentful-paint')) {
    new PerformanceObserver(list => {
      perf.lcp = list.getEntries().at(-1)?.startTime ?? perf.lcp;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  }
  if (perf.taskEntries) {
    new PerformanceObserver(list => perf.taskEntries.push(...list.getEntries().map(entry => ({
      start: entry.startTime, duration: entry.duration,
    }))))
      .observe({ type: 'longtask', buffered: true });
  }
  const ready = new MutationObserver(() => {
    const controls = document.querySelector('#controls');
    if (controls && !controls.disabled) {
      perf.ready = performance.now();
      ready.disconnect();
    }
  });
  ready.observe(document, { subtree: true, attributes: true, attributeFilter: ['disabled'] });
}

async function poll(run) {
  for (let attempt = 0; attempt < 150; attempt++) {
    const value = await run();
    if (value) return value;
    await delay(40);
  }
  throw Error('Timed out waiting for Chromium or app readiness');
}

function summarize(values) {
  const sorted = values.toSorted((a, b) => a - b);
  return { count: sorted.length, p50: sorted[Math.ceil(sorted.length * .5) - 1],
    p95: sorted[Math.ceil(sorted.length * .95) - 1], max: sorted.at(-1) };
}

async function measureRetention(evaluate, call, paced) {
  const total = retentionTaskCheck ? 1000 : 10000;
  const batchSize = 250;
  const measurement = { paced, total, batchSize, checkpoints: [], batches: [] };
  await evaluate('__bench.prepareRetention()');
  const checkpoint = async count => {
    await call('HeapProfiler.collectGarbage');
    const sample = { count, ...await evaluate('__bench.retentionCounts()'),
      heap: await call('Runtime.getHeapUsage'), dom: await call('Memory.getDOMCounters') };
    measurement.checkpoints.push(sample);
    process.stderr.write(`${paced ? 'paced' : 'burst'} checkpoint ${JSON.stringify(sample)}\n`);
  };
  await checkpoint(0);
  const submitTimes = [];
  for (let offset = 0; offset < total; offset += batchSize) {
    const batch = await evaluate(`__bench.repeatMixed(${offset}, ${batchSize}, ${paced})`);
    const count = offset + batchSize;
    submitTimes.push(...batch.submitTimes);
    measurement.batches.push({ count, submit: summarize(batch.submitTimes),
      start: batch.start, end: batch.end, elapsed: batch.elapsed });
    if (count % 1000 === 0) {
      await checkpoint(count);
    }
  }
  // The browser can deliver Long Task entries after the measured task and its next timer.
  const tasks = await evaluate('new Promise(resolve => setTimeout(() => resolve(__comicFinderStartup.taskEntries), 180))');
  for (const batch of measurement.batches) {
    batch.longTasks = tasks?.filter(task => task.start < batch.end && task.start + task.duration > batch.start)
      .map(task => task.duration) ?? null;
  }
  measurement.submit = summarize(submitTimes);
  return measurement;
}

async function measureSession(viewport, cpuRate, workloads) {
  const profile = await mkdtemp(join(tmpdir(), 'comic-finder-perf-'));
  const args = [
    '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-proxy-server',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank',
  ];
  const child = spawn(chrome, args, { stdio: 'ignore' });
  const exited = once(child, 'exit');
  let devtools;
  try {
    const launchStarted = performance.now();
    const [port] = (await poll(async () => {
      if (child.exitCode !== null) throw Error('Chromium exited before DevTools became available');
      return readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => null);
    })).split('\n');
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    devtools = await connect(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
    const launchMs = performance.now() - launchStarted;
    const { call } = devtools;
    const evaluate = async expression => {
      const { result, exceptionDetails } = await call('Runtime.evaluate', {
        expression, awaitPromise: true, returnByValue: true,
      });
      if (exceptionDetails) throw Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    };
    const startup = search => poll(() => evaluate(`(() => {
      const sample = globalThis.__comicFinderStartup;
      if (location.search !== ${JSON.stringify(search)} || !sample?.ready || document.readyState !== 'complete' || performance.now() < sample.ready + 180) return null;
      const nav = performance.getEntriesByType('navigation')[0];
      const metadata = performance.getEntriesByType('resource').find(entry => entry.name.endsWith('/data/dealers.runtime.json'));
      if (!metadata) throw Error('Missing startup metadata timing');
      const entries = performance.getEntriesByType('resource');
      const logger = entries.find(e => new URL(e.name).pathname.endsWith('/js/logger.mjs'));
      const activity = entries.filter(e => e.name.includes('/js/activity/'));
      return { loggerMs: logger?.duration, firstActivity: activity.length ? Math.min(...activity.map(e => e.startTime)) : null,
        dcl: nav.domContentLoadedEventEnd, ready: sample.ready, lcp: sample.lcp,
        metadataJson: sample.metadataJson, documentStatus: nav.responseStatus, metadataStatus: metadata.responseStatus,
        afterMetadata: sample.ready - metadata.responseEnd,
        longTasks: sample.taskEntries?.map(task => task.duration) ?? null, metadataDuration: metadata.duration, metadataEnd: metadata.responseEnd,
        metadataTransfer: metadata.transferSize,
        initProxy: metadata.startTime,
        resources: performance.getEntriesByType('resource').map(entry => new URL(entry.name).pathname) };
    })()`));
    await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride', { ...viewport, deviceScaleFactor: 1, mobile: false });
    if (cpuRate !== 1) await call('Emulation.setCPUThrottlingRate', { rate: cpuRate });
    await call('Page.addScriptToEvaluateOnNewDocument', { source: `(${observeStartup})(${!captureMode})` });
    const url = `http://127.0.0.1:${server.address().port}${mount}`;
    if (captureMode) {
      // Cycle denied and pending storage alongside working storage. Installation
      // runs before application modules, with identical navigation timing probes.
      await call('Page.addScriptToEvaluateOnNewDocument', { source: `
        const index = Number(location.search.slice(1).split('-')[0]);
        if (location.search.includes('-false-')) {
          if (index % 3 === 1) IDBFactory.prototype.open = () => ({});
          if (index % 3 === 2) IDBFactory.prototype.open = () => { throw Error('denied'); };
        }` });
      const pairs = [];
      await call('Page.navigate', { url });
      await startup('');
      await evaluate(`(async () => {
        const { openActivity } = await import('./js/activity/storage.mjs');
        const vault = await openActivity();
        await vault.setup('synthetic');
        vault.close();
      })()`);
      for (let i = 0; i < 30; i++) {
        const pair = {};
        for (const control of [i % 2 === 0, i % 2 !== 0]) {
          before = control;
          await call('Network.clearBrowserCache');
          const sample = {};
          for (const mode of ['cold', 'warm']) {
            const query = '?' + i + '-' + control + '-' + mode;
            await call('Page.navigate', { url: url + query });
            const data = await startup(query);
            sample[mode] = data.ready;
            sample[mode + 'Stages'] = {
              loggerMs: data.loggerMs, toMetadata: data.initProxy, fetch: data.metadataDuration,
              afterFetch: data.afterMetadata, lcp: data.lcp, tasks: data.longTasks,
              writerDelay: data.firstActivity === null ? null : data.firstActivity - data.ready,
            };
          }
          pair[control ? 'baseline' : 'capture'] = sample;
        }
        pairs.push(pair);
      }
      before = false;
      return pairs;
    }
    await call('Page.navigate', { url });
    const cold = await startup('');
    // Use the same profile, origin and tab. The query string avoids racing the old document.
    await call('Page.navigate', { url: `${url}?warm` });
    const warm = await startup('?warm');
    const outcome = { cold, warm, launchMs, browser: await call('Browser.getVersion') };
    if (workloads) {
      await evaluate(`import(${JSON.stringify(mount + 'tests/performance-page.mjs')}).then(module => { globalThis.__bench = module; })`);
      if (workloads === 'paced' || workloads === 'burst') {
        outcome.retention = await measureRetention(evaluate, call, workloads === 'paced');
        return outcome;
      }
      outcome.workloads = await evaluate('__bench.measure()');
      outcome.integrity = await evaluate('__bench.integrity()');
      outcome.visibleFrame = await evaluate('__bench.visibleFrame()');
      outcome.memory = [];
      for (const count of [0, 100, 900, 1000]) {
        const repeated = await evaluate(`__bench.repeat(${count}, ${count === 0})`);
        await call('HeapProfiler.collectGarbage');
        outcome.memory.push({ count, ...repeated, heap: await call('Runtime.getHeapUsage'),
          dom: await call('Memory.getDOMCounters') });
      }
      const observed = await evaluate('new Promise(resolve => setTimeout(() => resolve(__comicFinderStartup.taskEntries), 0))');
      for (const batch of outcome.memory) {
        batch.longTasks = observed?.filter(task => task.start <= batch.end && task.start + task.duration >= batch.start)
          .map(task => task.duration) ?? null;
      }
      outcome.reset = await evaluate('__bench.resetAndSubmit()');
      await call('HeapProfiler.collectGarbage');
      outcome.reset.domAfterGc = await call('Memory.getDOMCounters');
      outcome.reset.heapAfterGc = await call('Runtime.getHeapUsage');
      outcome.diagnostics = await evaluate('__bench.diagnosticRing()');
      outcome.scale = await evaluate('__bench.scale()');
      outcome.scaleTitle = await evaluate("__bench.scale(40, 'title')");
      outcome.scaleCompanies = await evaluate("__bench.scale(40, 'companies')");
    }
    return outcome;
  } finally {
    devtools?.close();
    if (child.exitCode === null) {
      child.kill();
      await exited;
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

if (!existsSync(chrome)) throw Error('Set CHROME_BINARY to an installed Chrome or Chromium executable');
if (typeof WebSocket !== 'function') throw Error('Use Node 22+ or the bundled VS Code Node runtime');
const retentionTaskCheck = process.argv[2] === '--retention-task-check';
const retentionMode = process.argv[2] === '--retention' || retentionTaskCheck;
const samples = Number(retentionMode || captureMode ? 1 : process.argv[2] ?? 5);
if (!Number.isInteger(samples) || samples < 1) throw Error('Enter a positive startup sample count');
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
try {
  const files = Object.fromEntries(await Promise.all([...resources.keys()].filter(name => !name.startsWith('tests/') && !name.startsWith('js/activity/'))
    .map(async name => [name, (await stat(new URL(name, root))).size])));
  const output = { mount, files, profiles: {} };
  if (retentionMode) {
    output.retention = {};
    for (const mode of ['paced', 'burst']) {
      output.retention[mode] = await measureSession({ width: 1024, height: 768 }, 1, mode);
    }
  }
  for (const [label, viewport, cpuRate] of retentionMode ? [] : [
    ['desktop', { width: 1024, height: 768 }, 1],
    ['mobileViewport', { width: 390, height: 844 }, 1],
    ['mobileCpu4x', { width: 390, height: 844 }, 4],
  ]) {
    if (captureMode && label === 'mobileViewport') continue;
    const runs = [];
    for (let i = 0; i < samples; i++) {
      process.stderr.write(`${label} startup pair ${i + 1}/${samples}\n`);
      try {
        runs.push(await measureSession(viewport, cpuRate, i === samples - 1));
      } catch (error) {
        runs.push({ failure: error instanceof Error ? error.message : 'Unknown benchmark failure' });
        process.stderr.write(`${label} startup pair ${i + 1} failed; continuing without replacing the sample\n`);
      }
    }
    output.profiles[label] = { viewport, cpuRate, runs };
  }
  process.stdout.write(JSON.stringify(output, null, 2) + '\n');
} finally {
  server.close();
}
