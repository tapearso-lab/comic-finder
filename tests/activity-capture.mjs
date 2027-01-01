import { createLogger } from '../js/logger.mjs';
import { generateSearch } from '../js/search.mjs';
import { normalizeCriteria } from '../js/criteria.mjs';
import { connect } from '../js/activity/capture.mjs';
import { serializer } from '../js/activity/export.mjs';
import { destination } from '../js/activity/destinations.mjs';
import { openActivity } from '../js/activity/storage.mjs';
import { openDatabase, transaction, request, history, actions, diagnostics } from '../js/activity/database.mjs';

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const levels = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'OFF'];
const codes = ['search.started', 'search.completed', 'adapter.configuration', 'adapter.failed'];
const marker = 'SYNTHETIC-SECRET';

export async function testCapture() {
  let passed = 0;
  function check(value, label) {
    if (!value) throw Error(label);
    passed++;
  }
  const catalog = createLogger({ level: 'DEBUG', sink() {} });
  const expectedEvents = {
    DEBUG: 'app.started metadata.stage search.started search.timing adapter.planned',
    INFO: 'settings.ready search.rejected search.fallback clipboard.copied storage.ready storage.rotation app.ready metadata.ready search.completed',
    WARN: 'storage.recovered adapter.configuration clipboard.unavailable',
    ERROR: 'app.exception settings.failed search.failed storage.failed metadata.failed adapter.failed adapter.invalid-url',
  };
  for (const [severity, list] of Object.entries(expectedEvents)) {
    for (const code of list.split(' ')) {
      catalog.emit(code, { context: { stage: marker, errorClass: marker, durationMs: Infinity }, message: marker });
      const event = catalog.entries().at(-1);
      check(event.code === code && event.severity === severity && !JSON.stringify(event).includes(marker), code);
    }
  }
  let observations = 0;
  catalog.observe(() => {
    observations++;
    catalog.emit('storage.failed');
    throw Error(marker);
  });
  catalog.emit('app.ready');
  check(observations === 1 && catalog.entries().at(-1).code === 'app.ready', 'observer isolation');
  let ticks = 0;
  const gated = createLogger({ clock: () => { ticks++; return new Date(); }, sink() {} });
  gated.observe(() => {}, () => false);
  gated.emit('adapter.planned');
  check(!ticks, 'no event construction below both sinks');
  gated.observe(() => {}, () => { throw Error(marker); });
  gated.emit('adapter.failed');
  check(ticks === 1 && gated.entries().length === 1, 'filter failure cannot suppress console');
  const directory = await (await fetch('/data/dealers.runtime.json')).json();
  const methods = new Set();
  const silent = createLogger({ level: 'OFF' });
  for (const title of ['Batman', '']) {
    for (const companies of [['CGC'], ['CGC', 'CBCS'], ['PSA', 'PGX']]) {
      const { criteria } = normalizeCriteria({ title, issue: title ? '2' : '', certification: 'certified',
        companies, gradeMode: 'range', gradeMin: '9.6', gradeMax: '9.8', priceMin: '1', priceMax: '100' });
      const model = generateSearch(criteria, directory, { diagnostics: silent });
      for (const dealer of model.dealers) {
        for (const link of dealer.links) {
          const key = dealer.dealerId + '/' + link.methodId;
          methods.add(key);
          const affiliate = dealer.dealerId === 'mycomicshop';
          const ids = new URL(link.url).searchParams.getAll('AffID');
          check(affiliate ? ids.length === 1 && ids[0] === '85464P01' : !ids.length, 'attribution ' + key);
          const clean = url => destination(dealer.dealerId, { ...link, url }, link);
          check(clean(link.url) === link.url, key);
          if (affiliate) {
            check(!clean(link.url + '&AffID=85464P01'), 'duplicate attribution');
            check(!clean(link.url.replace('85464P01', marker)), 'changed attribution');
          }
          check(clean(link.url + '&token=' + marker + '#private') === link.url, 'strip ' + key);
          check(!clean(link.url.replace('https://', 'https://user:pass@')), 'credentials');
          check(!clean(link.url.replace('?', '/other?')), 'path');
          const changed = new URL(link.url);
          changed.searchParams.set(changed.searchParams.keys().next().value, marker);
          check(!clean(changed.href), 'changed value');
        }
      }
    }
  }
  check(methods.size === 14, 'all methods');
  const vault = await openActivity('/');
  const db = await openDatabase('comic-finder-activity:/');
  const keys = name => transaction(db, false, (_, store) => request(store(name).getAllKeys()));
  const log = createLogger({ sink() {} });
  const capture = await connect(log, async () => vault);
  log.observe(event => capture.diagnostic(event), capture.accepts);
  log.emit('adapter.failed');
  check(!(await keys(diagnostics)).length, 'pre-setup');
  await vault.setup('fixture');
  await vault.unlock('fixture');
  async function idle() {
    for (let i = 0; i < 300; i++) {
      if (!(await vault.usage()).pending) return;
      await pause(10);
    }
    throw Error('queue timeout');
  }
  for (const threshold of levels) {
    await vault.configure(diagnostics, { threshold });
    log.setLevel(threshold);
    log.clear();
    for (const code of codes) log.emit(code, { context: { title: marker, gradeMode: marker }, dealerId: marker });
    await idle();
    const stored = [];
    for (const key of await keys(diagnostics)) stored.push(await vault.get(diagnostics, key));
    for (const [index, code] of codes.entries()) {
      const expected = index >= levels.indexOf(threshold);
      check(log.entries().some(event => event.code === code) === expected, 'console ' + threshold + code);
      check(stored.some(event => event.code === code) === expected, 'persistent ' + threshold + code);
    }
    check(!JSON.stringify([stored, log.entries()]).includes(marker), 'secret excluded');
    await vault.erase(diagnostics);
  }
  log.setLevel('DEBUG');
  log.emit('app.ready');
  check(log.entries().length === 1 && !(await keys(diagnostics)).length, 'persistent off');
  log.clear();
  log.setLevel('OFF');
  await vault.configure(diagnostics, { threshold: 'DEBUG' });
  log.emit('app.ready');
  await idle();
  check((await keys(diagnostics)).length === 1 && !log.entries().length, 'console off');
  await vault.erase(diagnostics);
  const { criteria } = normalizeCriteria({ title: 'Batman' });
  const result = generateSearch(criteria, directory, { diagnostics: silent });
  const submission = { submittedAt: new Date().toISOString(), state: 'planned', generationMs: 1,
    criteria, result, correlationId: '1'.repeat(32) };
  await vault.configure(history, { enabled: false });
  capture.submission(submission);
  log.emit('app.ready');
  await idle();
  check(!(await keys(history)).length && (await keys(diagnostics)).length === 1, 'history off');
  await vault.configure(history, { enabled: true, urls: false });
  await vault.configure(diagnostics, { enabled: false });
  log.emit('app.ready');
  capture.submission(submission);
  await idle();
  const [key] = await keys(history);
  const redacted = await vault.get(history, key);
  check(redacted.results.every(row => !row.url) && (await keys(diagnostics)).length === 1, 'independent URLs and diagnostics');
  await vault.erase(history);
  await vault.erase(diagnostics);
  await vault.configure(history, { urls: true });
  await vault.configure(diagnostics, { enabled: true });
  const frame = document.createElement('iframe');
  frame.src = '/index.html';
  document.body.append(frame);
  await new Promise(resolve => frame.onload = resolve);
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  const form = doc.querySelector('#search');
  for (let i = 0; i < 200 && !(await keys(diagnostics)).length; i++) await pause(10);
  check(!doc.querySelector('#controls').disabled, 'activation');
  const reason = new win.Error(marker);
  for (let i = 0; i < 2; i++) {
    win.dispatchEvent(new win.ErrorEvent('error', { error: reason, message: marker }));
  }
  form.elements.title.value = 'Batman';
  form.elements.priceMin.value = marker;
  form.requestSubmit();
  form.elements.priceMin.value = '49.99';
  form.elements.priceMax.value = '99.99';
  form.requestSubmit();
  const link = doc.querySelector('article a[href^="https://www.mycomicshop.com/search?"]');
  link.addEventListener('click', event => event.preventDefault());
  const copy = link.closest('article').querySelector('button');
  link.click();
  let fail = false;
  Object.defineProperty(win.navigator, 'clipboard', { value: { async writeText(url) {
    if (fail) throw Error(marker);
    check(url === link.href, 'exact copy');
  } } });
  copy.click();
  await pause(1);
  fail = true;
  copy.click();
  let records;
  for (let i = 0; i < 200; i++) {
    await pause(15);
    try {
      records = await Promise.all((await keys(history)).map(key => vault.get(history, key)));
      if (records.some(row => row.actions.length === 3)) break;
    } catch { /* Wait for the writer to finish before inspecting its snapshot. */ }
  }
  const planned = records.find(row => row.state === 'planned');
  const high = planned.results.find(item => item.dealerId === 'high-grade-comics');
  check(planned.criteria.priceMin === '49.99' && planned.criteria.priceMax === '99.99' &&
    high.url.includes('min_price=49&max_price=100') && high.disclosures.includes('high-grade-outward-price'),
    '094-B1 original Activity criteria and widened native destination');
  const saved = planned.results.find(item => item.dealerId === 'mycomicshop');
  check(saved.url === link.href && saved.url.endsWith('&AffID=85464P01'), 'attributed history');
  const legacy = structuredClone(planned);
  const old = legacy.results.find(item => item.dealerId === 'mycomicshop');
  old.url = old.url.split('&AffID=')[0];
  old.disclosures = old.disclosures.filter(code => code !== 'mycomicshop-affiliate');
  const before = JSON.stringify(legacy);
  for (const format of ['json', 'csv', 'txt']) {
    for (const personal of [true, false]) {
      const writer = serializer(history, format, { personal, criteria: personal, urls: personal });
      writer.append(legacy);
      writer.append(planned);
      const text = await writer.finish().text();
      check(personal ? text.split(saved.url).length === 2 && text.split(old.url).length === 3 :
        !/85464P01|AffID|mycomicshop.com|Batman/.test(text), format + ' affiliate export');
    }
  }
  check(JSON.stringify(legacy) === before, 'historical record unchanged');
  check(planned.results[0].dealerId === 'reeces-rare-comics' &&
    planned.actions.every(action => planned.results.find(item => item.url === link.href)?.linkKey === action.linkKey),
    'presentation preserves planner order and action identity');
  check(planned?.generationMs >= 0 && planned.results.some(item => item.url === link.href), 'planned history');
  check(records.some(row => row.state === 'validationRejected' && row.validationCodes.includes('priceMin')), 'rejected');
  check(planned.actions.map(item => item.type).sort().join() === 'copySucceeded,manualCopyOffered,openInvoked', 'actions');
  const events = [];
  for (const key of await keys(diagnostics)) events.push(await vault.get(diagnostics, key));
  check(events.some(e => e.code === 'search.completed' && e.release === 'beta-085' && e.correlationId === planned.correlationId), 'correlation');
  check(!JSON.stringify([records, events]).includes(marker), 'raw input excluded');
  check(events.filter(e => e.code === 'clipboard.unavailable').length === 1, 'one fallback');
  check(events.filter(event => event.code === 'app.exception').length === 1, 'exception deduplication');
  check(events.some(event => event.code === 'metadata.ready' && !event.correlationId), 'startup scope');
  check(events.some(event => event.code === 'clipboard.copied' && event.correlationId === planned.correlationId),
    'copy correlation');
  check(events.filter(event => event.code === 'metadata.stage').length === 8, 'metadata milestones');
  frame.remove();
  await vault.configure(diagnostics, { threshold: 'INFO' });
  const handlers = await handlerChecks(check);
  db.close();
  vault.close();
  return { passed, methods: methods.size, handlers };
}

