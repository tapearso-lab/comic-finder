import { exact, handleToken, identifier, maxDealers } from './contracts.mjs';

const hash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const generation = value => Number.isSafeInteger(value) && value >= 0;
const denied = Object.freeze({ reason: 'denied' });
const unavailable = Object.freeze({ reason: 'unavailable' });

// Snapshot only server-planned inputs. Preserve the v1 digest and separately bind policy generation.
export function grantPlan({ plannerRevision, bindings, scope, generations }) {
  if (!identifier(plannerRevision) || !Array.isArray(scope) || !scope.length || scope.length > maxDealers ||
      !Array.isArray(bindings) || bindings.length > 64 || new Set(bindings).size !== bindings.length ||
      !Array.isArray(generations) || generations.length !== bindings.length) return;
  const entries = [];
  for (const row of scope) {
    if (row === '-' || row === '!') continue;
    if (typeof row !== 'string' || !/^[ahxpsqb]{1,64}\+?$/.test(row) ||
        (row.endsWith('+') && row.length !== 65)) return;
    for (const code of row) {
      const i = entries.length;
      if (code === 'b' && i !== 64) return;
      if (code !== 'a' && code !== 'h') continue;
      if (!hash(bindings[i]) || !generation(generations[i])) return;
      entries.push([bindings[i], code === 'a' ? 'api' : 'html', generations[i]]);
    }
  }
  if (entries.length === bindings.length) return { plannerRevision, entries };
}

export function validGrantRow(id, row) {
  return /^grant:[a-f0-9]{64}$/.test(id) && exact(row, ['kind', 'startKey', 'client', 'environmentKey',
    'plannerRevision', 'generation', 'ingress', 'claimed', 'issued', 'expires', 'searchId', 'keys', 'spent']) &&
    /^start:[a-f0-9]{64}$/.test(row.startKey) && /^client:[a-f0-9]{64}$/.test(row.client) && /^environment:[a-f0-9]{64}$/.test(row.environmentKey) &&
    identifier(row.plannerRevision) && generation(row.generation) && handleToken(row.searchId) &&
    Array.isArray(row.keys) && row.keys.length > 0 && row.keys.length <= 64 &&
    Array.from(row.keys).every(hash) && new Set(row.keys).size === row.keys.length &&
    typeof row.spent === 'string' && /^[0-9a-f]{16}$/.test(row.spent) &&
    BigInt('0x' + row.spent) < (1n << BigInt(row.keys.length));
}

export function grantSlots(tx, time) {
  let used = 0;
  for (const [, row] of tx.entries()) {
    if (row.kind === 'grant' || (row.kind === 'claim' && row.state === 'pending' && row.reserveUntil > time)) used++;
  }
  return used;
}

async function bindingKey(key, entry) {
  return (await key('binding', JSON.stringify(entry))).slice('binding:'.length);
}

// Private material is prepared outside storage. Only the protected row is committed.
export async function prepareGrant(plan, key, draw) {
  const grant = await draw('grant');
  const searchId = await draw('search');
  const id = await key('grant', grant);
  const keys = await Promise.all(plan.entries.map(entry => bindingKey(key, entry)));
  if (grant === searchId || new Set(keys).size !== keys.length) throw new Error('collision');
  return { id, grant, searchId, keys, plannerRevision: plan.plannerRevision };
}

export function publish(tx, prepared, context, remainingMs) {
  const { id, grant, searchId, keys, plannerRevision } = prepared;
  if (tx.has(id)) throw new Error('collision');
  for (const [, row] of tx.entries())
    if (row.kind === 'grant' && row.searchId === searchId) throw new Error('collision');
  tx.set(id, { kind: 'grant', ...context, plannerRevision, searchId, keys, spent: '0000000000000000' });
  return { grant, remainingMs };
}

export async function redeem(input, context, key, timed, recheck, clients, http) {
  const { grant, plannerRevision, binding, method, generation: version, searchId } = input;
  if (!handleToken(grant) || !identifier(plannerRevision) || !hash(binding) ||
      !['api', 'html'].includes(method) || !generation(version)) return denied;
  try {
    const id = await key('grant', grant);
    const client = await clients(context.clientId);
    const environmentKey = await key('environment', context.environment);
    const entry = [binding, method, version];
    if (http) entry.push(input.dealerId, http.epoch);
    const expected = await bindingKey(key, entry);
    return await timed((tx, time, control, publishBefore, q) => {
      if (control.suspended) return { reason: 'suspended' };
      const row = tx.get(id);
      if (row?.kind !== 'grant' || !client.matches(row.client) || row.environmentKey !== environmentKey ||
          row.expires <= time || row.generation !== control.generation || row.plannerRevision !== plannerRevision)
        return denied;
      const index = row.keys.indexOf(expected);
      if (index < 0) return denied;
      const bit = 1n << BigInt(index);
      const spent = BigInt('0x' + row.spent);
      if (http && (!http.current(q) || time >= http.cutoff || !client.fresh(time))) return unavailable;
      if (recheck) {
        if (row.searchId !== searchId || !(spent & bit)) return denied;
        if (http?.reservation) return http.reservation(q, row, id, index, time);
        publishBefore(http ? Math.min(http.cutoff, row.expires) : row.expires);
        return { suspended: false };
      }
      if (spent & bit) return denied;
      if (http && !http.charge(q, client, time)) return { reason: 'rate-limited' };
      tx.set(id, { ...row, spent: (spent | bit).toString(16).padStart(16, '0') });
      return { searchId: row.searchId, deadline: row.expires };
    });
  } catch {
    return unavailable;
  }
}
