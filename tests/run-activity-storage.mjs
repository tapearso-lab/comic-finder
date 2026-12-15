import { createServer } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';

const profile = await mkdtemp(join(tmpdir(), 'activity-test-'));
let result;
let stage;
let profiling = false;
const server = createServer(async (req, res) => {
  req.url = req.url.split('?')[0];
  res.setHeader('Cache-Control', 'no-store');
  if (stage === 'workspace' && req.url.startsWith('/comic-finder/')) req.url = req.url.slice('/comic-finder'.length);
  if (stage === 'capture' && req.url === '/profile') {
    profiling = true;
    res.end();
  } else if (req.url === '/result') {
    let body = '';
    for await (const part of req) body += part;
    res.end();
    result.resolve(JSON.parse(body));
  } else if (/^\/baseline\/(index.html|styles.css|favicon.svg|data\/dealers.runtime.json|js\/[a-z-]+\.mjs)$/.test(req.url)) {
    const types = { html: 'text/html', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', mjs: 'text/javascript' };
    res.setHeader('Content-Type', types[req.url.split('.').at(-1)]);
    res.end(execFileSync('git', ['show', 'cd5ea5ebf84cd605bb4b1c1f56ccbc1b5243d907:' + req.url.slice(10)]));
  } else if (req.url === '/') {
    res.setHeader('Content-Type', 'text/html');
    const invocation = stage === 'workspace' ? "await (await import('/tests/activity-workspace.mjs')).testWorkspace()"
      : stage === 'capture'
      ? "await (await import('/tests/activity-capture.mjs')).testCapture()"
      : `await (await import('/tests/activity-storage.mjs')).testStorage(${JSON.stringify(stage)})`;
    res.end(`<script type="module">
      let report;
      try { report = ${invocation}; }
      catch (error) { report = { error: String(error), stack: error.stack }; }
      await fetch('/result', { method: 'POST', body: JSON.stringify(report) });
    </script>`);
  } else if (['/index.html', '/styles.css', '/favicon.svg', '/data/dealers.runtime.json'].includes(req.url)) {
    const types = { html: 'text/html', css: 'text/css', svg: 'image/svg+xml', json: 'application/json' };
    res.setHeader('Content-Type', types[req.url.split('.').at(-1)]);
    res.end(await readFile(new URL('..' + req.url, import.meta.url)));
  } else if (/^\/(js|js\/activity|tests)\/[a-z0-9-]+\.mjs$/.test(req.url)) {
    res.setHeader('Content-Type', 'text/javascript');
    try {
      let source = await readFile(new URL('..' + req.url, import.meta.url), 'utf8');
      // Only the separate post-gate profiling frame gets timing hooks.
      if (profiling && req.url === '/js/app.mjs') {
        source = source.replace('beginRecording();', `
          globalThis.cost = {};
          const startRecording = performance.now();
          beginRecording();
          cost.init = performance.now() - startRecording;
          const emit = logger.emit;
          logger.emit = (...args) => {
            const start = performance.now();
            emit(...args);
            cost.events += performance.now() - start;
          };`).replace('  beginSubmission();', `
          Object.assign(cost, { events: 0, urls: 0, serialization: 0, schedule: 0 });
          const captureStart = performance.now();
          beginSubmission();`).replace('  renderResults(content, result);', `
          cost.outsidePlan = performance.now() - captureStart - generationMs;
          globalThis.submitCosts = { ...cost };
          renderResults(content, result);`);
      }
      if (profiling && req.url === '/js/logger.mjs') {
        source = source.replace('const { connect } = await', 'const importStart = performance.now(); const { connect } = await')
          .replace('capture = await connect(logger);', `
            const loaded = performance.now();
            cost.importMs = loaded - importStart;
            capture = await connect(logger);
            cost.connectMs = performance.now() - loaded;`);
      }
      if (profiling && req.url === '/js/activity/capture.mjs') {
        source = source.replace('const url = urls', 'const start = performance.now(); const url = urls')
          .replace('plannedDestination(link, dealerId));', 'plannedDestination(link, dealerId)); cost.urls += performance.now() - start;');
      }
      if (profiling && req.url === '/js/activity/storage.mjs') {
        source = source.replace('const payload = { ...structuredClone(input)', 'const start = performance.now(); const payload = { ...structuredClone(input)')
          .replace('const full = () =>', 'cost.serialization += performance.now() - start; const full = () =>')
          .replace('const done = new Promise', 'const schedule = performance.now(); const done = new Promise')
          .replace('return { id: payload.id, done };', 'cost.schedule += performance.now() - schedule; return { id: payload.id, done };');
      }
      res.end(source);
    }
    catch { res.writeHead(404).end(); }
  } else res.writeHead(404).end();
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
async function run(phase) {
  stage = phase;
  result = Promise.withResolvers();
  const browser = spawn(process.argv[2], ['--headless', '--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--user-data-dir=' + profile,
    'http://127.0.0.1:' + server.address().port], { stdio: 'ignore' });
  const closed = once(browser, 'exit');
  const deadline = setTimeout(() => result.reject(Error('Storage test timeout')), 60000);
  try {
    const report = await result.promise;
    console.log(JSON.stringify(report));
    if (report.error) process.exitCode = 1;
  } finally {
    clearTimeout(deadline);
    browser.kill();
    await closed;
  }
}
try {
  if (process.argv[3] === '--workspace') await run('workspace');
  else if (process.argv[3] === '--capture') await run('capture');
  else {
    await run('prepare');
    if (!process.exitCode) await run('verify');
  }
} finally {
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5 });
}
