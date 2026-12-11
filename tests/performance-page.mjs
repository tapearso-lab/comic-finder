import { validateRuntimeContract } from '../js/runtime-directory.mjs';
// Browser-side workloads imported only by the local benchmark.
import { normalizeCriteria } from '../js/criteria.mjs';
import { generateSearch, validateDirectory } from '../js/search.mjs';
import { renderResults } from '../js/view.mjs';
import { operationalNotes } from '../js/disclosures.mjs';
import { createLogger, logger } from '../js/logger.mjs';
import { reeces } from '../js/reeces.mjs';
import { daleRoberts } from '../js/dale-roberts.mjs';
import { highGradeComics } from '../js/high-grade-comics.mjs';
import { qualityComix } from '../js/qualitycomix.mjs';
import { myComicShop } from '../js/mycomicshop.mjs';
import { comicConnect } from '../js/comicconnect.mjs';
import { comicLink, comicLinkHosts } from '../js/comiclink.mjs';
import { superworld } from '../js/superworld.mjs';
import { worldwideComics } from '../js/worldwide-comics.mjs';
import { heritageAuctions } from '../js/heritage-auctions.mjs';
import { wtcComics } from '../js/wtc-comics.mjs';
import { hipComic } from '../js/hipcomic.mjs';

const scenarios = {
  title: { title: 'Batman' },
  issue: { title: 'Batman', issue: '73' },
  exact: { certification: 'certified', companies: ['CGC'], gradeMode: 'exact', gradeMin: '9.9' },
  raw: { title: 'Batman', certification: 'raw', gradeMode: 'range', gradeMin: '4.0', gradeMax: '5.0' },
  companies: { title: 'Batman', certification: 'certified', companies: ['CGC', 'CBCS', 'PGX'] },
  combined: { title: 'Batman', issue: '73', gradeMode: 'range', gradeMin: '4.5', gradeMax: '5.5',
    priceMin: '50', priceMax: '150', certification: 'certified', companies: ['CGC'] },
  partial: { title: 'Batman', issue: '73,74', certification: 'certified', companies: ['CGC', 'CBCS', 'Other'],
    gradeMode: 'range', gradeMin: '0.5', gradeMax: '10.0', includeForeign: false, priceMax: '150' },
  worstSupported: { title: 'Batman', issue: '73', certification: 'certified',
    companies: ['CGC', 'CBCS', 'PSA', 'PGX', 'Other'], gradeMode: 'range', gradeMin: '0.5', gradeMax: '10.0',
    includeForeign: false, priceMin: '75', priceMax: '1850' },
  unsupported: { includeForeign: false },
  exact100: { certification: 'certified', companies: ['CGC'], gradeMode: 'exact', gradeMin: '10.0' },
  pair: { title: 'Batman', certification: 'certified', companies: ['CGC', 'CBCS'] },
  anyCertified: { certification: 'certified' },
  rawOnly: { certification: 'raw' },
};
const adapterEntries = [
  ['reeces-rare-comics', reeces, 'reececomics.com'],
  ['dale-roberts-comics', daleRoberts, 'www.dalerobertscomics.com'],
  ['high-grade-comics', highGradeComics, 'www.highgradecomics.com'],
  ['qualitycomix', qualityComix, 'www.qualitycomix.com'],
  ['superworld-comics', superworld, 'www.superworldcomics.com'],
  ['mycomicshop', myComicShop, 'www.mycomicshop.com'],
  ['comicconnect', comicConnect, 'www.comicconnect.com'],
  ['comiclink', comicLink, comicLinkHosts],
  ['worldwide-comics', worldwideComics, 'www.wwcomics.com'],
  ['heritage-auctions', heritageAuctions, 'comics.ha.com'],
  ['hipcomic', hipComic, 'www.hipcomic.com'],
  ['wtc-comics', wtcComics, 'wtccomics.com'],
];
const form = document.querySelector('#search');
const results = document.querySelector('#result-content');
const benchmarkContainer = document.createElement('div');
const silent = createLogger({ level: 'OFF' });
const before = performance.getEntriesByType('resource').filter(entry => entry.name.endsWith('/data/dealers.runtime.json')).length;
const response = await fetch(new URL('../data/dealers.runtime.json', import.meta.url));
const metadataBytes = await response.arrayBuffer();
const raw = new TextDecoder().decode(metadataBytes);
const directory = validateDirectory(validateRuntimeContract(JSON.parse(raw)));

