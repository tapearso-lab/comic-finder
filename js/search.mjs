import { validateRuntimeContract } from './runtime-directory.mjs';
import { generateSearch as plan, planCompanyLinks, validateDirectory } from './planner-core.mjs';
import { logger } from './logger.mjs';

export { planCompanyLinks, validateDirectory };

// Bind reviewed adapter output to the link object before DOM presentation.
const planned = new WeakMap();
export function plannedDestination(link, dealerId) {
  const snapshot = planned.get(link);
  if (snapshot?.dealerId === dealerId) return snapshot;
}

export async function loadDirectory(integrity, report = () => {}) {
  report('pin');
  if (typeof integrity !== 'string' || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(integrity)) {
    throw new Error('Missing or invalid runtime directory integrity pin.');
  }
  report('fetch');
  const response = await fetch(new URL('../data/dealers.runtime.json', import.meta.url), { integrity, cache: 'no-store' });
  report('response');
  if (!response.ok) throw new Error('Could not load the dealer directory.');
  report('integrity');
  report('body');
  const body = await response.text();
  report('parse');
  const parsed = JSON.parse(body);
  report('contract');
  const contract = validateRuntimeContract(parsed);
  report('validation');
  return validateDirectory(contract);
}

export function generateSearch(criteria, directory, { diagnostics = logger, registry } = {}) {
  const result = plan(criteria, directory, { diagnostics, registry });
  // Only the default registry can supply trusted Activity destinations.
  if (registry === undefined) {
    for (const { dealerId, links } of result.dealers) {
      for (const link of links) {
        planned.set(link, Object.freeze({ dealerId, methodId: link.methodId, url: link.url }));
      }
    }
  }
  return result;
}
