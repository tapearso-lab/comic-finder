import { daleRoberts } from './dale-roberts.mjs';
import { reeces } from './reeces.mjs';

const adapters = new Map([
  ['reeces-rare-comics', reeces],
  ['dale-roberts-comics', daleRoberts],
]);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && value.length > 0;

export function validateDirectory(data) {
  if (!record(data) || data.schemaVersion !== 1) throw new Error('Unsupported dealer directory version.');
  if (!Array.isArray(data.dealers) || !data.dealers.length) throw new Error('Invalid dealer directory.');
  const ids = new Set();
  for (const dealer of data.dealers) {
    if (!record(dealer) || ![dealer.id, dealer.displayName, dealer.homepageUrl].every(nonempty) ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(dealer.id) || ids.has(dealer.id) ||
        typeof dealer.enabled !== 'boolean' || !record(dealer.currency) ||
        !['unknown', 'fixed', 'selectable'].includes(dealer.currency.mode) ||
        (dealer.currency.mode === 'fixed' && !/^[A-Z]{3}$/.test(dealer.currency.code ?? '')) ||
        !record(dealer.lifecycle) || !record(dealer.evidence) || !Array.isArray(dealer.methods)) {
      throw new Error('Invalid dealer record.');
    }
    ids.add(dealer.id);
    const methods = new Set();
    for (const method of dealer.methods) {
      if (!record(method) || !nonempty(method.id) || methods.has(method.id) ||
          !['nativeGet', 'externalKeyword', 'homepage'].includes(method.kind) ||
          !['candidate', 'available', 'unavailable'].includes(method.status) ||
          !record(method.capabilities) || !record(method.acceptance)) {
        throw new Error('Invalid search method.');
      }
      methods.add(method.id);
    }
  }
  return data;
}

export async function loadDirectory() {
  const response = await fetch(new URL('../data/dealers.json', import.meta.url));
  if (!response.ok) throw new Error('Could not load the dealer directory.');
  return validateDirectory(await response.json());
}

// Representations supplied by adapters are restricted to documented, reviewed choices.
export function planCompanyLinks(requested, { combined = [], groups = [], singles = [], certifiedOnly = false } = {}) {
  const requestedCompanies = [...new Set(requested)];
  const candidates = [
    ['combined', [requestedCompanies.filter(company => combined.includes(company))]],
    ...groups.filter(group => group.length && group.every(company => requestedCompanies.includes(company)))
      .map(group => ['grouped', [requestedCompanies.filter(company => group.includes(company))]]),
    ['separate', requestedCompanies.filter(company => singles.includes(company)).map(company => [company])],
  ];
  let plan = {
    kind: requestedCompanies.length ? 'broader' : 'unrestricted',
    selections: [[]], supportedCompanies: [], omittedCompanies: requestedCompanies, certificationEnforced: certifiedOnly,
  };
  for (const [kind, selections] of candidates) {
    const supportedCompanies = selections.flat();
    if (supportedCompanies.length <= plan.supportedCompanies.length) continue;
    plan = {
      kind, selections, supportedCompanies,
      omittedCompanies: requestedCompanies.filter(company => !supportedCompanies.includes(company)),
      certificationEnforced: true,
    };
  }
  return plan;
}

export function generateSearch(criteria, directory) {
  const results = [];
  for (const [id, adapter] of adapters) {
    const dealer = directory.dealers.find(record => record.id === id);
    if (dealer?.enabled) results.push(adapter(criteria, dealer, planCompanyLinks));
  }
  return { requested: criteria, dealers: results };
}