function stats(values) {
  const ordered = [...values].sort((a, b) => a - b);
  const at = p => ordered[Math.ceil(ordered.length * p) - 1];
  return { n: values.length, min: ordered[0], p50: at(.5), p95: at(.95), max: ordered.at(-1) };
}

function elapsed(run) {
  const start = performance.now();
  run();
  return performance.now() - start;
}

function prepare(input) {
  form.reset();
  for (const [key, value] of Object.entries(input)) {
    if (key === 'companies') {
      for (const choice of form.querySelectorAll('[name=company]')) choice.checked = value.includes(choice.value);
      form.elements.anyCompany.checked = !value.length;
    } else if (key === 'includeForeign') {
      form.elements.foreign.checked = value;
    } else {
      form.elements[key].value = value;
    }
  }
  form.dispatchEvent(new Event('input', { bubbles: true }));
}

export async function integrity(samples = 40) {
  const pin = document.querySelector('meta[name="dealer-runtime-integrity"]').content;
  const timings = [];
  for (let i = 0; i < samples + 5; i++) {
    const start = performance.now();
    const digest = await crypto.subtle.digest('SHA-256', metadataBytes);
    const actual = 'sha256-' + btoa(String.fromCharCode(...new Uint8Array(digest)));
    if (actual !== pin) throw Error('Benchmark metadata integrity mismatch.');
    if (i >= 5) timings.push(performance.now() - start);
  }
  return stats(timings);
}

export function measure(samples = 40) {
  const parse = [], validation = [];
  for (let i = 0; i < samples; i++) {
    let parsed;
    parse.push(elapsed(() => { parsed = JSON.parse(raw); }));
    validation.push(elapsed(() => validateDirectory(validateRuntimeContract(parsed))));
  }

  const search = {};
  for (const [name, input] of Object.entries(scenarios)) {
    prepare(input);
    warmupForm();
    const metrics = { normalize: [], plan: [], disclosures: [], render: [], submit: [] };
    const adapterSamples = Object.fromEntries(adapterEntries.map(([id]) => [id, []]));
    const registry = new Map(adapterEntries.map(([id, run, destination]) => [id, {
      ...(typeof destination === 'string' ? { host: destination } : { methodHosts: destination }),
      run: (...args) => {
      let result;
      adapterSamples[id].push(elapsed(() => { result = run(...args); }));
      return result;
    } }]));
    for (let i = 0; i < samples; i++) {
      let criteria, model;
      metrics.normalize.push(elapsed(() => {
        const data = new FormData(form);
        criteria = normalizeCriteria({
          ...Object.fromEntries(data), companies: data.getAll('company'), includeForeign: data.has('foreign'),
        }).criteria;
      }));
      metrics.plan.push(elapsed(() => { model = generateSearch(criteria, directory, { registry, diagnostics: silent }); }));
      metrics.disclosures.push(elapsed(() => {
        for (const card of model.dealers) for (const link of card.links) operationalNotes(link);
      }));
      metrics.render.push(elapsed(() => renderResults(benchmarkContainer, model)));
      metrics.submit.push(elapsed(() => form.requestSubmit()));
    }
    search[name] = { ...summarize(metrics), adapters: summarize(adapterSamples),
      cards: results.querySelectorAll('article').length, links: results.querySelectorAll('a').length,
      ...disclosureCounts(results) };
  }
  benchmarkContainer.replaceChildren();
  return { parse: stats(parse), validation: stats(validation), search, directorySize: directory.dealers.length,
    registrySize: adapterEntries.length, startupDirectoryRequests: before };
}

function disclosureCounts(container) {
  return {
    dealerNotes: [...container.querySelectorAll('h4')]
      .filter(heading => heading.textContent === 'Dealer notes')
      .reduce((count, heading) => count + heading.nextElementSibling.children.length, 0),
    disclosureItems: container.querySelectorAll('article li').length,
  };
}

function warmupForm() {
  for (let i = 0; i < 5; i++) form.requestSubmit();
}
function summarize(metrics) {
  return Object.fromEntries(Object.entries(metrics).map(([key, values]) => [key, stats(values)]));
}

