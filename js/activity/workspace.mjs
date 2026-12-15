import { activityVault, eventMessage } from '../logger.mjs';
import { companies, normalizeCriteria } from '../criteria.mjs';
import { history, diagnostics } from './database.mjs';
import { shell, auth, panel, element, count, outcomes, historyRequest, recordDetails } from './panels.mjs';
import { compareDealerNames } from '../view.mjs';
import { dateRange, scan } from './query.mjs';
import { serializer } from './export.mjs';

const pageSize = 50;
const clipboardLimit = 256 * 1024;
const values = form => Object.fromEntries(new FormData(form));

function restore(form, record) {
  const input = record.criteria;
  const { errors = {} } = normalizeCriteria(input);
  const skipped = new Set([...Object.keys(errors), ...record.validationCodes]);
  form.reset();
  for (const key of ['title','issue','certification','gradeMode','gradeMin','gradeMax','priceMin','priceMax']) {
    if (input[key] == null || errors[key]) continue;
    const control = form.elements.namedItem(key);
    control.value = input[key];
    if (control.value !== String(input[key])) skipped.add(key);
  }
  const checked = Array.isArray(input.companies) ? input.companies : [];
  if (checked.some(value => !companies.includes(value))) skipped.add('companies');
  const boxes = [...form.querySelectorAll('[name=company]')];
  for (const box of boxes) box.checked = checked.includes(box.value);
  form.elements.anyCompany.checked = !boxes.some(box => box.checked);
  if (typeof input.includeForeign === 'boolean') form.elements.foreign.checked = input.includeForeign;
  if (input.dealerIds?.length) skipped.add('historical dealer selection');
  form.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector('#validation-summary').textContent = 'Review restored criteria before generating a new search.' +
    (skipped.size ? ' Omitted or unavailable: ' + [...skipped].join(', ') : '');
}

