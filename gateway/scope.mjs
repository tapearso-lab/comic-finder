import { dealerCeiling } from './contracts.mjs';
import { identity, linksFor } from '../js/verification-wire.mjs';
export { identity, decodeScope } from '../js/verification-wire.mjs';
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
