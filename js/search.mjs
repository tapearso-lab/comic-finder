import { validateRuntimeContract } from './runtime-directory.mjs';
import { highGradeComics } from './high-grade-comics.mjs';
import { daleRoberts } from './dale-roberts.mjs';
import { logger } from './logger.mjs';
import { qualityComix } from './qualitycomix.mjs';
import { reeces } from './reeces.mjs';
import { myComicShop } from './mycomicshop.mjs';
import { comicConnect } from './comicconnect.mjs';
import { comicLink, comicLinkHosts } from './comiclink.mjs';
import { superworld } from './superworld.mjs';
import { wtcComics } from './wtc-comics.mjs';
import { hipComic } from './hipcomic.mjs';
import { heritageAuctions } from './heritage-auctions.mjs';
import { worldwideComics } from './worldwide-comics.mjs';

// Bind reviewed adapter output to the link object before DOM presentation.
const planned = new WeakMap();
export function plannedDestination(link, dealerId) {
  const snapshot = planned.get(link);
  if (snapshot?.dealerId === dealerId) return snapshot;
}

const adapters = new Map([
  ['reeces-rare-comics', { run: reeces, host: 'reececomics.com' }],
  ['dale-roberts-comics', { run: daleRoberts, host: 'www.dalerobertscomics.com' }],
  ['high-grade-comics', { run: highGradeComics, host: 'www.highgradecomics.com' }],
  ['qualitycomix', { run: qualityComix, host: 'www.qualitycomix.com' }],
  ['superworld-comics', { run: superworld, host: 'www.superworldcomics.com' }],
  ['mycomicshop', { run: myComicShop, host: 'www.mycomicshop.com' }],
  ['comicconnect', { run: comicConnect, host: 'www.comicconnect.com' }],
  ['comiclink', { run: comicLink, methodHosts: comicLinkHosts }],
  ['worldwide-comics', { run: worldwideComics, host: 'www.wwcomics.com' }],
  ['heritage-auctions', { run: heritageAuctions, host: 'comics.ha.com' }],
  ['hipcomic', { run: hipComic, host: 'www.hipcomic.com' }],
  ['wtc-comics', { run: wtcComics, host: 'wtccomics.com' }],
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

function safeDestination(value, host) {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.host === host && !url.username && !url.password && !url.hash;
  } catch {
    return false;
  }
}

function validResult(result, id) {
  if (!record(result) || result.dealerId !== id || !nonempty(result.dealerName) || !Array.isArray(result.links)) {
    return false;
  }
  const strings = value => Array.isArray(value) && value.every(item => typeof item === 'string');
  if (result.status === 'unavailable') {
    return !result.links.length && nonempty(result.reason) &&
      (result.unenforced === undefined || strings(result.unenforced));
  }
  return result.status === 'generated' && result.links.length > 0 && result.links.every(link =>
    record(link) && nonempty(link.label) && ['applied', 'incomplete', 'approximate', 'unenforced']
      .every(field => strings(link[field])) && (link.observed === undefined || strings(link.observed)));
}

export function generateSearch(criteria, directory, { diagnostics = logger, registry = adapters } = {}) {
  const searchId = diagnostics.nextSearchId();
  diagnostics.emit('search.started', { searchId, context: {
    hasTitle: Boolean(criteria.title), hasIssue: Boolean(criteria.issue), gradeMode: criteria.gradeMode,
    hasMinimumPrice: criteria.priceMin !== null, hasMaximumPrice: criteria.priceMax !== null,
    companyCount: criteria.companies.length,
  } });
  const results = [];
  for (const [id, { run, host, methodHosts }] of registry) {
    const dealer = directory.dealers.find(record => record.id === id);
    if (!dealer?.enabled) continue;
    const scope = { dealerId: id, searchId };
    let configuration = false;
    try {
      const result = run(criteria, dealer, planCompanyLinks, () => { configuration = true; });
      if (!validResult(result, id)) {
        throw new Error('Invalid dealer result.');
      }
      if (result.links.every(link => safeDestination(link.url, methodHosts ? methodHosts[link.methodId] : host))) {
        if (configuration) diagnostics.emit('adapter.configuration', scope);
        diagnostics.emit('adapter.planned', { ...scope, context: {
          linkCount: result.links.length,
          omittedCompanyCount: result.companyCoverage?.omitted.length,
        } });
        if (registry === adapters) {
          for (const link of result.links) {
            planned.set(link, Object.freeze({ dealerId: id, methodId: link.methodId, url: link.url }));
          }
        }
        results.push(result);
        continue;
      }
      diagnostics.emit('adapter.invalid-url', scope);
    } catch {
      diagnostics.emit('adapter.failed', scope);
    }
    results.push({
      dealerId: id, dealerName: dealer.displayName, status: 'unavailable', links: [],
      reason: 'This dealer search could not be generated safely. Other dealer searches can still be used.',
    });
  }
  diagnostics.emit('search.completed', { searchId, context: { dealerCount: results.length } });
  return { requested: criteria, dealers: results };
}
