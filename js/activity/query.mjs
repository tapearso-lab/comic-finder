import { history } from './database.mjs';

export function dateRange(from, through) {
  const start = from ? new Date(from + 'T00:00:00').getTime() : -Infinity;
  const last = through && new Date(through + 'T00:00:00');
  const end = last ? last.setDate(last.getDate() + 1) : Infinity;
  if (!(start < end)) throw Error('range');
  return { start, end };
}

function matches(name, row, query) {
  const contains = (text, part) => !part || String(text ?? '').toLowerCase().includes(part.trim().toLowerCase());
  if (name === history) return (!query.state || row.state === query.state) &&
    contains(row.criteria.title, query.title) && contains(row.criteria.issue, query.issue) &&
    (!query.dealer || row.results.some(result => contains(result.dealerId, query.dealer)));
  return (!query.severity || row.severity === query.severity) &&
    contains(row.component, query.component) && contains(row.code, query.code);
}

// Read only small windows of plaintext, validating the snapshot again at handoff.
export async function scan(vault, name, { range, query = {}, selected, reverse, startAt, limit = Infinity },
  visit, check, progress) {
  const snapshot = await vault.selection(name, range);
  check();
  const keys = selected ? snapshot.ids.filter(id => selected.has(id)) : snapshot.ids;
  if (reverse) keys.reverse();
  const start = startAt ? keys.indexOf(startAt) : 0;
  if (start < 0) throw Error('changed');
  let count = 0;
  let missing = selected ? selected.size - keys.length : 0;
  let expires = Infinity;
  for (let i = start; i < keys.length && count < limit; i += 12) {
    check();
    const rows = await Promise.all(keys.slice(i, i + 12).map(key => vault.get(name, key)));
    check();
    if (vault.status().revision !== snapshot.revision) throw Error('changed');
    for (const row of rows) {
      if (!row) { missing++; continue; }
      if (!matches(name, row, query)) continue;
      count++;
      if (snapshot.days !== null) expires = Math.min(expires,
        Date.parse(row.submittedAt ?? row.occurredAt) + snapshot.days * 86400000);
      visit(row);
      if (count === limit) break;
    }
    progress(Math.min(i + 12, keys.length) - start, keys.length - start);
  }
  await vault.verify(snapshot.revision);
  check();
  if (expires <= Date.now()) throw Error('changed');
  return { count, missing, expires, revision: snapshot.revision };
}
