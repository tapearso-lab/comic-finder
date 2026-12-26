import { exact, handleToken } from './contracts.mjs';
import { ceilings, dealers, verificationMs, dimensions, validBounds, warningPercent, stopPercent } from './configuration.mjs';

const maxClients = ceilings.globalDay, maxSearches = 128 * dealers.length;
const minute = 60000, hour = 60 * minute, day = 24 * hour;
const count = n => Number.isSafeInteger(n) && n >= 0;
const schema = (row, keys) => exact(row, ['v', ...keys]) && row.v === 1;
function requireState(ok) {
  if (!ok) throw new Error('quota-state');
}
export const held = route => route.manual || route.automatic;

export function initialize(q, bounds) {
  requireState(!q.size && validBounds(bounds));
  q.set('manifest', { v: 1, clients: 0, searches: 0 });
  q.set('global', { v: 1, times: [] });
  for (const id of dealers)
    q.set(id, { v: 1, times: [], manual: false, automatic: false, epoch: 0 });
  resetResources(q, bounds);
}

export function resetResources(q, bounds) {
  requireState(validBounds(bounds));
  q.set('resource', { v: 1, bounds, envelopes: 0, stopped: false });
}

function projected(row, envelopes, percent) {
  return dimensions.some(name => {
    const r = row.bounds.resources[name];
    const total = BigInt(r.opening) + BigInt(r.carry) + BigInt(r.external) +
      BigInt(r.margin) + BigInt(envelopes) * BigInt(r.cost);
    return total * 100n >= BigInt(r.allowance) * BigInt(percent);
  });
}

export function resourceStatus(row, time) {
  return { from: row.bounds.from, visibleUntil: row.bounds.visibleUntil, envelopes: row.envelopes,
    stopped: row.stopped, headroom: headroom(row, time), warning: projected(row, row.envelopes, warningPercent) };
}

export function headroom(row, time) {
  return covered(row, time) && !projected(row, row.envelopes + 1, stopPercent);
}

export function covered(row, time) {
  return !row.stopped && time >= row.bounds.from && time < row.bounds.visibleUntil;
}

// One fixed worst-case vector per envelope, including both hops and all rechecks.
export function precharge(q, time) {
  const row = q.get('resource');
  if (!headroom(row, time)) {
    row.stopped = true;
    return { reason: 'suspended' };
  }
  row.envelopes++;
  return { warning: projected(row, row.envelopes, warningPercent), period: row.bounds.from };
}

function vector(values, max, test) {
  return Array.isArray(values) && values.length <= max && Reflect.ownKeys(values).length === values.length + 1 &&
    Array.from(values).every((value, i) => Object.hasOwn(values, i) && test(value, i));
}

function validSearch(row, key, tx, control) {
  if (!schema(row, ['grant', 'generation', 'epoch', 'expires', 'operations']) ||
      typeof row.grant !== 'string' || !/^grant:[a-f0-9]{64}$/.test(row.grant) ||
      !count(row.generation) || row.generation > control.generation ||
      !count(row.epoch) || !count(row.expires) || !row.operations?.length) return false;
  const [, id, dealer, ...extra] = key.split(':');
  if (!handleToken(id) || !dealers.includes(dealer) || extra.length) return false;
  const parent = tx.get(row.grant);
  if (!parent && row.expires > control.time) return false;
  if (parent && (parent.searchId !== id || parent.expires !== row.expires ||
      parent.generation !== row.generation)) return false;
  const seen = new Map();
  return vector(row.operations, ceilings.search, op => {
    if (!exact(op, ['slot', 'hop', 'digest', 'cutoff', 'time']) || !count(op.slot) || op.slot >= 64 ||
        ![0, 1].includes(op.hop) || typeof op.digest !== 'string' || !/^[a-f0-9]{64}$/.test(op.digest) || !count(op.cutoff) ||
        !count(op.time) || op.time > control.time || op.time >= op.cutoff || op.cutoff > row.expires ||
        op.cutoff - op.time > verificationMs ||
        (parent && (op.time < parent.issued || parent.keys[op.slot] !== op.digest ||
          !(BigInt('0x' + parent.spent) & (1n << BigInt(op.slot)))))) return false;
    const previous = seen.get(op.slot);
    seen.set(op.slot, op);
    return op.hop === 0 ? !previous : previous?.hop === 0 && previous.digest === op.digest &&
      previous.cutoff === op.cutoff && previous.time <= op.time;
  });
}

