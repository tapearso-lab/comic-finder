import { createServer } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

const profile = await mkdtemp(join(tmpdir(), 'activity-test-'));
let result;
let stage;
const server = createServer(async (req, res) => {
  if (req.url === '/result') {
    let body = '';
    for await (const part of req) body += part;
    res.end();
    result.resolve(JSON.parse(body));
  } else if (req.url === '/') {
    res.setHeader('Content-Type', 'text/html');
    res.end(`<script type="module">
      let report;
      try { report = await (await import('/tests/activity-storage.mjs')).testStorage(${JSON.stringify(stage)}); }
      catch (error) { report = { error: String(error), stack: error.stack }; }
      await fetch('/result', { method: 'POST', body: JSON.stringify(report) });
    </script>`);
  } else if (/^\/(js\/activity|tests)\/[a-z-]+\.mjs$/.test(req.url)) {
    res.setHeader('Content-Type', 'text/javascript');
    try { res.end(await readFile(new URL('..' + req.url, import.meta.url))); }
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
    console.log(report);
    if (report.error) process.exitCode = 1;
  } finally {
    clearTimeout(deadline);
    browser.kill();
    await closed;
  }
}
try {
  await run('prepare');
  if (!process.exitCode) await run('verify');
} finally {
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5 });
}