export function scale(samples = 40, scenario = 'partial') {
  const { criteria } = normalizeCriteria(scenarios[scenario]);
  const scale = {};
  for (const count of [4, 6, 11, 13, 25, 50, 100]) {
    const registry = new Map();
    const dealers = Array.from({ length: count }, (_, index) => {
      const [source, run, destination] = adapterEntries[index % adapterEntries.length];
      const id = `synthetic-${index + 1}`;
      registry.set(id, { run, ...(typeof destination === 'string' ? { host: destination } : { methodHosts: destination }) });
      return { ...directory.dealers.find(dealer => dealer.id === source), id, displayName: `Synthetic dealer ${index + 1}` };
    });
    const modelFor = () => generateSearch(criteria, { dealers }, { registry, diagnostics: silent });
    for (let i = 0; i < 5; i++) renderResults(benchmarkContainer, modelFor());
    const metrics = { plan: [], render: [], planAndRender: [] };
    for (let i = 0; i < samples; i++) {
      let model;
      const start = performance.now();
      metrics.plan.push(elapsed(() => { model = modelFor(); }));
      metrics.render.push(elapsed(() => renderResults(benchmarkContainer, model)));
      metrics.planAndRender.push(performance.now() - start);
    }
    scale[count] = { ...summarize(metrics), links: benchmarkContainer.querySelectorAll('a').length,
      nodes: benchmarkContainer.querySelectorAll('*').length, ...disclosureCounts(benchmarkContainer) };
  }
  benchmarkContainer.replaceChildren();
  return scale;
}

export async function visibleFrame(samples = 10) {
  const timings = {};
  for (const [name, input] of Object.entries(scenarios)) {
    prepare(input);
    const values = [];
    const first = performance.now();
    for (let i = 0; i < samples; i++) {
      await new Promise(resolve => requestAnimationFrame(() => resolve()));
      const start = performance.now();
      form.requestSubmit();
      // Two callbacks bracket a rendering opportunity. They do not guarantee compositor presentation.
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      values.push(performance.now() - start);
    }
    const last = performance.now();
    const tasks = globalThis.__comicFinderStartup.taskEntries;
    timings[name] = { ...stats(values), longTasks: tasks?.filter(
      task => task.start >= first && task.start <= last).map(task => task.duration) ?? null };

  }
  return timings;
}

export function repeat(count, setup = false) {
  if (setup) {
    prepare(scenarios.partial);
    warmupForm();
  }
  const timings = [];
  const resources = performance.getEntriesByType('resource').filter(entry => entry.name.endsWith('/data/dealers.runtime.json')).length;
  const start = performance.now();
  for (let i = 0; i < count; i++) timings.push(elapsed(() => form.requestSubmit()));
  return {
    start, end: performance.now(),
    submit: count ? stats(timings) : null,
    resultElements: results.querySelectorAll('*').length,
    cards: results.querySelectorAll('article').length,
    copyButtons: results.querySelectorAll('button').length,
    directoryRequestsDuringBatch: performance.getEntriesByType('resource')
      .filter(entry => entry.name.endsWith('/data/dealers.runtime.json')).length - resources,
    productionLogEvents: logger.entries().length,
  };
}

export function resetAndSubmit(count = 100) {
  const maxCards = [];
  for (let i = 0; i < count; i++) {
    prepare(scenarios.partial);
    form.requestSubmit();
    maxCards.push(results.querySelectorAll('article').length);
  }
  form.reset();
  return { count, maxCards: Math.max(...maxCards), finalResultElements: results.querySelectorAll('*').length };
}

export function diagnosticRing(count = 1000) {
  const { criteria } = normalizeCriteria(scenarios.partial);
  const diagnostics = createLogger({ level: 'DEBUG', sink: () => {} });
  for (let i = 0; i < count; i++) generateSearch(criteria, directory, { diagnostics });
  return { searches: count, retained: diagnostics.entries().length };
}

const retentionWorkload = [scenarios.title, scenarios.exact, scenarios.raw, scenarios.worstSupported, scenarios.partial];
const metadataRequests = () => performance.getEntriesByType('resource')
  .filter(entry => entry.name.endsWith('/data/dealers.runtime.json')).length;

export function prepareRetention() {
  for (let i = 0; i < 5; i++) {
    for (const input of retentionWorkload) {
      prepare(input);
      form.requestSubmit();
    }
  }
  return retentionCounts();
}

export function retentionCounts() {
  return { metadataRequests: metadataRequests(), resultElements: results.querySelectorAll('*').length,
    cards: results.querySelectorAll('article').length, copyButtons: results.querySelectorAll('button').length };
}

export async function repeatMixed(startIndex, count, paced) {
  const start = performance.now();
  const submitTimes = [];
  for (let i = 0; i < count; i++) {
    if (paced) await new Promise(resolve => setTimeout(resolve, 16));
    prepare(retentionWorkload[(startIndex + i) % retentionWorkload.length]);
    submitTimes.push(elapsed(() => form.requestSubmit()));
  }
  const end = performance.now();
  return { submitTimes, start, end, elapsed: end - start };
}
