import { historyRequest, count } from '../js/activity/panels.mjs';
import { history, diagnostics } from '../js/activity/database.mjs';
import { serializer } from '../js/activity/export.mjs';
import { dateRange } from '../js/activity/query.mjs';
import { openActivity } from '../js/activity/storage.mjs';

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
export async function testWorkspace() {
  let passed = 0;
  function check(value, label) {
    if (!value) throw Error(label);
    passed++;
  }
  const marker = 'SYNTHETIC-PRIVATE';
  const password = 'synthetic activity fixture';
  const date = new Date().toISOString();
  const row = { schemaVersion: 1, id: 'SECRET-ID', submittedAt: date, state: 'planned',
    criteria: { title: marker, issue: '0', priceMin: '0' }, validationCodes: [],
    results: [{ dealerId: 'hipcomic', url: 'https://example.invalid/' + marker, linkKey: 'SECRET-LINK' }],
    actions: [{ type: 'openInvoked', linkKey: 'SECRET-LINK', timestamp: date }], overflow: 0 };
  for (const format of ['json','csv','txt']) {
    for (const criteria of [true,false]) for (const urls of [true,false]) {
      const writer = serializer(history, format, { criteria, urls, personal: false });
      writer.append(row);
      const text = await writer.finish().text();
      check(text.includes('example.invalid') === urls && text.split(marker).length === 1 + +criteria + +urls &&
        !text.includes('SECRET-'), 'redaction ' + format);
    }
    const log = serializer(diagnostics, format, { criteria: false, urls: false });
    log.append({ occurredAt: date, severity: 'INFO', code: 'app.ready', facts: {}, schemaVersion: 1 });
    check((await log.finish().text()).includes('Application ready.'), 'catalog ' + format);
  }
  for (const prefix of ['=', '+', '-', '@', '＝', '＋', '－', '＠', '\t', '\r', '\n']) {
    const csv = serializer(history, 'csv', { criteria: true });
    csv.append({ ...row, criteria: { title: '  ' + prefix + 'test"cell' } });
    check((await csv.finish().text()).includes('"' + "'" + '  ' + prefix + 'test""cell"'), 'formula');
  }
  const safeText = serializer(history, 'txt', { criteria: true });
  safeText.append({ ...row, criteria: { title: 'alpha\nbeta\u2028gamma' } });
  const encoded = await safeText.finish().text();
  check(encoded.includes('alpha\\nbeta\\u2028gamma'), 'text line escaping');
  check(encoded.includes('Record 1') && encoded.includes('Dealer searches: ['), 'text grouping');
  check(historyRequest({ issue: '0', certification: 'certified', companies: ['CGC'], gradeMode: 'exact',
    gradeMin: '9.8', priceMin: '0', includeForeign: false }, true) ===
    'Issue 0 · CGC · Grade 9.8 · Price ≥ $0 USD · Exclude foreign editions', 'title-free summary');
  check(historyRequest({}, true) === 'No specific criteria' && count(1, 'action') === '1 action' &&
    count(0, 'search link') === '0 search links', 'incomplete criteria and counts');
  const range = dateRange('2026-12-01','2026-12-01');
  check(new Date(range.start).getDate() === 1 && new Date(range.end).getDate() === 2, 'calendar range');
  const frame = document.createElement('iframe');
  frame.width = 390;
  frame.height = 844;
  frame.src = '/index.html';
  const ready = new Promise(resolve => frame.onload = resolve);
  document.body.append(frame);
  await ready;
  const win = frame.contentWindow;
  const doc = frame.contentDocument;
  const $ = id => doc.getElementById(id);
  const until = async (fn, label) => {
    for (let i = 0; i < 400; i++) {
      if (fn()) return;
      await pause(10);
    }
    throw Error(label + ' (' + ($('notice')?.textContent ?? 'closed') + ')');
  };
  const idle = () => until(() => $('panel') && !$('panel').inert, 'idle');
  let answer = true;
  let confirmation;
  win.confirm = message => {
    confirmation = message;
    return answer;
  };
  const realTimeout = win.setTimeout.bind(win);
  let autoLock;
  win.setTimeout = (callback, delay, ...args) => {
    if (delay === 900000) autoLock = callback;
    return realTimeout(callback, delay, ...args);
  };
  let copied, downloaded;
  win.HTMLAnchorElement.prototype.click = function () {
    downloaded = { file: this.download, url: this.href };
  };
  Object.defineProperty(win.navigator, 'clipboard', { value: { async writeText(value) { copied = value; } } });
  const open = async () => {
    $('activity').click();
    await until(() => $('auth'), 'open workspace');
  };
  const login = async (word = password) => {
    const f = $('auth');
    f.elements.password.value = word;
    if (f.elements.confirm) f.elements.confirm.value = word;
    f.requestSubmit();
    await idle();
  };
  const act = async id => {
    const control = $(id);
    if (control.tagName === 'FORM') control.requestSubmit();
    else control.click();
    await idle();
  };
  const resources = () => win.performance.getEntriesByType('resource');
  await until(() => resources().some(r => new URL(r.name).pathname.endsWith('/storage.mjs')), 'writer loaded');
  await pause(150);
  check(!resources().some(r => new URL(r.name).pathname.endsWith('/workspace.mjs')), 'deferred');
  await open();
  check($('auth').elements.searchActivity.checked, 'setup default');
  await login();
  check(Boolean($('rows')), 'setup and unlock');
  check($('workspace').scrollWidth <= $('workspace').clientWidth + 1, 'mobile fit');
  $('leave').click();
  check(!$('workspace'), 'closed');
  const search = $('search');
  search.elements.title.value = marker;
  search.elements.priceMin.value = '1.00';
  search.requestSubmit();
  await pause(300);
  check(doc.querySelectorAll('#results article').length === 12, 'locked search');
  await open();
  await login('wrong');
  check($('auth') && !$('rows'), 'wrong password');
  await login();
  check($('rows').textContent.includes(marker), 'locked capture');
  const dealer = $('filters').elements.dealer;
  check(dealer.tagName === 'SELECT' && dealer.options.length === 13 &&
    dealer.options[1].value === 'comicconnect' && dealer.options[1].text === 'ComicConnect', 'dealer choices');
  check(/\d+\.\d{3}% used · \d+\.\d{3}% free/.test($('usage').textContent), 'storage precision');
  const details = $('rows').querySelector('details');
  details.open = true;
  await until(() => details.querySelector('pre'), 'expanded details');
  check(details.querySelector('li').textContent.includes("Reece's Rare Comics") &&
    !details.querySelector('details').open && JSON.parse(details.querySelector('pre').textContent).criteria.title === marker &&
    !details.querySelector('a') && $('workspace').scrollWidth <= $('workspace').clientWidth + 1, 'readable and raw views');
  const text = () => $('output').querySelector('textarea').value;
  $('pageSelect').click();
  await act('export');
  check(!text().includes(marker) && JSON.parse(text()).records.length === 1, 'sharing default');
  const fields = $('export').elements;
  fields.profile.value = 'personal';
  fields.profile.dispatchEvent(new win.Event('input', { bubbles: true }));
  await act('export');
  check(JSON.parse(text()).records[0].criteria.title === marker, 'personal');
  await act('copy');
  check(copied === text(), 'clipboard equals preview');
  await act('download');
  check(downloaded.file === 'comic-finder-search-activity-personal-' +
    JSON.parse(text()).exportedAt.replaceAll(':', '-') + '.json' && downloaded.url.startsWith('blob:'), 'download handoff');
  const blobUrl = downloaded.url;
  win.navigator.clipboard.writeText = async () => { throw Error('denied'); };
  await act('copy');
  check($('notice').textContent.includes('manually'), 'clipboard refusal');
  $('lock').click();
  check(await fetch(blobUrl).then(() => false, () => true), 'revoke download on lock');
  check(!$('output') && !$('rows') && !$('workspace').textContent.includes(marker), 'clear on lock');
  await login();
  autoLock();
  check($('auth') && !$('rows'), '15 minute inactivity callback');
  await login();
  search.reset();
  $('rows').querySelector('button').click();
  await until(() => !$('workspace'), 'restore');
  check(search.elements.title.value === marker && search.elements.priceMin.value === '1.00' &&
    $('results').hidden, 'editable restore without submission');
  await open();
  await login();
  $('filters').elements.title.value = 'absent';
  await act('filters');
  check(!$('rows').children.length, 'content filter');
  await act('refresh');
  await act('scrub');
  check(!$('rows').textContent.includes('https://'), 'scrub');
  const capacities = () => [...$('settings').elements.capacity.options].filter(o => !o.disabled).map(o => +o.value).join();
  check(capacities() === '5000000,10000000,20000000', 'validated history limits');
  $('settings').elements.days.value = '';
  $('settings').elements.capacity.value = '5000000';
  $('settings').elements.urls.checked = false;
  await act('settings');
  check(!$('settings').elements.urls.checked && !$('settings').elements.days.value &&
    $('settings').elements.capacity.value === '5000000', 'history policy');
  await act('diagnostics');
  check($('rows').textContent.includes('search.completed'), 'diagnostics');
  check(capacities() === '1000000,5000000', 'validated diagnostic limits');
  $('rows').querySelector('details').open = true;
  await until(() => $('rows').querySelector('dl')?.textContent.includes('App releasebeta-085'), 'diagnostic details');
  $('filters').elements.component.value = 'search';
  await act('filters');
  $('export').elements.scope.value = 'filtered';
  for (const format of ['JSON','CSV','TXT']) {
    $('export').elements.format.value = format;
    await act('export');
    check(text().includes('search.completed') && !text().includes(marker) && !text().includes('metadata.ready'),
      'diagnostics filtered ' + format);
  }
  $('settings').elements.threshold.value = 'WARN';
  await act('settings');
  check($('settings').elements.threshold.value === 'WARN', 'threshold');
  await act('history');
  $('export').elements.scope.value = 'all';
  await act('export');
  const other = await openActivity('/');
  for (let i = 0; i < 52; i++) {
    const { id, schemaVersion, overflow, actions, ...input } = row;
    const job = other.enqueue(history, { ...input, criteria: { title: 'test ' + i + 'x'.repeat(5400) },
      results: i ? [] : [{ dealerId: 'hipcomic-legacy', disposition: 'unavailable' }] });
    if (!job || !await job.done) throw Error('seed');
  }
  await pause(100);
  check(!$('rows') && !$('output'), 'revision invalidated');
  $('panel').querySelector('button').click();
  await idle();
  check($('rows').children.length === 50, 'first page');
  await act('next');
  check($('rows').children.length === 3, 'second page');
  await act('prev');
  check($('rows').children.length === 50 && $('prev').disabled, 'previous cursor');
  $('filters').elements.dealer.value = 'hipcomic-legacy';
  await act('filters');
  check($('rows').children.length === 1 && $('rows').textContent.includes('0 search links · 0 actions'),
    'historical ID and unavailable dealer');
  $('filters').elements.dealer.value = 'hipcomic';
  await act('filters');
  check($('rows').children.length === 1 && $('rows').textContent.includes(marker), 'exact dealer identity');
  await act('refresh');
  await act('allSelect');
  check($('selection').textContent === '53 selected', 'cross-page selection');
  $('export').requestSubmit();
  $('cancel').click();
  await pause(60);
  check($('output').hidden, 'export cancellation');
  $('export').elements.profile.value = 'personal';
  $('export').elements.profile.dispatchEvent(new win.Event('input', { bubbles: true }));
  await act('export');
  check($('copy').disabled && !$('download').disabled && $('size').textContent.includes('256 KiB'), 'clipboard cap');
  $('export').requestSubmit();
  $('lock').click();
  await pause(60);
  check(!$('output') && $('auth') && !$('workspace').textContent.includes(marker), 'export lock suppression');
  await login();
  $('filters').requestSubmit();
  $('lock').click();
  await pause(60);
  check(!$('rows') && $('auth'), 'filter lock suppression');
  await login();
  const seededCard = () => [...$('rows').children].find(card => card.textContent.includes('test '));
  seededCard().querySelector('button.secondary').click();
  await idle();
  check($('rows').children.length === 50 && $('rows').textContent.includes('test '), 'delete single and refill');
  seededCard().querySelector('input').click();
  await act('remove');
  await act('allSelect');
  check($('selection').textContent === '51 selected', 'delete selected');
  $('filters').elements.title.value = 'test ';
  await act('filters');
  await act('matching');
  check($('rows').children.length === 1, 'atomic filtered deletion');
  $('export').elements.scope.value = 'dates';
  $('filters').elements.from.value = '2000-01-01';
  $('filters').elements.through.value = '2000-01-02';
  await act('export');
  check($('output').hidden && $('notice').textContent.includes('No records'), 'date range');
  await act('disable');
  check(confirmation.startsWith('Disable recording and delete 1 search and its actions?'), 'singular deletion');
  check(!$('settings').elements.enabled.checked && !$('rows').children.length, 'disable and clear');
  const change = $('change');
  change.elements.old.value = password;
  change.elements.next.value = change.elements.confirm.value = 'new fixture';
  change.requestSubmit();
  await until(() => $('auth'), 'rewrap');
  await login();
  check(!$('rows'), 'old password rejected');
  await login('new fixture');
  check(Boolean($('rows')), 'new password');
  await act('diagnostics');
  check($('rows').children.length > 0, 'other category survives');
  await act('clear');
  check(!$('rows').children.length && $('settings').elements.enabled.checked, 'independent category clear');
  await other.lock();
  await until(() => $('auth'), 'remote lock');
  answer = false;
  $('destroy').click();
  check(!$('auth').elements.confirm, 'reset declined');
  answer = true;
  await act('destroy');
  check($('auth').elements.confirm && !$('auth').elements.searchActivity.checked, 'reset preserves opt-out');
  other.close();
  frame.remove();
  const nested = document.createElement('iframe');
  const loaded = new Promise(resolve => nested.onload = resolve);
  nested.src = '/comic-finder/index.html';
  document.body.append(nested);
  await loaded;
  const page = nested.contentDocument;
  const get = id => page.getElementById(id);
  await until(() => nested.contentWindow.performance.getEntriesByType('resource')
    .some(r => new URL(r.name).pathname.endsWith('/comic-finder/js/activity/storage.mjs')), 'nested storage');
  await pause(100);
  get('activity').click();
  await until(() => get('auth'), 'nested activity');
  const setup = get('auth');
  check(setup.elements.searchActivity.checked && setup.elements.confirm, 'independent nested setup');
  setup.elements.password.value = setup.elements.confirm.value = password;
  setup.requestSubmit();
  await until(() => get('rows') && !get('panel').inert, 'nested unlocked');
  get('leave').click();
  check(!get('workspace') && !get('controls').disabled, 'nested close returns to search');
  const searchForm = get('search');
  searchForm.elements.priceMax.value = '25';
  searchForm.requestSubmit();
  await pause(300);
  get('activity').click();
  await until(() => get('auth'), 'nested unlock prompt');
  get('auth').elements.password.value = password;
  get('auth').requestSubmit();
  await until(() => get('rows')?.querySelector('label'), 'nested history');
  check(get('rows').querySelector('label').textContent.includes('Price ≤ $25 USD · Search planned'),
    'stored title-free summary');
  nested.remove();
  return { passed };
}