async function handlerChecks(check) {
  const shell = await (await fetch('/index.html')).text();
  // #095. Both mounts must serve the current shell and versioned import map.
  const mounts = { baseline: '/comic-finder/', capture: '/recording/' };
  for (const mount of Object.values(mounts)) {
    const response = await fetch(mount + 'index.html');
    check(response.ok && await response.text() === shell, 'current shell at ' + mount);
  }
  async function load(fault) {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;left:0;top:0';
    frame.width = 1024;
    frame.height = 768;
    if (fault in mounts || fault === 'enabled') frame.src = (mounts[fault] ?? '/') + 'index.html';
    else {
      const inject = {
        denied: "IDBFactory.prototype.open = () => { throw Error('denied'); };",
        pending: "IDBFactory.prototype.open = () => ({});",
        crypto: "SubtleCrypto.prototype.generateKey = async () => { throw new DOMException('fixture', 'NotSupportedError'); };",
      }[fault] ?? '';
      frame.srcdoc = shell.replace('<head>', '<head><script>' + inject + '</script>');
    }
    const loaded = new Promise(resolve => frame.onload = resolve);
    document.body.append(frame);
    await loaded;
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    const form = doc.querySelector('form');
    form.elements.title.value = 'Batman';
    const writes = [];
    Object.defineProperty(win.navigator, 'clipboard', { value: { writeText(url) { writes.push(url); } } });
    let writer;
    if (fault in mounts) {
      check(doc.querySelector('[name="verification-gateway"]').dataset.stage === 'OFF', 'offline gateway');
      const probe = doc.createElement('script');
      probe.type = 'module';
      probe.textContent = "import { activityVault } from './js/logger.mjs'; window.writer = activityVault;";
      doc.head.append(probe);
      for (let i = 0; i < 300; i++) {
        writer = win.writer?.();
        if (writer && !doc.querySelector('#controls').disabled) break;
        await pause(10);
      }
      check(writer, 'writer initialization ' + fault);
    } else await pause(100);
    check(!doc.querySelector('#controls').disabled, 'ready ' + fault);
    return { frame, doc, form, writes, writer };
  }
  async function exercise(target) {
    const { doc, form, writes, writer } = target;
    if (writer) {
      const status = writer.status();
      check(status.setup && status.locked && status.urls && !status.suspended.length &&
        status.history === target.enabled && status.preferences[diagnostics] === target.enabled &&
        status.preferences.threshold === 'INFO' && writer.accepts('INFO') === target.enabled, 'recording policy');
    }
    doc.defaultView.frameElement.style.zIndex = '1';
    doc.defaultView.focus();
    form.elements.title.focus();
    // Flush the preceding frame change before timing the user action.
    form.getBoundingClientRect();
    if (writer) check(doc.hasFocus() && doc.activeElement === form.elements.title, 'title focus');
    const start = performance.now();
    form.requestSubmit();
    const submit = performance.now() - start;
    check(doc.querySelectorAll('article').length === 12, 'all rendered');
    const card = [...doc.querySelectorAll('article')].find(item =>
      item.querySelector('h3').textContent === "Reece's Rare Comics");
    const link = card.querySelector('a');
    link.addEventListener('click', event => event.preventDefault());
    const button = card.querySelector('button');
    const beginOpen = performance.now();
    link.click();
    const open = performance.now() - beginOpen;
    const beginCopy = performance.now();
    button.click();
    await Promise.resolve();
    await Promise.resolve();
    const copy = performance.now() - beginCopy;
    check(writes.pop() === link.href && link.href.startsWith('https://reececomics.com/'), 'isolated actions');
    if (writer) {
      check(doc.activeElement === doc.querySelector('#results-heading') &&
        doc.defaultView.innerWidth === 1024 && doc.defaultView.innerHeight === 768, 'result focus and viewport');
      target.url = link.href;
      target.rendered = JSON.stringify([[...new FormData(form)], doc.activeElement.textContent,
        [...doc.querySelectorAll('article')].map(article => [article.textContent,
          [...article.querySelectorAll('a')].map(a => a.href)])]);
    }
    doc.defaultView.frameElement.style.zIndex = '0';
    return { submit, open, copy };
  }
  for (const fault of ['pending', 'denied', 'crypto']) {
    const target = await load(fault);
    await exercise(target);
    await pause(50);
    await exercise(target);
    target.frame.remove();
  }
  async function settle(writer) {
    // Queue accounting requires an unlocked reader outside the timed series.
    await writer.unlock('fixture');
    for (let i = 0; i < 300; i++) {
      const usage = await writer.usage();
      check(!usage.drops && !writer.status().suspended.length, 'healthy writer');
      if (!usage.pending) return;
      await pause(10);
    }
    throw Error('handler queue timeout');
  }
  async function prepare(name, enabled) {
    const vault = await openActivity(mounts[name]);
    await vault.setup('fixture', { [history]: enabled, [diagnostics]: enabled, urls: true });
    vault.close();
    const target = await load(name);
    await settle(target.writer);
    target.writer.dismiss();
    return { ...target, enabled, name };
  }
  const baseline = await prepare('baseline', false);
  const capture = await prepare('capture', true);
  const samples = [];
  for (let i = 0; i < 35; i++) {
    const pair = {};
    for (const target of i % 2 ? [capture, baseline] : [baseline, capture]) {
      pair[target === capture ? 'capture' : 'baseline'] = await exercise(target);
      await pause(40);
    }
    check(baseline.rendered === capture.rendered, 'equivalent criteria, viewport, focus and results ' + i);
    if (i >= 5) samples.push(pair);
  }
  check(samples.length === 30 && samples.every(pair => ['baseline', 'capture'].every(arm =>
    ['submit', 'open', 'copy'].every(key => Number.isFinite(pair[arm]?.[key])))), 'complete pairs');
  async function verify({ writer, name, frame, url }, expected) {
    await settle(writer);
    const db = await openDatabase('comic-finder-activity:' + mounts[name]);
    const keys = storeName => transaction(db, false, (_, store) => request(store(storeName).getAllKeys()));
    const ids = await keys(history);
    const actionCount = (await keys(actions)).length;
    const diagnosticCount = (await keys(diagnostics)).length;
    check(ids.length === expected && actionCount === expected * 2 &&
      (expected ? diagnosticCount > 0 : diagnosticCount === 0), 'isolated counts ' + name);
    for (const id of ids) {
      const row = await writer.get(history, id);
      const result = row.results.find(item => item.url === url);
      check(row.state === 'planned' && row.criteria.title === 'Batman' && result &&
        row.actions.map(action => action.type).sort().join() === 'copySucceeded,openInvoked' &&
        row.actions.every(action => action.linkKey === result.linkKey), 'paired actions ' + id);
    }
    db.close();
    frame.remove();
    return { saved: ids.length, actionCount, diagnosticCount };
  }
  const disabled = await verify(baseline, 0);
  const enabled = await verify(capture, 35);
  const saved = enabled.saved;
  const p95 = values => values.sort((a, b) => a - b)[Math.ceil(values.length * 0.95) - 1];
  const timings = Object.fromEntries(['submit', 'open', 'copy'].map(key => {
    const added = samples.map(pair => pair.capture[key] - pair.baseline[key]);
    return [key, {
      baseline: p95(samples.map(pair => pair.baseline[key])),
      capture: p95(samples.map(pair => pair.capture[key])),
      pairedDelta: p95([...added]), maxDelta: Math.max(...added),
      overLimit: added.filter(ms => ms > 2).length,
    }];
  }));
  await fetch('/profile');
  const profile = await load('enabled');
  const rows = [];
  for (let i = 0; i < 35; i++) {
    await exercise(profile);
    if (i >= 5) {
      // FE-1-R2. A missing or stale timing hook must fail at the affected submission.
      const sample = profile.doc.defaultView.submitCosts;
      check(sample && sample !== rows.at(-1) && Number.isFinite(sample.outsidePlan),
        'missing or stale pre-render profile sample at submission ' + (i + 1));
      rows.push(sample);
    }
    await pause(40);
  }
  profile.frame.remove();
  const costs = Object.fromEntries(Object.keys(rows[0]).map(key => [key, p95(rows.map(row => row[key]))]));
  const evidence = JSON.stringify({ timings, saved, costs });
  check(saved === 35, 'timed submission count ' + evidence);
  check(Object.values(costs).every(Number.isFinite) && costs.connectMs >= 0, 'profile hooks ' + evidence);
  return { timings, saved, costs, disabled, enabled, samples };
}
