import { safeguards } from './configuration.mjs';
import { canonical, dealerCeiling, digest, exact, handleToken, identifier, maxDealers } from './contracts.mjs';
import { eligible } from './dispatch.mjs';

export function capabilities(policies, available, dealerLimit) {
  const rows = new Map();
  for (const p of policies.filter(eligible)) {
    const row = rows.get(p.dealerId) ?? [p.dealerId, 0, 0];
    const bit = p.method === 'api' ? 2 : 1;
    row[1] |= bit;
    if (available && !p.suspended && !p.exhausted) row[2] |= bit;
    rows.set(p.dealerId, row);
  }
  if (rows.size > dealerCeiling(dealerLimit)) throw new Error('dealer-limit');
  return [...rows.values()];
}

export function choose(link, policies, id) {
  if (link.kind !== 'nativeGet') return 'x';
  const routes = policies.filter(p => p.dealerId === id && p.methodId === link.methodId);
  const allowed = routes.filter(eligible);
  if (!allowed.length) return routes.length ? 'p' : 'x';
  const enabled = allowed.filter(p => !p.suspended);
  if (!enabled.length) return 's';
  for (const method of ['api', 'html']) {
    const choices = enabled.filter(p => p.method === method && !p.exhausted);
    if (choices.length > 1) return 'x';
    if (choices.length) return choices[0];
  }
  return 'q';
}

export async function identity({ plannerRevision, criteria }, id, index, link, method) {
  const normalized = canonical(criteria);
  if (!normalized) throw new Error('invalid-criteria');
  const linkDigest = await digest(link.url);
  const binding = await digest(JSON.stringify([1, plannerRevision, normalized, id, index, linkDigest, method]));
  return { binding, linkDigest };
}

function linksFor(dealers, id) {
  const matches = dealers.filter(d => d.dealerId === id);
  if (matches.length > 1) throw new Error('ambiguous-plan');
  return matches[0]?.links;
}

export async function partition(dealers, request, policies) {
  const scope = [], bindings = [], generations = [], selections = [];
  for (const id of request.dealerIds) {
    const links = linksFor(dealers, id);
    let row = !links ? '!' : !links.length ? '-' : '';
    for (const [i, link] of (links ?? []).slice(0, 64).entries()) {
      const policy = choose(link, policies, id);
      if (typeof policy === 'string') row += policy;
      else if (bindings.length === 64) row += 'b';
      else {
        row += policy.method === 'api' ? 'a' : 'h';
        selections.push({ id, link, policy });
        generations.push(policy.generation ?? 0);
        bindings.push((await identity(request, id, i, link, policy.method)).binding);
      }
    }
    scope.push(row + (links?.length > 64 ? '+' : ''));
  }
  return { scope, bindings, generations, selections };
}

// Dealer masks are necessary for decoding but never authorize individual links.
function advertised(rows) {
  if (!Array.isArray(rows) || rows.length > maxDealers) return;
  const masks = new Map();
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 3) return;
    const [id, configured, available] = row;
    if (!identifier(id) || masks.has(id) || ![1, 2, 3].includes(configured) ||
        ![0, 1, 2, 3].includes(available) || (available & configured) !== available) return;
    masks.set(id, available);
  }
  return masks;
}

// Rebuild expected identities locally. Null slots keep excluded links unresolved.
export async function decodeScope(dealers, request, response, rows) {
  const masks = advertised(rows);
  if (!masks || !canonical(request.criteria) || !exact(response, ['grant', 'remainingMs', 'scope'])) return;
  const { grant, remainingMs, scope } = response ?? {};
  if (!Array.isArray(scope) || scope.length !== request.dealerIds.length) return;
  let count = 0;
  const expected = [];
  for (const [n, id] of request.dealerIds.entries()) {
    const links = linksFor(dealers, id);
    const row = scope[n];
    if (!links?.length) {
      if (row !== (links ? '-' : '!')) return;
      expected.push([]);
      continue;
    }
    const length = Math.min(64, links.length);
    if (typeof row !== 'string' || row.length !== length + Number(links.length > 64) ||
        row.endsWith('+') !== (links.length > 64)) return;
    const slots = Array(links.length).fill(null);
    for (let i = 0; i < length; i++) {
      const code = row[i];
      if ('xpsq'.includes(code) || (code === 'b' && count === 64)) continue;
      if (!'ah'.includes(code) || ++count > 64 || links[i].kind !== 'nativeGet') return;
      if (!(masks.get(id) & (code === 'a' ? 2 : 1))) return;
      const method = code === 'a' ? 'api' : 'html';
      const { binding } = await identity(request, id, i, links[i], method);
      slots[i] = Object.freeze({ binding, method });
    }
    expected.push(slots);
  }
  if (count ? handleToken(grant) && Number.isInteger(remainingMs) && remainingMs > 0 && remainingMs <= safeguards.searchMs
    : grant === null && remainingMs === 0) return expected;
}
