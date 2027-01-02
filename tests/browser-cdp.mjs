// Run the same local test entry point with either Chromium clock policy.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connect } from './chromium-cdp.mjs';

const [chrome, profile, endpoint, clockMode, option] = process.argv.slice(2);
const target = new URL(endpoint);
const completion = target.searchParams.has('completion');
const observe = option === '--devtools-startup';
if (option !== undefined && (!observe || !completion || clockMode !== 'real')) {
  throw Error('Startup observation requires real-clock completion.');
}
if (target.hostname !== '127.0.0.1' || target.protocol !== 'http:' || !target.port ||
    !['/tests/', '/comic-finder/tests/'].includes(target.pathname) || !['real', 'virtual'].includes(clockMode)) {
  throw Error('Use a local regression endpoint and real or virtual clock.');
}

const startup = completion ? {
  polls: 0, missing: 0, denied: 0, empty: 0, other: 0, processError: 0, stderrLines: 0,
} : null;
const started = performance.now();
const elapsed = () => Math.floor(performance.now() - started);
const child = spawn(chrome, [
  '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
  '--disable-component-update', '--disable-sync', '--no-proxy-server',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
  `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank',
], { stdio: completion ? ['ignore', 'ignore', 'pipe'] : 'ignore' });
if (completion) child.stderr.pipe(process.stderr, { end: false });
if (startup) {
  child.once('spawn', () => { startup.spawnMs = elapsed(); });
  child.once('error', () => { startup.processError = 1; });
  child.once('exit', () => { startup.exitMs = elapsed(); });
  // Match across pipe chunks without recording the debugging URL.
  const marker = 'DevTools listening on ';
  let tail = '';
  child.stderr.on('data', chunk => {
    // Keep pre-navigation signatures separate from suite and shutdown noise.
    if (startup.navigateMs !== undefined || startup.cleanupMs !== undefined) return;
    const part = chunk.toString();
    const text = tail + part;
    startup.stderrLines += part.split('\n').length - 1;
    if (text.includes(marker)) startup.listeningMs ??= elapsed();
    tail = text.slice(1 - marker.length);
  });
}
const closed = new Promise(resolve => { child.once('exit', resolve); child.once('error', resolve); });
let client;
let stage = 'devtools-launch';
let stageTime;
const events = [];
const frames = new Map();
const contexts = new Map();
const requests = new Map();
let virtualExpired = false;
const frameName = id => {
  if (!id) return null;
  if (!frames.has(id)) frames.set(id, frames.size + 1);
  return frames.get(id);
};
const log = (event, frame, data = {}) => {
  events.push({ event, frame, atMs: Math.round(performance.now() - started), ...data });
};
const asset = url => {
  try {
    const parsed = new URL(url);
    if (parsed.origin !== target.origin) return null;
    if (parsed.pathname.endsWith('/data/dealers.runtime.json')) return 'runtime-metadata';
    if (parsed.pathname.endsWith('/js/app.mjs')) return 'app-module';
    if (parsed.pathname.endsWith('/js/search.mjs')) return 'search-module';
    if (parsed.pathname.endsWith('/tests/')) return 'suite-document';
    if (['/', '/comic-finder/'].includes(parsed.pathname)) return 'app-document';
  } catch { /* Unrelated navigation. */ }
  return null;
};
const onEvent = (name, info) => {
  if (name === 'Page.frameNavigated') {
    log('navigation', frameName(info.frame.id), { asset: asset(info.frame.url) });
  } else if (name === 'Runtime.executionContextCreated' && info.context.auxData?.isDefault) {
    contexts.set(info.context.id, frameName(info.context.auxData.frameId));
  } else if (name === 'Runtime.consoleAPICalled' && info.args[0]?.value === 'comic-finder-frame') {
    log('harness-frame-key', contexts.get(info.executionContextId), { key: info.args[1]?.value });
  } else if (name === 'Runtime.exceptionThrown') {
    log('exception', contexts.get(info.exceptionDetails.executionContextId), {
      kind: info.exceptionDetails.exception?.className ?? 'unknown',
      rejectedPromise: info.exceptionDetails.text.startsWith('Uncaught (in promise)'),
    });
  } else if (name === 'Network.requestWillBeSent') {
    const kind = asset(info.request.url);
    if (!kind) return;
    const request = { frame: frameName(info.frameId), request: requests.size + 1, asset: kind };
    requests.set(info.requestId, request);
    log('request', request.frame, request);
  } else if (['Network.responseReceived', 'Network.loadingFinished', 'Network.loadingFailed',
    'Network.requestServedFromCache'].includes(name)) {
    const request = requests.get(info.requestId);
    if (request) log(name.slice('Network.'.length), request.frame, {
      ...request, status: info.response?.status, bytes: info.encodedDataLength, canceled: info.canceled,
    });
  } else if (name === 'Emulation.virtualTimeBudgetExpired') {
    virtualExpired = true;
    log('virtual-budget-expired', null);
  }
};

async function waitFor(predicate, deadline) {
  while (performance.now() < deadline) {
    const value = await predicate();
    if (value) return value;
    await delay(25);
  }
  return null;
}

let outcome;
let latest;
let late = false;
try {
  const devtoolsFile = await waitFor(async () => {
    if (child.exitCode !== null) throw Error('Chrome exited before CDP was ready');
    const path = join(profile, 'DevToolsActivePort');
    if (!startup) return readFile(path, 'utf8').catch(() => null);
    if (child.signalCode || startup.processError) throw Error('Chrome unavailable');
    startup.polls++;
    try {
      const text = await readFile(path, 'utf8');
      if (!text) startup.empty++;
      return text;
    } catch (error) {
      if (error.code === 'ENOENT') startup.missing++;
      else if (['EACCES', 'EPERM'].includes(error.code)) startup.denied++;
      else startup.other++;
      return null;
    }
  }, started + (observe ? 15000 : 9000));
  if (startup) {
    startup.discoveryEndMs = elapsed();
    if (devtoolsFile && startup.discoveryEndMs < (observe ? 15000 : 9000)) {
      startup.portMs = startup.discoveryEndMs;
      late = startup.portMs >= 9000;
    } else if (observe) {
      throw Error('Chrome did not expose CDP within observation window');
    }
  }
  if (!devtoolsFile || (startup && startup.portMs === undefined)) throw Error('Chrome did not expose CDP');
  stage = 'cdp-attach';
  const port = Number(devtoolsFile.split('\n')[0]);
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(3000) })).json();
  client = await connect(pages.find(page => page.type === 'page').webSocketDebuggerUrl, { timeout: 3000, onEvent });
  if (startup) startup.attachedMs = elapsed();
  const { call } = client;
  await call('Page.enable');
  // #094-C3a. Headless completion has no foreground window. Let Chromium
  // deliver native focus transitions when the suite moves keyboard focus.
  if (completion) await call('Emulation.setFocusEmulationEnabled', { enabled: true });
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Page.addScriptToEvaluateOnNewDocument', { source: `if (window !== top) {
    globalThis.__cfCdpFrameKey = top.__cfNextFrame = (top.__cfNextFrame ?? 0) + 1;
    console.debug('comic-finder-frame', __cfCdpFrameKey);
  }` });
  if (clockMode === 'virtual') {
    // Freeze about:blank so its idle time cannot consume the suite's virtual budget.
    await call('Emulation.setVirtualTimePolicy', { policy: 'pause' });
  }
  stage = 'navigation';
  stageTime = performance.now();
  if (startup) startup.navigateMs = Math.floor(stageTime - started);
  const navigation = await call('Page.navigate', { url: target.href });
  if (startup) startup.navigateReplyMs = elapsed();
  if (navigation.errorText) throw Error('Test document navigation failed');
  if (clockMode === 'virtual') {
    await call('Emulation.setVirtualTimePolicy', { policy: 'pauseIfNetworkFetchesPending', budget: 10000 });
  }
  stage = 'suite';
  const summarize = async () => {
    const { result } = await call('Runtime.evaluate', { expression: `({
      ${completion ? 'ready: document.readyState, progress: globalThis.__cfSuiteProgress?.(),' : ''}
      status: document.body?.dataset.testStatus,
      summary: document.querySelector('#summary')?.textContent,
      failures: document.querySelector('#detail')?.textContent,
      trace: document.querySelector('#startup-trace')?.textContent,
      activeCase: document.body?.dataset.activeTest
    })`, returnByValue: true });
    latest = result.value;
    return latest;
  };
  const result = await waitFor(async () => {
    const status = await summarize();
    return status?.status || virtualExpired ? status : null;
  // Only an already-failed late launch gets the extra observation allowance.
  }, Math.min(stageTime + 16000, started + (late ? 31000 : 25000)));
  outcome = completion && !result
    ? { ...latest, stage: 'deadline', diagnostic: 'No terminal suite status' }
    : { ...(result ?? await summarize()), stage: 'suite', virtualExpired };
} catch (error) {
  outcome = { ...(completion ? latest : {}), stage, diagnostic: error.message };
} finally {
  if (startup) {
    startup.discoveryEndMs ??= elapsed();
    startup.cleanupMs = elapsed();
    outcome.startup = startup;
    if (late) outcome.diagnostic ??= 'DevTools discovery exceeded 9 seconds';
  }
  if (completion) outcome.chromeExit = child.exitCode ?? (child.signalCode ? 'signal' : 'running');
  client?.close();
  if (child.exitCode === null) child.kill();
  await closed;
  if (startup) startup.finalExit = child.exitCode ?? (child.signalCode ? 'signal' : 'unknown');
}
process.stdout.write(JSON.stringify({ clockMode, ...outcome, events }) + '\n');
process.exitCode = outcome.status === 'passed' && !late ? 0 : 1;
