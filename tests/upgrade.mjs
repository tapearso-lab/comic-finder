// Run from repository root. Only synthetic data, a dedicated port and temporary profiles.
import { createServer } from 'node:http';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const published = 'a625acaef0612b017aef94d63e2141dc72fca8aa';
const git = (...args) => execFileSync('git', args);
const paths = git('ls-tree', '-r', '--name-only', published).toString().trim().split('\n')
  .filter(path => path !== '.nojekyll');
const beta = new Map(paths.map(path => [path, git('show', published + ':' + path)]));
// The published fixture predates the shared planner module.
const current = new Map([...paths, 'js/planner-core.mjs'].map(path => [path, readFileSync(path)]));
const directory = 'data/dealers.runtime.json';
const stale = git('show', 'b16827575055afa2065cca94276e3dadc5e85113:' + directory);
const types = { css: 'text/css', mjs: 'text/javascript', html: 'text/html',
  json: 'application/json', svg: 'image/svg+xml' };
const browsers = {
  chrome: process.env.CHROME_BINARY || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  firefox: process.env.FIREFOX_BINARY || '/Applications/Firefox.app/Contents/MacOS/firefox',
};
let files, phase, mismatch, report;
const fixtures = new Map();
const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  res.setHeader('Cache-Control', 'no-store');
  if (pathname.startsWith('/fixture/')) {
    if (req.method === 'POST') {
      let body = '';
      for await (const part of req) body += part;
      fixtures.set(pathname, body);
    }
    return res.end(fixtures.get(pathname));
  }
  if (pathname === '/controller') {
    res.setHeader('Content-Type', 'text/html');
    return res.end('<!doctype html><body data-phase="' + phase +
      '"><script type="module" src="/upgrade-page.mjs"></script>');
  }
  if (pathname === '/upgrade-page.mjs') {
    res.setHeader('Content-Type', types.mjs);
    return res.end(readFileSync('tests/upgrade-page.mjs'));
  }
  if (req.method === 'POST') {
    if (pathname === '/switch') files = current;
    if (pathname === '/mismatch') mismatch = true;
    if (pathname === '/result') {
      let body = '';
      for await (const part of req) body += part;
      report(body);
    }
    return res.end();
  }
  const name = pathname.replace(/^\/(comic-finder\/)?/, '') || 'index.html';
  if (!files.has(name)) return res.writeHead(404).end();
  res.setHeader('Content-Type', types[name.split('.').at(-1)]);
  res.setHeader('Cache-Control', pathname === '/' ? 'no-cache' : 'public, max-age=3600');
  const wrong = name === directory && (mismatch || req.headers['x-fixture'] === 'stale');
  res.end(wrong ? stale : files.get(name));
});
async function launch(browser, profile, url) {
  const args = browser === 'chrome' ?
    ['--headless', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--user-data-dir=' + profile] :
    ['-headless', '-no-remote', '-profile', profile];
  const result = new Promise(resolve => { report = resolve; });
  const child = spawn(browsers[browser], [...args, url], { stdio: 'ignore' });
  const ended = once(child, 'exit');
  const timer = new AbortController();
  try {
    const outcome = await Promise.race([result, ended.then(() => 'early exit'),
      delay(45000, 'controller timeout', { signal: timer.signal })]);
    console.log(browser, phase, outcome);
    if (outcome !== 'pass') throw Error('Upgrade check failed');
  } finally {
    timer.abort();
    if (child.pid && child.exitCode === null) {
      child.kill('SIGTERM');
      await ended;
    }
  }
}

server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  for (const browser of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(browsers)) {
    if (!Object.hasOwn(browsers, browser)) throw Error('Choose chrome or firefox');
    const profile = mkdtempSync(join(tmpdir(), 'cf-upgrade-'));
    try {
      fixtures.clear();
      files = beta;
      mismatch = false;
      for (phase of ['seed', 'restart', 'current']) {
        mismatch = false;
        await launch(browser, profile, 'http://127.0.0.1:' + server.address().port + '/controller');
      }
    } finally {
      rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
    }
  }
} finally { server.close(); }