// Memory oracle checks the detached prior snapshot, including expired backlog.
export function validateQuotas(q, tx, control) {
  const resource = q.get('resource'), manifest = q.get('manifest');
  requireState(schema(resource, ['bounds', 'envelopes', 'stopped']) && validBounds(resource.bounds) &&
    count(resource.envelopes) && typeof resource.stopped === 'boolean' &&
    (!resource.envelopes || !projected(resource, resource.envelopes, stopPercent)) &&
    schema(manifest, ['clients', 'searches']) && schema(q.get('global'), ['times']) &&
    dealers.every(id => q.has(id)));
  // Indexed drafts count untouched rows validated at wake separately.
  let { clients, searches } = q.untouched?.() ?? { clients: 0, searches: 0 };
  for (const [key, row] of q) {
    requireState(typeof key === 'string');
    if (key === 'manifest' || key === 'resource') continue;
    let max = ceilings.globalDay;
    if (dealers.includes(key)) {
      requireState(schema(row, ['times', 'manual', 'automatic', 'epoch']) && count(row.epoch) &&
        typeof row.manual === 'boolean' && typeof row.automatic === 'boolean');
      max = ceilings.day;
    } else if (/^client:[a-f0-9]{64}$/.test(key)) {
      requireState(schema(row, ['times']) && row.times.length && ++clients <= maxClients);
      max = ceilings.ipHour;
    } else if (key.startsWith('search:')) {
      requireState(++searches <= maxSearches && validSearch(row, key, tx, control) &&
        row.epoch <= q.get(key.split(':')[2]).epoch);
      continue;
    } else requireState(key === 'global');
    requireState(vector(row.times, max, (t, i) => count(t) && t <= control.time && (!i || row.times[i - 1] <= t)));
  }
  requireState(manifest.clients === clients && manifest.searches === searches);
}

export function sweepQuotas(q, time, batch) {
  const expired = [];
  for (const [key, row] of q.expiring?.(time, batch) ?? q) {
    const end = key.startsWith('client:') ? row.times.at(-1) + hour : row.expires;
    if (end <= time) expired.push([end, key]);
  }
  const removed = expired.sort(([a], [b]) => a - b).slice(0, batch);
  for (const [, key] of removed) {
    q.delete(key);
    q.get('manifest')[key.startsWith('client:') ? 'clients' : 'searches']--;
  }
  return removed.length;
}

function first(times, cutoff) {
  let lo = 0, hi = times.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (times[mid] <= cutoff) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
const recent = (times, cutoff) => times.length - first(times, cutoff);

export function charge(q, client, time, limits) {
  const local = q.get(client.current), times = local?.times ?? [];
  const previous = q.get(client.previous)?.times ?? [];
  const used = interval => recent(times, time - interval) + recent(previous, time - interval);
  const global = q.get('global'), manifest = q.get('manifest');
  if (used(minute) >= limits.ipMinute || used(hour) >= limits.ipHour ||
      recent(global.times, time - day) >= limits.globalDay || (!local && manifest.clients >= maxClients)) return false;
  if (!local) manifest.clients++;
  q.set(client.current, { v: 1, times: [...times.slice(first(times, time - hour)), time] });
  global.times = [...global.times.slice(first(global.times, time - day)), time];
  return true;
}

export function reserve(q, row, operation, time, limits) {
  const { dealerId, grant, epoch, slot, hop, cutoff, policy } = operation;
  const route = q.get(dealerId), manifest = q.get('manifest');
  const key = 'search:' + row.searchId + ':' + dealerId;
  const search = q.get(key);
  const times = route.times, latest = time - limits.delayMs;
  const prior = search?.operations ?? [];
  if (!count(slot) || slot >= row.keys.length || !(BigInt('0x' + row.spent) & (1n << BigInt(slot))) ||
      cutoff > row.expires || time < row.issued || held(route) || route.epoch !== epoch || time >= cutoff ||
      (search ? search.grant !== grant || search.epoch !== epoch : manifest.searches >= maxSearches) ||
      prior.length >= Math.min(policy.search, limits.search) ||
      recent(times, latest - minute) >= Math.min(policy.minute, limits.minute) ||
      recent(times, latest - day) >= Math.min(policy.day, limits.day) ||
      (policy.second && recent(times, latest - 1000) >= policy.second)) return false;
  const same = prior.filter(op => op.slot === slot);
  if (hop !== same.length || (hop === 1 && same[0].cutoff !== cutoff) || ![0, 1].includes(hop)) return false;
  if (!search) manifest.searches++;
  q.set(key, { v: 1, grant, generation: row.generation, epoch, expires: row.expires,
    operations: [...prior, { slot, hop, digest: row.keys[slot], cutoff, time }] });
  route.times = [...times.slice(first(times, latest - day)), time];
  return true;
}
