import { execFile, spawn } from 'node:child_process';
import { readFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { connect } from '../../tests/chromium-cdp.mjs';

const [binary, browser = 'chrome', mode = 'baseline'] = process.argv.slice(2);
const modes = ['baseline', 'batch', 'batch-quick', 'fragment-smoke', 'fragment-focus', 'fragment-full',
  'fragment-tune', 'fragment-x25519', 'fragment-restart', 'fragment-diagnostic', 'fragment-hpke',
  'fragment-hpke-smoke', 'fragment-hpke-small', 'fragment-hpke-acceptance', 'fragment-hpke-joint',
  'fragment-hpke-restart', 'fragment-hpke-cancel', 'fragment-hpke-vector',
  'fragment-hpke-filter', 'fragment-hpke-lag'];
if (!binary || !['chrome', 'firefox'].includes(browser) || !modes.includes(mode)) {
  throw Error('Usage: run-browser.mjs executable [chrome|firefox] [' + modes.join('|') + ']');
}
const fragment = mode.startsWith('fragment-');
const checkpoint = process.env.CF_LOGGING_CHECKPOINT;
const startCase = Number(process.env.CF_LOGGING_START_CASE ?? 0);
if (!Number.isInteger(startCase) || startCase < 0) throw Error('Invalid starting case.');
const matrix = mode.slice('fragment-'.length);
if ((matrix.endsWith('restart') || matrix.endsWith('cancel')) && browser !== 'chrome') throw Error('Use Chrome for the disposable profile restart probe.');
const timeoutMs = matrix === 'hpke-joint' || matrix === 'hpke-acceptance' ? 5400000 : fragment ? 1800000 : mode === 'batch' ? 400000 : 180000;
const entry = mode === 'baseline' ? './benchmark.mjs' : './batch-benchmark.mjs';
const exportName = mode === 'baseline' ? 'benchmark' : 'batchBenchmark';
const vectorCheck = matrix === 'hpke-vector';
const vector = vectorCheck ? JSON.parse(await readFile(
  new URL('../../tests/activity-hpke-vector.json', import.meta.url), 'utf8')) : null;
async function checkNativeVector(vector) {
  const { hpkeContext } = await import('./hpke.mjs');
  const hex = text => Uint8Array.from(text.match(/../g), byte => Number.parseInt(byte, 16));
  const raw = hex('302e020100300506032b656e04220420' + vector.skRm);
  const recipient = await crypto.subtle.importKey('pkcs8', raw, 'X25519', false, ['deriveBits']);
  const profile = await hpkeContext(hex(vector.info));
  const plain = await profile.open(recipient, hex(vector.pkRm), hex(vector.encryption.aad),
    hex(vector.enc), hex(vector.encryption.ct));
  const expected = hex(vector.encryption.pt);
  if (plain.length !== expected.length || plain.some((byte, index) => byte !== expected[index])) {
    throw Error('Published HPKE vector plaintext mismatch.');
  }
  return { passed: true, browser: navigator.userAgent, suite: [vector.mode, vector.kem_id, vector.kdf_id, vector.aead_id] };
}
const invocation = vectorCheck ? `(${checkNativeVector.toString()})(${JSON.stringify(vector)})` : fragment ? `import('./fragmentation-page.mjs').then(module => module.fragmentationBenchmark({ matrix: '${matrix}' }))` : `import('${entry}').then(module => module.${exportName}({ full: ${mode === 'batch'} }))`;
let complete;
let fail;
const result = new Promise((resolve, reject) => { complete = resolve; fail = reject; });
const allowed = new Map([
  ['/tools/logging/', ['index.html', 'text/html']],
  ...['page', 'benchmark', 'crypto', 'batch-prototype', 'batch-benchmark',
    'fragmentation-page', 'fragmentation-worker', 'fragmentation-workload', 'fragmentation-db', 'fragmentation-profile', 'fragmentation-x25519', 'hpke', 'hpke-export'].map(name => [`/tools/logging/${name}.mjs`,
    [`${name}.mjs`, 'text/javascript']]),
  ['/tests/activity-crypto-fixtures.mjs', ['../../tests/activity-crypto-fixtures.mjs', 'text/javascript']],
]);
const server = createServer(async (request, response) => {
  if (browser === 'firefox' && request.method === 'GET' && request.url === '/tools/logging/auto') {
    return response.writeHead(200, { 'Content-Type': 'text/html' }).end(
      '<title>Synthetic crypto benchmark</title><script type="module" src="./auto.mjs"></script>');
  }
  if (browser === 'firefox' && request.method === 'GET' && request.url === '/tools/logging/auto.mjs') {
    return response.writeHead(200, { 'Content-Type': 'text/javascript' }).end(`
      const report = await ${fragment && !vectorCheck
        ? `import('./fragmentation-page.mjs').then(module => module.fragmentationBenchmark({
          matrix: '${matrix}', startCase: ${startCase}, checkpoint: report => fetch('./checkpoint', { method: 'POST', body: JSON.stringify(report) })
        }))` : invocation}.catch(error => ({ error: error.message }));
      await fetch('./report', { method: 'POST', body: JSON.stringify(report) });
    `);
  }
  if (browser === 'firefox' && request.method === 'POST' && ['/tools/logging/report', '/tools/logging/checkpoint'].includes(request.url)) {
    const chunks = [];
    let length = 0;
    for await (const chunk of request) {
      length += chunk.length;
      if (length > 4 * 1024 * 1024) return response.writeHead(413).end();
      chunks.push(chunk);
    }
    try {
      const report = JSON.parse(Buffer.concat(chunks).toString());
      if (request.url.endsWith('/checkpoint')) {
        if (checkpoint) await writeFile(checkpoint, JSON.stringify(report, null, 2));
        return response.writeHead(204).end();
      }
      if (report.error) fail(Error(`Firefox benchmark failed (${report.error}).`));
      else complete(report);
      return response.writeHead(204).end();
    } catch {
      return response.writeHead(400).end();
    }
  }
  const asset = request.method === 'GET' && allowed.get(request.url);
  if (!asset) return response.writeHead(404).end();
  try {
    const body = await readFile(new URL(asset[0], import.meta.url));
    response.writeHead(200, { 'Content-Type': asset[1] }).end(body);
  } catch {
    response.writeHead(500).end();
  }
});
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const profile = await mkdtemp(join(tmpdir(), 'cf-activity-'));
const endpoint = `http://127.0.0.1:${server.address().port}/tools/logging/`;
if (browser === 'firefox') {
  await writeFile(join(profile, 'user.js'), [
    'user_pref("network.proxy.type", 1);',
    'user_pref("network.proxy.http", "127.0.0.1");',
    'user_pref("network.proxy.http_port", 1);',
    'user_pref("network.proxy.ssl", "127.0.0.1");',
    'user_pref("network.proxy.ssl_port", 1);',
    'user_pref("network.proxy.no_proxies_on", "127.0.0.1");',
    'user_pref("network.trr.mode", 5);',
    'user_pref("app.update.enabled", false);',
    'user_pref("datareporting.policy.dataSubmissionEnabled", false);',
  ].join('\n'));
}
const args = browser === 'firefox' ? ['-headless', '-no-remote', '-profile', profile,
  endpoint + 'auto'] : ['--headless', '--no-first-run', '--disable-background-networking',
  '--disable-component-update', '--disable-sync', '--no-proxy-server',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--enable-precise-memory-info',
  `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank'];
function launch() {
  const child = spawn(binary, args, { stdio: 'ignore' });
  const closed = new Promise(resolve => {
    child.once('exit', resolve);
    child.once('error', resolve);
  });
  return { child, closed };
}

let { child, closed } = launch();

const memorySamples = [];
let sampling = false;
const memoryTimer = fragment ? setInterval(() => {
  if (sampling || !child.pid) return;
  sampling = true;
  const root = child.pid;
  execFile('ps', ['-axo', 'pid=,ppid=,rss='], (error, stdout) => {
    sampling = false;
    if (error) return;
    const entries = stdout.trim().split('\n').map(line => line.trim().split(/\s+/).map(Number));
    const descendants = new Set([root]);
    let changed;
    do {
      changed = false;
      for (const [pid, ppid] of entries) if (descendants.has(ppid) && !descendants.has(pid)) {
        descendants.add(pid);
        changed = true;
      }
    } while (changed);
    const kib = entries.reduce((sum, [pid, , rss]) => sum + (descendants.has(pid) ? rss : 0), 0);
    if (kib > 0) memorySamples.push(kib);
  });
}, 500) : null;

function printReport(report) {
  if (fragment) report.processTreeRss = memorySamples.length ?
    { unit: 'KiB', samples: memorySamples.length, peak: Math.max(...memorySamples),
      minimum: Math.min(...memorySamples), includesSharedPages: true } : null;
  console.log(JSON.stringify(report, null, 2));
}

async function chromePage() {
  let port;
  for (let attempt = 0; attempt < 100 && !port; attempt++) {
    try {
      [port] = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await delay(100);
    }
  }
  if (!port) throw Error('Chrome DevTools startup failed.');
  const [target] = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const session = await connect(target.webSocketDebuggerUrl, { timeout: timeoutMs });
  await session.call('Page.navigate', { url: endpoint });
  let ready;
  for (let attempt = 0; attempt < 50 && !ready; attempt++) {
    const response = await session.call('Runtime.evaluate', {
      expression: "document.querySelector('#batch')?.dataset.ready === 'true'", returnByValue: true });
    ready = response.result.value;
    if (!ready) await delay(100);
  }
  if (!ready) {
    session.close();
    throw Error('Benchmark page did not load.');
  }
  return session;
}

async function evaluate(session, expression) {
  const response = await session.call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw Error(response.exceptionDetails.exception?.description ?? 'Browser probe failed.');
  return response.result.value;
}
let session;
try {
  if (browser === 'firefox') {
    let timer;
    try {
      const deadline = new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error('Firefox benchmark timed out.')), timeoutMs);
      });
      const report = await Promise.race([result, deadline, closed.then(() => {
        throw Error(`Firefox exited before returning a report (code ${child.exitCode}, signal ${child.signalCode}).`);
      })]);
      printReport(report);
    } finally {
      clearTimeout(timer);
    }
  } else {
    session = await chromePage();
    if (vectorCheck) {
      printReport(await evaluate(session, invocation));
    } else if (matrix === 'hpke-cancel') {
      const outcome = await evaluate(session, `new Promise((resolve, reject) => {
        const status = document.querySelector('#status');
        const button = document.querySelector('#fragmentation');
        const cancel = document.querySelector('#cancel-fragmentation');
        let readyTimer;
        const deadline = setTimeout(() => {
          clearInterval(readyTimer);
          observer.disconnect();
          reject(Error('Cancel probe timed out.'));
        }, 15000);
        let processed = 0;
        const observer = new MutationObserver(() => {
          if (/^export [0-9]+$/.test(status.textContent)) {
            processed = Number(status.textContent.split(' ')[1]);
            cancel.click();
          }
          if (status.textContent.startsWith('Benchmark canceled')) {
            clearTimeout(deadline);
            observer.disconnect();
            resolve({ processed, canceled: true,
              exportReportPublished: !document.querySelector('#save-fragmentation').disabled });
          }
        });
        observer.observe(status, { childList: true, subtree: true, characterData: true });
        readyTimer = setInterval(() => {
          if (button.dataset.ready !== 'true') return;
          clearInterval(readyTimer);
          document.querySelector('#fragmentation-matrix').value = 'hpke-smoke';
          button.click();
        }, 5);
      })`);
      if (!outcome.processed || !outcome.canceled || outcome.exportReportPublished) {
        throw Error('Cancel control did not suppress the pending report.');
      }
      printReport(outcome);
    } else if (matrix.endsWith('restart')) {
      const hpkeRestart = matrix === 'hpke-restart';
      const seed = await evaluate(session, `import('./fragmentation-workload.mjs').then(async module => {
        const initial = performance.now();
        const { descriptor, ...result } = await module.seed('cf-synthetic-restart', 'paced', 150000,
          () => {}, ${JSON.stringify(hpkeRestart ? 'hpke' : 'rsa')}, 55);
        const { openDatabase, writeGroups } = await import('./fragmentation-db.mjs');
        const db = await openDatabase('cf-synthetic-restart');
        try {
          await writeGroups(db, [{ header: { id: 'aborted-header', refs: 1 },
            rows: [{ store: 'parents', id: 'aborted-parent', order: 100000, batchId: 'aborted-header' }] }],
            1, true);
          throw Error('Abort fixture unexpectedly committed.');
        } catch (error) {
          if (error.name !== 'Error' || error.message !== 'Synthetic transaction aborted.') throw error;
        } finally {
          db.close();
        }
        return { ...result, seedElapsedMs: performance.now() - initial,
          descriptor: Object.fromEntries(Object.entries(descriptor).map(([key, value]) =>
            [key, value instanceof Uint8Array ? { bytes: Array.from(value) } : value])) };
      })`);
      session.close();
      session = null;
      child.kill();
      await closed;
      await rm(join(profile, 'DevToolsActivePort'), { force: true });
      ({ child, closed } = launch());
      session = await chromePage();
      const { descriptor, ...before } = seed;
      const after = await evaluate(session, `(async () => {
        const [{ exportHistory }, { batchWriter }, { fixture, vault }, { requestResult, openDatabase, writeGroups }] = await Promise.all([
          import('./fragmentation-workload.mjs'), import('./batch-prototype.mjs'),
          import('../../tests/activity-crypto-fixtures.mjs'), import('./fragmentation-db.mjs')
        ]);
        const descriptor = Object.fromEntries(Object.entries(${JSON.stringify(descriptor)})
          .map(([key, value]) => [key, value?.bytes ? new Uint8Array(value.bytes) : value]));
        const hpke = descriptor.suite === 'HPKE-v4';
        const sample = fixture('searchActivity', 99999);
        const lockedBatch = hpke ? { rows: [await (await (await import('./hpke.mjs'))
          .hpkeWriter(descriptor, vault.namespace))(sample)] } :
          await (await batchWriter(descriptor, vault.namespace))([sample]);
        const db = await openDatabase('cf-synthetic-restart');
        try {
          const header = lockedBatch.header;
          await writeGroups(db, [{ header: header && { id: header.id, refs: 1, value: header },
            rows: [{ store: 'parents', order: 99999, id: lockedBatch.rows[0].metadata.id,
              batchId: header?.id ?? null, row: lockedBatch.rows[0] }] }], 1);
        } finally {
          db.close();
        }
        const { blob, ...summary } = await exportHistory('cf-synthetic-restart', descriptor);
        await requestResult(indexedDB.deleteDatabase('cf-synthetic-restart'));
        return { ...summary, publicOnlySealAfterRestart: lockedBatch.rows.length === 1,
          redactedBlob: !(await blob.text()).includes('SYNTHETIC-SECRET') };
      })()`);
      printReport({ before, after });
    } else if (mode === 'batch' || fragment) {
      const button = fragment ? '#fragmentation' : '#batch';
      const trigger = fragment ?
        `document.querySelector('#fragmentation-matrix').value = '${matrix}'; document.querySelector('${button}').dataset.startCase = '${startCase}'; document.querySelector('${button}').click()` :
        `document.querySelector('${button}').click()`;
      if (fragment) {
        for (let attempt = 0; attempt < 50; attempt++) {
          const { result } = await session.call('Runtime.evaluate', {
            expression: `document.querySelector('${button}')?.dataset.ready === 'true'`, returnByValue: true,
          });
          if (result.value) break;
          if (attempt === 49) throw Error('Fragmentation page did not load.');
          await delay(100);
        }
      }
      await session.call('Runtime.evaluate', { expression: trigger });
      let previousStatus = '';
      let checkpointCases = 0;
      const attempts = timeoutMs / 500;
      for (let attempt = 0; attempt < attempts; attempt++) {
        const { result } = await session.call('Runtime.evaluate', {
          expression: "document.querySelector('#status').textContent", returnByValue: true,
        });
        if (fragment && result.value !== previousStatus) {
          previousStatus = result.value;
          const phase = result.value.split(' ')[0];
          if (!['seed', 'export', 'filter'].includes(phase)) console.error(result.value);
        }
        if (result.value === (fragment ? 'Fragmentation benchmark complete' : 'Benchmark complete')) {
          const report = await session.call('Runtime.evaluate', {
            expression: "document.querySelector('#results').textContent", returnByValue: true,
          });
          printReport(JSON.parse(report.result.value));
          break;
        }
        if (fragment && checkpoint && result.value !== 'Fragmentation benchmark complete') {
          const snap = await session.call('Runtime.evaluate', {
            expression: `(() => {
              const text = document.querySelector('#results').textContent;
              if (!text) return null;
              const report = JSON.parse(text);
              return report.cases.length > ${checkpointCases} ? report : null;
            })()`, returnByValue: true,
          });
          if (snap.result.value) {
            checkpointCases = snap.result.value.cases.length;
            await writeFile(checkpoint, JSON.stringify(snap.result.value, null, 2));
          }
        }
        if (result.value.toLowerCase().includes('benchmark failed')) throw Error(result.value);
        if (attempt === attempts - 1) throw Error('Chrome batch page timed out.');
        await delay(500);
      }
    } else {
      const response = await session.call('Runtime.evaluate', {
        expression: invocation, awaitPromise: true, returnByValue: true });
      if (response.exceptionDetails) throw Error(response.exceptionDetails.exception?.description ??
        'Browser benchmark failed.');
      console.log(JSON.stringify(response.result.value, null, 2));
    }
  }
} finally {
  if (memoryTimer) clearInterval(memoryTimer);
  session?.close();
  child.kill();
  await closed;
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
