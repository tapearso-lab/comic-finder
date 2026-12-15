// This controller runs only in the disposable loopback profile created by upgrade.mjs.
const phase = document.body.dataset.phase;
const mounts = ['/', '/comic-finder/'];
let step = 'start';
const check = (ok, label) => { if (!ok) throw Error(label); };
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(fn, label) {
  for (let i = 0; i < 200; i++) {
    if (await fn()) return;
    await pause(25);
  }
  throw Error(label);
}
const request = op => new Promise((resolve, reject) => {
  op.onsuccess = () => resolve(op.result);
  op.onerror = () => reject(Error('database read'));
});
async function snapshot(path, seed) {
  const db = await request(indexedDB.open('comic-finder-activity:' + path));
  const read = name => request(db.transaction(name).objectStore(name).getAll());
  try {
    const [state] = await read('control');
    check(state.descriptor.namespace === path && !state.urls && state.searchActivity.enabled && state.searchActivity.days === 180 &&
      state.diagnostics.enabled, 'namespace and preferences');
    const [row] = await read('searchActivity');
    const [action] = await read('searchActions');
    const events = await read('diagnostics');
    if (!row || !action || !events.length) return false;
    const key = '/fixture' + path;
    const prior = seed ? null : await (await fetch(key)).json();
    const diagnostic = seed ? events[0] : events.find(item => item.metadata.id === prior.id);
    check([row, action, diagnostic].every(item => item?.version === 4 && item.ciphertext instanceof Uint8Array &&
      !Object.hasOwn(item, 'payload')), 'encrypted envelopes');
    const bytes = new TextEncoder().encode(JSON.stringify([state.descriptor, row, action, diagnostic]));
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).join('.');
    if (seed) await fetch(key, { method: 'POST', body: JSON.stringify({ id: diagnostic.metadata.id, digest }) });
    else check(prior.digest === digest, 'unchanged descriptor and ciphertext');
    return true;
  } finally { db.close(); }
}

async function exercise(path, mode) {
  step = path + ' ' + mode;
  const seed = mode === 'seed';
  const modern = mode === 'upgrade' || mode === 'current';
  const frame = document.createElement('iframe');
  frame.src = path;
  document.body.append(frame);
  const doc = () => frame.contentDocument;
  const get = id => doc().getElementById(id);
  const waitReady = async () => {
    await until(() => get('controls') && (!get('controls').disabled || !get('error').hidden), 'initialization');
    check(!get('controls').disabled, 'unexpected startup failure');
    await until(() => frame.contentWindow.performance.getEntriesByType('resource')
      .some(e => new URL(e.name).pathname.endsWith('/storage.mjs')), 'storage module');
    await pause(150);
  };
  const password = 'synthetic fixture ' + path;
  const title = 'Synthetic upgrade ' + path;
  async function login(first) {
    get('activity').click();
    await until(() => get('auth'), 'Activity prompt');
    const fields = get('auth').elements;
    check(Boolean(fields.confirm) === first && !get('rows'), 'locked or new');
    if (first) {
      fields.confirm.value = password;
      fields.urls.checked = false;
    }
    fields.password.value = password;
    get('auth').requestSubmit();
    await until(() => get('rows') && !get('panel').inert, 'unlock');
    if (first) {
      get('settings').elements.days.value = '180';
      get('settings').requestSubmit();
      await until(() => get('settings') && !get('panel').inert, 'save preferences');
    }
    check(!get('settings').elements.urls.checked && get('settings').elements.days.value === '180',
      'URL opt-out and history retention');
  }
  if (mode === 'upgrade' && path !== '/') {
    // A still-fresh old document cannot know about new code. Exercise a normal reload.
    await until(() => get('controls') && (!get('controls').disabled || !get('error').hidden), 'cached shell');
    const old = doc();
    check(!old.querySelector('script[type=importmap]') && !get('error').hidden, 'legacy cache mismatch');
    frame.contentWindow.location.reload();
    await until(() => doc() !== old, 'normal reload after switch');
  }
  await waitReady();
  if (seed) {
    await login(true);
    get('leave').click();
    get('search').elements.title.value = title;
    get('search').requestSubmit();
    const link = get('results').querySelector('a');
    link.addEventListener('click', event => event.preventDefault());
    link.click();
    await until(() => snapshot(path, true), 'encrypted write');
    const old = doc();
    frame.contentWindow.location.reload();
    await until(() => doc() !== old, 'reload');
    await waitReady();
  }
  await login(false);
  check(get('rows').children.length === 1 && get('rows').textContent.includes(title), 'saved search');
  check(Boolean(get('filters').querySelector('select[name=dealer]')) === modern, 'workspace version');
  if (modern) {
    const details = get('rows').querySelector('details');
    details.open = true;
    await until(() => details.querySelector('pre'), 'record details');
  }
  const saved = JSON.parse(get('rows').querySelector('pre').textContent);
  check(saved.actions[0].type === 'openInvoked' && saved.results.every(item => !('url' in item)), 'action and opt-out');
  get('diagnostics').click();
  await until(() => get('rows').textContent.includes('search.completed'), 'original diagnostics');
  check(await snapshot(path, false), 'persistence');
  if (modern) {
    const entries = frame.contentWindow.performance.getEntriesByType('resource').map(e => new URL(e.name));
    const resources = entries.filter(url => /\.(mjs|css)$/.test(url.pathname));
    const token = new URL(doc().querySelector('script[type=module]').src).search;
    check(resources.some(url => url.pathname.endsWith('/workspace.mjs')) &&
      resources.some(url => url.pathname.endsWith('/styles.css')) && /^\?v=[a-f0-9]{24}$/.test(token) &&
      resources.every(url => url.search === token), 'coherent module and CSS versions');
  }
  if (mode === 'current') {
    get('leave').click();
    get('search').elements.title.value = title;
    get('search').requestSubmit();
    check(get('results').querySelector('h3').textContent === 'ComicConnect', 'alphabetical cards');
  }
  if (mode === 'restart') {
    // Replace just this cache entry with real older bytes. The origin still serves good bytes.
    const url = path + 'data/dealers.runtime.json';
    const integrity = doc().querySelector('[name=dealer-runtime-integrity]').content;
    const stale = await fetch(url, { cache: 'reload', headers: { 'X-Fixture': 'stale' } });
    check((await stale.text()) === await (await fetch(url)).text(), 'stale cache hit');
    check(await fetch(url, { integrity }).then(() => false, () => true), 'stale cache rejected');
  }
  frame.remove();
}

try {
  check(!(await navigator.serviceWorker.getRegistrations()).length, 'unexpected service worker');
  for (const path of mounts) await exercise(path, phase);
  if (phase === 'restart') {
    await fetch('/switch', { method: 'POST' });
    for (const path of mounts) await exercise(path, 'upgrade');
    await fetch('/mismatch', { method: 'POST' });
    for (const path of mounts) {
      step = path + ' mismatch';
      const frame = document.createElement('iframe');
      frame.src = path;
      document.body.append(frame);
      await until(() => frame.contentDocument.getElementById('error')?.hidden === false, 'integrity error');
      check(frame.contentDocument.getElementById('controls').disabled, 'fail closed');
      frame.remove();
    }
  }
  await fetch('/result', { method: 'POST', body: 'pass' });
} catch (error) {
  await fetch('/result', { method: 'POST', body: step + ' ' + error.message });
}