export function openWorkspace(form, button, dealers = []) {
  const dealerNames = new Map(dealers.map(({ id, displayName }) => [id, displayName])
    .sort((a, b) => compareDealerNames(a[1], b[1])));
  const vault = activityVault();
  if (!vault) {
    document.querySelector('#status').textContent = 'Activity is loading or unavailable. Try again or reload. Search remains available.';
    return;
  }
  const dialog = document.createElement('dialog');
  dialog.id = 'workspace';
  dialog.setAttribute('aria-labelledby', 'activity-heading');
  dialog.innerHTML = shell;
  document.body.append(dialog);
  const $ = id => dialog.querySelector('#' + id);
  const notice = text => { $('notice').textContent = text; };
  const selected = new Set();
  let cursors = [];
  let name = history, page = 0, filter = {}, serial = 0, revision, expiryTimer;
  let locking;
  let prepared, busy = false, writing = false, pageExpiry = Infinity;
  const urls = new Set();
  const active = () => dialog.open && !vault.status().locked;
  function discard() {
    prepared = null;
    for (const url of urls) URL.revokeObjectURL(url);
    urls.clear();
    if ($('output')) {
      $('output').hidden = true;
      $('output').querySelector('textarea').value = '';
    }
  }
  function stop() {
    serial++;
    busy = false;
    writing = false;
    $('busy').hidden = true;
    $('panel').inert = false;
    discard();
  }
  function clear() {
    stop();
    clearTimeout(expiryTimer);
    pageExpiry = Infinity;
    revision = undefined;
    selected.clear();
    cursors = [];
    page = 0;
    filter = {};
    $('panel').replaceChildren();
    dialog.scrollTop = 0;
  }
  function exit() {
    clear();
    window.removeEventListener('pagehide', exit);
    vault.observe(null);
    vault.dismiss();
    dialog.close();
    dialog.remove();
    button.focus();
  }
  function locked(message = 'Activity locked.') {
    clear();
    $('lock').hidden = true;
    const setup = !vault.status().setup;
    $('panel').innerHTML = auth(setup);
    const fields = $('auth').elements;
    if (setup) {
      const prefs = vault.status().preferences;
      for (const key of [history, diagnostics, 'urls']) fields[key].checked = prefs[key];
      const duration = days => days ? count(days, 'day') : 'until storage limit';
      $('limits').textContent = 'History: ' + duration(prefs.historyDays) + ', ' + prefs.historyMB +
        ' MB. Diagnostics: ' + prefs.threshold + ', ' + duration(prefs.diagnosticDays) +
        ', ' + prefs.diagnosticMB + ' MB. Adjust after unlock.';
    }
    notice(message);
    fields.password.focus({ preventScroll: true });
  }
  function stale() {
    clear();
    notice('Records changed or expired. Refresh to view current activity.');
    const reload = element('button', 'Refresh activity');
    $('panel').append(reload);
    reload.onclick = () => run(view);
    reload.focus();
  }
  function expire() {
    clearTimeout(expiryTimer);
    const delay = Math.min(pageExpiry, prepared?.expires ?? Infinity) - Date.now();
    if (delay <= 0) stale();
    else if (Number.isFinite(delay)) expiryTimer = setTimeout(expire, Math.min(delay, 2147483647));
  }
  function checkAccess() {
    if (!active()) {
      vault.dismiss();
      throw Error('locked');
    }
  }
  async function run(task, cancellable = false, publicTask = false) {
    if (busy || !dialog.open) return;
    const priorFocus = document.activeElement;
    const token = ++serial;
    const check = () => {
      if (serial !== token || !dialog.open) throw Error('cancelled');
      if (!publicTask) checkAccess();
    };
    busy = true;
    $('panel').inert = true;
    $('busy').hidden = !cancellable;
    dialog.querySelector('progress').removeAttribute('value');
    if (cancellable) $('cancel').focus({ preventScroll: true });
    notice('Working…');
    try {
      check();
      await task(check);
    } catch (error) {
      if (token !== serial) return;
      if (!active()) locked('Activity unavailable. Check your password and browser storage, then try again.');
      else if (revision !== vault.status().revision || error.message === 'changed') stale();
      else notice(error.message === 'range' ? 'Check the date range.' :
        'Operation failed. Check your inputs, password or storage and try again.');
    } finally {
      if (serial === token) {
        busy = writing = false;
        $('panel').inert = false;
        $('busy').hidden = true;
        const focus = priorFocus?.isConnected && priorFocus !== dialog ? priorFocus :
          $('list-heading') ?? $('panel').querySelector('input,button');
        focus?.focus({ preventScroll: true });
      }
    }
  }
  function progress(done, total) {
    const bar = dialog.querySelector('progress');
    bar.max = total;
    bar.value = done;
    notice('Checked ' + done + ' of ' + total);
  }
  function updateSelection() {
    discard();
    $('selection').textContent = selected.size + ' selected';
    $('remove').disabled = !selected.size;
    for (const box of $('rows').querySelectorAll('input')) box.checked = selected.has(box.value);
  }
  function details(row) {
    const card = document.createElement('article');
    const label = element('label', '');
    label.className = 'check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.value = row.id;
    box.onchange = () => {
      if (box.checked) selected.add(row.id);
      else selected.delete(row.id);
      updateSelection();
    };
    const searches = name === history;
    const title = searches ? [historyRequest(row.criteria, true), outcomes[row.state]] :
      [row.severity, row.component, row.code];
    label.append(box, title.join(' · '));
    card.append(label, element('small', new Date(row.submittedAt ?? row.occurredAt).toLocaleString()));
    if (searches) {
      const links = row.results.filter(item => item.linkKey).length;
      const totals = [count(links, 'search link'), count(row.actions.length, 'action')];
      if (row.overflow) totals.push(count(row.overflow, 'action') + ' trimmed');
      card.append(element('p', totals.join(' · ')));
      const use = element('button', 'Restore criteria');
      use.onclick = () => run(async check => {
        await vault.verify(revision);
        check();
        if (Date.now() >= pageExpiry) return stale();
        restore(form, row);
        exit();
        form.elements.title.focus();
      });
      card.append(use);
    } else card.append(element('p', eventMessage(row.code)));
    const remove = element('button', 'Delete record');
    remove.className = 'secondary';
    remove.onclick = () => run(check => erase(check, 'one', row.id));
    card.append(recordDetails(row, dealerNames), remove);
    return card;
  }
  function showUsage(data) {
    const policy = data[name], fields = $('settings').elements;
    const status = vault.status();
    fields.enabled.checked = policy.enabled;
    fields.capacity.value = policy.capacity;
    fields.days.value = policy.days ?? '';
    if (name === history) fields.urls.checked = status.preferences.urls;
    else fields.threshold.value = policy.threshold;
    const used = 100 * policy.bytes / policy.capacity;
    $('usage').textContent = [
      policy.enabled ? 'Enabled' : 'Disabled', count(policy.count, 'record') + (name === history ? ' including any actions' : ''),
      policy.bytes.toLocaleString() + (policy.bytes === 1 ? ' byte used' : ' bytes used'),
      used.toFixed(3) + '% used', (100 - used).toFixed(3) + '% free',
      'Oldest ' + (policy.oldest ? new Date(policy.oldest).toLocaleString() : '—'),
      'Pruned ' + policy.pruned, 'expired ' + (policy.expiry ?? 0), 'capacity ' + (policy.capacityPruned ?? 0),
      'quota ' + (policy.quota ?? 0), 'dropped ' + policy.dropped,
      'Tab totals: ' + data.pending + ' pending, ' + count(data.drops, 'drop') + ', ' + count(data.unreadable, 'unreadable attempt'),
    ].join(' · ');
    $('health').textContent = (data.scrub ? 'Stored URLs hidden until removal completes. ' : '') +
      (status.suspended.includes(name) ? 'Recording suspended. Check storage and retry.' : '');
    $('retry').hidden = !status.suspended.includes(name);
  }
  async function list(check, target = 0, message = '') {
    discard();
    const rows = [];
    const result = await scan(vault, name, { ...filter, startAt: cursors[target],
      reverse: true, limit: pageSize + 1 }, row => rows.push(row), check, progress);
    check();
    const usage = await vault.usage();
    await vault.verify(result.revision);
    check();
    revision = result.revision;
    page = target;
    cursors.length = target + 1;
    cursors[target + 1] = rows[pageSize]?.id;
    pageExpiry = result.expires;
    showUsage(usage);
    // Keep older IDs filterable as their records are encountered, even without metadata.
    if (name === history) {
      const select = $('filters').elements.dealer;
      const known = new Set([...select.options].map(option => option.value));
      for (const row of rows.slice(0, pageSize)) {
        for (const { dealerId } of row.results) {
          if (typeof dealerId !== 'string' || known.has(dealerId)) continue;
          select.add(new Option(dealerId, dealerId));
          known.add(dealerId);
        }
      }
    }
    $('prev').disabled = page === 0;
    $('next').disabled = rows.length <= pageSize;
    $('rows').replaceChildren(...rows.slice(0, pageSize).map(details));
    updateSelection();
    notice(message + (rows.length ? 'Page ' + (page + 1) : 'No matching activity.') +
      (result.missing ? ' Skipped unreadable or expired: ' + result.missing : '') +
      (usage.scrub ? ' URL removal incomplete.' : '') +
      (vault.status().suspended.includes(name) ? ' Recording suspended.' : ''));
    expire();
  }
  async function view(check, category = name, message = '') {
    selected.clear();
    filter = {};
    name = category;
    $('lock').hidden = false;
    discard();
    $('panel').innerHTML = panel(name === history);
    if (name === history) {
      const fields = $('filters').elements;
      for (const [id, label] of dealerNames) fields.dealer.add(new Option(label, id));
    }
    dialog.scrollTop = 0;
    await list(check, 0, message);
  }
  async function erase(check, kind, id) {
    const clearAll = ['clear','disable'].includes(kind);
    const snapshot = await vault.selection(name);
    check();
    if (snapshot.revision !== revision) return stale();
    let ids = snapshot.ids;
    if (kind === 'one') ids = [id];
    if (kind === 'remove') ids = [...selected];
    if (kind === 'matching') {
      ids = [];
      await scan(vault, name, filter, row => ids.push(row.id), check, progress);
      check();
    }
    const searches = count(ids.length, 'search', 'searches');
    const category = name === history ? searches + (ids.length === 1 ? ' and its actions' : ' and their actions') :
      count(ids.length, 'diagnostic record');
    const question = kind === 'scrub' ? 'Remove saved URLs from ' + searches + '?' :
      (kind === 'disable' ? 'Disable recording and delete ' : 'Delete ') +
        (clearAll && ids.length > 1 ? 'all ' : '') + category + '?';
    if (!confirm(question + ' Existing files and clipboard copies must be deleted separately.')) {
      notice('No changes made.');
      return;
    }
    check();
    writing = true;
    $('busy').hidden = true;
    discard();
    if (kind === 'scrub') {
      $('rows').replaceChildren();
      await vault.scrub(revision);
    } else await vault.deleteSelection(name, ids, revision, clearAll, kind === 'disable');
    check();
    await view(check, name, 'Updated. ');
  }
  async function prepare(check) {
    discard();
    const fields = $('export').elements;
    const personal = fields.profile.value === 'personal';
    const options = { personal, criteria: Boolean(fields.criteria?.checked), urls: Boolean(fields.urls?.checked) };
    if (options.urls && !options.criteria && !confirm('URLs can reveal excluded criteria. Include them anyway?')) {
      notice('Export cancelled.');
      return;
    }
    const scope = fields.scope.value;
    const format = fields.format.value.toLowerCase();
    const dates = values($('filters'));
    const selection = scope === 'selected' ? { selected: new Set(selected) } : scope === 'filtered' ? filter :
      scope === 'dates' ? { range: dateRange(dates.from, dates.through) } : {};
    const file = serializer(name, format, options);
    const result = await scan(vault, name, selection, row => file.append(row), check, progress);
    check();
    if (!result.count) {
      notice('No records in scope. Missing, expired or unreadable: ' + result.missing);
      return;
    }
    const blob = file.finish();
    const text = await blob.slice(0, clipboardLimit).text();
    await vault.verify(result.revision);
    check();
    if (result.expires <= Date.now()) return stale();
    prepared = { ...result, blob, text, filename: file.filename };
    $('size').textContent = count(result.count, 'record') + ' · ' + count(blob.size, 'byte') + ' · ' + result.missing +
      ' missing, expired or unreadable.' + (blob.size > clipboardLimit ?
        ' Partial preview. Above the 256 KiB clipboard limit. Download the complete file.' : '');
    $('output').querySelector('textarea').value = text;
    $('copy').disabled = blob.size > clipboardLimit;
    $('output').hidden = false;
    notice('Preview ready. Review before sharing.');
    expire();
  }
  async function deliver(check, copy) {
    const item = prepared;
    await vault.verify(item.revision);
    check();
    if (item !== prepared || Date.now() >= item.expires) return stale();
    if (copy) {
      if (item.blob.size > clipboardLimit) return;
      try {
        await navigator.clipboard.writeText(item.text);
        check();
        notice('Copied outside Activity protection.');
      } catch {
        check();
        const area = $('output').querySelector('textarea');
        notice('Clipboard unavailable. Select and copy manually or download.');
        setTimeout(() => {
          if (active() && item === prepared) { area.focus(); area.select(); }
        });
      }
    } else {
      const url = URL.createObjectURL(item.blob);
      urls.add(url);
      const link = document.createElement('a');
      link.href = url;
      link.download = item.filename;
      link.click();
      setTimeout(() => { URL.revokeObjectURL(url); urls.delete(url); }, 1000);
      notice('Download requested.');
    }
  }
  async function authenticate(check) {
    const fields = $('auth').elements;
    const password = fields.password.value;
    const confirmValue = fields.confirm?.value;
    fields.password.value = '';
    if (fields.confirm) {
      fields.confirm.value = '';
      if (password !== confirmValue) return notice('Passwords do not match.');
      const choices = Object.fromEntries([history, diagnostics, 'urls'].map(key => [key, fields[key].checked]));
      await vault.setup(password, choices);
      check();
    }
    await locking;
    check();
    await vault.unlock(password);
    check();
    checkAccess();
    await view(check, history);
  }
  async function configure(check) {
    const fields = $('settings').elements;
    const patch = { enabled: fields.enabled.checked, capacity: Number(fields.capacity.value),
      days: Number(fields.days.value) || null };
    if (name === history) patch.urls = fields.urls.checked;
    else patch.threshold = fields.threshold.value;
    const policy = (await vault.usage())[name];
    check();
    if ((patch.capacity < policy.capacity || (patch.days && patch.days < (policy.days ?? Infinity))) &&
        !confirm('Shorter limits can permanently delete saved records. Continue?')) return notice('Settings unchanged.');
    writing = true;
    await vault.configure(name, patch, revision);
    check();
    await view(check, name, 'Settings saved. ');
  }
  const tasks = {
    history: check => view(check, history),
    diagnostics: check => view(check, diagnostics),
    refresh: check => view(check),
    prev: check => list(check, page - 1),
    next: check => list(check, page + 1),
    filters: async check => {
      const query = values($('filters'));
      const range = dateRange(query.from, query.through);
      const previous = filter;
      filter = { range, query };
      selected.clear();
      updateSelection();
      try { await list(check); } catch (error) {
        if (filter.query === query) filter = previous;
        throw error;
      }
    },
    allSelect: async check => {
      const ids = [];
      await scan(vault, name, filter, row => ids.push(row.id), check, progress);
      check();
      selected.clear();
      for (const id of ids) selected.add(id);
      updateSelection();
      notice('All matching records selected.');
    },
    settings: configure,
    export: prepare,
    download: check => deliver(check, false),
    copy: check => deliver(check, true),
    retry: async check => {
      vault.retry(name);
      await view(check, name, 'Recording retry enabled. ');
    },
    change: async () => {
      const fields = values($('change'));
      $('change').reset();
      if (fields.next !== fields.confirm) return notice('Passwords do not match.');
      await vault.rewrap(fields.old, fields.next);
      if (dialog.open) locked('Password changed. Unlock again.');
    },
  };
  dialog.onsubmit = event => {
    event.preventDefault();
    const id = event.target.id;
    if (id === 'auth') run(authenticate, false, true);
    else run(tasks[id], ['filters','export'].includes(id));
  };
  dialog.oninput = event => {
    if (event.target.closest('#export, #filters')) discard();
    if (event.target.name === 'profile' && name === history) {
      const fields = $('export').elements;
      fields.criteria.checked = fields.urls.checked = fields.profile.value === 'personal';
    }
  };
  dialog.onclick = event => {
    const id = event.target.closest('button')?.id;
    if (!id) return;
    if (id === 'leave') return exit();
    if (id === 'lock') {
      locking = vault.lock().catch(() => { if (dialog.open) notice('Locked here. Unable to confirm other tabs.'); });
      return;
    }
    if (id === 'cancel' && !$('busy').hidden) {
      stop();
      notice('Cancelled. No output released.');
      return;
    }
    if (id === 'destroy') {
      if (confirm('Permanently delete both logs, all actions and the password? No recovery. Existing exports remain.')) {
        run(async check => {
          await vault.reset(true);
          check();
          locked('Activity reset. Review your retained privacy choices.');
        }, false, true);
      }
      return;
    }
    if (!active() || busy) return;
    if (id === 'discard') { discard(); notice('Preview discarded.'); }
    if (id === 'pageSelect' || id === 'none') {
      if (id === 'none') selected.clear();
      else for (const box of $('rows').querySelectorAll('input')) selected.add(box.value);
      updateSelection();
    }
    if (['scrub','matching','clear','disable','remove'].includes(id)) {
      run(check => erase(check, id), id === 'matching');
    } else if (Object.hasOwn(tasks, id)) {
      run(tasks[id], ['history','diagnostics','prev','next','refresh','allSelect'].includes(id));
    }
  };
  function interact() {
    if ($('lock').hidden) return;
    if (vault.status().locked) vault.dismiss();
    else vault.touch();
  }
  for (const type of ['pointerdown','keydown','input','wheel']) dialog.addEventListener(type, interact, true);
  dialog.oncancel = event => { event.preventDefault(); exit(); };
  vault.observe(reason => {
    if (!dialog.open) return;
    if (reason === 'lock') locked();
    else if (active() && !writing && revision !== undefined && revision !== vault.status().revision) stale();
  });
  window.addEventListener('pagehide', exit);
  dialog.showModal();
  locked('');
}
