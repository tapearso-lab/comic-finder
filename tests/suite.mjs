import { validateRuntimeContract } from '../js/runtime-directory.mjs';
import { createLogger, logger } from '../js/logger.mjs';
import { linkLimitations, operationalNotes } from '../js/disclosures.mjs';
import { grades, normalizeCriteria, normalizeGrade, overlapsGrade } from '../js/criteria.mjs';
import { generateSearch as planCore } from '../js/planner-core.mjs';
import { generateSearch as planSearch, plannedDestination, planCompanyLinks, validateDirectory } from '../js/search.mjs';
import { copyExact, describeCoverage, renderResults } from '../js/view.mjs';

const browser = typeof document !== 'undefined';
const diagnosticQuery = browser ? new URLSearchParams(location.search) : new URLSearchParams();
const wtcOpenCopyTest = 'WTC Open and Copy agree and isolate internal evidence';
const wtcOnly = diagnosticQuery.get('only') === 'wtc';
const startupProbe = diagnosticQuery.has('startupProbe');
const readText = async path => {
  const url = new URL(path, import.meta.url);
  return browser ? (await fetch(url)).text() :
    (await import('node:fs/promises')).readFile(url, 'utf8');
};
const directory = validateDirectory(JSON.parse(await readText('../data/dealers.json')));
const runtimeDirectory = validateDirectory(validateRuntimeContract(JSON.parse(await readText('../data/dealers.runtime.json'))));
const parityLogger = createLogger({ level: 'OFF' });
let parityComparisons = 0;
const parityQueries = new Set();
function generateSearch(criteria, data, options) {
  const model = planSearch(criteria, data, options);
  if (data === directory && !options?.registry) {
    const runtimeModel = planSearch(criteria, runtimeDirectory, { diagnostics: parityLogger });
    equal(runtimeModel, model);
    equal(runtimeModel.dealers.flatMap(dealer => dealer.links.map(operationalNotes)),
      model.dealers.flatMap(dealer => dealer.links.map(operationalNotes)));
    parityComparisons++;
    parityQueries.add(JSON.stringify(criteria));
  }
  return model;
}
const fixtures = JSON.parse(await readText('./dealer-fixtures.json'));
logger.setLevel('OFF');
const testIds = new Set();
let passed = 0;
let skipped = 0;
const failures = [];
// The completion driver reads counters and numeric locations only.
const failureCases = [];
if (diagnosticQuery.has('completion')) {
  globalThis.__cfSuiteProgress = () => ({
    registered: testIds.size, passed, failed: failures.length, skipped, failureCases,
    width: parseInt(document.querySelector('iframe')?.style.width, 10) || 0,
    controls: document.querySelector('iframe')?.contentDocument?.querySelector('#controls')?.disabled
  });
}
const assert = (condition, message = 'Assertion failed') => { if (!condition) throw new Error(message); };
const equal = (actual, expected) => assert(JSON.stringify(actual) === JSON.stringify(expected),
  `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
// Development groups never affect the unfiltered CLI or qualification commands.
const listTests = !browser && process.argv.includes('--list-tests');
const browserList = !browser && process.argv.includes('--list-browser-tests');
const inventory = browserList || listTests || (!browser && process.argv.includes('--development-inventory'));
const development = diagnosticQuery.getAll('development');
const groups = new Map();
function selectedForDevelopment(group, targets) {
  if (!group) return false;
  if (targets.includes('ui') || targets.includes(group)) return true;
  // Adapter feedback retains common DOM regressions and native browser sentinels.
  return targets.some(value => !['smoke', 'startup'].includes(value)) &&
    ['shared', 'sentinel', 'smoke', 'startup'].includes(group);
}
let filtered = 0;
const test = async (name, run, browserOnly = false, group = browserOnly ? 'shared' : null) => {
  if (testIds.has(name)) throw new Error(`Duplicate test ID: ${name}`);
  testIds.add(name);
  if (inventory) {
    groups.set(name, { browserOnly, group });
    return;
  }
  if (development.length) {
    if (group) groups.set(name, { browserOnly, group });
    if (!selectedForDevelopment(group, development)) {
      filtered++;
      return;
    }
  }
  if (wtcOnly && name !== wtcOpenCopyTest) return;
  if (diagnosticQuery.get('only') === 'search-ui' && (!browserOnly ||
      /^(CF-006|Runtime startup)/.test(name))) return;
  if (browserOnly && !browser) {
    skipped++;
    return;
  }
  if (startupProbe) document.body.dataset.activeTest = name;
  try {
    await run();
    passed++;
  } catch (error) {
    if (diagnosticQuery.has('completion') && failureCases.length < 10) {
      // Chromium stack frames only. Never send the message, URL or stack to CI.
      const frame = String(error?.stack ?? '').split('\n').find(line =>
        /^ +at (?!assert |equal ).*\/tests\/suite\.mjs:\d+:\d+\)?$/.test(line));
      const line = frame?.match(/suite\.mjs:(\d+):\d+\)?$/);
      failureCases.push([testIds.size, Number(line?.[1] ?? 0)]);
    }
    failures.push(`${name}: ${error.message}`);
  }
};
const throws = callback => {
  try { callback(); } catch { return; }
  throw new Error('Expected an exception');
};
const criteria = input => {
  const result = normalizeCriteria(input);
  assert(result.criteria, JSON.stringify(result.errors));
  return result.criteria;
};
const result = (input, data = directory) => generateSearch(criteria(input), data);
const dealer = (input, data = directory) => result(input, data).dealers[0];
const link = input => {
  const check = dealer(input);
  equal(check.status, 'generated');
  equal(check.links.length, 1);
  return check.links[0];
};
const query = input => new URL(link(input).url).searchParams;

const expectedGrades = '10.0 9.9 9.8 9.6 9.4 9.2 9.0 8.5 8.0 7.5 7.0 6.5 6.0 5.5 5.0 4.5 4.0 3.5 3.0 2.5 2.0 1.8 1.5 1.0 0.5'.split(' ');
const expectedAliases = 'GM MT NM/MT NM+ NM NM- VF/NM VF+ VF VF- FN/VF FN+ FN FN- VG/FN VG+ VG VG- GD/VG GD+ GD GD- FR/GD FR PR'.split(' ');
await test('Exact approved grade vocabulary', () => equal(grades.map(([n]) => n).sort(), [...expectedGrades].sort()));
for (const [i, grade] of expectedGrades.entries()) {
  await test(`Canonical grade and abbreviation ${grade}`, () => {
    equal(normalizeGrade(grade), grade);
    equal(normalizeGrade(expectedAliases[i]), grade);
  });
}
await test('Equivalent spellings and full labels', () => {
  for (const [input, expected] of [['9', '9.0'], ['9.00', '9.0'], ['10', '10.0'], [' vf − ', '7.5'], ['Near Mint/Mint', '9.8']]) {
    equal(normalizeGrade(input), expected);
  }
});
await test('Off-scale values, precision and nonnumeric remain unmapped', () => {
  for (const value of ['0', '0.0', '9.5', '9.800000000000000001', '0.3', '-1', 'Infinity', '9e0',
    'NaN', 'NG', 'Ungraded', 'Incomplete', 'Coverless', 'VF/VF+', '8.5–9.2']) equal(normalizeGrade(value), null);
});
const intervalCases = [
  [4, 6, 4.5, 5.5, true], [4, 6, 3.5, 4.5, true], [4, 6, 5.5, 6.5, true],
  [4, 6, 3, 4, true], [4, 6, 6, 7, true], [4, 6, 2, 3.5, false], [4, 6, 6.5, 7.5, false],
  [8, null, 7.5, 8.5, true], [8, null, 7, 7.5, false],
  [null, 8, 7.5, 8.5, true], [null, 8, 8.5, 9, false],
  [9, 9, 8.5, 9.2, true], [9, 9, 9, 9.4, true], [9, 9, 9.2, 9.6, false],
  [9, 9, 9, 9, true], [9, 9, 9.2, 9.2, false],
];
for (const [min, max, lower, upper, match] of intervalCases) {
  await test(`Approved overlap ${min}–${max} against ${lower}–${upper}`, () => {
    equal(overlapsGrade({ min: lower, max: upper }, min, max), match);
  });
}
await test('Unrestricted and numeric intent preserve nonnumeric distinction', () => {
  assert(overlapsGrade({ grade: 'NG' }, null, null));
  assert(!overlapsGrade({ grade: 'NG' }, 4, null));
  assert(overlapsGrade({ grade: '4.0', descriptor: 'incomplete' }, 4, 4));
  assert(!overlapsGrade({ min: 'VF', max: 'unmapped' }, 4, 8));
});

for (const [mode, min, max, sent] of [
  ['any', '4.0', '6.0', ['', '']], ['exact', '9.8', '', ['9.8', '9.8']],
  ['min', '4.0', '6.0', ['4.0', '']], ['max', '4.0', '6.0', ['', '6.0']],
  ['range', '4.0', '6.0', ['4.0', '6.0']], ['range', '9.8', '9.8', ['9.8', '9.8']],
]) {
  await test(`Grade mode ${mode} sends ${sent.join('/')}`, () => {
    const params = query({ title: 'Batman', gradeMode: mode, gradeMin: min, gradeMax: max });
    equal([params.get('condition_min'), params.get('condition_max')], sent);
  });
}
await test('Required or reversed grade bounds fail validation', () => {
  assert(normalizeCriteria({ gradeMode: 'exact' }).errors.gradeMin);
  assert(normalizeCriteria({ gradeMode: 'range', gradeMin: '9.8', gradeMax: '9.6' }).errors.gradeMax);
});

for (const [min, max, expected] of [
  ['', '', ['', '']], ['1', '', ['1', '']], ['', '100', ['', '100']],
  ['75', '100', ['75', '100']], ['100.00', '100', ['100.00', '100']],
]) {
  await test(`Price bounds ${min}/${max}`, () => {
    const params = query({ title: 'Batman', priceMin: min, priceMax: max });
    equal([params.get('price_min'), params.get('price_max')], expected);
  });
}
await test('Invalid, negative, nonfinite and reversed prices', () => {
  for (const field of ['priceMin', 'priceMax']) {
    for (const value of ['0', '0.01', '0.99', '.99', '-1', '0.999999999999999999']) {
      equal(normalizeCriteria({ [field]: value }).errors?.[field],
        'Enter a price of at least $1.00 or leave this field blank.');
    }
    for (const value of ['', '1.00', '1.01', '99.99'])
      equal(normalizeCriteria({ [field]: value }).criteria[field], value || null);
  }
  for (const value of ['-1', 'Infinity', '5,000', 'NaN', '1e2', 'x', '9'.repeat(400)]) {
    assert(normalizeCriteria({ priceMin: value }).errors.priceMin);
    assert(normalizeCriteria({ priceMax: value }).errors.priceMax);
  }
  assert(normalizeCriteria({ priceMin: '100', priceMax: '75' }).errors.priceMax);
  assert(normalizeCriteria({ priceMin: '100.00000000000000001', priceMax: '100' }).errors.priceMax);
});
await test('Minimum-only price warns and is incompletely validated', () => {
  const search = link({ priceMin: '75' });
  assert(search.incomplete.includes('Minimum asking price: $75'));
  assert(operationalNotes(search).some(warning => /remains incompletely validated/.test(warning)));
});
await test('Scoped price cap and asking-price label', () => {
  const search = link({ title: 'Action Comics', gradeMode: 'exact', gradeMin: '9.8',
    certification: 'certified', companies: ['CGC'], priceMax: '100' });
  assert(search.applied.includes('Maximum asking price: $100'));
  assert(search.evidenceIds.includes('price-cap'));
  assert(operationalNotes(search).some(warning => warning.includes('advertised asking prices in USD')));
  assert(link({ title: 'Batman', priceMax: '100' }).incomplete.includes('Maximum asking price: $100'));
});

await test('Exact documented Action Comics #520 replay URL', () => {
  const expected = 'https://reececomics.com/search?title=Action+Comics&issue_number=520&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree=';
  equal(link({ title: 'Action Comics', issue: '520' }).url, expected);
  assert(link({ title: 'Action Comics', issue: '520' }).applied.includes('Issue: 520'));
}, false, 'sentinel');
const thor = { title: 'thor', issue: '148' };
const thorGrades = { ...thor, gradeMode: 'range', gradeMin: '4.0', gradeMax: '6.5' };
const exact99 = { gradeMode: 'exact', gradeMin: '9.9' };
const scopeFixtures = [
  ['A', thor, "https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree="],
  ['B', exact99, "https://reececomics.com/search?title=&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=9.9&condition_max=9.9&price_min=&price_max=&since=&pedigree="],
  ['C', { ...exact99, certification: 'certified', companies: ['CGC'] }, "https://reececomics.com/search?title=&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=9.9&condition_max=9.9&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC"],
  ['D', { gradeMode: 'exact', gradeMin: '9.8', certification: 'certified', companies: ['CGC', 'CBCS'] }, "https://reececomics.com/search?title=&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=9.8&condition_max=9.8&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC&grading_company%5B%5D=CBCS"],
  ['E', thorGrades, "https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=6.5&price_min=&price_max=&since=&pedigree="],
  ['F', { ...thorGrades, priceMax: '75' }, "https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=6.5&price_min=&price_max=75&since=&pedigree="],
  ['G', { ...thorGrades, priceMin: '50', priceMax: '75' }, "https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=6.5&price_min=50&price_max=75&since=&pedigree="],
  ['H', { ...thorGrades, priceMin: '75' }, "https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=6.5&price_min=75&price_max=&since=&pedigree="],
  ['CF-001', { ...thor, certification: 'certified', companies: ['CGC', 'PSA'] }, "https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC"],
];
for (const [id, input, expected] of scopeFixtures) {
  await test(`Owner URL fixture ${id}`, () => equal(link(input).url, expected));
}
await test('Minimum-only price confirms only the exact owner scope', () => {
  const scoped = link({ ...thorGrades, priceMin: '75' });
  assert(scoped.applied.includes('Minimum asking price: $75'));
  assert(scoped.evidenceIds.includes('acceptance-thor-price-min'));
  assert(!operationalNotes(scoped).some(warning => warning.includes('incompletely validated')));
  const other = link({ ...thorGrades, priceMin: '74' });
  assert(other.incomplete.includes('Minimum asking price: $74'));
  assert(operationalNotes(other).some(warning => warning.includes('remains incompletely validated')));
});

await test('Title-only and string issue identifiers', () => {
  equal(query({ title: ' Batman ' }).get('title'), 'Batman');
  for (const issue of ['0', '1A', '1/2', 'Annual']) equal(query({ issue }).get('issue_number'), issue);
});
await test('Title-free grade and scoped multiple grader query', () => {
  const params = query({ gradeMode: 'exact', gradeMin: '9.8', certification: 'certified', companies: ['CGC', 'CBCS'] });
  equal(params.get('title'), '');
  equal(params.getAll('grading_company[]'), ['CGC', 'CBCS']);
  equal([params.get('condition_min'), params.get('condition_max')], ['9.8', '9.8']);
});
await test('Both individual company routes and selected-grader caution', () => {
  for (const company of ['CGC', 'CBCS']) {
    const input = { certification: 'certified', companies: [company] };
    equal(query(input).getAll('grading_company[]'), [company]);
    assert(operationalNotes(link(input)).some(warning => warning.includes('CGC unchecked')));
  }
});
await test('Private replay disclosure is exact and retains checkbox limitation', () => {
  const input = { certification: 'certified', companies: ['CGC'], gradeMode: 'exact', gradeMin: '9.9' };
  const exact = link(input);
  assert(exact.evidenceIds.includes('closeout-cgc-99-private'));
  equal(exact.disclosureCodes, ['reece-grader-display']);
  for (const other of [{ title: 'Thor' }, { priceMax: '750' }, { companies: ['CGC', 'CBCS'] }, { companies: ['CBCS'] }]) {
    const nearby = link({ ...input, ...other });
    assert(!nearby.evidenceIds.includes('closeout-cgc-99-private'));
    assert(nearby.disclosureCodes.includes('reece-grader-display'));
    assert(operationalNotes(nearby).some(warning => warning.includes('CGC unchecked')));
  }
  assert(operationalNotes(exact).some(warning => warning.includes('CGC unchecked')));
});
await test('Unrestricted and raw ignore stale company selections', () => {
  for (const certification of ['any', 'raw']) {
    assert(!query({ title: 'Batman', certification, companies: ['CGC'] }).has('grading_company[]'));
  }
  assert(link({ title: 'Batman', certification: 'raw', gradeMode: 'min', gradeMin: '4.0' }).unenforced.length === 2);
});
await test('Any company and wholly unsupported companies use disclosed broader search', () => {
  for (const companies of [[], ['PSA', 'PGX', 'Other']]) {
    const input = { title: 'Batman', certification: 'certified', companies };
    const search = link(input);
    assert(!new URL(search.url).searchParams.has('grading_company[]'));
    assert(search.unenforced.some(note => note.includes('Raw comics may appear')));
    if (companies.length) assert(search.unenforced.some(note => note.includes('PSA, PGX, Other')));
  }
});
for (const [requested, supported] of [
  [['CGC', 'PSA'], ['CGC']], [['CBCS', 'PSA'], ['CBCS']],
  [['CGC', 'CBCS', 'PSA'], ['CGC', 'CBCS']], [['CBCS', 'PGX', 'CGC', 'CBCS'], ['CBCS', 'CGC']],
  [['CGC', 'PGX', 'PSA', 'Other'], ['CGC']],
]) {
  await test(`Partial native company coverage for ${requested.join('/')}`, () => {
    const built = result({ title: 'thor', issue: '148', gradeMode: 'range', gradeMin: '4.0', gradeMax: '6.5',
      priceMin: '50', priceMax: '75', certification: 'certified', companies: requested });
    const [card] = built.dealers;
    const [search] = card.links;
    const params = new URL(search.url).searchParams;
    equal(built.requested.companies, [...new Set(requested)]);
    equal(search.companies, supported);
    equal(params.getAll('grading_company[]'), supported);
    equal([params.get('title'), params.get('issue_number'), params.get('condition_min'), params.get('condition_max'),
      params.get('price_min'), params.get('price_max')], ['thor','148','4.0','6.5','50','75']);
    equal(card.companyCoverage.supported, supported);
    assert(card.companyCoverage.certificationEnforced);
    for (const omitted of card.companyCoverage.omitted) assert(search.unenforced.some(note => note.includes(omitted)));
    assert(!search.unenforced.some(note => note.includes('Raw comics may appear')));
    assert(operationalNotes(search).includes(`This search includes ${supported.join(' or ')} only.`));
  });
}
await test('No meaningful criterion yields no links', () => {
  for (const input of [{}, { certification: 'raw' }, { certification: 'certified', companies: ['PSA'] }, { includeForeign: false }]) {
    equal(dealer(input).links, []);
    equal(dealer(input).status, 'unavailable');
  }
});
await test('Foreign preference defaults selected and exclusion is disclosed', () => {
  equal(criteria({}).includeForeign, true);
  assert(link({ title: 'Batman', includeForeign: false }).unenforced.some(note => note.includes('may still appear')));
  equal(link({ title: 'Batman' }).url, link({ title: 'Batman', includeForeign: false }).url);
});
await test('Query punctuation remains data and URL is deterministic', () => {
  const input = { title: "  A & B's #1 + / ? &price_max=1  ", issue: '#1/2' };
  const params = query(input);
  equal(params.get('title'), input.title.trim());
  equal(params.get('issue_number'), input.issue);
  equal(params.getAll('price_max'), ['']);
  equal(link(input).url, link(input).url);
});

const selected = ['CBCS', 'CGC'];
await test('Synthetic combined, exact grouped, separate and broader OR precedence', () => {
  const all = { combined: selected, groups: [selected], singles: selected };
  equal(planCompanyLinks(selected, all).kind, 'combined');
  equal(planCompanyLinks(selected, { ...all, combined: [] }).kind, 'grouped');
  const separate = planCompanyLinks(selected, { groups: [[...selected, 'PSA']], singles: selected });
  equal(separate.selections, [['CBCS'], ['CGC']]);
  equal(separate.kind, 'separate');
  equal(planCompanyLinks(selected, { singles: ['CGC'] }).omittedCompanies, ['CBCS']);
});
await test('Synthetic planner prefers most complete partial representation', () => {
  const requested = ['CGC', 'CBCS', 'PSA', 'PGX'];
  const methods = { combined: ['CGC'], groups: [['CGC', 'CBCS']], singles: ['CGC', 'CBCS', 'PSA'] };
  const plan = planCompanyLinks(requested, methods);
  equal(plan.kind, 'separate');
  equal(plan.selections, [['CGC'], ['CBCS'], ['PSA']]);
  equal(plan.omittedCompanies, ['PGX']);
  equal(planCompanyLinks(requested, { ...methods, singles: ['CGC'] }).kind, 'grouped');
});
await test('Synthetic independent certified-only survives missing or unrestricted company filters', () => {
  for (const selected of [['PSA'], []]) {
    const plan = planCompanyLinks(selected, { certifiedOnly: true });
    equal(plan.selections, [[]]);
    equal(plan.omittedCompanies, selected);
    assert(plan.certificationEnforced);
  }
  assert(!planCompanyLinks(['PSA']).certificationEnforced);
});
await test('Synthetic multiple links render one dealer and independent exact actions', () => {
  const fixture = result({ title: '<img src=x onerror=alert(1)>', issue: '181' });
  const [saved] = fixture.dealers;
  fixture.dealers = [saved];
  const [original] = saved.links;
  saved.links = planCompanyLinks(selected, { singles: selected }).selections.map(([company]) => {
    const url = new URL(original.url);
    url.searchParams.append('grading_company[]', company);
    return { ...original, url: url.href, label: company, companies: [company], disclosureCodes: ['partial-companies'] };
  });
  const container = document.createElement('div');
  renderResults(container, fixture);
  equal(container.querySelectorAll('article').length, 1);
  equal(describeCoverage(fixture), '2 search links · 1 dealer');
  const one = { links: [original] };
  equal(describeCoverage({ dealers: [one] }), '1 search link · 1 dealer');
  equal(describeCoverage({ dealers: [one, { links: [] }] }), '1 search link · 1 of 2 dealers');
  equal([...container.querySelectorAll('h4')].filter(node => selected.includes(node.textContent)).map(node => node.textContent), selected);
  equal([...container.querySelectorAll('a')].map(a => a.href), saved.links.map(item => item.url));
  for (const anchor of container.querySelectorAll('a')) assert(anchor.rel.includes('noopener'));
  equal(container.querySelectorAll('button').length, 2);
  assert(container.textContent.includes('This search includes CBCS only.') && container.textContent.includes('This search includes CGC only.'));
  assert(!container.querySelector('img'));
}, true);
await test('Clipboard copies exact URL and reports failures', async () => {
  const url = link({ title: "A + B & C's" }).url;
  let written;
  assert(await copyExact(url, { writeText: async value => { written = value; } }));
  equal(written, url);
  equal(await copyExact(url, { writeText: async () => { throw new Error(); } }), false);
  equal(await copyExact(url, null), false);
}, false, 'sentinel');
await test('Invalid directory structures and unknown versions rejected', () => {
  throws(() => validateDirectory({ ...directory, schemaVersion: 2 }));
  throws(() => validateDirectory({ schemaVersion: 1, dealers: [{}] }));
  throws(() => validateDirectory({ ...directory, dealers: [directory.dealers[0], directory.dealers[0]] }));
});
await test('Unapproved endpoint protocols, hosts and query strings generate no links', () => {
  for (const endpoint of ['javascript:alert(1)', 'http://reececomics.com/search', 'https://example.org/search',
    'https://reececomics.com.evil.test/search', 'https://reececomics.com/search?other=1']) {
    const data = structuredClone(directory);
    data.dealers.find(d => d.id === 'reeces-rare-comics').methods[0].endpoint = endpoint;
    equal(dealer({ title: 'Batman' }, data).links, []);
  }
});
await test('Modified form bindings fail closed and unavailable method has no links', () => {
  const data = structuredClone(directory);
  const [method] = data.dealers.find(d => d.id === 'reeces-rare-comics').methods;
  method.bindings[0].parameter = 'price_max';
  equal(dealer({ title: 'Batman' }, data).links, []);
  method.status = 'unavailable';
  equal(dealer({ title: 'Batman' }, data).links, []);
});
await test('Incompatible currency omits price but preserves meaningful title', () => {
  const data = structuredClone(directory);
  data.dealers.find(d => d.id === 'reeces-rare-comics').currency = { mode: 'fixed', code: 'CAD' };
  const [search] = dealer({ title: 'Batman', priceMax: '100' }, data).links;
  equal(new URL(search.url).searchParams.get('price_max'), '');
  assert(search.unenforced.some(note => note.includes('compatible USD')));
});
const alphabetical = ['ComicConnect', 'ComicLink', 'Dale Roberts Comics', 'Heritage Auctions',
  'High Grade Comics', 'HipComic', 'MyComicShop', 'QualityComix', "Reece's Rare Comics",
  'Superworld Comics', 'Worldwide Comics', 'WTC Comics'];
function cardFor(root, id) {
  const name = directory.dealers.find(item => item.id === id).displayName;
  return [...root.querySelectorAll('article')].find(card => card.querySelector('h3').textContent === name);
}
const originalDealers = ['reeces-rare-comics', 'dale-roberts-comics'];
const order = [...originalDealers, 'high-grade-comics', 'qualitycomix', 'superworld-comics', 'mycomicshop', 'comicconnect', 'comiclink', 'worldwide-comics', 'heritage-auctions', 'hipcomic', 'wtc-comics'];
const highGrade = input => result(input).dealers.find(card => card.dealerId === order[2]);
const originalCards = input => result(input).dealers.filter(card => originalDealers.includes(card.dealerId));
function dale(input, data = directory) {
  return result(input, data).dealers.find(d => d.dealerId === order[1]);
}
function daleLink(input) {
  const card = dale(input);
  equal(card.links.length, 1);
  return card.links[0];
}
const daleParams = input => new URL(daleLink(input).url).searchParams;
const replayInput = { title: 'batman', certification: 'raw', gradeMode: 'range', gradeMin: '4.0', gradeMax: '5.0',
  priceMin: '129.99', priceMax: '149.99' };
const replayUrl = 'https://www.dalerobertscomics.com/advanced-search?label=raw&title=batman&condition=4.0&condition_max=5.0&price=129.99&price_max=149.99';
await test('Exactly twelve dealer adapters appear in approved order', () => {
  equal(result({ title: 'Batman' }).dealers.map(d => d.dealerId), order);
  const reverse = { ...directory, dealers: [...directory.dealers].reverse() };
  equal(result({ title: 'Batman' }, reverse).dealers.map(d => d.dealerId), order);
});
await test('Dale Roberts exact DRC-16 replay and scoped omission', () => {
  equal(daleLink(replayInput).url, replayUrl);
  assert(daleLink(replayInput).evidenceIds.includes('drc-16-private-replay'));
  for (const [key, value] of [['title', 'Batman'], ['priceMax', '150'], ['issue', '130']]) {
    const other = { ...replayInput, [key]: value };
    const params = daleParams(other);
    for (const blank of ['publisher', 'age', 'pedigree', 'genre']) equal(params.get(blank), '');
    assert(params.has('q'));
    assert(!daleLink(other).evidenceIds.includes('drc-16-private-replay'));
  }
});
await test('Dale Roberts title, keyword issue and safe punctuation', () => {
  equal(daleParams({ title: 'Batman' }).get('title'), 'Batman');
  equal(daleParams({ title: 'Batman' }).get('q'), '');
  const both = daleLink({ title: 'Batman', issue: '130' });
  equal(new URL(both.url).searchParams.get('q'), 'Batman #130');
  equal(new URL(both.url).searchParams.get('title'), '');
  assert(both.approximate.some(note => note.includes('keywords')));
  assert(both.evidenceIds.includes('issue-keyword'));
  const encoded = daleParams({ title: "A & B's +", issue: '#1/2 &price=0' });
  equal(encoded.get('q'), "A & B's + #1/2 &price=0");
  equal(encoded.getAll('price'), ['']);
  equal(daleParams({ issue: 'Annual' }).get('q'), '#Annual');
});
for (const [mode, gradeMin, gradeMax, expected] of [
  ['any', '', '', ['', '']], ['exact', '9.8', '', ['9.8', '9.8']],
  ['min', '4.0', '', ['4.0', '']], ['max', '', '6.5', ['', '6.5']],
  ['range', '4.0', '5.0', ['4.0', '5.0']], ['range', '4.5', '4.5', ['4.5', '4.5']],
]) {
  await test(`Dale Roberts numeric grade mode ${mode} ${gradeMin}/${gradeMax}`, () => {
    const params = daleParams({ title: 'batman', gradeMode: mode, gradeMin, gradeMax });
    equal([params.get('condition'), params.get('condition_max')], expected);
  });
}
for (const [priceMin, priceMax, expected] of [
  ['', '', ['', '']], ['129.99', '', ['129.99', '']], ['', '99.99', ['', '99.99']],
  ['129.99', '149.99', ['129.99', '149.99']], ['99.99', '99.99', ['99.99', '99.99']],
]) {
  await test(`Dale Roberts price bounds ${priceMin}/${priceMax}`, () => {
    const search = daleLink({ ...replayInput, priceMin, priceMax });
    const params = new URL(search.url).searchParams;
    equal([params.get('price'), params.get('price_max')], expected);
    if (priceMin || priceMax) assert(operationalNotes(search).some(note => note.includes('USD')));
    if (priceMin === '99.99') assert(search.incomplete.includes('Minimum asking price: $99.99'));
  });
}
for (const [companies, label] of [
  [['CGC'], 'cgc'], [['CBCS'], 'cbcs'], [['CBCS', 'CGC'], 'cgc_cbcs'],
  [['CGC', 'PSA'], 'cgc'], [['CGC', 'CBCS', 'PGX'], 'cgc_cbcs'], [['PSA', 'PGX'], ''], [[], ''],
]) {
  await test(`Dale Roberts certification ${companies.join('/') || 'Any company'}`, () => {
    const card = dale({ title: 'Batman', certification: 'certified', companies });
    const [search] = card.links;
    equal(new URL(search.url).searchParams.getAll('label'), [label]);
    equal(card.companyCoverage.certificationEnforced, Boolean(label));
    for (const company of companies.filter(value => !['CGC', 'CBCS'].includes(value))) {
      assert(search.unenforced.some(note => note.includes(company)));
    }
    equal(search.unenforced.some(note => note.includes('Raw comics may appear')), !label);
  });
}
await test('Dale Roberts title-free certified grade and raw-only versus Reece’s', () => {
  const params = daleParams({ certification: 'certified', companies: ['CGC'], gradeMode: 'exact', gradeMin: '9.8' });
  equal([params.get('title'), params.get('q'), params.get('label'), params.get('condition')], ['', '', 'cgc', '9.8']);
  const input = { certification: 'raw' };
  const [reece, daleCard] = result(input).dealers;
  equal(reece.status, 'unavailable');
  equal(new URL(daleCard.links[0].url).searchParams.get('label'), 'raw');
  equal(dale({ certification: 'certified', companies: ['PSA'] }).status, 'unavailable');
  equal(dale({}).status, 'unavailable');
});
await test('Cross-dealer combined intent, separate URL semantics and disclosures', () => {
  const input = { title: 'Batman', issue: '130', certification: 'certified', companies: ['CGC', 'CBCS', 'PSA'],
    gradeMode: 'range', gradeMin: '4.0', gradeMax: '5.0', priceMin: '50', priceMax: '100', includeForeign: false };
  const search = result(input);
  equal(search.requested, criteria(input));
  const [[reece], [daleSearch]] = search.dealers.map(card => card.links);
  const rp = new URL(reece.url).searchParams;
  const dp = new URL(daleSearch.url).searchParams;
  equal(rp.get('issue_number'), '130');
  equal(rp.getAll('grading_company[]'), ['CGC', 'CBCS']);
  equal([dp.get('q'), dp.get('label'), dp.get('condition'), dp.get('condition_max'), dp.get('price'), dp.get('price_max')],
    ['Batman #130', 'cgc_cbcs', '4.0', '5.0', '50', '100']);
  assert(reece.approximate.length === 0 && daleSearch.approximate.length === 1);
  for (const item of [reece, daleSearch]) {
    assert(item.unenforced.some(note => note.includes('PSA')));
    assert(item.unenforced.some(note => note.includes('Foreign editions may still appear')));
    assert(!item.unenforced.some(note => note.includes('Raw comics may appear')));
  }
});
await test('Invalid Dale Roberts route does not block Reece’s', () => {
  const data = structuredClone(directory);
  data.dealers.find(d => d.id === order[1]).methods[0].endpoint = 'https://example.org/';
  const [reece, daleCard] = result({ title: 'Batman' }, data).dealers;
  equal(reece.status, 'generated');
  equal(daleCard.status, 'unavailable');
});


async function withLocalApp(width, run, label) {
  const frame = document.createElement('iframe');
  frame.title = 'Local application smoke test';
  frame.style.width = `${width}px`;
  frame.style.height = '420px';
  frame.src = '../';
  let poll;
  let timeout;
  let frameLoaded = false;
  const started = performance.now();
  let polls = 0;
  const snapshot = () => {
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    const metadata = win?.performance.getEntriesByType('resource')
      .find(entry => new URL(entry.name).pathname.endsWith('/data/dealers.runtime.json'));
    return { width, frameKey: win?.__cfCdpFrameKey, frameLoaded, polls, parentMs: Math.round(performance.now() - started), readyState: doc?.readyState,
      controlsDisabled: doc?.querySelector('#controls')?.disabled,
      metadataStatus: metadata?.responseStatus, metadataMs: metadata?.duration,
      metadataResponseEnd: metadata?.responseEnd, metadataTransfer: metadata?.transferSize,
      status: doc?.querySelector('#status')?.textContent,
      initError: doc?.querySelector('#error:not([hidden])')?.textContent,
      stages: win?.__startupStages,
    };
  };
  const report = () => {
    if (!startupProbe || !label) return;
    const trace = document.querySelector('#startup-trace') ?? document.createElement('pre');
    trace.id = 'startup-trace';
    trace.textContent += JSON.stringify({ label, ...snapshot() }) + '\n';
    document.body.append(trace);
  };
  const ready = new Promise((resolve, reject) => {
    timeout = setTimeout(() => {
      report();
      reject(new Error(`Local application did not initialize: ${JSON.stringify(snapshot())}`));
    }, 4000);
    frame.addEventListener('load', () => {
      frameLoaded = true;
      poll = setInterval(() => {
        polls++;
        if (frame.contentDocument?.querySelector('#controls')?.disabled !== false) return;
        resolve();
      }, 25);
    }, { once: true });
  });
  document.body.append(frame);
  try {
    await ready;
    const doc = frame.contentDocument;
    const form = doc.querySelector('form');
    const update = (name, value) => {
      const field = form.elements.namedItem(name);
      field.value = value;
      field.dispatchEvent(new frame.contentWindow.Event('input', { bubbles: true }));
    };
    await run({ doc, form, update, window: frame.contentWindow });
    report();
  } finally {
    clearInterval(poll);
    clearTimeout(timeout);
    frame.remove();
  }
}

for (const width of [1024, 390]) {
  await test(`087C-FE-1 immediate native links and verification at ${width}px`, async () => {
    const { fixtureGateway } = await import('./verification-fixture.mjs');
    await withLocalApp(width, async ({ doc, form, update }) => {
      assert(doc.querySelector('footer #verification-notice').hidden);
      update('title', 'Action Comics');
      update('issue', '520');
      form.requestSubmit();
      equal(doc.querySelector('#query-title').innerText, 'Action Comics #520');
      equal(Boolean(form.offsetWidth), width >= 864);
      const container = doc.querySelector('#result-content');
      const built = result({ title: 'Action Comics', issue: '520' });
      const dealer = built.dealers.find(d => d.dealerId === 'reeces-rare-comics');
      const notice = doc.querySelector('#verification-notice');
      assert(notice.textContent.includes('Reece’s Rare Comics') && notice.textContent.includes('High Grade Comics'));
      assert(notice.querySelector('a').href === 'https://www.cloudflare.com/turnstile-privacy-policy/');
      const status = () => container.querySelector('.verification').textContent;
      equal(status(), 'Verification off');
      const links = () => [...container.querySelectorAll('a')].map(a => a.href);
      const original = links();
      // #094-C1. Only the outcome partition may change dealer and action order.
      const orderedRows = () => [...container.querySelectorAll('article')].map(row =>
        [row.querySelector('h3').textContent, [...row.querySelectorAll('a')].map(a => a.href)]);
      const initial = orderedRows();
      function checkGroups() {
        const keys = ['matches', 'potential', 'direct', 'zero'];
        const groups = [...container.querySelectorAll('.result-group')];
        const present = groups.map(group => group.dataset.group);
        equal(present, keys.filter(key => present.includes(key)));
        const ranks = new Map([...container.querySelectorAll('article')].map(row =>
          [row.querySelector('h3').textContent, keys.indexOf(row.parentElement.dataset.group)]));
        equal(orderedRows(), [...initial].sort(([a], [b]) => ranks.get(a) - ranks.get(b)));
      }
      for (const [outcome, label, count] of [
        ['exact-positive', '87 matching listings'],
        ['exact-positive', '1 matching listing', 1],
        ['exact-positive', 'Verified matches', null],
        ['potential-positive', '87 potential matches · Partial coverage'],
        ['potential-positive', '1 potential match · Partial coverage', 1],
        ['potential-positive', 'Potential matches · Partial coverage', null],
        ['confirmed-zero', '0 results'],
        ['partial', 'Partial check · Inventory uncertain'],
        ['unverified', 'Verification unavailable'],
      ]) {
        const controller = new AbortController();
        const pending = renderResults(container, built, { signal: controller.signal, gateway: fixtureGateway(dealer, outcome, count) });
        equal(status(), 'Checking inventory…');
        equal(links(), original);
        equal(container.querySelectorAll('.verification').length, 1);
        const anchor = cardFor(container, dealer.dealerId).querySelector('a');
        const detail = anchor.closest('section').querySelector('details');
        detail.open = true;
        // #094-C3a. Changing activeElement in an unfocused CDP tab emits no focusout.
        let leftList = false;
        anchor.closest('.dealer-cards').addEventListener('focusout', event => {
          if (!event.currentTarget.contains(event.relatedTarget)) leftList = true;
        });
        anchor.focus();
        await pending;
        equal(status(), label);
        equal(links(), original);
        assert(doc.activeElement === anchor, 'Verification moved focus off Open Search');
        const copy = anchor.nextElementSibling;
        copy.focus();
        await Promise.resolve();
        assert(!leftList && doc.activeElement === copy && !container.querySelector('.result-group'));
        doc.querySelector('#results-heading').focus();
        await Promise.resolve();
        assert(leftList && doc.activeElement === doc.querySelector('#results-heading'), 'Missing focusout to heading');
        assert(container.querySelector('.result-group'), 'Deferred grouping did not run after leaving results');
        checkGroups();
        if (outcome === 'confirmed-zero') assert(!detail.isConnected);
        else assert(detail.open && detail.isConnected, 'Lost expanded details for ' + outcome);
        assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth);
      }
      // #088 owner clarification. The native total and requested filter fidelity are independent.
      const raw = { certification: 'raw', gradeMode: 'min', gradeMin: '2.0' };
      const certified = { certification: 'certified', companies: ['CGC'], gradeMode: 'exact', gradeMin: '9.8' };
      for (const [filters, outcome, count, label] of [
        [raw, 'partial', 0, '0 results'],
        [{ title: 'Batman', issue: '130', certification: 'raw', gradeMode: 'exact', gradeMin: '4.5',
          priceMax: '99.99', includeForeign: true }, 'partial', 0, '0 results'],
        [{ title: 'thor', issue: '148', certification: 'raw', priceMin: '50.00', priceMax: '84.99' },
          'potential-positive', 2, 'Dealer reported 2 results · Raw grade filtering not fully supported'],
        [{ ...certified, priceMax: '149.99' }, 'confirmed-zero', 0, '0 results'],
        [certified, 'partial', 0, '0 results'],
        [{}, 'confirmed-zero', 0, '0 results'],
        [raw, 'potential-positive', 1, 'Dealer reported 1 result · Raw grade filtering not fully supported'],
        [raw, 'potential-positive', 6, 'Dealer reported 6 results · Raw grade filtering not fully supported'],
        [raw, 'potential-positive', null, 'Dealer reported results · Raw grade filtering not fully supported'],
        [certified, 'exact-positive', 2, '2 matching listings'],
        [raw, 'unverified', null, 'Verification unavailable'],
      ]) {
        const search = result({ title: 'Action Comics', issue: '520', ...filters });
        const target = search.dealers.find(d => d.dealerId === dealer.dealerId);
        const pending = renderResults(container, search, { signal: new AbortController().signal,
          gateway: fixtureGateway(target, outcome, count, count !== null) });
        const card = cardFor(container, dealer.dealerId);
        const open = card.querySelector('a');
        const focus = count === 0 && filters === raw ? card.querySelector('summary') : open;
        focus.focus();
        assert(doc.activeElement === focus);
        await pending;
        equal(status(), label);
        assert(doc.activeElement === open && open.href === target.links[0].url);
        equal(card.querySelector('button').textContent, 'Copy URL');
        if (filters.priceMax) equal(new URL(open.href).searchParams.get('price_max'), filters.priceMax);
        if (count === 0) assert(!card.querySelector('.limitation, .cautions, details'));
        if (outcome === 'potential-positive') {
          assert(!card.querySelector('.limitation, .cautions'));
          assert(card.querySelector('details').textContent.includes('raw-only'));
        }
        if (outcome === 'unverified') assert(card.querySelector('.limitation'));
        assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth);
      }
      // 091-A. Three dealer cards share a challenge and keep native actions.
      const high = built.dealers.find(d => d.dealerId === 'high-grade-comics');
      for (const [outcome, expected] of [
        ['potential-positive', '2 potential matches · Partial coverage'],
        ['partial', 'Dealer reported 0 results · Partial coverage'],
        ['confirmed-zero', '0 results'], ['unverified', 'Verification unavailable'],
      ]) {
        let challenges = 0;
        const reece = fixtureGateway(dealer, 'exact-positive', 1);
        const grade = fixtureGateway(high, outcome, 2, true);
        const world = built.dealers.find(d => d.dealerId === 'superworld-comics');
        const third = fixtureGateway(world, 'confirmed-zero', 0, true);
        const gateway = { ...reece, challenge() { challenges++; return 'fixture'; },
          async send(envelope) {
            const data = envelope.body && JSON.parse(envelope.body);
            if (data.dealerId === world.dealerId) return third.send(envelope);
            if (data.dealerId === high.dealerId) return grade.send(envelope);
            const reply = await reece.send(envelope);
            const body = JSON.parse(reply.body);
            if (body.dealers) body.dealers.push([high.dealerId, 1, 1], [world.dealerId, 1, 1]);
            if (body.scope) body.scope = ['h', 'h', 'h'];
            return { ...reply, body: JSON.stringify(body) };
          } };
        await renderResults(container, built, { gateway, signal: new AbortController().signal });
        equal(challenges, 1);
        equal(cardFor(container, dealer.dealerId).querySelector('.verification').textContent,
          '1 matching listing');
        const sw = cardFor(container, world.dealerId);
        equal(cardFor(container, dealer.dealerId).parentElement.dataset.group, 'matches');
        equal(sw.parentElement.dataset.group, 'zero');
        equal(sw.querySelector('.verification').innerText, '0 results');
        assert(sw.querySelector('.verification').offsetWidth);
        assert(sw.querySelector('details') && sw.querySelector('button'));
        const card = cardFor(container, high.dealerId);
        equal(card.querySelector('.verification').textContent, expected);
        assert(card.querySelector('details') && card.querySelector('button'));
        checkGroups();
      }
      const dale = built.dealers.find(d => d.dealerId === 'dale-roberts-comics');
      assert(notice.textContent.includes('Dale Roberts Comics'));
      for (const [outcome, count, label] of [
        ['potential-positive', null, 'Potential inventory available'],
        ['partial', 0, '0 results'],
        ['potential-positive', 2, '2 potential matches · Partial coverage'],
        ['exact-positive', 2, '2 matching listings'],
        ['unverified', null, 'Verification unavailable'],
      ]) {
        const pending = renderResults(container, built, { gateway: fixtureGateway(dale, outcome, count, count !== null),
          signal: new AbortController().signal });
        const card = cardFor(container, dale.dealerId);
        assert(card.querySelector('a').href && !card.querySelector('button').disabled);
        await pending;
        equal(card.querySelector('.verification').textContent, label);
        assert(card.querySelector('details').textContent.includes('as keywords'));
        equal(card.parentElement.dataset.group, count === 0 ? 'zero' :
          outcome === 'exact-positive' ? 'matches' : outcome === 'potential-positive' ? 'potential' : 'direct');
        checkGroups();
      }
      // FE-2. Exercise the actual browser port without loading any external frame or URL.
      const { testGateway } = await import('../js/test-gateway.mjs');
      const page = new URL('https://app.invalid');
      const field = document.createElement('input');
      field.type = 'password';
      field.value = 'a'.repeat(64);
      field.dataset.origin = page.origin;
      field.dataset.gateway = 'https://gateway.invalid';
      assert(!testGateway(built.requested, field, page));
      field.dataset.stage = 'TEST';
      assert(!testGateway(criteria({ title: 'Batman' }), field, page));
      assert(!testGateway(built.requested, field, new URL('https://other.invalid')));
      const port = testGateway(built.requested, field, page);
      equal(field.value, '');
      const { browserGateway } = await import('../js/browser-gateway.mjs');
      const meta = document.createElement('meta');
      meta.content = field.dataset.gateway;
      meta.dataset.origin = page.origin;
      meta.dataset.stage = 'BETA';
      assert(!browserGateway(criteria({ title: 'Batman' }), meta, page));
      assert(!browserGateway(built.requested, meta, new URL('https://other.invalid')));
      const priced = result({ title: 'Batman', issue: '73', priceMax: '1350' });
      assert(browserGateway(priced.requested, meta, page));
      const psa = result({ title: 'Spawn', issue: '1', certification: 'certified', companies: ['PSA'],
        gradeMode: 'exact', gradeMin: '9.6' });
      assert(browserGateway(psa.requested, meta, page));
      const psaDealer = psa.dealers.find(d => d.dealerId === 'superworld-comics');
      await renderResults(container, psa, { gateway: fixtureGateway(psaDealer, 'potential-positive', 1, true),
        signal: new AbortController().signal });
      const psaCard = cardFor(container, psaDealer.dealerId);
      equal(psaCard.querySelector('.verification').textContent, '1 potential match · Partial coverage');
      equal(psaCard.querySelector('a').href, psaDealer.links[0].url);
      assert(browserGateway({ ...priced.requested, priceMax: '1350.50' }, meta, page));
      assert(!browserGateway({ ...priced.requested, priceMax: '1350.50', includeForeign: false }, meta, page));
      const pricedHigh = priced.dealers.find(d => d.dealerId === high.dealerId);
      await renderResults(container, priced, { gateway: fixtureGateway(pricedHigh, 'exact-positive', 1),
        signal: new AbortController().signal });
      const pricedCard = cardFor(container, high.dealerId);
      equal(pricedCard.querySelector('.verification').textContent, '1 matching listing');
      equal(pricedCard.querySelector('a').href, pricedHigh.links[0].url);
      assert(pricedCard.querySelector('details') && pricedCard.querySelector('button'));
      const thor = result({ title: 'Thor', issue: '148', priceMin: '49.99', priceMax: '84.99' });
      const thorHigh = thor.dealers.find(d => d.dealerId === high.dealerId);
      await renderResults(container, thor, { gateway: fixtureGateway(thorHigh, 'exact-positive', 1),
        signal: new AbortController().signal });
      const thorCard = cardFor(container, high.dealerId);
      equal(thorCard.querySelector('.verification').innerText, '1 matching listing');
      equal(thorCard.querySelector('a').href, thorHigh.links[0].url);
      assert(thorCard.innerText.includes('Native link · Wider price bounds'));
      assert(!thorCard.innerText.includes('Verified counts use your original limits'));
      thorCard.querySelector('summary').click();
      assert(thorCard.innerText.includes('Verified counts use your original limits'));
      await renderResults(container, built, { disabled: true });
      const saved = window.fetch;
      const fixture = fixtureGateway(dealer, 'exact-positive', 3);
      const paths = [];
      let challengeFrame;
      field.after = frame => {
        frame.removeAttribute('src');
        frame.onload = null;
        document.body.append(frame);
        challengeFrame = frame;
        for (const origin of ['https://other.invalid', field.dataset.gateway])
          window.dispatchEvent(new MessageEvent('message', { source: frame.contentWindow, origin,
            data: origin === field.dataset.gateway ? 'fixture' : null }));
      };
      try {
        window.fetch = async (url, init) => {
          const path = new URL(url).pathname;
          paths.push(path);
          assert(url === field.dataset.gateway + path && init.credentials === 'omit' &&
            init.redirect === 'error' && init.referrerPolicy === 'no-referrer' && init.cache === 'no-store' &&
            init.headers.Authorization === 'Bearer ' + 'a'.repeat(64));
          if (path === '/v1/authorize') equal(JSON.parse(init.body).challenge, 'fixture');
          const reply = await fixture.send({ path, body: init.body });
          const data = JSON.parse(reply.body);
          if (data.release) Object.assign(data, { release: port.release, plannerRevisions: [port.plannerRevision] });
          return Response.json(data);
        };
        const run = () => renderResults(container, built, { gateway: port, signal: new AbortController().signal });
        const pending = run();
        equal(links(), original);
        await pending;
        equal(status(), '3 matching listings');
        equal(paths, ['/v1/capabilities', '/v1/authorize', '/v1/verify']);
        assert(!challengeFrame.isConnected);
        const originalFetch = window.fetch;
        meta.after = field.after;
        for (const stage of ['TEST', 'BETA']) {
          meta.dataset.stage = stage;
          const gateway = browserGateway(built.requested, meta, page);
          const requests = [];
          window.fetch = async (url, init) => {
            assert(!('Authorization' in init.headers) && init.credentials === 'omit' && init.redirect === 'error');
            const path = new URL(url).pathname;
            requests.push(path);
            const reply = await fixture.send({ path, body: init.body });
            const data = JSON.parse(reply.body);
            if (data.release) Object.assign(data, { release: gateway.release, plannerRevisions: [gateway.plannerRevision] });
            return Response.json(data);
          };
          const task = renderResults(container, built, { gateway, signal: new AbortController().signal });
          equal(links(), original);
          await task;
          equal(status(), '3 matching listings');
          equal(requests, paths);
          checkGroups();
        }
        window.fetch = originalFetch;
        for (const size of [2047, 2048]) {
          window.fetch = () => new Response('x'.repeat(size), { headers: { 'Content-Type': 'application/json' } });
          equal((await port.send({ path: '/v1/capabilities', method: 'GET' }, new AbortController().signal)).body.length, size);
        }
        const stop = new AbortController();
        // #088. Keep the real frame in the app viewport without loading the provider.
        const top = () => container.offsetTop;
        const before = top();
        field.after = frame => {
          assert(frame.src.endsWith('/challenge#interaction-v1'), 'interaction opt-in');
          frame.removeAttribute('src');
          const load = frame.onload;
          frame.onload = null;
          container.before(frame);
          load();
          challengeFrame = frame;
        };
        const message = (data, origin = field.dataset.gateway, source = challengeFrame.contentWindow) =>
          window.dispatchEvent(new MessageEvent('message', { source, origin, data }));
        // #088-A. A retained tab may load an older frame with only terminal messages.
        const rollback = port.challenge('S'.repeat(43), stop.signal);
        message({ interactive: false }, 'https://other.invalid');
        message({ interactive: false }, field.dataset.gateway, window);
        await new Promise(resolve => setTimeout(resolve, 300));
        assert(challengeFrame.checkVisibility(), 'legacy challenge must be visible');
        message('legacy-token');
        equal(await rollback, 'legacy-token');
        const automatic = port.challenge('S'.repeat(43), stop.signal);
        message({ interactive: false });
        await new Promise(resolve => setTimeout(resolve, 300));
        equal(top(), before);
        assert(!challengeFrame.checkVisibility({ visibilityProperty: true }));
        message('fixture');
        equal(await automatic, 'fixture');
        assert(!challengeFrame.isConnected);
        const invalid = port.challenge('S'.repeat(43), stop.signal);
        message({ interactive: true, extra: true });
        assert(await invalid.then(() => false, () => true));
        assert(!challengeFrame.isConnected);
        const waiting = port.challenge('S'.repeat(43), stop.signal);
        message({ interactive: true }, 'https://other.invalid');
        message({ interactive: true }, field.dataset.gateway, window);
        equal(top(), before);
        message({ interactive: true });
        assert(challengeFrame.checkVisibility({ visibilityProperty: true }));
        assert(challengeFrame.title && challengeFrame.tabIndex >= 0 && challengeFrame.offsetWidth <= width);
        message({ interactive: false });
        equal(top(), before);
        stop.abort();
        assert(await waiting.then(() => false, () => true));
        assert(!challengeFrame.isConnected);
        for (const failure of [() => Response.error(), () => Response.json({ release: 'wrong' }),
          () => new Response('x'.repeat(2049), { headers: { 'Content-Type': 'application/json' } })]) {
          window.fetch = failure;
          await run();
          equal(status(), 'Verification unavailable');
          checkGroups();
        }
      } finally {
        window.fetch = saved;
        challengeFrame?.remove();
      }
      const controller = new AbortController();
      const stale = renderResults(container, built, { signal: controller.signal, gateway: fixtureGateway(dealer, 'confirmed-zero') });
      controller.abort();
      update('title', 'Batman');
      form.requestSubmit();
      await stale;
      equal(status(), 'Verification off');
      assert(cardFor(container, dealer.dealerId).querySelector('a').href.includes('Batman'));
    });
  }, true, 'verification');

  await test(`Local validation and recovery at ${width}px`, async () => {
    await withLocalApp(width, async ({ doc, form, update, window }) => {
      const summary = doc.querySelector('#validation-summary');
      const submit = form.querySelector('[type=submit]');
      const results = doc.querySelector('#results');
      assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth, 'Search form overflows');
      assert(form.elements.foreign.checked);
      update('title', 'Action Comics');
      update('issue', '520');
      form.requestSubmit();
      equal(cardFor(doc, 'reeces-rare-comics').querySelector('a').href, link({ title: 'Action Comics', issue: '520' }).url);
      const savedFetch = window.fetch;
      let requests = 0;
      window.fetch = async () => { requests++; throw Error('Unexpected request'); };
      try {
        for (const field of [form.elements.priceMin, form.elements.priceMax]) {
          for (const value of ['', '0', '0.01', '0.99', '1.00', '1.01', '99.99']) {
            field.value = value;
            const invalid = value.startsWith('0');
            equal(field.validity.patternMismatch, invalid);
            if (invalid) {
              form.requestSubmit();
              equal(doc.getElementById('error-' + field.name).textContent,
                'Enter a price of at least $1.00 or leave this field blank.');
              assert(results.hidden && !results.querySelector('article'));
            }
          }
          field.value = '';
        }
        await Promise.resolve();
        equal(requests, 0);
      } finally { window.fetch = savedFetch; }
      form.requestSubmit();
      assert(results.querySelector('a'));
      // Change values without input events to exercise stale-link clearance on submit itself.
      form.elements.priceMin.value = '-1';
      form.elements.priceMax.value = '-2';
      submit.scrollIntoView();
      form.requestSubmit();
      assert(results.hidden && !results.querySelector('#result-content a, #result-content button'));
      equal(summary.textContent, 'Search not generated. Correct the highlighted fields.');
      equal(summary.getAttribute('role'), 'status');
      assert(summary.nextElementSibling.contains(submit));
      equal(form.elements.priceMin.value, '-1');
      equal(form.elements.priceMax.value, '-2');
      equal(doc.activeElement, form.elements.priceMin);
      for (const field of [form.elements.priceMin, form.elements.priceMax]) {
        equal(field.getAttribute('aria-invalid'), 'true');
        const feedback = doc.getElementById(field.getAttribute('aria-describedby'));
        equal(feedback?.textContent, 'Enter a price of at least $1.00 or leave this field blank.');
        equal(field.closest('label').nextElementSibling, feedback);
        assert(window.getComputedStyle(field).borderTopWidth === '2px');
      }
      const focused = doc.activeElement.getBoundingClientRect();
      const adjacent = doc.querySelector('#error-priceMin').getBoundingClientRect();
      assert(focused.top >= 0 && adjacent.bottom <= window.innerHeight, 'Focused field or error outside viewport');
      update('priceMin', '100');
      assert(!doc.querySelector('#error-priceMin') && doc.querySelector('#error-priceMax'));
      update('priceMax', '75');
      assert(doc.querySelector('#error-priceMax').textContent.includes('at least the minimum'));
      update('priceMin', '50');
      equal(summary.textContent, '');
      assert(!form.querySelector('[aria-invalid]') && results.hidden);
      form.requestSubmit();
      assert(!results.hidden && results.querySelector('a'));
      update('priceMax', 'Infinity');
      assert(results.hidden);
      form.requestSubmit();
      assert(doc.querySelector('#error-priceMax'));
      update('priceMax', '75');
      update('gradeMode', 'range');
      update('gradeMin', '9.8');
      update('gradeMax', '9.6');
      form.requestSubmit();
      equal(doc.activeElement, form.elements.gradeMax);
      equal(doc.querySelector('#error-gradeMax').textContent, 'Maximum grade must be at least the minimum grade.');
      update('gradeMin', '9.4');
      assert(!doc.querySelector('#error-gradeMax'));
      equal(summary.textContent, '');
      assert(results.hidden);
      update('gradeMax', '9.2');
      form.requestSubmit();
      form.reset();
      await Promise.resolve();
      equal(form.elements.title.value, '');
      equal(form.elements.gradeMode.value, 'any');
      assert(form.elements.foreign.checked);
      assert(results.hidden && !form.querySelector('[aria-invalid], [aria-describedby], .field-error'));
      equal(summary.textContent, '');
    });
  }, true);
}

await test('Desktop search controls, link totals, disclosures and edit focus', async () => {
  await withLocalApp(1366, async ({ doc, form, update }) => {
    const count = directory.dealers.filter(d => d.enabled).length;
    equal(doc.querySelector('#dealer-count').textContent, count + ' active dealers');
    const { title, issue, certification, gradeMode, anyCompany } = form.elements;
    const ratio = title.offsetWidth / issue.offsetWidth;
    assert(ratio > 2.9 && ratio < 3.1);
    equal(certification.offsetTop, gradeMode.offsetTop);
    assert(doc.querySelector('#companies').hidden && anyCompany.checked);
    const input = { title: 'Batman', issue: '130', certification: 'certified',
      gradeMode: 'range', gradeMin: '4.0', gradeMax: '5.0', priceMin: '50', priceMax: '100' };
    for (const [name, value] of Object.entries(input)) update(name, value);
    const companies = ['CGC', 'CBCS', 'PSA'];
    for (const name of companies) form.querySelector(`[name=company][value="${name}"]`).click();
    assert(!anyCompany.checked && !doc.querySelector('#companies').hidden);
    form.elements.foreign.checked = false;
    form.requestSubmit();
    const expected = result({ ...input, companies, includeForeign: false });
    const links = alphabetical.flatMap(name => expected.dealers.find(item => item.dealerName === name).links);
    const destinations = [...doc.querySelectorAll('#results article section')];
    const expand = doc.querySelector('#expand');
    const heading = doc.querySelector('#results-heading');
    assert(doc.activeElement === heading);
    equal(heading.textContent, links.length + ' search links · ' + count + ' dealers');
    equal(destinations.map(node => node.querySelector('a').href), links.map(link => link.url));
    assert(!doc.querySelector('#results details[open]'));
    assert(doc.querySelector('#result-content').innerText.includes('CGC or CBCS or PSA'));
    const grid = [...doc.querySelectorAll('#results article')];
    equal(grid.map(card => card.querySelector('h3').textContent), alphabetical);
    const [first, second, third] = grid.map(card => card.getBoundingClientRect());
    assert(first.top < second.top && first.left === second.left && third.top > second.top && third.left === first.left);
    for (const [index, node] of destinations.entries()) {
      const link = links[index];
      if (link.unenforced.length) assert(node.querySelector('.limitation')?.offsetHeight ||
        node.closest('article').querySelector(':scope > .limitation')?.offsetHeight);
      for (const note of operationalNotes(link)) assert(!node.innerText.includes(note));
      assert(node.querySelector('a').offsetWidth && node.querySelector('button').offsetWidth);
    }
    expand.click();
    assert(!doc.querySelector('#results details:not([open])'));
    equal(expand.textContent, 'Collapse all');
    for (const [index, node] of destinations.entries()) {
      const link = links[index];
      for (const item of [...link.applied, ...link.unenforced, ...link.approximate, ...link.incomplete,
        ...link.observed ?? [], ...operationalNotes(link)]) {
        assert(node.innerText.includes(item), 'Missing expanded disclosure: ' + item);
      }
      assert(node.querySelector('a').offsetWidth && node.querySelector('button').offsetWidth);
    }
    expand.click();
    assert(!doc.querySelector('#results details[open]'));
    doc.querySelector('#edit').click();
    assert(doc.activeElement === title);
    equal(title.value, input.title);
    anyCompany.click();
    assert(anyCompany.checked && !form.querySelector('[name=company]:checked'));
    assert(doc.querySelector('#results').hidden);
  });
}, true, 'smoke');

await test('Title-free grade search keeps unavailable cards and visible cautions', async () => {
  await withLocalApp(1024, async ({ doc, form, update }) => {
    update('certification', 'certified');
    form.querySelector('[value=CGC]').click();
    update('gradeMode', 'exact');
    update('gradeMin', '1.5');
    form.requestSubmit();
    const cards = [...doc.querySelectorAll('#results article')];
    const total = cards.length;
    const available = cards.filter(card => card.querySelector('a')).length;
    const links = doc.querySelectorAll('#results article a').length;
    const coverage = available === total ? total : available + ' of ' + total;
    equal(doc.querySelector('#results-heading').textContent, links + ' search links · ' + coverage + ' dealers');
    assert(!doc.querySelector('#results details[open]'));
    assert(cards.at(-1).innerText.includes('Grade filter unverified'));
    assert(!cards.at(-1).innerText.includes('In stock'));
    const toggle = cards.at(-1).querySelector('summary');
    toggle.click();
    assert(cards.at(-1).innerText.includes('inferred grade'));
    assert(cards.at(-1).innerText.includes('In stock'));
    toggle.click();
    assert(!doc.querySelector('#results details[open]'));
    assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth);
  });
}, true);

await test('Thor partial OR keeps requested intent and copies the exact displayed link', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    update('title', 'thor');
    update('issue', '148');
    update('certification', 'certified');
    for (const company of ['CGC', 'PSA']) doc.querySelector(`[name="company"][value="${company}"]`).click();
    form.requestSubmit();
    const root = doc.querySelector('#results');
    assert(root.textContent.includes('CGC or PSA'), 'Request summary omitted CGC or PSA');
    assert(root.textContent.includes('Unsupported grading companies on this method: PSA.'), 'Missing PSA disclosure');
    assert(root.textContent.includes('This search includes CGC only.'), 'Missing CGC-only disclosure');
    const cards = order.map(id => cardFor(root, id));
    assert(cards.slice(0, 7).every(card => !card.textContent.includes('Raw comics may appear.')),
      'Unexpected raw fallback warning on a previously accepted dealer');
    assert(!cards[7].textContent.includes('Raw comics may appear.'));
    assert(cards[7].textContent.includes('Grading company: CGC'));
    const url = cards[0].querySelector('a').href;
    equal(url, scopeFixtures.at(-1)[2]);
    let copied;
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { copied = url; } } });
    cards[0].querySelector('button').click();
    await new Promise(resolve => setTimeout(resolve, 0));
    equal(copied, url);
    assert(root.textContent.includes('URL copied.'), 'Missing copy confirmation');
  });
}, true);

await test('All twelve mobile cards copy their own exact URLs and reset cleanly', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    update('title', 'Batman');
    update('issue', '130');
    form.requestSubmit();
    const cards = [...doc.querySelectorAll('#results article')];
    equal(cards.map(card => card.querySelector('h3').textContent), alphabetical);
    assert(cardFor(doc, 'dale-roberts-comics').textContent.includes('as keywords'));
    assert(!cardFor(doc, 'reeces-rare-comics').textContent.includes('as keywords'));
    assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth, 'Result cards overflow');
    const writes = [];
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { writes.push(url); } } });
    for (const card of cards) {
      card.querySelector('button').click();
      await new Promise(resolve => setTimeout(resolve, 0));
      assert(card.textContent.includes('URL copied.'));
    }
    equal(writes, cards.map(card => card.querySelector('a').href));
    doc.querySelector('#edit').click();
    assert(form.offsetWidth && doc.activeElement === form.elements.title);
    equal(form.elements.title.value, 'Batman');
    equal(form.elements.issue.value, '130');
    form.elements.priceMin.value = '-1';
    form.requestSubmit();
    assert(doc.querySelector('#results').hidden && !doc.querySelector('#result-content a, #result-content button'));
    assert(doc.querySelector('#error-priceMin'));
    form.reset();
    await Promise.resolve();
    assert(!doc.querySelector('#results article, #error-priceMin'));
  });
}, true);

// #094-C2. Link limits must remain separate from inventory assessments.
await test('Compact link limits and full dealer details at 320px', async () => {
  await withLocalApp(320, async ({ doc, form, update }) => {
    for (const [key, value] of Object.entries({ title: 'Batman', issue: '130', certification: 'raw',
      gradeMode: 'exact', gradeMin: '4.5', priceMax: '99.99' })) update(key, value);
    form.requestSubmit();
    const cc = cardFor(doc, 'comicconnect');
    assert(cc.innerText.includes('Link only') && cc.innerText.includes('Price limits not applied'));
    assert(cardFor(doc, 'worldwide-comics').innerText.includes('Grade limits not applied'));
    assert(cardFor(doc, 'mycomicshop').innerText.includes('Raw only not applied'));
    const multi = cardFor(doc, 'comiclink');
    equal([...multi.querySelectorAll('section > h4')].map(h => h.innerText),
      ['Exchange', 'Auctions']);
    for (const section of multi.querySelectorAll('section')) {
      const [open, copy] = section.querySelectorAll('.actions > *');
      assert(open.offsetHeight >= 44 && copy.offsetHeight >= 44 && open.offsetTop === copy.offsetTop);
      assert(section.querySelector('summary').getBoundingClientRect().bottom <= copy.getBoundingClientRect().top,
        'Expansion target overlaps Copy URL');
    }
    assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth);
    doc.querySelector('#expand').click();
    assert(cc.innerText.includes('no documented native maximum price filter'));
    assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth);
  });
}, true);

await test('Display contract ignores mixed-purpose warnings, evidence and unknown codes', () => {
  const model = result({ certification: 'certified', companies: ['CGC'], gradeMode: 'exact', gradeMin: '9.9' });
  const [item] = model.dealers[0].links;
  const marker = 'INTERNAL-X55 RESEARCH NARRATIVE';
  item.warnings = [marker];
  item.research = { finding: marker };
  item.evidenceIds.push(marker);
  item.disclosureCodes.push(marker, 'constructor');
  equal(operationalNotes(item), ['The dealer’s reopened filter panel may show CGC unchecked even when it is present in the URL.']);
  const container = document.createElement('div');
  renderResults(container, model);
  assert(!container.textContent.includes(marker));
  assert(!container.textContent.includes('private'));
  assert(container.textContent.includes('CGC unchecked'));
  assert(item.evidenceIds.includes('closeout-cgc-99-private') && item.evidenceIds.includes(marker));
}, true);

await test('Reece title-free CGC 9.8 and 9.9 keep evidence scope without replay notes', () => {
  for (const gradeMin of ['9.8', '9.9']) {
    const item = link({ certification: 'certified', companies: ['CGC'], gradeMode: 'exact', gradeMin });
    equal(item.disclosureCodes, ['reece-grader-display']);
    equal(item.evidenceIds.includes('closeout-cgc-99-private'), gradeMin === '9.9');
  }
});
await test('DRC-16 evidence remains internal and operational limitations stay relevant', () => {
  const item = daleLink({ ...replayInput, includeForeign: false });
  equal(item.url, replayUrl);
  assert(item.evidenceIds.includes('drc-16-private-replay'));
  assert(!operationalNotes(item).some(note => /DRC|replay/.test(note)));
  assert(item.unenforced.some(note => note.includes('Raw grade intervals')));
  assert(item.unenforced.some(note => note.includes('Foreign editions may still appear')));
  assert(operationalNotes(item).some(note => note.includes('Shipping')));
  const title = daleLink({ title: 'batman' });
  assert(operationalNotes(title).some(note => note.includes('Related series')));
  assert(!title.disclosureCodes.includes('asking-price'));
});
await test('No link avoids raw-result speculation; effective broad grade searches disclose overlap', () => {
  for (const companies of [[], ['PSA']]) {
    const input = { certification: 'certified', companies };
    for (const card of originalCards(input)) {
      equal(card.status, 'unavailable');
      assert(card.unenforced.some(note => note.includes('Certified-only')));
      assert(!card.unenforced.some(note => note.includes('Raw comics may appear')));
    }
    for (const card of originalCards({ ...input, gradeMode: 'exact', gradeMin: '9.8', includeForeign: false })) {
      const [item] = card.links;
      assert(item.unenforced.some(note => note.includes('Raw comics may appear')));
      assert(item.unenforced.some(note => note.includes('Raw grade intervals')));
      assert(item.unenforced.some(note => note.includes('Foreign editions may still appear')));
    }
  }
});
await test('Approved partial policy keeps a meaningful title-free CGC filter', () => {
  const input = { certification: 'certified', companies: ['CGC','PSA'] };
  equal(query(input).getAll('grading_company[]'), ['CGC']);
  equal(daleParams(input).get('label'), 'cgc');
  for (const card of originalCards(input)) assert(card.links[0].unenforced.some(note => note.includes('PSA')));
});
const daleOwnerExact = (companies, grade) => daleLink({
  certification: 'certified', companies, gradeMode: 'exact', gradeMin: grade,
});
for (const [companies, grade, label, gradeBucket] of [
  [['CGC'], '9.8', 'cgc', 'observed'],
  [['CBCS'], '9.6', 'cbcs', 'applied'],
  [['CGC','CBCS'], '9.6', 'cgc_cbcs', 'observed'],
  [['CGC'], '9.9', 'cgc', 'incomplete'],
]) {
  await test(`Exact Dale scope ${label} ${grade} and ${gradeBucket} confidence`, () => {
    const item = daleOwnerExact(companies, grade);
    const params = new URL(item.url).searchParams;
    equal([params.get('label'), params.get('condition'), params.get('condition_max')], [label, grade, grade]);
    assert(item[gradeBucket].includes(`Grade: ${grade}`), JSON.stringify(item));
  });
}
await test('Dale observed exact decimal price does not generalize across requests', () => {
  const input = { title: 'batman', priceMin: '99.99', priceMax: '99.99' };
  assert(daleLink(input).observed.includes('Minimum asking price: $99.99'));
  assert(daleLink({ ...input, title: 'Batman' }).incomplete.includes('Minimum asking price: $99.99'));
  assert(daleLink({ ...replayInput, priceMin: '149.99' }).applied.includes('Minimum asking price: $149.99'));
});

await test('Owner T4A intended blank prices omit price and foreign disclosures', () => {
  const input = { certification: 'certified', companies: [], gradeMode: 'exact', gradeMin: '9.8', includeForeign: true };
  const cards = originalCards(input);
  equal(cards.length, 2);
  for (const card of cards) {
    equal(card.links.length, 1);
    const [item] = card.links;
    assert(item.unenforced.some(note => note.includes('Raw comics may appear')));
    assert(item.unenforced.some(note => note.includes('Raw grade intervals')));
    assert(!item.unenforced.some(note => note.includes('Foreign editions')));
    assert(!item.disclosureCodes.includes('asking-price'));
    assert(!operationalNotes(item).some(note => /replay|private/i.test(note)));
  }
  equal([query(input).get('price_min'), query(input).get('price_max')], ['', '']);
  equal([daleParams(input).get('price'), daleParams(input).get('price_max')], ['', '']);
});

await test('Owner T5 exact standalone cap is sampled within its full scope', () => {
  const item = daleLink({ title: 'batman', priceMax: '99.99' });
  equal(item.url, 'https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=&price_max=99.99&genre=');
  assert(item.observed.includes('Maximum asking price: $99.99'));
  assert(item.evidenceIds.includes('owner-dec07-standalone-cap-9999'));
  assert(daleLink({ title: 'batman', priceMax: '99.98' }).incomplete.includes('Maximum asking price: $99.98'));
});

await test('Owner T6 equal decimal bounds retain keyword and foreign limitations', () => {
  const input = { title: 'batman', issue: '130', priceMin: '99.99', priceMax: '99.99', includeForeign: false };
  const item = daleLink(input);
  equal(item.url, 'https://www.dalerobertscomics.com/advanced-search?q=batman+%23130&title=&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=99.99&price_max=99.99&genre=');
  assert(item.applied.includes('Minimum asking price: $99.99'));
  assert(item.applied.includes('Maximum asking price: $99.99'));
  assert(item.evidenceIds.includes('owner-dec07-keyword-equal-9999'));
  assert(item.approximate.some(note => note.includes('keywords')));
  assert(item.unenforced.some(note => note.includes('Foreign editions may still appear')));
  assert(!daleLink({ ...input, issue: '131' }).evidenceIds.includes('owner-dec07-keyword-equal-9999'));
});

for (const fixture of fixtures) {
  await test(fixture.id, () => {
    const model = result(fixture.criteria);
    const second = result(fixture.criteria);
    const portable = planCore(criteria(fixture.criteria), runtimeDirectory);
    equal(portable, model);
    equal(portable.dealers.map(card => card.dealerId), order);
    for (const { dealerId, links } of portable.dealers) {
      for (const item of links) equal(plannedDestination(item, dealerId), undefined);
    }
    for (const { dealerId, links } of model.dealers) {
      for (const item of links) {
        equal(plannedDestination(item, dealerId), { dealerId, methodId: item.methodId, url: item.url });
      }
    }
    for (const expected of fixture.expected) {
      const card = model.dealers.find(item => item.dealerId === expected.dealer);
      equal(card.status, expected.status ?? 'generated');
      const links = expected.dealer === 'comiclink' ? card.links.filter(link => link.methodId === expected.method) : card.links;
      equal(links.length, expected.url || expected.parameters ? 1 : 0);
      if (!links.length) continue;
      const [item] = links;
      equal(item.methodId, expected.method ?? 'advanced');
      if (expected.url) equal(item.url, expected.url);
      if (expected.parameters) {
        const params = new URL(item.url).searchParams;
        equal(params.size, Object.keys(expected.parameters).length);
        for (const [key, expectedValue] of Object.entries(expected.parameters)) {
          equal(params.getAll(key), Array.isArray(expectedValue) ? expectedValue : [expectedValue]);
        }
      }
      equal(item.url, second.dealers.find(card => card.dealerId === expected.dealer).links.find(link => link.methodId === item.methodId).url);
      for (const [key, values] of Object.entries({
        disclosureCodes: expected.codes, applied: expected.applied, incomplete: expected.incomplete,
        observed: expected.observed, unenforced: expected.unenforced, approximate: expected.approximate,
      })) {
        for (const value of values ?? []) {
          assert(item[key].some(entry => entry.includes(value)), `${expected.dealer} missing ${key}: ${value}`);
        }
      }
      if (fixture.historicalUrl) {
        const history = new URL(fixture.historicalUrl);
        equal(history.searchParams.get('title_contains'), fixture.criteria.title);
        equal(history.searchParams.get('title_starts_with'), '');
        history.searchParams.set('title_starts_with', fixture.criteria.title);
        history.searchParams.set('title_contains', '');
        equal(item.url, history.href);
      }
      if (expected.omitted) equal(card.companyCoverage.omitted, expected.omitted);
      if (expected.noRaw) assert(!item.unenforced.some(note => /raw comics|raw grade/i.test(note)));
    }
  });
}

await test('Owner T3 Open and Copy use the exact fixture on both cards', async () => {
  const fixture = fixtures.find(item => item.id === 'owner-t3');
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    for (const [name, value] of Object.entries(fixture.criteria)) {
      if (name === 'includeForeign') form.elements.foreign.checked = value;
      else update(name, value);
    }
    form.requestSubmit();
    const writes = [];
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { writes.push(url); } } });
    const cards = originalDealers.map(id => cardFor(doc, id));
    equal(cards.map(card => card.querySelector('a').href), fixture.expected.map(item => item.url));
    for (const card of cards) card.querySelector('button').click();
    await Promise.resolve();
    equal(writes, fixture.expected.map(item => item.url));
  });
}, true, 'original');

await test('Copy fallback exposes the exact active URL without diagnostic text', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    update('title', 'Action Comics');
    form.requestSubmit();
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async () => { throw new Error('private'); } } });
    const card = doc.querySelector('#results article');
    card.querySelector('button').click();
    await new Promise(resolve => setTimeout(resolve, 0));
    const field = card.querySelector('textarea');
    equal(field.value, card.querySelector('a').href);
    assert(!field.parentElement.hidden && doc.activeElement === field);
    assert(!card.textContent.includes('clipboard.unavailable') && !card.textContent.includes('private'));
  });
}, true);

const fixedClock = () => new Date('2026-12-07T15:00:00Z');
await test('Logger emits stable structured events and filters severity', () => {
  const captured = [];
  const log = createLogger({ sink: item => captured.push(item), clock: fixedClock });
  log.emit('search.started');
  log.emit('app.ready');
  log.emit('adapter.failed', { dealerId: 'reeces-rare-comics', searchId: 4 });
  equal(captured, [{
    timestamp: '2026-12-07T15:00:00.000Z', severity: 'ERROR', component: 'adapter',
    code: 'adapter.failed', message: 'Dealer adapter did not produce a valid result.',
    dealerId: 'reeces-rare-comics', searchId: 4, context: {},
  }]);
  log.setLevel('DEBUG');
  log.emit('search.started');
  log.emit('app.ready');
  log.emit('adapter.configuration');
  log.setLevel('OFF');
  log.emit('metadata.failed');
  equal(captured.map(item => item.severity), ['ERROR', 'DEBUG', 'INFO', 'WARN']);
});

await test('Logger allowlists facts and excludes uncontrolled text and exception data', () => {
  const log = createLogger({ level: 'DEBUG', sink: () => {}, clock: fixedClock });
  const secret = 'invented private title-and-token';
  log.emit(secret);
  log.emit('search.started', { dealerId: secret, searchId: secret, message: secret, context: {
    title: secret, url: 'https://example.test/?token=' + secret, cookie: secret,
    storage: secret, error: new Error(secret), gradeMode: secret, companyCount: {},
    hasTitle: true, hasIssue: 'false', hasMinimumPrice: false,
  } });
  equal(log.entries().length, 1);
  equal(log.entries()[0].context, { hasTitle: true, hasMinimumPrice: false });
  assert(!JSON.stringify(log.entries()).includes(secret));
});

await test('Logger bounds memory, evicts oldest entries, and clears snapshots', () => {
  const log = createLogger({ sink: () => {} });
  for (let i = 1; i <= 105; i++) log.emit('adapter.failed', { searchId: i });
  const snapshot = log.entries();
  equal([snapshot.length, snapshot[0].searchId, snapshot.at(-1).searchId], [100, 6, 105]);
  assert(Object.isFrozen(snapshot[0]) && Object.isFrozen(snapshot[0].context));
  snapshot.pop();
  equal(log.entries().length, 100);
  log.clear();
  equal(log.entries(), []);
});

await test('Logger console sink routes severity without changing global methods', () => {
  const original = globalThis.console;
  const output = [];
  try {
    globalThis.console = Object.fromEntries(['debug', 'info', 'warn', 'error'].map(
      method => [method, (message, event) => output.push([method, message, event.code])],
    ));
    const log = createLogger({ level: 'DEBUG' });
    for (const code of ['search.started', 'app.ready', 'adapter.configuration', 'adapter.failed']) log.emit(code);
  } finally {
    globalThis.console = original;
  }
  equal(output.map(([method]) => method), ['debug', 'info', 'warn', 'error']);
  assert(output.every(([, message, code]) => message.includes(code)));
});

await test('Logger has no network or storage side effects and tolerates a broken sink', () => {
  const log = createLogger({ level: 'DEBUG', sink: () => { throw Error('synthetic sink failure'); } });
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  const storage = browser ? globalThis.localStorage : null;
  const storageKeys = storage ? Object.keys(storage) : [];
  try {
    globalThis.fetch = () => { fetchCalls++; throw Error('unexpected request'); };
    equal(generateSearch(criteria({ title: 'Batman' }), directory, { diagnostics: log }),
      result({ title: 'Batman' }));
  } finally {
    globalThis.fetch = originalFetch;
  }
  equal(fetchCalls, 0);
  if (storage) equal(Object.keys(storage), storageKeys);
  equal(log.entries().map(item => item.searchId), Array(order.length + 2).fill(1));
}, false, 'sentinel');

await test('Throwing or unsafe adapters are isolated and logged with search correlation', () => {
  const valid = dealer({ title: 'Batman' });
  const unsafe = url => () => ({ ...valid, links: [{ ...valid.links[0], url }] });
  const failures = [
    [() => { throw Error('private details'); }, 'adapter.failed'],
    [() => null, 'adapter.failed'],
    [() => ({ ...valid, links: [{ ...valid.links[0], applied: null }] }), 'adapter.failed'],
    [unsafe('javascript:alert(1)'), 'adapter.invalid-url'],
    [unsafe('https://example.test/path'), 'adapter.invalid-url'],
  ];
  for (const [run, code] of failures) {
    const diagnostics = createLogger({ level: 'DEBUG', sink: () => {} });
    const input = criteria({ title: 'Batman' });
    const expected = structuredClone(dale(input));
    const registry = new Map([
      ['reeces-rare-comics', { run, host: 'reececomics.com' }],
      ['dale-roberts-comics', { run: () => expected, host: 'www.dalerobertscomics.com' }],
    ]);
    const model = generateSearch(input, directory, { diagnostics, registry });
    equal(model.dealers.map(card => card.status), ['unavailable', 'generated']);
    equal(model.dealers[0].links, []);
    equal(model.dealers[1].links[0].url, expected.links[0].url);
    equal(plannedDestination(model.dealers[1].links[0], order[1]), undefined);
    const events = diagnostics.entries();
    equal(events.map(item => [item.code, item.searchId]), [['search.started', 1], [code, 1], ['adapter.planned', 1], ['search.completed', 1]]);
    equal(events[1].dealerId, 'reeces-rare-comics');
    assert(!JSON.stringify(model).includes(code) && !JSON.stringify(events).includes('private details'));
  }
});

await test('Bad dealer configuration warns once and expected unsupported criteria stay quiet', () => {
  const data = structuredClone(directory);
  data.dealers.find(dealer => dealer.id === 'reeces-rare-comics').methods
    .find(method => method.id === 'advanced').endpoint = 'https://unreviewed.example/search';
  const diagnostics = createLogger({ sink: () => {} });
  const input = criteria({ title: 'Batman', certification: 'certified', companies: ['PSA'] });
  const output = generateSearch(input, data, { diagnostics });
  equal(output.dealers.map(card => card.status), ['unavailable', ...Array(order.length - 1).fill('generated')]);
  equal(diagnostics.entries().map(item => [item.code, item.dealerId]), [
    ['adapter.configuration', 'reeces-rare-comics'],
  ]);
  diagnostics.clear();
  generateSearch(input, directory, { diagnostics });
  equal(diagnostics.entries(), []);
});

await test('CF-006 app and suite favicons resolve and decode at the mounted path', async () => {
  await withLocalApp(390, async ({ doc }) => {
    const expected = new URL('../favicon.svg', import.meta.url).href;
    for (const page of [doc, document]) {
      const icons = page.querySelectorAll('link[rel="icon"]');
      equal(icons.length, 1);
      const iconURL = new URL(icons[0].href);
      equal(iconURL.origin + iconURL.pathname, expected);
      equal(iconURL.search, page === doc ? new URL(doc.querySelector('script[type=module]').src).search : '');
      equal(icons[0].type, 'image/svg+xml');
    }
    const response = await fetch(expected, { cache: 'no-store' });
    equal(response.status, 200);
    equal(response.headers.get('content-type')?.split(';')[0], 'image/svg+xml');
    const icon = new Image();
    icon.src = expected;
    await icon.decode();
    assert(icon.naturalWidth > 0 && icon.naturalHeight > 0);
  });
}, true, 'startup');

await test('High Grade outward prices preserve requested decimals and exact native bounds', () => {
  const large = '9'.repeat(61);
  for (const [priceMin, priceMax, lower, upper, widened] of [
    ['', '', '', '', false], ['1.00', '1.00', '1', '1', false], ['1.01', '1.99', '1', '2', true],
    ['49.99', '', '49', '', true], ['', '99.99', '', '100', true],
    ['49.99', '99.99', '49', '100', true], ['99.99', '99.99', '99', '100', true],
    ['100.00', '100', '100', '100', false], ['1350.01', '1749.99', '1350', '1750', true],
    [large + '.01', large + '.01', large, '1' + '0'.repeat(61), true],
  ]) {
    const input = criteria({ title: 'Batman', issue: '73', priceMin, priceMax });
    const model = generateSearch(Object.freeze(input), directory);
    const [link] = model.dealers.find(d => d.dealerId === order[2]).links;
    const query = new URL(link.url).searchParams;
    equal([query.getAll('min_price'), query.getAll('max_price')], [[lower], [upper]]);
    equal([model.requested.priceMin, model.requested.priceMax], [priceMin || null, priceMax || null]);
    equal(link.disclosureCodes.includes('high-grade-outward-price'), widened);
    if (widened) equal(link.evidenceIds, []);
  }
});

await test('High Grade preserves company OR as labeled single-grader links with disclosed omissions', () => {
  const input = { title: 'Batman', issue: '73', certification: 'certified',
    companies: ['CGC', 'CBCS', 'Other'], gradeMode: 'exact', gradeMin: 'VF-', priceMax: '149.99',
    includeForeign: false };
  const card = highGrade(input);
  equal(card.companyCoverage.supported, ['CGC', 'CBCS']);
  equal(card.companyCoverage.omitted, ['Other']);
  equal(card.links.map(link => link.label), ['CGC', 'CBCS']);
  for (const [index, item] of card.links.entries()) {
    const url = new URL(item.url);
    equal(url.searchParams.getAll('tp_grader_id'), [index === 0 ? '2' : '4']);
    equal(url.searchParams.get('max_price'), '150');
    assert(item.incomplete.includes('Maximum displayed price: $149.99'));
    equal(url.searchParams.get('issue_numbers'), '73');
    equal([url.searchParams.get('min_grade_index'), url.searchParams.get('max_grade_index')], ['7.5', '7.5']);
    assert(item.incomplete.includes('Grade: 7.5'));
    assert(item.unenforced.some(note => note.includes('Other')));
    assert(item.unenforced.some(note => note.includes('Foreign editions may still appear')));
    assert(item.disclosureCodes.includes('separate-grader-links') && item.disclosureCodes.includes('partial-companies'));
    assert(!item.unenforced.some(note => note.includes('Raw comics may appear')));
  }
});

await test('High Grade preserves eligible criteria and declines unsupported-only searches', () => {
  for (const request of [
    {}, { issue: '67,72,78' }, { issue: '66-120' },
    { certification: 'certified', companies: ['Other'] },
    { includeForeign: false },
  ]) {
    const card = highGrade(request);
    equal(card.status, 'unavailable');
    equal(card.links, []);
    assert(!card.unenforced.some(note => note.includes('may still appear')));
  }
  const input = { title: "A & B's +", issue: '#007', certification: 'certified', companies: ['Other'],
    gradeMode: 'range', gradeMin: '9.9', gradeMax: '10.0', priceMin: '99.99', priceMax: '99.99' };
  const [item] = highGrade(input).links;
  const params = new URL(item.url).searchParams;
  equal([...['title_starts_with', 'issue_numbers', 'tp_grader_id', 'min_grade_index', 'max_grade_index',
    'min_price', 'max_price'].map(name => params.get(name))], ["A & B's +", '007', '0', '9.9', '10', '99', '100']);
  assert(item.unenforced.some(note => note.includes('Raw comics may appear')));
  assert(item.unenforced.some(note => note.includes('Other')));
  const [issueOnly] = highGrade({ issue: '73' }).links;
  assert(issueOnly.incomplete.includes('Issue: 73'));
});

async function readGradeOptions(dealerId, fields) {
  const capture = await readText(`../docs/research/dealers/${dealerId}-options.tsv`);
  const [, ...rows] = capture.trimEnd().split(/\r?\n/);
  const isQualityComix = dealerId === 'qualitycomix';
  const options = rows.map(row => row.split('\t'))
    .map(columns => isQualityComix ? ['advanced', ...columns] : columns);
  return fields.map(field => options
    .filter(([form, name]) => form === (dealerId === 'superworld-comics' ? 'custom' : 'advanced') && name === field)
    .map(([, , value, label, initial, disabled]) => ({
      value, grade: normalizeGrade(isQualityComix ? label.split(' ').at(-1) : value),
      default: initial === 'True', disabled: disabled === 'True',
    })));
}

const highGradeFields = ['min_grade_index', 'max_grade_index'];
const qualityComixFields = ['min_comic_grade_id', 'max_comic_grade_id'];
const superworldFields = ['min_grade_index', 'max_grade_index'];
const highGradeOptions = JSON.parse(await readText('../docs/research/dealers/high-grade-comics-options.json'));
const gradeBounds = (item, fields) => {
  const parameters = new URL(item.url).searchParams;
  return fields.map(field => parameters.getAll(field));
};
const highGradeBounds = item => gradeBounds(item, highGradeFields);

for (const [dealerId, label, fields] of [
  [order[0], 'Reece', ['condition_min', 'condition_max']],
  [order[1], 'Dale Roberts', ['condition', 'condition_max']],
  [order[2], 'High Grade', highGradeFields],
  [order[3], 'QualityComix', qualityComixFields],
  [order[4], 'Superworld', superworldFields],
]) {
  const isHighGrade = dealerId === order[2];
  const usesZero = [order[2], order[3], order[4]].includes(dealerId);
  const options = isHighGrade ? fields.map(field => highGradeOptions.find(selector => selector.field === field).options
    .map(option => ({ ...option, grade: normalizeGrade(option.value) }))) : await readGradeOptions(dealerId, fields);
  const native = options.map(rows => new Map(rows
    .filter(option => !option.disabled && option.grade)
    .map(option => [option.grade, option.value])));
  // High Grade's unrestricted zero is recorded in submitted URLs. Its capture has no default flag.
  const unrestricted = options.map(rows => rows.find(option =>
    !option.disabled && (isHighGrade ? option.value === '0' : option.default))?.value);

  for (const [mode, sendMinimum, sendMaximum] of [
    ['min', true, false], ['max', false, true], ['exact', true, true],
  ]) {
    await test(`${label} documented ${mode} URLs for all shared grades`, () => {
      equal(native.map(values => values.size), [25, 25]);
      equal(unrestricted, usesZero ? ['0', '0'] : ['', '']);
      for (const [grade] of grades) {
        const model = result({ title: 'Fixture Series', gradeMode: mode,
          gradeMin: grade, gradeMax: grade, certification: 'certified', companies: ['CGC'] });
        const card = model.dealers.find(item => item.dealerId === dealerId);
        equal(card.links.length, 1);
        const [item] = card.links;
        equal(gradeBounds(item, fields), [
          [sendMinimum ? native[0].get(grade) : unrestricted[0]],
          [sendMaximum ? native[1].get(grade) : unrestricted[1]],
        ]);
        if (usesZero) {
          const suffix = { min: ' or higher', max: ' or lower', exact: '' }[mode];
          assert(item.incomplete.includes(`Grade: ${grade}${suffix}`));
          for (const bucket of [item.applied, item.observed, item.unenforced]) {
            assert(!bucket.some(note => /^Grade:|grade mapping|Raw grade intervals/i.test(note)));
          }
        }
      }
    });
  }
}

await test('High Grade full spectrum, normalized aliases and unrestricted bounds', () => {
  const [full] = highGrade({ gradeMode: 'range', gradeMin: ' PR ', gradeMax: '010.00' }).links;
  equal(highGradeBounds(full), [['0.5'], ['10']]);
  assert(full.incomplete.includes('Grade: 0.5–10.0'));
  assert(full.unenforced.some(note => note.includes('Raw grade intervals')));
  const [unrestricted] = highGrade({ title: 'Fixture Series', gradeMode: 'any',
    gradeMin: '0.5', gradeMax: '10.0' }).links;
  equal(highGradeBounds(unrestricted), [['0'], ['0']]);
  assert(!unrestricted.incomplete.some(note => note.startsWith('Grade:')));
  assert(!unrestricted.unenforced.some(note => note.includes('Raw grade intervals')));
});

await test('High Grade rejects native-only and invalid grades at the shared input boundary', () => {
  for (const grade of ['0', '0.1', '0.3', '5.8', '6.2', '7.8', '8.2', '9.3', '9.5', 'Coverless', 'Wrap/Page', 'NaN']) {
    for (const [gradeMode, field] of [['exact', 'gradeMin'], ['min', 'gradeMin'], ['max', 'gradeMax']]) {
      const normalized = normalizeCriteria({ title: 'Fixture Series', gradeMode, [field]: grade });
      assert(normalized.errors[field], `Expected rejection for ${gradeMode} ${grade}`);
      assert(!normalized.criteria);
    }
  }
});

for (const [side, input, expected, sent, omitted] of [
  ['minimum', { gradeMin: '9.9', gradeMax: '11.0' }, [['9.9'], ['0']], '9.9 or higher', 'Maximum grade 11.0'],
  ['maximum', { gradeMin: '0.4', gradeMax: '4.5' }, [['0'], ['4.5']], '4.5 or lower', 'Minimum grade 0.4'],
]) {
  await test(`High Grade retains a mapped ${side} when the adapter receives an unmapped opposite bound`, () => {
    // Exercise adapter fallback independently of public form validation.
    const normalized = { ...criteria({ gradeMode: 'range', gradeMin: '0.5', gradeMax: '10.0' }), ...input };
    const card = generateSearch(normalized, directory).dealers.find(item => item.dealerId === order[2]);
    const [item] = card.links;
    equal(highGradeBounds(item), expected);
    assert(item.incomplete.includes(`Grade: ${sent}`));
    assert(item.unenforced.some(note => note.includes(omitted)));
  });
}

await test('High Grade newly mapped grade renders as sent with incomplete verification', () => {
  const container = document.createElement('div');
  renderResults(container, result({ gradeMode: 'exact', gradeMin: '10.0',
    certification: 'certified', companies: ['CGC'] }));
  const card = cardFor(container, 'high-grade-comics');
  assert(card.textContent.includes('Sent · filtering not fully verified'));
  assert(card.textContent.includes('Grade: 10.0'));
  const href = card.querySelector('a').href;
  equal(highGradeBounds({ url: href }), [['10'], ['10']]);
}, true, 'high-grade-comics');

await test('High Grade scope does not transfer confirmation to a changed grade, price or title', () => {
  const fixture = fixtures.find(item => item.id === 'fixture-hgc-09a');
  for (const change of [{ gradeMin: '5.5' }, { priceMax: '1350' }, { title: 'Batman' }]) {
    const [item] = highGrade({ ...fixture.criteria, ...change }).links;
    assert(!item.evidenceIds.includes('replay-45'));
    assert(!item.applied.length);
  }
  const [alias] = highGrade({ title: 'batman', certification: 'raw', gradeMode: 'range',
    gradeMin: 'VG', gradeMax: 'Very Good/Fine' }).links;
  equal(alias.url, fixtures.find(item => item.id === 'fixture-hgc-24').expected[0].url);
  assert(alias.unenforced.some(note => note.includes('Raw grade intervals')));
});

await test('High Grade config and unsafe result failures are private and isolated', () => {
  const data = structuredClone(directory);
  const record = data.dealers.find(item => item.id === order[2]);
  record.methods[0].fixedQuery.location_id.value = '1';
  const input = criteria({ title: 'Synthetic private title', issue: '73',
    certification: 'certified', companies: ['CGC', 'Other'] });
  const diagnostics = createLogger({ level: 'DEBUG', sink: () => {} });
  const reference = generateSearch(input, directory);
  equal(generateSearch(input, directory, { diagnostics }), reference);
  const planned = diagnostics.entries().find(item => item.dealerId === order[2]);
  equal([planned.code, planned.searchId, planned.context], ['adapter.planned', 1, { linkCount: 1, omittedCompanyCount: 1 }]);
  diagnostics.clear();
  const failed = generateSearch(input, data, { diagnostics });
  equal(failed.dealers.filter((_, index) => index !== 2), reference.dealers.filter((_, index) => index !== 2));
  equal(failed.dealers[2].links, []);
  equal(diagnostics.entries().find(item => item.code === 'adapter.configuration').dealerId, order[2]);
  for (const [run, code] of [
    [() => { throw Error('Synthetic private title'); }, 'adapter.failed'],
    [() => ({ ...reference.dealers[2], links: [{ ...reference.dealers[2].links[0], url: 'https://example.test/' }] }), 'adapter.invalid-url'],
  ]) {
    diagnostics.clear();
    const registry = new Map(order.map((id, index) => [id, {
      run: index === 2 ? run : () => reference.dealers[index],
      methodHosts: Object.fromEntries(reference.dealers[index].links.map(link => [link.methodId, new URL(link.url).host])),
    }]));
    const model = generateSearch(input, directory, { diagnostics, registry });
    equal(model.dealers.filter((_, index) => index !== 2), reference.dealers.filter((_, index) => index !== 2));
    equal(model.dealers[2].status, 'unavailable');
    equal(model.dealers[2].links, []);
    const events = diagnostics.entries();
    equal(events.find(event => event.code === code).dealerId, order[2]);
    equal(new Set(events.map(event => event.searchId)).size, 1);
    assert(!JSON.stringify(events).includes('Synthetic private title'));
    assert(!JSON.stringify(model.dealers).includes(code));
  }
});

await test('High Grade grouped card copies both independent destinations without internal evidence', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    update('certification', 'certified');
    form.elements.priceMin.value = '49.99';
    form.elements.priceMax.value = '99.99';
    for (const name of ['CGC', 'CBCS', 'Other']) doc.querySelector(`[name="company"][value="${name}"]`).click();
    form.requestSubmit();
    const card = cardFor(doc, 'high-grade-comics');
    equal(card.querySelector('h3').textContent, 'High Grade Comics');
    assert(card.querySelector('details').textContent.includes('rounds prices outward'));
    assert(!card.innerText.includes('rounds prices outward'));
    equal(card.innerText.split('Wider price bounds').length, 2);
    assert(card.innerText.includes('Some graders omitted'));
    for (const section of card.querySelectorAll('section')) {
      const label = section.querySelector('h4').innerText;
      assert(label && section.querySelector('summary').textContent.includes(label));
      assert(section.querySelector('button').getAttribute('aria-label').includes(label));
    }
    assert(doc.body.textContent.includes('Price ≥ $49.99 USD') && doc.body.textContent.includes('Price ≤ $99.99 USD'));
    assert(card.querySelector('a').href.includes('min_price=49&max_price=100'));
    assert(card.textContent.includes('Unsupported grading companies on this method: Other.'));
    const links = [...card.querySelectorAll('a')];
    equal(links.map(a => new URL(a.href).searchParams.get('tp_grader_id')), ['2', '4']);
    const writes = [];
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { writes.push(url); } } });
    for (const button of card.querySelectorAll('button')) button.click();
    await Promise.resolve();
    equal(writes, links.map(link => link.href));
    assert(!/grader-cbcs|HGC-20|adapter\.planned|private session/.test(card.textContent));
  });
}, true, 'high-grade-comics');

const qualityComixCard = (input, data = directory) =>
  result(input, data).dealers.find(card => card.dealerId === order[3]);

await test('QualityComix planned URLs preserve fields while leaving pending unset', async () => {
  const plan = (await readText('../docs/research/BEHAVIORAL_TEST_PLAN.md')).split('### QualityComix\n')[1]
    .split('### ComicConnect')[0];
  for (const id of ['02', '05', '06', '07', '09']) {
    const fixture = fixtures.find(item => item.id === `fixture-qc-t${id}`);
    const [item] = qualityComixCard(fixture.criteria).links;
    assert(!new URL(item.url).searchParams.has('pending'));
    equal([item.applied, item.observed, item.evidenceIds], [[], [], []]);
    if (['02', '05', '06'].includes(id)) {
      const planned = new URL(plan.match(new RegExp(`\\[T${id}\\]\\(([^)]+)\\)`))[1]);
      equal(planned.searchParams.getAll('pending'), ['0']);
      planned.searchParams.delete('pending');
      equal(item.url, planned.href);
    }
  }
});

await test('QualityComix full spectrum, minimum price, paired issue fields and percent encoding', () => {
  const [item] = qualityComixCard({ title: "A + B's ⚡ & issue=2", issue: '#007',
    gradeMode: 'range', gradeMin: ' PR ', gradeMax: '010.00', priceMin: '1', priceMax: '45.25',
    includeForeign: false }).links;
  equal(item.url, 'https://www.qualitycomix.com/comics/search?title=A+%2B+B%27s+%E2%9A%A1+%26+issue%3D2&min_issue=007&max_issue=007&grading_company=&min_comic_grade_id=26&max_comic_grade_id=2&comic_pedigree_id=0&comic_title_publisher_id=&min_price=1&max_price=45.25&restored=1');
  equal(item.incomplete, ["Title: A + B's ⚡ & issue=2", 'Issue: 007', 'Grade: 0.5–10.0',
    'Minimum asking price: $1', 'Maximum asking price: $45.25']);
  assert(item.unenforced.some(note => note.includes('Raw grade intervals')));
  assert(item.unenforced.some(note => note.includes('Foreign editions may still appear')));
  assert(!item.disclosureCodes.includes('qualitycomix-equal-grade-heading'));
  assert(operationalNotes(item).some(note => note.includes('advertised asking prices in USD')));
  const [priceOnly] = qualityComixCard({ priceMin: '100' }).links;
  const params = new URL(priceOnly.url).searchParams;
  equal([params.get('min_price'), params.get('max_price'), params.get('title')], ['100', '', '']);
  equal(gradeBounds(priceOnly, qualityComixFields), [['0'], ['0']]);
});

await test('QualityComix preserves company OR and discloses broader certified fallback', () => {
  const card = qualityComixCard({ certification: 'certified', companies: ['CBCS', 'CGC', 'PGX'] });
  equal(card.companyCoverage, { requested: ['CBCS', 'CGC', 'PGX'], supported: ['CBCS', 'CGC'],
    omitted: ['PGX'], certificationEnforced: true });
  equal(card.links.map(item => item.label), ['CBCS', 'CGC']);
  for (const item of card.links) {
    equal(new URL(item.url).searchParams.getAll('grading_company'), [item.label]);
    assert(item.incomplete.includes(`Grading company: ${item.label}`));
    assert(item.unenforced.some(note => note.includes('PGX')));
    assert(item.disclosureCodes.includes('partial-companies') && item.disclosureCodes.includes('separate-grader-links'));
    assert(!item.disclosureCodes.includes('qualitycomix-certified-coverage'));
  }
  for (const companies of [[], ['PSA', 'Other']]) {
    const [item] = qualityComixCard({ certification: 'certified', companies }).links;
    equal(new URL(item.url).searchParams.getAll('grading_company'), ['Certified']);
    assert(item.incomplete.includes('Certified only, any company'));
    assert(item.disclosureCodes.includes('qualitycomix-certified-coverage'));
    equal(Boolean(item.unenforced.length), Boolean(companies.length));
    assert(!item.disclosureCodes.includes('partial-companies'));
  }
  const [raw] = qualityComixCard({ certification: 'raw' }).links;
  equal(new URL(raw.url).searchParams.getAll('grading_company'), ['Raw Books']);
  assert(raw.incomplete.includes('Raw only'));
});

await test('QualityComix declines unsupported-only searches and preserves applicable criteria', () => {
  for (const request of [{}, { issue: '12-15' }, { issue: '1,2' }, { includeForeign: false }]) {
    const card = qualityComixCard(request);
    equal(card.status, 'unavailable');
    equal(card.links, []);
    assert(!card.unenforced.some(note => note.includes('may still appear')));
  }
  const [item] = qualityComixCard({ title: 'Batman', issue: '12-15' }).links;
  const params = new URL(item.url).searchParams;
  equal([params.get('title'), params.get('min_issue'), params.get('max_issue')], ['Batman', '', '']);
  assert(item.unenforced.some(note => note.includes('single numeric issue')));
  const data = structuredClone(directory);
  data.dealers.find(item => item.id === order[3]).currency = { mode: 'unknown' };
  equal(qualityComixCard({ priceMin: '100' }, data).status, 'unavailable');
  const [titleOnly] = qualityComixCard({ title: 'Batman', priceMin: '100' }, data).links;
  equal(new URL(titleOnly.url).searchParams.get('min_price'), '');
  assert(titleOnly.unenforced.some(note => note.includes('USD')));
});

await test('QualityComix configuration failures stay isolated and diagnostics stay private', () => {
  const input = criteria({ title: 'Synthetic private title', certification: 'certified', companies: ['CGC', 'PGX'] });
  const diagnostics = createLogger({ level: 'DEBUG', sink: () => {} });
  const reference = generateSearch(input, directory, { diagnostics });
  const planned = diagnostics.entries().find(item => item.dealerId === order[3]);
  equal([planned.code, planned.context], ['adapter.planned', { linkCount: 1, omittedCompanyCount: 1 }]);
  assert(!JSON.stringify(diagnostics.entries()).includes('Synthetic private title'));
  for (const change of [
    method => { method.fixedQuery.pending.purpose = 'unrestrictedDefault'; },
    method => { method.valueMaps['grade-ids']['9.8'] = '99'; },
    method => { method.endpoint = 'https://example.test/comics/search'; },
    method => { method.bindings.find(binding => binding.parameter === 'max_issue').parameter = 'min_issue'; },
  ]) {
    const data = structuredClone(directory);
    change(data.dealers.find(item => item.id === order[3]).methods[0]);
    diagnostics.clear();
    const failed = generateSearch(input, data, { diagnostics });
    equal(failed.dealers.filter((_, index) => index !== 3), reference.dealers.filter((_, index) => index !== 3));
    equal(failed.dealers[3].links, []);
    const events = diagnostics.entries();
    equal(events.filter(item => item.code === 'adapter.configuration').map(item => item.dealerId), [order[3]]);
    equal(new Set(events.map(item => item.searchId)).size, 1);
    assert(!JSON.stringify(events).includes('Synthetic private title'));
  }
});

await test('QualityComix grouped card copies both exact Open URLs and keeps evidence private', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    update('title', 'Batman');
    update('certification', 'certified');
    update('gradeMode', 'exact');
    update('gradeMin', '9.8');
    for (const company of ['CGC', 'CBCS', 'PGX']) doc.querySelector(`[name="company"][value="${company}"]`).click();
    form.requestSubmit();
    const card = cardFor(doc, 'qualitycomix');
    equal(card.querySelector('h3').textContent, 'QualityComix');
    const links = [...card.querySelectorAll('a')];
    equal(links.map(a => new URL(a.href).searchParams.get('grading_company')), ['CGC', 'CBCS']);
    const writes = [];
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { writes.push(url); } } });
    for (const button of card.querySelectorAll('button')) button.click();
    await Promise.resolve();
    equal(writes, links.map(link => link.href));
    assert(card.textContent.includes('Sent · filtering not fully verified'));
    assert(card.textContent.includes('Include Pending is left unset'));
    assert(!/exact-98|T09|adapter\.planned|private session/.test(card.textContent));

    const output = result({ title: 'Batman' });
    const [link] = output.dealers[3].links;
    const marker = 'SYNTHETIC PRIVATE RESEARCH NOTE';
    link.evidenceIds.push(marker);
    link.research = { finding: marker };
    link.disclosureCodes.push(marker);
    const container = doc.createElement('div');
    renderResults(container, output);
    assert(!container.textContent.includes(marker));
  });
}, true, 'qualitycomix');

await test('QualityComix accepted Batman URL matches Open Search and Copy URL', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    const fixture = fixtures.find(item => item.id === 'fixture-qc-061-a');
    update('title', fixture.criteria.title);
    form.requestSubmit();
    const card = cardFor(doc, 'qualitycomix');
    const open = card.querySelector('a');
    equal(open.href, fixture.expected[0].url);
    equal(card.querySelectorAll('a').length, 1);
    let copied;
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async value => { copied = value; } } });
    card.querySelector('button').click();
    await Promise.resolve();
    equal(copied, open.href);
    assert(card.textContent.includes('Preview-only records may be outside these results.'));
    assert(!/pending[- ]sale|QC-061|2,626/i.test(card.textContent));
  });
}, true, 'qualitycomix');

const superworldCard = input => result(input).dealers.find(card => card.dealerId === order[4]);

await test('Superworld SWC-24 replay stays distinct from the current substring route', async () => {
  const research = await readText('../docs/research/dealers/superworld-comics.md');
  const history = new URL(research.match(/\[exact advanced GET URL\]\(([^)]+)\)/)[1]);
  equal(history.href, 'https://www.superworldcomics.com/book-results/?title_starts_with=batman&title_contains=&issue_numbers=66-120&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=1&min_grade_index=4&max_grade_index=5&submit=Search');
  const fixture = fixtures.find(item => item.id === 'fixture-swc-24-scope');
  const [item] = superworldCard(fixture.criteria).links;
  const live = new URL(item.url);
  equal(live.origin + live.pathname, history.origin + history.pathname);
  equal([...live.searchParams], [...history.searchParams].map(([key, value]) =>
    [key, { title_starts_with: '', title_contains: 'batman', issue_numbers: '' }[key] ?? value]));
  for (const id of ['24-scope', 'raw-range', 'cgc-max-40', 'cgc-range-99', 'pgx', 'psa-96']) {
    const related = fixtures.find(item => item.id === `fixture-swc-${id}`);
    const [link] = superworldCard(related.criteria).links;
    equal([link.applied, link.observed, link.evidenceIds], [[], [], []]);
  }
});

await test('Superworld encodes title and single issue and preserves full grade spectrum', () => {
  const [item] = superworldCard({ title: "A + B's ⚡ & issue=2", issue: '#007',
    gradeMode: 'range', gradeMin: 'PR', gradeMax: '010.00' }).links;
  equal(item.url, 'https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=A+%2B+B%27s+%E2%9A%A1+%26+issue%3D2&issue_numbers=007&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=0&min_grade_index=0.5&max_grade_index=10&submit=Search');
  equal(item.incomplete, ['Issue: 007', 'Grade: 0.5–10.0']);
  assert(item.unenforced.some(note => note.includes('Raw grade intervals')));
  assert(operationalNotes(item).some(note => note.includes('Foreign-edition coverage is unverified')));
  const [issueOnly] = superworldCard({ issue: '67' }).links;
  equal(new URL(issueOnly.url).searchParams.get('issue_numbers'), '67');
});

await test('Superworld plans separate native grader links without mapping Other to CGG', () => {
  const card = superworldCard({ title: 'Batman', issue: '67', certification: 'certified',
    companies: ['CBCS', 'CGC', 'PGX', 'PSA', 'Other'], gradeMode: 'exact', gradeMin: '9.8' });
  equal(card.companyCoverage, { requested: ['CBCS', 'CGC', 'PGX', 'PSA', 'Other'],
    supported: ['CBCS', 'CGC', 'PGX', 'PSA'], omitted: ['Other'], certificationEnforced: true });
  equal(card.links.map(link => link.label), ['CBCS', 'CGC', 'PGX', 'PSA']);
  for (const [i, link] of card.links.entries()) {
    const params = new URL(link.url).searchParams;
    equal(params.getAll('tp_grader_id'), [[ '4', '2', '5', '6' ][i]]);
    equal(['title_contains', 'issue_numbers', ...superworldFields].map(key => params.get(key)), ['Batman', '67', '9.8', '9.8']);
    assert(link.incomplete.includes(`Grading company: ${link.label}`));
    assert(link.unenforced.some(note => note.includes('Other')));
    assert(link.disclosureCodes.includes('partial-companies') && link.disclosureCodes.includes('separate-grader-links'));
    assert(!link.unenforced.some(note => note.includes('Raw comics may appear')));
  }
  for (const companies of [[], ['Other']]) {
    const noLink = superworldCard({ certification: 'certified', companies });
    equal(noLink.links, []);
    assert(noLink.unenforced.some(note => note.includes('Certified-only')));
    const [fallback] = superworldCard({ title: 'Batman', certification: 'certified', companies }).links;
    equal(new URL(fallback.url).searchParams.getAll('tp_grader_id'), ['0']);
    assert(fallback.unenforced.includes('Raw comics may appear.'));
    assert(!fallback.disclosureCodes.includes('partial-companies'));
  }
});

await test('Superworld discloses unsupported price bounds and declines unsupported-only searches', () => {
  for (const prices of [{ priceMin: '1' }, { priceMax: '200' }, { priceMin: '40', priceMax: '200' }]) {
    const card = superworldCard(prices);
    equal([card.status, card.links.length], ['unavailable', 0]);
    const [link] = superworldCard({ title: 'Batman', includeForeign: false, ...prices }).links;
    const params = new URL(link.url).searchParams;
    equal(params.get('title_contains'), 'Batman');
    assert(![...params.keys()].some(key => key.includes('price')));
    for (const [field, value] of Object.entries(prices)) {
      const boundary = field === 'priceMin' ? 'Minimum' : 'Maximum';
      assert(card.unenforced.some(note => note.includes(`${boundary} price $${value}`)));
      assert(link.unenforced.some(note => note.includes(`${boundary} price $${value}`)));
    }
    assert(link.unenforced.some(note => note.includes('Foreign-edition exclusion')));
    assert(link.unenforced.some(note => note.includes('Foreign editions may still appear')));
  }
  for (const request of [{ issue: '67,72,78' }, { issue: '66-120' }, { includeForeign: false }]) {
    equal(superworldCard(request).status, 'unavailable');
  }
});

await test('Superworld configuration isolation and structured diagnostics preserve other dealers', () => {
  const input = criteria({ title: 'Synthetic private title', certification: 'certified', companies: ['CGC', 'Other'] });
  const diagnostics = createLogger({ level: 'DEBUG', sink: () => {} });
  const reference = generateSearch(input, directory, { diagnostics });
  const planned = diagnostics.entries().find(event => event.dealerId === order[4]);
  equal([planned.code, planned.context], ['adapter.planned', { linkCount: 1, omittedCompanyCount: 1 }]);
  assert(!JSON.stringify(diagnostics.entries()).includes('Synthetic private title'));
  for (const change of [
    method => { method.endpoint = 'https://example.test/book-results/'; },
    method => { method.fixedQuery.title_starts_with.value = 'Batman'; },
    method => { method.valueMaps['grade-max']['4.0'] = '7'; },
    method => { method.valueMaps.graders.PSA = '3'; },
  ]) {
    diagnostics.clear();
    const data = structuredClone(directory);
    change(data.dealers.find(item => item.id === order[4]).methods[0]);
    const failed = generateSearch(input, data, { diagnostics });
    equal(failed.dealers.filter((_, index) => index !== 4), reference.dealers.filter((_, index) => index !== 4));
    equal(failed.dealers[4].links, []);
    const events = diagnostics.entries();
    equal(events.filter(event => event.code === 'adapter.configuration').map(event => event.dealerId), [order[4]]);
    equal(new Set(events.map(event => event.searchId)).size, 1);
    assert(!JSON.stringify(events).includes('Synthetic private title'));
  }
});

await test('Superworld fifth card copies separate exact Open URLs and excludes internal research', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    update('title', 'Batman');
    update('certification', 'certified');
    for (const company of ['CGC', 'CBCS', 'Other']) doc.querySelector(`[name="company"][value="${company}"]`).click();
    form.requestSubmit();
    const card = cardFor(doc, 'superworld-comics');
    equal(card.querySelector('h3').textContent, 'Superworld Comics');
    const links = [...card.querySelectorAll('a')];
    equal(links.map(a => new URL(a.href).searchParams.get('tp_grader_id')), ['2', '4']);
    const writes = [];
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { writes.push(url); } } });
    for (const button of card.querySelectorAll('button')) button.click();
    await Promise.resolve();
    equal(writes, links.map(link => link.href));
    assert(card.textContent.includes('titles containing'));
    assert(card.textContent.includes('Unsupported grading companies on this method: Other.'));
    assert(!/SWC-24|adapter\.planned|private session/.test(card.textContent));

    const model = result({ title: 'Batman' });
    const [link] = model.dealers[4].links;
    const marker = 'SYNTHETIC PRIVATE SUPERWORLD RESEARCH';
    link.evidenceIds.push(marker);
    link.disclosureCodes.push(marker);
    const container = doc.createElement('div');
    renderResults(container, model);
    assert(!container.textContent.includes(marker));
  });
}, true, 'superworld');

const myComicShopCard = input => result(input).dealers.find(card => card.dealerId === order[5]);
const mcsSelectors = JSON.parse(await readText('../docs/research/dealers/mycomicshop-options.json'));
const mcsBounds = ['mingr', 'maxgr'];
const mcsGrades = mcsBounds.map(field => new Map(mcsSelectors.find(item => item.field === field).options
  .filter(option => !option.disabled && /^\d/.test(option.label))
  .map(option => [normalizeGrade(option.label.split(' ')[0]), option.value])));

for (const [mode, min, max, suffix] of [
  ['min', true, false, ' or higher'], ['max', false, true, ' or lower'], ['exact', true, true, ''],
]) {
  await test(`MyComicShop documented ${mode} URLs for all shared grades`, () => {
    equal(mcsGrades.map(mapping => mapping.size), [25, 25]);
    for (const [grade] of grades) {
      const [item] = myComicShopCard({ title: 'Fixture Series', gradeMode: mode, gradeMin: grade, gradeMax: grade }).links;
      equal(new URL(item.url).searchParams.getAll('AffID'), ['85464P01']);
      equal(gradeBounds(item, mcsBounds), [[min ? mcsGrades[0].get(grade) : ''], [max ? mcsGrades[1].get(grade) : '']]);
      assert(item.incomplete.includes(`Grade: ${grade}${suffix}`));
      assert(!item.unenforced.some(note => /documented.*mappings?/i.test(note)));
    }
  });
}

await test('MyComicShop preserves full grade ranges and distinguishes title-free grade evidence', () => {
  for (const [lower, upper, expected] of [
    ['0.5', '10.0', ['5', '100']], ['8.0', '9.6', ['80', '96']], ['8.0', '8.5', ['80', '85']],
    ['9.9', '10.0', ['99', '100']], ['8.0', '9.8', ['80', '98']],
  ]) {
    const [item] = myComicShopCard({ certification: 'certified', companies: ['CGC'], gradeMode: 'range',
      gradeMin: lower, gradeMax: upper }).links;
    equal(gradeBounds(item, mcsBounds), expected.map(value => [value]));
    equal(new URL(item.url).searchParams.get('q'), '');
    equal([item.observed, item.applied, item.evidenceIds], [[], [], []]);
  }
  for (const [grade, id] of [['9.6', '96'], ['9.8', '98'], ['9.9', '99'], ['10.0', '100']]) {
    const [link] = myComicShopCard({ certification: 'certified', companies: ['CGC'],
      gradeMode: 'exact', gradeMin: grade }).links;
    const params = new URL(link.url).searchParams;
    equal([params.get('q'), params.get('mingr'), params.get('maxgr')], ['', id, id]);
    assert(link.incomplete.includes(`Grade: ${grade}`));
  }
  const [unrestricted] = myComicShopCard({ title: 'Batman' }).links;
  equal(gradeBounds(unrestricted, mcsBounds), [[''], ['']]);
  equal(new URL(unrestricted.url).searchParams.getAll('tpg'), ['']);
});

await test('MyComicShop preserves exact historical defaults and MCS-17 year distinction', async () => {
  const research = await readText('../docs/research/dealers/mycomicshop.md');
  const historicalUrls = new Map([...research.matchAll(/\[([^\]]+)\]\((https:\/\/www\.mycomicshop\.com\/search\?[^)]+)\)/g)]
    .map(([, label, url]) => [label, url]));
  for (const [id, label] of [['min-80', 'Minimum-grade GET'], ['06', 'Maximum-grade GET'], ['13', 'Minimum-price GET'], ['17-scope', 'exact combined GET URL']]) {
    const fixture = fixtures.find(item => item.id === `fixture-mcs-${id}`);
    const [link] = myComicShopCard(fixture.criteria).links;
    const original = new URL(historicalUrls.get(label));
    if (id === '17-scope') {
      equal([original.searchParams.get('minyr'), original.searchParams.get('maxyr')], ['1974', '1974']);
      original.searchParams.set('minyr', '');
      original.searchParams.set('maxyr', '');
      equal([link.applied, link.observed, link.evidenceIds], [[], [], []]);
    }
    equal(link.url, original.href + '&AffID=85464P01');
  }
  const fixture = fixtures.find(item => item.id === 'fixture-mcs-13');
  const [changed] = myComicShopCard({ ...fixture.criteria, title: 'Amazing Spider-Man' }).links;
  equal([changed.applied, changed.evidenceIds], [[], []]);
  assert(changed.incomplete.includes('Minimum advertised price: $2250'));
});

await test('MyComicShop encodes combined keywords without adding edition or year restrictions', () => {
  const [item] = myComicShopCard({ title: "A + B's ⚡ & issue=2", issue: '#007', includeForeign: false }).links;
  equal(item.url, 'https://www.mycomicshop.com/search?isadvanced=1&q=A+%2B+B%27s+%E2%9A%A1+%26+issue%3D2+007&pl=&minyr=&maxyr=&asm=&minprc=&tpg=&ss=&ssq=&mingr=&maxgr=&ped=&TVGroupID=&TVGroupID=&TVGroupID=&TVGroupID=&diamondid=&AffID=85464P01');
  const title = 'Batman &AffID=other';
  const [embedded] = myComicShopCard({ title }).links;
  const params = new URL(embedded.url).searchParams;
  equal(params.get('q'), title);
  equal(params.getAll('AffID'), ['85464P01']);
  equal(item.approximate.length, 2);
  assert(item.unenforced.some(note => note.includes('Foreign-edition exclusion')));
  assert(operationalNotes(item).some(note => note.includes('Reprints and variants')));
});

await test('MyComicShop uses the native pair and preserves individual and omitted graders', () => {
  const native = mcsSelectors.find(item => item.field === 'tpg').options;
  equal(native.filter(option => !option.disabled).map(({ label, value }) => [label, value]),
    [['Any', ''], ['CBCS, CGC', 'all'], ['CBCS', 'CBCS'], ['CGC', 'CGC']]);
  for (const [companies, value, supported, omitted] of [
    [['CGC'], 'CGC', ['CGC'], []],
    [['CBCS'], 'CBCS', ['CBCS'], []],
    [['CGC', 'CBCS'], 'all', ['CGC', 'CBCS'], []],
    [['CBCS', 'CGC', 'PSA', 'PGX', 'Other'], 'all', ['CBCS', 'CGC'], ['PSA', 'PGX', 'Other']],
    [['CBCS', 'PSA'], 'CBCS', ['CBCS'], ['PSA']],
  ]) {
    const card = myComicShopCard({ title: 'Batman', issue: '73', certification: 'certified',
      companies, gradeMode: 'exact', gradeMin: '9.6', priceMin: '41' });
    equal(card.links.length, 1);
    equal(card.companyCoverage.supported, supported);
    equal(card.companyCoverage.omitted, omitted);
    const [link] = card.links;
    const params = new URL(link.url).searchParams;
    equal(params.getAll('AffID'), ['85464P01']);
    equal(params.getAll('tpg'), [value]);
    equal([params.get('q'), params.get('mingr'), params.get('maxgr'), params.get('minprc')],
      ['Batman 73', '96', '96', '41']);
    assert(link.incomplete.includes(`Grading company: ${supported.join(' or ')}`));
    equal(link.disclosureCodes.includes('partial-companies'), omitted.length > 0);
    assert(!link.disclosureCodes.includes('separate-grader-links'));
    if (omitted.length) assert(link.unenforced.some(note => note.includes(omitted.join(', '))));
    equal([link.applied, link.observed, link.evidenceIds], [[], [], []]);
  }
  const [any] = myComicShopCard({ certification: 'certified' }).links;
  equal(new URL(any.url).searchParams.getAll('tpg'), ['all']);
  assert(any.incomplete.includes('Third-party graded: CGC or CBCS'));
  assert(operationalNotes(any).some(note => note.includes('CGC and CBCS only')));
  const [broader] = myComicShopCard({ title: 'Batman', certification: 'certified', companies: ['PSA'] }).links;
  equal(new URL(broader.url).searchParams.get('tpg'), '');
  assert(broader.unenforced.some(note => note.includes('Raw comics may appear')));
  equal(myComicShopCard({ certification: 'certified', companies: ['PSA'] }).links, []);
});

await test('MyComicShop preserves exact decimal minimum and discloses unenforced upper prices', () => {
  for (const [min, max] of [['1', null], ['41.275', null], ['45.25', '50'], ['45.25', '45.25']]) {
    const [link] = myComicShopCard({ priceMin: min, priceMax: max }).links;
    const params = new URL(link.url).searchParams;
    equal(params.get('minprc'), min);
    equal(params.get('q'), '');
    assert(![...params.keys()].some(key => key.includes('maxprc')));
    assert(link.incomplete.includes(`Minimum advertised price: $${min}`));
    equal(link.unenforced.some(note => note.includes(`Maximum price $${max}`)), Boolean(max));
    assert(operationalNotes(link).some(note => note.includes('auctions or consignment')));
  }
  const [withTitle] = myComicShopCard({ title: 'Batman', priceMax: '50' }).links;
  assert(withTitle.unenforced.some(note => note.includes('Maximum price $50')));
  assert(!withTitle.disclosureCodes.includes('mycomicshop-price-basis'));
  for (const request of [{ priceMax: '50' }, { certification: 'raw' }]) {
    const card = myComicShopCard(request);
    equal([card.status, card.links.length], ['unavailable', 0]);
    assert(!card.unenforced.some(note => note.includes('may appear')));
  }
  const [raw] = myComicShopCard({ title: 'Batman', certification: 'raw', gradeMode: 'min', gradeMin: '8.0' }).links;
  equal(new URL(raw.url).searchParams.get('tpg'), '');
  assert(raw.unenforced.includes('Certified comics may appear.'));
  assert(raw.unenforced.some(note => note.includes('Raw grade intervals')));
});

await test('MyComicShop invalid configuration is logged privately and other dealers remain intact', () => {
  const input = criteria({ title: 'Synthetic private title', certification: 'certified', companies: ['CGC', 'PGX'] });
  const diagnostics = createLogger({ level: 'DEBUG', sink: () => {} });
  const reference = generateSearch(input, directory, { diagnostics });
  const planned = diagnostics.entries().find(event => event.dealerId === order[5]);
  equal([planned.code, planned.context], ['adapter.planned', { linkCount: 1, omittedCompanyCount: 1 }]);
  for (const change of [
    method => { method.endpoint = 'https://example.test/search'; },
    method => { delete method.fixedQuery.AffID; },
    method => { method.fixedQuery.AffID.value = '85464P01&AffID=other'; },
    method => { method.fixedQuery.isadvanced.value = '0'; },
    method => { method.valueMaps.grades['9.6'] = '95'; },
    method => { method.valueMaps.graders.CGC = 'all'; },
  ]) {
    diagnostics.clear();
    const data = structuredClone(directory);
    change(data.dealers.find(item => item.id === order[5]).methods[0]);
    const failed = generateSearch(input, data, { diagnostics });
    equal(failed.dealers.slice(0, 5), reference.dealers.slice(0, 5));
    equal(failed.dealers[5].links, []);
    const events = diagnostics.entries();
    equal(events.filter(event => event.code === 'adapter.configuration').map(event => event.dealerId), [order[5]]);
    assert(!JSON.stringify(events).includes('Synthetic private title'));
  }
});

await test('MyComicShop sixth card copies the single combined Open URL and excludes internal research', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    update('title', 'Batman');
    update('certification', 'certified');
    for (const company of ['CGC', 'CBCS', 'PGX']) doc.querySelector(`[name="company"][value="${company}"]`).click();
    form.requestSubmit();
    const card = cardFor(doc, 'mycomicshop');
    equal(card.querySelector('h3').textContent, 'MyComicShop');
    const links = [...card.querySelectorAll('a')];
    const notice = 'Affiliate link: Comic Finder may earn a commission from qualifying purchases made through MyComicShop.';
    equal(doc.body.innerText.split(notice).length, 2);
    assert(links[0].closest('section').innerText.includes(notice));
    equal(new URL(links[0].href).searchParams.getAll('AffID'), ['85464P01']);
    equal(links.map(a => new URL(a.href).searchParams.get('tpg')), ['all']);
    const writes = [];
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { writes.push(url); } } });
    for (const button of card.querySelectorAll('button')) button.click();
    await Promise.resolve();
    equal(writes, links.map(link => link.href));
    assert(card.textContent.includes('Reprints and variants') && card.textContent.includes('PGX'));

    const model = result({ title: 'amazing spider-man', issue: '129', priceMin: '2250' });
    const [link] = model.dealers[5].links;
    const marker = 'SYNTHETIC PRIVATE MYCOMICSHOP RESEARCH';
    link.evidenceIds.push(marker);
    link.disclosureCodes.push(marker);
    const container = doc.createElement('div');
    renderResults(container, model);
    assert(!/SYNTHETIC PRIVATE|minimum-price|MCS-13/.test(container.textContent));
  });
}, true, 'mycomicshop');

const comicConnectCard = input => result(input).dealers.find(card => card.dealerId === order[6]);
const ccFields = ['min_grade', 'max_grade'];
const capturedComicConnectGrades = await readGradeOptions('comicconnect', ccFields);
const ccMaps = capturedComicConnectGrades.map(options => new Map(options
  .filter(option => option.grade && !option.disabled).map(option => [option.grade, option.value])));
const ccAscending = grades.map(([number]) => number).reverse();

for (const mode of ['min', 'max', 'exact']) {
  await test(`ComicConnect ${mode} planning for all shared grades`, () => {
    equal(ccMaps.map(values => values.size), [25, 25]);
    equal(capturedComicConnectGrades.map(options => options.find(option => option.default).value), ['', '']);
    for (const [index, grade] of ccAscending.entries()) {
      const input = { gradeMode: mode, gradeMin: grade, gradeMax: grade };
      const terminalNine = grade === '9.9' && mode !== 'min';
      const [link] = comicConnectCard(input).links;
      const expectedMin = mode !== 'max' ? ccMaps[0].get(grade) : '';
      const translated = mode !== 'min' && !terminalNine && grade !== '10.0';
      const expectedMax = translated ? ccMaps[1].get(ccAscending[index + 1]) :
        mode === 'max' || terminalNine ? ccMaps[1].get('10.0') : '';
      equal(gradeBounds(link, ccFields), [[expectedMin], [expectedMax]]);
      assert(!expectedMin || expectedMin !== expectedMax);
      equal([link.applied, link.observed, link.evidenceIds], [[], [], []]);
      const suffix = mode === 'min' || (mode === 'exact' && grade === '10.0') ? ' or higher' :
        mode === 'max' ? ' or lower' : '';
      equal(link.approximate, terminalNine ? [`Grade: ${grade}${suffix}`] : []);
      equal(link.incomplete.includes(`Grade: ${grade}${suffix}`), !terminalNine);
      equal(link.disclosureCodes.includes('comicconnect-grade-successor'), translated);
      equal(link.disclosureCodes.includes('comicconnect-maximum-ten'), !terminalNine && expectedMax === '10.00');
      equal(link.disclosureCodes.includes('comicconnect-exact-nine-nine'), terminalNine && mode === 'exact');
      equal(link.disclosureCodes.includes('comicconnect-maximum-nine-nine'), terminalNine && mode === 'max');
      equal(link.disclosureCodes.includes('comicconnect-high-grade-catalog'),
        !expectedMax && ['9.90', '10.00'].includes(expectedMin));
      equal(link.unenforced.some(note => note.includes('Exact grade 10.0')), mode === 'exact' && grade === '10.0');
    }
  });
}

await test('ComicConnect bounded and invalid grade ranges preserve terminal scope', () => {
  for (const [gradeMin, gradeMax, lower, upper] of [
    ['4.0', '6.0', '4.00', '6.50'], ['9.6', '9.8', '9.60', '9.90'],
    ['9.6', '9.9', '9.60', '10.00'], ['4.0', '9.9', '4.00', '10.00'], ['0.5', '9.9', '0.50', '10.00'], ['9.9', '10.0', '9.90', '10.00'], ['0.5', '10.0', '0.50', '10.00'],
    ['9.9', '9.9', '9.90', '10.00'], ['10.0', '10.0', '10.00', ''],
  ]) {
    const [item] = comicConnectCard({ gradeMode: 'range', gradeMin, gradeMax,
      certification: 'certified', companies: ['CGC'] }).links;
    equal(gradeBounds(item, ccFields), [[lower], [upper]]);
    assert(!item.disclosureCodes.includes('comicconnect-high-grade-catalog') || lower === '10.00');
    equal(item.approximate.length, gradeMax === '9.9' ? 1 : 0);
    assert(!item.unenforced.some(note => note.includes('Raw grade intervals')));
  }
  for (const request of [
    { gradeMin: '9.8', gradeMax: '4.0' }, { gradeMin: '9.95', gradeMax: '10.0' },
    { gradeMin: '0.5', gradeMax: '4.25' },
  ]) assert(normalizeCriteria({ ...request, gradeMode: 'range' }).errors);
});

await test('ComicConnect equal native URLs retain different requested grade dispositions', () => {
  const company = { certification: 'certified', companies: ['CGC'] };
  for (const [requested, inclusive, code, requestedGrade, inclusiveGrade] of [
    [{ gradeMode: 'exact', gradeMin: '9.9' }, { gradeMode: 'range', gradeMin: '9.9', gradeMax: '10.0' },
      'comicconnect-exact-nine-nine', '9.9', '9.9–10.0'],
    [{ gradeMode: 'max', gradeMax: '9.9' }, { gradeMode: 'max', gradeMax: '10.0' },
      'comicconnect-maximum-nine-nine', '9.9 or lower', '10.0 or lower'],
    [{ gradeMode: 'range', gradeMin: '9.6', gradeMax: '9.9' }, { gradeMode: 'range', gradeMin: '9.6', gradeMax: '10.0' },
      'comicconnect-maximum-nine-nine', '9.6–9.9', '9.6–10.0'],
  ]) {
    const [approximate] = comicConnectCard({ ...company, ...requested }).links;
    const [bounded] = comicConnectCard({ ...company, ...inclusive }).links;
    equal(approximate.url, bounded.url);
    equal(approximate.approximate, [`Grade: ${requestedGrade}`]);
    equal(approximate.incomplete, ['Grading company: CGC']);
    equal(bounded.approximate, []);
    equal(bounded.incomplete, [`Grade: ${inclusiveGrade}`, 'Grading company: CGC']);
    assert(approximate.disclosureCodes.includes(code));
    assert(operationalNotes(approximate).some(note => note.includes('coverage of 9.9 listings is unverified')));
    assert(!bounded.disclosureCodes.includes(code));
    assert(!operationalNotes(bounded).some(note => note.includes('outside your requested range')));
    assert(bounded.disclosureCodes.includes('comicconnect-maximum-ten'));
    for (const link of [approximate, bounded]) {
      equal([link.applied, link.observed, link.evidenceIds], [[], [], []]);
      assert(!link.disclosureCodes.includes('comicconnect-high-grade-catalog'));
    }
  }
});

await test('ComicConnect exact 9.9 remains meaningful with other unsupported criteria', () => {
  for (const [companies, submitted] of [
    [['CGC'], ['2']], [['CBCS'], ['12']], [['CGC', 'PSA', 'Other'], ['2', '19']], [['Other'], ['999']],
  ]) {
    const card = comicConnectCard({ gradeMode: 'exact', gradeMin: '9.9', certification: 'certified',
      companies, priceMin: '10', priceMax: '500', includeForeign: false });
    equal(card.links.map(link => new URL(link.url).searchParams.get('grader')), submitted);
    for (const link of card.links) {
      equal(gradeBounds(link, ccFields), [['9.90'], ['10.00']]);
      assert(link.approximate.includes('Grade: 9.9'));
      for (const expected of ['Minimum price', 'Maximum price', 'Foreign-edition exclusion']) {
        assert(link.unenforced.some(note => note.includes(expected)));
      }
      if (companies.includes('Other')) assert(link.unenforced.some(note => note.includes('Other')));
    }
  }
  const unavailable = comicConnectCard({ priceMax: '500', includeForeign: false });
  equal([unavailable.status, unavailable.links], ['unavailable', []]);
  assert(!unavailable.disclosureCodes);
});

await test('ComicConnect uses public form defaults and keeps T08 scope independent', async () => {
  const [item] = comicConnectCard({ title: "A + B's ⚡ & issue=2", issue: '#007' }).links;
  equal(item.url, 'https://www.comicconnect.com/browse/?filtertype=&title=A+%2B+B%27s+%E2%9A%A1+%26+issue%3D2&issue=007&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=&max_grade=&listing_type=&grader=999&button=&advanced_search_on=1');
  assert(item.incomplete.includes('Issue: 007'));
  const research = (await readText('../docs/research/BEHAVIORAL_TEST_PLAN.md')).split('### ComicConnect\n')[1]
    .split('### Reece’s Rare Comics')[0];
  const cases = [
    ['T01', 'fixture-cc-title-issue', { filtertype: '' }],
    ['T02', 'fixture-cc-translated-98', { filtertype: '', max_grade: '9.90' }],
  ];
  for (const [id, fixtureId, changed] of cases) {
    const url = new URL(research.match(new RegExp(`\\[${id}\\]\\((https[^)]+)\\)`))[1]);
    equal(url.searchParams.get('filtertype'), 'Comics');
    if (id === 'T02') equal([url.searchParams.get('min_grade'), url.searchParams.get('max_grade')], ['9.80', '9.80']);
    const [link] = comicConnectCard(fixtures.find(fixture => fixture.id === fixtureId).criteria).links;
    equal([...new URL(link.url).searchParams], [...url.searchParams].map(([key, value]) => [key, changed[key] ?? value]));
    equal([link.applied, link.observed, link.evidenceIds], [[], [], []]);
  }
});

await test('ComicConnect owner replay evidence stays scoped to the exact request', async () => {
  const fixture = fixtures.find(item => item.id === 'fixture-cc-owner-all');
  const [link] = comicConnectCard(fixture.criteria).links;
  equal(link.evidenceIds, [fixture.evidenceId]);
  equal(link.observed, fixture.expected[0].observed);
  equal([link.applied, link.incomplete, link.approximate], [[], [], []]);
  const report = await readText('../docs/research/dealers/comicconnect.md');
  const all = report.match(/\[CC-067A · All replay\]\((https[^)]+)\)/)[1];
  const comics = report.match(/\[CC-067B · Comics comparison\]\((https[^)]+)\)/)[1];
  equal(link.url, all);
  equal(comics, all.replace('?filtertype=&', '?filtertype=Comics&'));
  for (const changes of [
    { title: 'Batman' }, { title: '' }, { issue: '198' },
    { companies: ['CBCS'] }, { companies: ['CGC', 'PSA'] }, { certification: 'raw' },
    { gradeMin: '9.2' }, { gradeMax: '9.9' }, { includeForeign: false }, { priceMax: '100' },
  ]) {
    for (const changed of comicConnectCard({ ...fixture.criteria, ...changes }).links) {
      equal([changed.observed, changed.evidenceIds], [[], []]);
      equal(changed.disclosureCodes.includes('comicconnect-related-titles'), changes.title !== '');
    }
  }
  const data = structuredClone(directory);
  data.dealers.find(dealer => dealer.id === order[6]).evidence[fixture.evidenceId].state = 'superseded';
  const [superseded] = result(fixture.criteria, data).dealers[6].links;
  equal([superseded.observed, superseded.evidenceIds], [[], []]);
  equal(superseded.url, all);
});

await test('ComicConnect plans captured individual holders and rejects unsupported-only grading', () => {
  const card = comicConnectCard({ title: 'Batman', certification: 'certified',
    companies: ['CGC', 'CBCS', 'PGX', 'PSA', 'Other'], gradeMode: 'min', gradeMin: '4.0' });
  equal(card.links.map(link => new URL(link.url).searchParams.getAll('grader')), [['2'], ['12'], ['3'], ['19']]);
  equal(card.companyCoverage.omitted, ['Other']);
  for (const link of card.links) {
    equal(gradeBounds(link, ccFields), [['4.00'], ['']]);
    assert(link.disclosureCodes.includes('partial-companies') && link.disclosureCodes.includes('separate-grader-links'));
    assert(link.unenforced.some(note => note.includes('Other')));
  }
  for (const companies of [[], ['Other']]) {
    const noLink = comicConnectCard({ certification: 'certified', companies });
    equal(noLink.links, []);
    assert(noLink.unenforced.some(note => note.includes('Certified-only')));
    assert(!noLink.unenforced.some(note => note.includes('Raw comics may appear')));
    const [link] = comicConnectCard({ title: 'Batman', certification: 'certified', companies }).links;
    equal(new URL(link.url).searchParams.getAll('grader'), ['999']);
    assert(link.unenforced.includes('Raw comics may appear.'));
  }
  const [raw] = comicConnectCard({ certification: 'raw', gradeMode: 'min', gradeMin: '1.5' }).links;
  equal(new URL(raw.url).searchParams.get('grader'), '1');
  assert(raw.incomplete.includes('Raw only'));
  assert(raw.unenforced.some(note => note.includes('Raw grade intervals')));
});

await test('ComicConnect unsupported price and edition criteria preserve meaningful bounds', () => {
  for (const price of [{ priceMin: '1' }, { priceMax: '220' }, { priceMin: '1', priceMax: '220' }]) {
    const unavailable = comicConnectCard(price);
    equal([unavailable.status, unavailable.links], ['unavailable', []]);
    const [link] = comicConnectCard({ ...price, title: 'Batman', includeForeign: false }).links;
    assert(link.unenforced.some(note => note.includes('Foreign editions may still appear')));
    assert(![...new URL(link.url).searchParams.keys()].some(name => name.includes('price')));
    for (const [field, value] of Object.entries(price)) {
      const label = field === 'priceMin' ? 'Minimum' : 'Maximum';
      assert(unavailable.unenforced.some(note => note.includes(`${label} price $${value}`)));
      assert(link.unenforced.some(note => note.includes(`${label} price $${value}`)));
    }
  }
  for (const issue of ['1,2', '1-3']) {
    equal(comicConnectCard({ issue }).status, 'unavailable');
    const [link] = comicConnectCard({ title: 'Batman', issue }).links;
    assert(link.unenforced.some(note => note.includes('single numeric issue')));
    equal(new URL(link.url).searchParams.get('issue'), '');
  }
});

await test('ComicConnect unsafe configuration is logged privately and leaves six other dealers intact', () => {
  const input = criteria({ title: 'Synthetic private title', certification: 'certified', companies: ['CGC', 'Other'] });
  const diagnostics = createLogger({ level: 'DEBUG', sink: () => {} });
  const reference = generateSearch(input, directory, { diagnostics });
  const planned = diagnostics.entries().find(event => event.dealerId === order[6]);
  equal([planned.code, planned.context], ['adapter.planned', { linkCount: 1, omittedCompanyCount: 1 }]);
  for (const change of [
    method => { method.endpoint = 'https://example.test/browse/'; },
    method => { method.valueMaps.grades['9.9'] = '9.95'; },
    method => { method.fixedQuery.filtertype.value = 'Comics'; },
  ]) {
    diagnostics.clear();
    const data = structuredClone(directory);
    change(data.dealers.find(item => item.id === order[6]).methods[0]);
    const failed = generateSearch(input, data, { diagnostics });
    equal(failed.dealers.slice(0, 6), reference.dealers.slice(0, 6));
    equal(failed.dealers[6].links, []);
    const events = diagnostics.entries();
    equal(events.filter(event => event.code === 'adapter.configuration').map(event => event.dealerId), [order[6]]);
    assert(!JSON.stringify(events).includes('Synthetic private title'));
  }
});

await test('ComicConnect seventh card copies exact translated links and excludes internal research', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    update('title', 'Batman');
    update('certification', 'certified');
    update('gradeMode', 'exact');
    update('gradeMin', '9.8');
    for (const company of ['CGC', 'CBCS', 'Other']) doc.querySelector(`[name="company"][value="${company}"]`).click();
    form.requestSubmit();
    const card = cardFor(doc, 'comicconnect');
    equal(card.querySelector('h3').textContent, 'ComicConnect');
    const links = [...card.querySelectorAll('a')];
    equal(links.map(a => new URL(a.href).searchParams.get('grader')), ['2', '12']);
    equal(links.map(a => gradeBounds({ url: a.href }, ccFields)), [[['9.80'], ['9.90']], [['9.80'], ['9.90']]]);
    const writes = [];
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { writes.push(url); } } });
    for (const button of card.querySelectorAll('button')) button.click();
    await Promise.resolve();
    equal(writes, links.map(link => link.href));
    assert(card.textContent.includes('next shared grade') && card.textContent.includes('Other'));
    assert(card.textContent.includes('related series and reprints'));
    update('gradeMin', '9.9');
    form.requestSubmit();
    const updated = cardFor(doc, 'comicconnect');
    const terminalLinks = [...updated.querySelectorAll('a')];
    equal(terminalLinks.map(a => gradeBounds({ url: a.href }, ccFields)), [[['9.90'], ['10.00']], [['9.90'], ['10.00']]]);
    writes.length = 0;
    for (const button of updated.querySelectorAll('button')) button.click();
    await Promise.resolve();
    equal(writes, terminalLinks.map(link => link.href));
    assert(updated.textContent.includes('cannot reliably isolate 9.9'));

    const replay = fixtures.find(item => item.id === 'fixture-cc-owner-all');
    const model = result(replay.criteria);
    const [link] = model.dealers[6].links;
    const marker = 'SYNTHETIC PRIVATE COMICCONNECT RESEARCH';
    link.evidenceIds.push(marker);
    link.disclosureCodes.push(marker);
    const container = doc.createElement('div');
    renderResults(container, model);
    assert(!container.textContent.includes(marker));
    assert(container.textContent.includes('Sent · matching listings observed'));
    assert(!container.textContent.includes(replay.evidenceId));
  });
}, true, 'comicconnect');

const comicLinkCard = (input, data = directory) => result(input, data).dealers.find(card => card.dealerId === 'comiclink');
const clFields = ['Condition', 'ConditionTo'];
const clPair = { certification: 'certified', companies: ['CGC', 'CBCS'] };

const clCaptures = JSON.parse(await readText('../docs/research/dealers/comiclink-options.json'));

for (const mode of ['min', 'max', 'exact']) {
  await test(`ComicLink ${mode} verifies all shared grades against both captured selectors per channel`, () => {
    for (const capture of clCaptures) {
      equal(capture.selectors.map(selector => selector.field), clFields);
      for (const { options } of capture.selectors) {
        equal(options.length, 26);
        equal(options[0].value, '');
        assert(options.every(option => !option.default && !option.disabled && option.group === null));
      }
    }
    for (const [grade] of grades) {
      const card = comicLinkCard({ gradeMode: mode, [mode === 'max' ? 'gradeMax' : 'gradeMin']: grade });
      equal(card.links.map(link => link.methodId), ['exchange', 'auction']);
      for (const [index, link] of card.links.entries()) {
        const capture = clCaptures[index];
        equal(capture.method, link.methodId);
        equal(capture.host, new URL(link.url).origin);
        const [minimum, maximum] = capture.selectors.map(selector =>
          selector.options.find(option => option.value && Number(option.value) === Number(grade)).value);
        equal(gradeBounds(link, clFields), [[mode === 'max' ? '' : minimum], [mode === 'min' ? '' : maximum]]);
        assert(link.incomplete.some(note => note.startsWith('Grade:')));
        equal(link.unenforced.some(note => note.includes('no documented mapping')), false);
      }
    }
  });
}

await test('ComicLink preserves historical replays and keeps price evidence and defaults channel-specific', async () => {
  const report = await readText('../docs/research/dealers/comiclink.md');
  for (const [method, id] of [['exchange', 'CL-09A'], ['auction', 'CL-09B']]) {
    const fixture = fixtures.find(item => item.id === `fixture-comiclink-${method}`);
    const [exchange, auction] = comicLinkCard(fixture.criteria).links;
    const historical = report.match(new RegExp(`\\[${id}\\]\\((https[^)]+)\\)`))[1];
    const link = method === 'exchange' ? exchange : auction;
    equal(fixture.historicalObservedUrl, historical);
    equal(fixture.previousGeneratedUrl, method === 'exchange' ? historical.replace('&ExcludeSP=y', '') : historical);
    assert(link.url !== historical);
    for (const generated of [exchange, auction]) {
      equal(generated.evidenceIds, []);
      equal(generated.observed, []);
      assert(generated.incomplete.some(note => note.includes('price')));
    }
  }
  for (const prices of [{ priceMin: '1' }, { priceMax: '1.75' }, { priceMin: '1.01', priceMax: '3.50' },
    { priceMin: '10', priceMax: '10' }]) {
    const [exchange, auction] = comicLinkCard(prices).links;
    for (const link of [exchange, auction]) {
      const url = new URL(link.url);
      equal([url.searchParams.get('PRICEF'), url.searchParams.get('PRICET')], [prices.priceMin ?? '', prices.priceMax ?? '']);
      equal(link.observed, []);
      assert(link.incomplete.some(note => note.includes('price')));
    }
    assert(exchange.disclosureCodes.includes('comiclink-asking-price'));
    assert(auction.disclosureCodes.includes('comiclink-current-bid'));
  }
  for (const prices of [{ priceMin: '-1' }, { priceMin: '10', priceMax: '9' }]) {
    assert(!normalizeCriteria(prices).criteria);
  }
});

await test('ComicLink keeps direct bounds and scopes nonnumeric leakage to the Exchange evidence', () => {
  for (const [min, max, nativeMin, nativeMax] of [
    ['3.0', '5.0', '03.0', '05.0'], ['9.9', '10.0', '09.9', '10.0'], ['0.5', '10.0', '00.5', '10.0'],
    ['9.9', '9.9', '09.9', '09.9'], ['10.0', '10.0', '10.0', '10.0'],
  ]) {
    const [exchange, auction] = comicLinkCard({ ...clPair, gradeMode: 'range', gradeMin: min, gradeMax: max }).links;
    equal(gradeBounds(exchange, clFields), [[nativeMin], [nativeMax]]);
    equal(gradeBounds(auction, clFields), [[nativeMin], [nativeMax]]);
    equal(exchange.disclosureCodes.includes('comiclink-pg-leakage'), min === '9.9' && max === '10.0');
    assert(!auction.disclosureCodes.includes('comiclink-pg-leakage'));
  }
  const [exchange, auction] = comicLinkCard({ ...clPair, title: 'batman', gradeMode: 'max', gradeMax: '3.0' }).links;
  assert(exchange.disclosureCodes.includes('comiclink-ng-leakage'));
  assert(!auction.disclosureCodes.includes('comiclink-ng-leakage'));
  assert(!comicLinkCard({ ...clPair, title: 'Batman', issue: '1', gradeMode: 'max', gradeMax: '3.0' })
    .links[0].disclosureCodes.includes('comiclink-ng-leakage'));
  assert(!normalizeCriteria({ gradeMode: 'min', gradeMin: 'PG' }).criteria);
  assert(!normalizeCriteria({ gradeMode: 'range', gradeMin: '10.0', gradeMax: '9.9' }).criteria);
  assert(!normalizeCriteria({ gradeMode: 'min', gradeMin: 'NG' }).criteria);
});

await test('ComicLink preserves the exact holder pair, meaningful criteria and distinct routes', () => {
  for (const [companies, expected] of [
    [['CGC', 'CBCS'], 'CGC_CBCS'], [['CGC', 'CBCS', 'PSA'], 'CGC_CBCS'], [['CGC'], 'CGC'],
    [['CBCS'], 'CBCS'], [['CGC', 'PSA'], 'CGC'], [['CBCS', 'PGX'], 'CBCS'], [['PGX'], null], [[], 'CGC_CBCS'],
  ]) {
    const input = { certification: 'certified', companies };
    equal(comicLinkCard(input).links.length, expected ? 2 : 0);
    for (const grades of [{}, { gradeMode: 'exact', gradeMin: '9.8' },
      { gradeMode: 'min', gradeMin: '0.5' }, { gradeMode: 'max', gradeMax: '1.8' },
      { gradeMode: 'range', gradeMin: '1.5', gradeMax: '10.0' }]) {
      const card = comicLinkCard({ ...input, ...grades, title: 'Batman & Robin', issue: '#007', includeForeign: false });
      equal(card.links.map(link => link.label), ['Exchange', 'Auctions']);
      for (const link of card.links) {
        const params = new URL(link.url).searchParams;
        equal([params.get('TITLE'), params.get('ISSUE')], ['Batman & Robin', '007']);
        equal([...params].filter(([key]) => ['CGC', 'CBCS', 'CGC_CBCS'].includes(key)),
          expected ? [[expected, 'YES']] : []);
        assert(link.unenforced.some(note => note.includes('Foreign-edition')));
        equal(link.unenforced.includes('Raw comics may appear.'), !expected);
        equal(link.unenforced.some(note => note.includes('Comprehensive any-certified')), !companies.length);
      }
      equal(card.companyCoverage.omitted, companies.filter(company => !['CGC', 'CBCS'].includes(company)));
    }
  }
  equal(comicLinkCard({ certification: 'raw' }).links, []);
  equal(comicLinkCard({ issue: '1–4' }).links, []);
  for (const link of comicLinkCard({ title: 'Batman', certification: 'raw', gradeMode: 'exact', gradeMin: '5.0' }).links) {
    assert(!['CGC_CBCS', 'CGC', 'CBCS'].some(key => new URL(link.url).searchParams.has(key)));
    assert(link.unenforced.some(note => note.includes('Raw-only')));
  }
});

await test('ComicLink withholds only Exchange independent CBCS prices when both grade bounds are sent', () => {
  const range = { gradeMode: 'range', gradeMin: '3.0', gradeMax: '5.0' };
  const exact = { gradeMode: 'exact', gradeMin: '4.0' };
  const minimum = { gradeMode: 'min', gradeMin: '3.0' };
  const maximum = { gradeMode: 'max', gradeMax: '5.0' };
  for (const [companies, grade, prices, omit] of [
    [['CBCS'], range, { priceMin: '2000' }, true], [['CBCS'], range, { priceMax: '2500' }, true],
    [['CBCS'], range, { priceMin: '2000', priceMax: '2500' }, true], [['CBCS'], exact, { priceMax: '2500' }, true],
    [['CBCS', 'PSA'], range, { priceMax: '2500' }, true], [['CBCS'], {}, { priceMax: '2500' }, false],
    [['CBCS'], minimum, { priceMin: '2000' }, false], [['CBCS'], maximum, { priceMax: '2500' }, false],
    [['CGC'], range, { priceMin: '2000', priceMax: '2500' }, false],
    [['CGC', 'CBCS'], range, { priceMin: '2000', priceMax: '2500' }, false],
    [[], range, { priceMax: '2500' }, false], [['CBCS'], range, {}, false],
  ]) {
    const input = { title: 'batman', certification: 'certified', companies, ...grade, ...prices };
    const dealer = comicLinkCard(input);
    const [exchange, auction] = dealer.links;
    equal([exchange, auction].map(link =>
      linkLimitations(link, dealer, criteria(input)).includes('Price limits not applied')), [omit, false]);
    const [exParams, auParams] = [exchange, auction].map(link => new URL(link.url).searchParams);
    equal(gradeBounds(exchange, clFields), gradeBounds(auction, clFields));
    equal([exParams.get('PRICEF'), exParams.get('PRICET')], omit ? ['', ''] : [prices.priceMin ?? '', prices.priceMax ?? '']);
    equal([auParams.get('PRICEF'), auParams.get('PRICET')], [prices.priceMin ?? '', prices.priceMax ?? '']);
    equal(exchange.disclosureCodes.includes('comiclink-cbcs-bounded-price'), omit);
    equal(auction.disclosureCodes.includes('comiclink-cbcs-bounded-price'), false);
    if (omit) {
      equal(exParams.get('CBCS'), 'YES');
      equal(exParams.get('CGC_CBCS'), null);
      assert(!exchange.disclosureCodes.includes('comiclink-asking-price'));
      assert(![...exchange.incomplete, ...exchange.observed, ...exchange.applied].some(note => note.includes('price')));
      equal(exchange.unenforced.filter(note => note.includes('price')).length, Object.keys(prices).length);
    }
  }
});

await test('ComicLink scopes new advanced evidence and retains complete successful form profiles', () => {
  for (const fixture of fixtures.filter(item => item.id.startsWith('fixture-cl-n'))) {
    const { method } = fixture.expected[0];
    const link = comicLinkCard(fixture.criteria).links.find(item => item.methodId === method);
    const params = new URL(link.url).searchParams;
    for (const [key, value] of Object.entries({
      all: 'y', TITLEOPT: 'ALL', issue_year_from: '', issue_year_to: '', DESCRIPTIONOPT: 'ALL',
      CATEGORIES: '-1', WCATEGORIES: '-1', SORT: 'CATEG', _where_auctions: 'y', x: '30', y: '10',
    })) equal(params.getAll(key), [value]);
    equal(params.get('_where_forsale'), method === 'exchange' ? 'y' : null);
    equal(params.has('ExcludeSP'), false);
    const sampled = ['cl-n09', 'cl-n10', 'cl-n14', 'cl-n17', 'cl-n18'].includes(fixture.evidenceId);
    equal(link.evidenceIds, sampled ? [fixture.evidenceId] : []);
    assert(!link.observed.some(note => note.includes('price')));
    if (fixture.evidenceId === 'cl-n18') {
      assert(link.observed.includes('Grading company: CBCS'));
      assert(link.incomplete.includes('Maximum price: $500'));
    }
  }
  const [exchange, auction] = comicLinkCard({ title: 'Batman', certification: 'certified', companies: ['CGC'] }).links;
  for (const link of [exchange, auction]) {
    equal(link.observed, []);
    equal(link.evidenceIds, []);
    assert(!['CGC_CBCS', 'CBCS'].some(key => new URL(link.url).searchParams.has(key)));
  }
});

await test('ComicLink isolates unsafe or broken method configuration and keeps diagnostics private', () => {
  const input = criteria({ title: 'Synthetic private ComicLink title' });
  const reference = generateSearch(input, directory);
  for (const [index, endpoint] of [[0, 'https://www.comiclink.com/search_adv.asp'], [1, 'https://user@www.comiclink.com/search_adv.asp']]) {
    const data = structuredClone(directory);
    data.dealers.find(item => item.id === 'comiclink').methods[index].endpoint = endpoint;
    const diagnostics = createLogger({ level: 'DEBUG', sink: () => {} });
    const failed = generateSearch(input, data, { diagnostics });
    equal(failed.dealers.slice(0, 7), reference.dealers.slice(0, 7));
    equal(failed.dealers[7].links.map(link => link.methodId), [index === 0 ? 'auction' : 'exchange']);
    assert(diagnostics.entries().some(event => event.code === 'adapter.configuration' && event.dealerId === 'comiclink'));
    assert(!JSON.stringify(diagnostics.entries()).includes(input.title));
    assert(!JSON.stringify(diagnostics.entries()).includes('https://'));
  }
});

await test('ComicLink card labels, discloses and copies both native methods at desktop and mobile widths', async () => {
  for (const width of [390, 1024]) {
    await withLocalApp(width, async ({ doc, form, update, window }) => {
      update('title', 'Batman');
      update('priceMax', '800');
      form.requestSubmit();
      const card = cardFor(doc, 'comiclink');
      equal(card.querySelector('h3').textContent, 'ComicLink');
      equal([...card.querySelectorAll('section > h4:first-child')].map(heading => heading.textContent), ['Exchange', 'Auctions']);
      const links = [...card.querySelectorAll('a')];
      equal(links.map(link => new URL(link.href).hostname), ['clinkexchange.com', 'www.comiclink.com']);
      const writes = [];
      Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { writes.push(url); } } });
      for (const button of card.querySelectorAll('button')) button.click();
      await Promise.resolve();
      equal(writes, links.map(link => link.href));
      const [exchange, auction] = card.querySelectorAll('section');
      assert(exchange.textContent.includes('asking prices') && !exchange.textContent.includes('current bids'));
      assert(auction.textContent.includes('current bids') && !auction.textContent.includes('asking prices'));
      assert(auction.textContent.includes('Upcoming lots may have no current bid'));
      assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth);
      const model = result({ title: 'Batman' });
      model.dealers[7].links[0].evidenceIds.push('SYNTHETIC PRIVATE COMICLINK');
      model.dealers[7].links[0].disclosureCodes.push('SYNTHETIC PRIVATE COMICLINK');
      const container = doc.createElement('div');
      renderResults(container, model);
      assert(!container.textContent.includes('SYNTHETIC PRIVATE COMICLINK'));
    });
  }
}, true, 'comiclink');

await test('ComicLink owner replay records retain exact application URLs and criterion scope', async () => {
  const dealer = directory.dealers.find(record => record.id === 'comiclink');
  const report = await readText('../docs/research/dealers/comiclink.md');
  const acceptedCases = {
    exchange: ['01', '02', '03', '04'],
    auction: ['01', '04'],
  };
  equal(dealer.lifecycle.acceptance.status, 'passed');
  equal(dealer.lifecycle.production.status, 'notReady');
  for (const [methodId, cases] of Object.entries(acceptedCases)) {
    const method = dealer.methods.find(item => item.id === methodId);
    equal([method.status, method.acceptance.status], ['available', 'passed']);
    for (const caseId of cases) {
      const evidence = dealer.evidence[`cl-a${caseId}-${methodId}`];
      equal([evidence.kind, evidence.coverage, evidence.scope.methodId, evidence.scope.applicability],
        ['browser', 'scopedConfirmation', methodId, 'exactTestCase']);
      const { generatedUrl, gradingCompanies, ...input } = evidence.scope.inputs;
      const link = comicLinkCard({ ...input, companies: gradingCompanies }).links
        .find(item => item.methodId === methodId);
      equal(link.url, generatedUrl);
      assert(report.includes(`[Application-generated URL](${generatedUrl})`));
      equal([link.applied, link.observed, link.evidenceIds], [[], [], []]);
      if (caseId === '02') {
        const params = new URL(link.url).searchParams;
        equal([params.get('PRICEF'), params.get('PRICET')], ['', '']);
        equal(link.unenforced.filter(note => note.includes('price')), [
          'Minimum price: $2000 was omitted.',
          'Maximum price: $2500 was omitted.',
        ]);
      }
    }
  }
  equal(Object.keys(dealer.evidence).filter(id => id.startsWith('cl-a0')).sort(),
    Object.entries(acceptedCases).flatMap(([method, cases]) => cases.map(id => `cl-a${id}-${method}`)).sort());
});

if (!browser && !browserList) {
  await test('Generated directory freshness and deterministic generation', async () => {
    const { generate, run } = await import('../tools/generate-runtime-directory.mjs');
    const { mkdtemp, mkdir, readFile, rm, writeFile, unlink } = await import('node:fs/promises');
    const { tmpdir } = await import('node:os');
    const { pathToFileURL } = await import('node:url');
    const { createHash } = await import('node:crypto');
    const source = await readText('../data/dealers.json');
    const shell = await readText('../index.html');
    const generateOnce = generate(source, shell);
    equal(generate(source, shell), generateOnce);
    equal(generateOnce.directory, await readText('../data/dealers.runtime.json'));
    equal(generateOnce.shell, shell);
    const fingerprint = text => createHash('sha256').update(text).digest('hex');
    equal(runtimeDirectory.sourceFingerprint, fingerprint(source));
    equal(runtimeDirectory.generatorFingerprint, fingerprint(await readText('../tools/generate-runtime-directory.mjs')));
    run(['--check']);
    const scratch = await mkdtemp(tmpdir() + '/comic-finder-generator-');
    const root = pathToFileURL(scratch + '/');
    const save = (path, value) => writeFile(new URL(path, root), value);
    try {
      await mkdir(new URL('data/', root));
      await save('data/dealers.json', source);
      await save('index.html', shell);
      throws(() => run(['--check'], root));
      run([], root);
      run(['--check'], root);
      await save('data/dealers.json', source + '\n');
      throws(() => run(['--check'], root));
      equal(await readFile(new URL('data/dealers.runtime.json', root), 'utf8'), generateOnce.directory);
      await save('data/dealers.json', source);
      for (const changes of [
        { ...runtimeDirectory, generatorFingerprint: '0'.repeat(64) },
        { ...runtimeDirectory, runtimeSchemaVersion: 2 },
        { ...runtimeDirectory, dealers: [] },
      ]) {
        await save('data/dealers.runtime.json', JSON.stringify(changes));
        throws(() => run(['--check'], root));
      }
      await save('data/dealers.runtime.json', '{invalid');
      throws(() => run(['--check'], root));
      await unlink(new URL('data/dealers.runtime.json', root));
      throws(() => run(['--check'], root));
      run([], root);
      await save('index.html', shell.replace(/sha256-[A-Za-z0-9+/]+=+/, 'sha256-invalid'));
      throws(() => run(['--check'], root));
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }
  });

}

await test('Runtime schema rejects incompatible contract envelopes', () => {
  for (const invalid of [null, { ...runtimeDirectory, runtimeSchemaVersion: 2 },
    { ...runtimeDirectory, schemaVersion: 2 }, { ...runtimeDirectory, sourceFingerprint: 'invalid' },
    { ...runtimeDirectory, generatorFingerprint: null }]) {
    throws(() => validateRuntimeContract(invalid));
  }
});

if (!browser && !browserList) {
  await test('Runtime generator rejects invalid source and planning evidence', async () => {
    const { generate } = await import('../tools/generate-runtime-directory.mjs');
    const shell = await readText('../index.html');
    throws(() => generate('{invalid', shell));
    for (const invalidate of [
      data => { data.schemaVersion = 2; },
      data => { delete data.dealers[0].id; },
      data => { delete data.dealers.find(d => d.id === 'comiclink').methods[0].bindings; },
      data => { data.dealers.find(d => d.id === 'comiclink').evidence['cl-a01-exchange'].scope.applicability = 'unknown'; },
      data => { delete data.dealers.find(d => d.id === 'comiclink').evidence['exchange-replay'].scope.methodId; },
    ]) {
      const source = structuredClone(directory);
      invalidate(source);
      throws(() => generate(JSON.stringify(source), shell));
    }
  });
}

await test('Runtime parity extends to cross-dealer mixed filters and title-free planning', () => {
  for (const { certification, companies } of [
    { certification: 'raw' }, { certification: 'certified' },
    { certification: 'certified', companies: ['CGC'] },
    { certification: 'certified', companies: ['CBCS', 'PSA'] },
    { certification: 'certified', companies: ['CGC', 'CBCS', 'PGX'] },
  ]) {
    for (const grade of [
      { gradeMode: 'max', gradeMax: '9.9' },
      { gradeMode: 'range', gradeMin: '3.0', gradeMax: '5.0' },
      { gradeMode: 'exact', gradeMin: '10.0' },
      { gradeMode: 'min', gradeMin: '0.5' },
    ]) {
      for (const title of ['', 'Batman & Robin']) {
        generateSearch(criteria({
          title, certification, companies, ...grade,
          priceMin: '15.75', priceMax: '198.25', includeForeign: false,
        }), directory);
      }
    }
  }
}, false, 'sentinel');

const worldwideCard = (input, data = directory) => result(input, data).dealers.find(card => card.dealerId === 'worldwide-comics');
function worldwideLink(input) {
  const card = worldwideCard(input);
  equal(card.links.length, 1);
  return card.links[0];
}
const worldwideParams = input => new URL(worldwideLink(input).url).searchParams;
const worldwideFixture = fixtures.find(fixture => fixture.id === 'fixture-worldwide-combined');

await test('WWC historical replay and runtime evidence remain scoped to their original routes', async () => {
  const report = await readText('../docs/research/dealers/worldwide-comics.md');
  equal(report.match(/\[WWC-08\]\((https:[^)]+)\)/)[1], worldwideFixture.historicalReplay);
  const link = worldwideLink(worldwideFixture.criteria);
  const historical = new URL(worldwideFixture.historicalReplay);
  const advanced = new URL(link.url);
  equal(advanced.origin + advanced.pathname, historical.origin + historical.pathname);
  for (const [key, value] of historical.searchParams) {
    equal(advanced.searchParams.get(key), key === 'txtsearchParamType' ? 'ALL' : value);
  }
  equal(link.observed ?? [], []);
  equal(link.evidenceIds ?? [], []);
  const source = directory.dealers.find(dealer => dealer.id === 'worldwide-comics');
  const projected = runtimeDirectory.dealers.find(dealer => dealer.id === source.id);
  for (const id of ['advanced-numeric-minimum', 'combined-private-replay', 'title-free-100-gap']) {
    equal(projected.evidence[id].scope.inputs, source.evidence[id].scope.inputs);
    equal(projected.evidence[id].scope.methodId, source.evidence[id].scope.methodId);
    equal(projected.evidence[id].scope.applicability, source.evidence[id].scope.applicability);
  }
});

await test('WWC owner acceptance preserves exact advanced URLs and scoped dispositions', async () => {
  const id = 'worldwide-comics';
  const dealer = directory.dealers.find(record => record.id === id);
  const projected = runtimeDirectory.dealers.find(record => record.id === id);
  const method = dealer.methods.find(item => item.id === 'advanced');
  equal([dealer.lifecycle.acceptance.status, dealer.lifecycle.acceptance.date, dealer.lifecycle.production.status],
    ['passed', '2026-12-09', 'notReady']);
  equal([method.status, method.acceptance.status, method.acceptance.date], ['available', 'passed', '2026-12-09']);
  equal(projected.methods.find(item => item.id === method.id).acceptance, method.acceptance);
  const testing = await readText('../docs/TESTING.md');
  for (const caseId of ['WWC-A01', 'WWC-A02', 'WWC-A03']) {
    const key = caseId.toLowerCase();
    const record = dealer.evidence[key];
    equal([record.kind, record.coverage, record.scope.methodId, record.scope.applicability],
      ['browser', 'scopedConfirmation', 'advanced', 'exactTestCase']);
    const { generatedUrl, ...predicate } = record.scope.inputs;
    equal(projected.evidence[key].scope.inputs, predicate);
    const { gradingCompanies, ...input } = predicate;
    const link = worldwideLink({ ...input, companies: gradingCompanies });
    equal(link.url, generatedUrl);
    assert(testing.includes(`**${caseId}**\n\n\`\`\`text\n${generatedUrl}\n`));
    equal([link.applied, link.observed ?? [], link.evidenceIds ?? []], [[], [], []]);
    assert(link.disclosureCodes.includes('worldwide-for-sale'));
    if (caseId === 'WWC-A02') {
      assert(link.unenforced.includes('Grade restriction is unenforced.'));
      assert(link.disclosureCodes.includes('worldwide-raw') && link.disclosureCodes.includes('worldwide-raw-grade'));
    }
  }
});

await test('WWC title, issue zero, unsupported formats and safe encoding', () => {
  const title = "Élan & Batman's #0?cgc=NOT_CGC";
  for (const [issue, sent] of [['', ''], ['#0', '0'], ['38', '38'], ['1–4', ''], ['2A', ''], ['1,2', '']]) {
    const link = worldwideLink({ title, issue, includeForeign: false });
    const url = new URL(link.url);
    equal(url.origin + url.pathname, 'https://www.wwcomics.com/comic_search_results.asp');
    equal(url.searchParams.get('prodnameplural'), title);
    equal(url.searchParams.get('issue'), sent);
    equal(url.searchParams.has('cgc'), false);
    equal(url.searchParams.get('prodStatus'), 'For Sale');
    equal(link.unenforced.some(text => text.includes('single numeric issue')), Boolean(issue && !sent));
    assert(link.unenforced.includes('Foreign editions may still appear.'));
  }
});

await test('WWC grouped certification, raw, partial coverage and meaningful no-link', () => {
  for (const [companies, supported, omitted] of [
    [[], [], []], [['CGC'], ['CGC'], []], [['CBCS'], ['CBCS'], []],
    [['CGC', 'CBCS'], ['CGC', 'CBCS'], []], [['PSA', 'CBCS'], ['CBCS'], ['PSA']],
    [['Other', 'PGX'], [], ['Other', 'PGX']],
  ]) {
    const input = { title: 'Batman', certification: 'certified', companies };
    const card = worldwideCard(input);
    const [link] = card.links;
    equal(card.companyCoverage.supported, supported);
    equal(card.companyCoverage.omitted, omitted);
    equal(new URL(link.url).searchParams.get('cgc'), !companies.length || supported.length ? 'CGC' : null);
    equal(link.approximate.length, supported.length === 1 ? 1 : 0);
    for (const company of omitted) assert(link.unenforced.some(text => text.includes(company)));
  }
  equal(worldwideParams({ certification: 'raw' }).get('cgc'), 'NOT_CGC');
  equal(worldwideParams({ title: 'Batman' }).get('cgc'), null);
  const noLink = worldwideCard({ certification: 'certified', companies: ['PSA'], gradeMode: 'exact', gradeMin: '9.9' });
  equal(noLink.status, 'unavailable');
  equal(noLink.links, []);
  assert(noLink.unenforced.some(text => text.includes('PSA')));
  equal(worldwideCard({ gradeMode: 'exact', gradeMin: '9.9' }).status, 'unavailable');
});

const wwcOptions = await readText('../docs/research/dealers/worldwide-comics-options.tsv');
const capturedGrades = wwcOptions.match(/^advanced\tgrade\t(0\.5,[^\t]+)\t/m)[1].split(',');
const worldwideGrades = [...capturedGrades, '10.0']; // WWC-05B documented this token independently of the selector.
for (const mode of ['exact', 'min', 'max']) {
  await test(`WWC-grade-vocabulary ${mode} maps all 25 documented grades`, () => {
    equal(worldwideGrades, grades.map(([grade]) => grade).reverse());
    for (const [index, grade] of worldwideGrades.entries()) {
      const selected = mode === 'exact' ? [grade] :
        mode === 'min' ? worldwideGrades.slice(index) : worldwideGrades.slice(0, index + 1);
      const input = { certification: 'certified', companies: ['CGC'], gradeMode: mode,
        [mode === 'max' ? 'gradeMax' : 'gradeMin']: grade };
      equal(worldwideParams(input).get('grade'), selected.join(','));
    }
  });
}

await test('WWC grade ranges, raw overlap omission and nonnumeric validation', () => {
  for (const [gradeMin, gradeMax, sent] of [['6.0', '7.0', '6.0,6.5,7.0'], ['9.9', '10.0', '9.9,10.0'], ['4.5', '4.5', '4.5']]) {
    equal(worldwideParams({ certification: 'certified', gradeMode: 'range', gradeMin, gradeMax }).get('grade'), sent);
  }
  equal(worldwideParams({ certification: 'certified' }).get('grade'), '');
  for (const certification of ['raw', 'any']) {
    const link = worldwideLink({ title: 'Batman', certification, gradeMode: 'range', gradeMin: 'VF', gradeMax: 'VF/NM' });
    equal(new URL(link.url).searchParams.get('grade'), '');
    assert(link.unenforced.includes('Grade restriction is unenforced.'));
    assert(link.disclosureCodes.includes('worldwide-raw-grade'));
  }
  for (const gradeMin of ['Ungraded', 'Incomplete', 'Coverless', '9.95']) {
    assert(normalizeCriteria({ title: 'Batman', gradeMode: 'exact', gradeMin }).errors.gradeMin);
  }
});

await test('WWC price profiles retain decimals and incomplete verification', () => {
  for (const [priceMin, priceMax] of [['', ''], ['900', ''], ['', '900'], ['900', '900'], ['99.005', '900.50']]) {
    const link = worldwideLink({ title: 'Batman', priceMin, priceMax });
    const params = new URL(link.url).searchParams;
    equal([params.get('txtPriceStart'), params.get('txtPriceEnd')], [priceMin, priceMax]);
    equal(link.incomplete.filter(text => text.includes('asking price')).length, Number(Boolean(priceMin)) + Number(Boolean(priceMax)));
    equal(link.disclosureCodes.includes('worldwide-price-scope'), Boolean(priceMin || priceMax));
  }
  for (const input of [{ priceMin: 'bad' }, { priceMax: '-1' }, { priceMin: '2', priceMax: '1' }]) {
    assert(normalizeCriteria({ title: 'Batman', ...input }).errors);
  }
  equal(worldwideParams({ priceMax: '1' }).get('txtPriceEnd'), '1');
});

await test('WWC app Open and Copy agree and keep synthetic research private', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    const writes = [];
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { writes.push(url); } } });
    for (const input of [
      worldwideFixture.criteria,
      { title: 'Batman', certification: 'raw', gradeMode: 'range', gradeMin: '8.0', gradeMax: '9.0' },
      { certification: 'certified', companies: ['CGC', 'CBCS'], gradeMode: 'exact', gradeMin: '9.9' },
    ]) {
      form.reset();
      await Promise.resolve();
      const { companies = [], ...fields } = input;
      for (const [field, value] of Object.entries(fields)) update(field, value);
      for (const company of companies) form.querySelector(`[name="company"][value="${company}"]`).click();
      form.requestSubmit();
      const card = cardFor(doc, 'worldwide-comics');
      equal(card.querySelector('h3').textContent, 'Worldwide Comics');
      card.querySelector('button').click();
      await Promise.resolve();
      equal(writes.pop(), card.querySelector('a').href);
      equal(card.querySelector('a').href, worldwideLink(input).url);
      assert(card.textContent.includes('For Sale') && card.textContent.includes('visitor verification'));
      if (input.certification === 'raw') assert(card.textContent.includes('traditionally graded raw comics'));
    }
    form.reset();
    await Promise.resolve();
    update('certification', 'certified');
    form.querySelector('[name="company"][value="PSA"]').click();
    update('gradeMode', 'exact');
    update('gradeMin', '9.9');
    form.requestSubmit();
    const unavailable = cardFor(doc, 'worldwide-comics');
    assert(unavailable.textContent.includes('PSA'));
    assert(!unavailable.querySelector('a, button'));
    assert(!unavailable.textContent.includes('For Sale'));
    const data = structuredClone(directory);
    const dealer = data.dealers.find(item => item.id === 'worldwide-comics');
    dealer.notes = 'SYNTHETIC PRIVATE WORLDWIDE RESEARCH';
    dealer.evidence['advanced-form'].finding = dealer.notes;
    const model = result({ title: 'Batman' }, data);
    const [link] = model.dealers.find(item => item.dealerId === dealer.id).links;
    link.evidenceIds = [dealer.notes];
    link.disclosureCodes.push(dealer.notes);
    const container = doc.createElement('div');
    renderResults(container, model);
    assert(!container.textContent.includes(dealer.notes));
  });
}, true, 'worldwide-comics');

const heritageCard = (input, data) => result(input, data).dealers.find(card => card.dealerId === 'heritage-auctions');
const heritageLink = input => heritageCard(input).links[0];
const heritageParams = input => new URL(heritageLink(input).url).searchParams;
const heritageFixture = fixtures.find(item => item.id === 'fixture-heritage-ha07');

await test('HA exact replay matches the research URL', async () => {
  const report = await readText('../docs/research/dealers/heritage-auctions.md');
  equal(report.match(/\[HA-06D\]\((https:[^)]+)\)/)[1], heritageFixture.expected[0].url);
  equal(heritageLink(heritageFixture.criteria).evidenceIds, ['private-replay']);
  equal(heritageLink({ ...heritageFixture.criteria, title: 'Batman' }).evidenceIds, []);
});

await test('HA title scope, encoding and holder coverage', () => {
  const params = heritageParams({ title: 'Batman & Robin', issue: '#181?term=other' });
  equal([...params], [
    ['term', 'Batman & Robin #181?term=other'], ['si', '1'], ['live_state', '5318'],
    ['dept', '1938'], ['dept_child', '4385'], ['mode', 'live'], ['page', '48~1'], ['ic', 'KeywordSearch-A-071316'],
  ]);
  assert(heritageLink({ title: 'Batman', issue: '181' }).url.includes('term=Batman+%23181'));
  equal(heritageParams({ title: 'Batman' }).get('term'), 'Batman');
  equal(heritageCard({ issue: '181' }).status, 'unavailable');
  equal(heritageParams({ issue: '181', priceMax: '1000' }).get('term'), null);
  equal(heritageParams({ certification: 'certified', companies: ['CGC'] }).get('service'), '1840');
  equal(heritageParams({ certification: 'raw' }).get('service'), '4156');
  for (const company of ['PGX', 'Other']) {
    const independent = { certification: 'certified', companies: [company] };
    equal(heritageCard(independent).status, 'unavailable');
    equal(heritageParams({ ...independent, title: 'Batman' }).get('service'), null);
    const mixed = { certification: 'certified', companies: ['CGC', company] };
    equal(heritageParams(mixed).get('service'), '1840');
    assert(heritageLink(mixed).unenforced.some(message => message.includes(company)));
  }
  assert(heritageLink({ title: 'Batman', certification: 'certified', companies: ['PGX'] })
    .unenforced.some(message => message.includes('Raw comics')));
  assert(!heritageLink({ title: 'Batman' }).unenforced.some(message => message.includes('Foreign editions')));
});

await test('HA documented grade tokens across all modes', () => {
  const tokens = [100, 99, 98, 96, 94, 92, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 20, 18, 15, 10, 5];
  for (const [index, [grade]] of grades.entries()) {
    const native = tokens[index];
    for (const [mode, bounds, expected] of [
      ['exact', { gradeMin: grade }, `~~${native}t${native}`],
      ['min', { gradeMin: grade }, `~~${native}t100`],
      ['max', { gradeMax: grade }, `~~t${native}`],
    ]) {
      const input = { certification: 'certified', companies: ['CGC'], gradeMode: mode, ...bounds };
      equal(heritageParams(input).get('comic_grade'), expected);
    }
  }
  const range = { certification: 'certified', companies: ['CGC'], gradeMode: 'range', gradeMin: '5.5', gradeMax: '6.5' };
  equal(heritageParams(range).get('comic_grade'), '~~55t65');
  equal(heritageParams({ ...range, gradeMax: '9.8' }).get('comic_grade'), '~~55t98');
  equal(heritageParams({ title: 'Batman' }).get('comic_grade'), null);
  equal(heritageParams({ gradeMode: 'exact', gradeMin: '0.5' }).get('comic_grade'), '~~5t5');
  equal(heritageLink({ gradeMode: 'exact', gradeMin: '10.0' }).observed, []);
  equal(heritageParams({ gradeMode: 'exact', gradeMin: '9.9' }).get('comic_grade'), '~~99t99');
});

await test('HA current bid bounds and precision', () => {
  for (const [priceMin, priceMax, expected] of [
    ['', '1000', '~~t1000'], ['1000', '', '~~1000t'], ['1650', '1850', '~~1650t1850'],
    ['1850', '1850', '~~1850t1850'], ['', '1', '~~t1'], ['1', '', '~~1t'], ['1', '100', '~~1t100'],
    ['1', '1', '~~1t1'], ['', '', null], ['100.50', '', null], ['', '100.50', null], ['100.25', '200.75', null],
    ['100.50', '100.50', null], ['', '1.50', null], ['100.000000000000000001', '200', null],
  ]) {
    const input = { title: 'batman', priceMin, priceMax };
    equal(heritageParams(input).get('curr_bid'), expected);
    equal(heritageLink(input).disclosureCodes.includes('heritage-current-bid'), expected !== null);
  }
  assert(heritageLink({ title: 'batman', priceMax: '129.99' }).unenforced.some(message => message.includes('positive whole-dollar')));
  equal(heritageCard({ priceMin: '129.99' }).status, 'unavailable');
  for (const input of [{ priceMax: '1.01' }, { priceMin: '1.01' }, { priceMin: '100.50', priceMax: '100.50' }, { priceMax: '1.50' }]) {
    equal(heritageCard(input).status, 'unavailable');
  }
  equal(heritageParams({ priceMin: '1' }).get('curr_bid'), '~~1t');
  for (const input of [{ priceMax: '-1' }, { priceMin: '1850', priceMax: '1650' }]) {
    assert(normalizeCriteria({ title: 'batman', ...input }).errors.priceMax);
  }
});


await test('HA supported grading services combine in native order', () => {
  for (const [companies, token] of [
    [['CGC'], '1840'], [['CBCS'], '1819'], [['PSA'], '3556'], [['PSA', 'CBCS'], '1819~3556'],
    [['PSA', 'CGC'], '1840~3556'], [['CGC', 'CBCS'], '1819~1840'],
    [['PSA', 'CGC', 'CBCS'], '1819~1840~3556'], [['Other', 'CBCS', 'PGX', 'PSA'], '1819~3556'],
  ]) {
    const input = { certification: 'certified', companies };
    equal(heritageParams(input).get('service'), token);
    equal(heritageParams({ ...input, title: 'Batman' }).get('si'), '1');
    equal(heritageParams({ ...input, title: 'Batman' }).get('service'), token);
    equal(heritageLink(input).evidenceIds, token === '1819~3556' ? ['service-or'] : []);
  }
  const any = { certification: 'certified' };
  equal(heritageParams(any).get('service'), '1819~1840~3556');
  assert(operationalNotes(heritageLink(any)).some(message => message.includes('CGC, CBCS and PSA')));
  equal(heritageLink(any).observed, []);
  const partial = heritageLink({ certification: 'certified', companies: ['Other', 'CBCS', 'PGX', 'PSA'] });
  equal(partial.unenforced, ['Unsupported grading companies: Other, PGX.']);
  const integrated = heritageLink({ title: 'batman', certification: 'certified', companies: ['PSA', 'CBCS'],
    gradeMode: 'range', gradeMin: '9.2', gradeMax: '9.8', priceMax: '1850' });
  equal(integrated.url, 'https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&curr_bid=%7E%7Et1850&dept=1938&dept_child=4385&comic_grade=%7E%7E92t98&service=1819%7E3556&mode=live&page=48%7E1&ic=KeywordSearch-A-071316');
  equal(integrated.observed, []);
});

await test('HA new exact scopes match owner URLs without broad attribution', async () => {
  const report = await readText('../docs/research/dealers/heritage-auctions.md');
  for (const [id, evidenceId, label] of [
    ['fixture-heritage-ha09', 'high-grade-range', 'HA-09'],
    ['fixture-heritage-ha11', 'service-or', 'HA-11'],
  ]) {
    const fixture = fixtures.find(item => item.id === id);
    const captured = report.split(`[${label}](`)[1].split(')')[0];
    equal(fixture.expected[0].url, captured);
    equal(heritageLink(fixture.criteria).evidenceIds, [evidenceId]);
    equal(heritageLink({ ...fixture.criteria, priceMin: '1' }).evidenceIds, []);
  }
});

await test('HA owner acceptance preserves exact scopes and lifecycle', async () => {
  const source = directory.dealers.find(item => item.id === 'heritage-auctions');
  const method = source.methods.find(item => item.id === 'current-auctions');
  equal([source.lifecycle.implementation.status, source.lifecycle.acceptance.status, source.lifecycle.production.status],
    ['implemented', 'passed', 'notReady']);
  equal([method.status, method.acceptance.status, method.acceptance.date], ['available', 'passed', '2026-12-10']);
  const research = await readText('../docs/research/dealers/heritage-auctions.md');
  for (const [label, evidenceId, coverage] of [
    ['HA-A01', 'owner-integrated-empty', 'inconclusive'], ['HA-A02', 'owner-integrated-sample', 'sample'],
  ]) {
    const fixture = fixtures.find(item => item.evidenceId === evidenceId);
    const link = heritageLink(fixture.criteria);
    equal(link.url, research.split(`[${label}](`)[1].split(')')[0]);
    equal(link.evidenceIds, [evidenceId]);
    equal(source.evidence[evidenceId].coverage, coverage);
    if (coverage === 'inconclusive') equal(link.observed, []);
    const changed = heritageLink({ ...fixture.criteria, priceMax: '1851' });
    equal(changed.evidenceIds, []);
    equal(changed.observed, []);
  }
});

await test('HA Open and Copy agree and keep synthetic research private', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    const { companies, ...fields } = heritageFixture.criteria;
    for (const [field, value] of Object.entries(fields)) update(field, value);
    for (const company of companies) form.querySelector(`[name="company"][value="${company}"]`).click();
    form.requestSubmit();
    const card = cardFor(doc, 'heritage-auctions');
    equal(card.querySelector('h3').textContent, 'Heritage Auctions');
    let copied;
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { copied = url; } } });
    card.querySelector('button').click();
    await Promise.resolve();
    equal(copied, card.querySelector('a').href);
    equal(copied, heritageFixture.expected[0].url);
    assert(card.textContent.includes('current bids') && card.textContent.includes('premiums'));
    assert(card.textContent.includes('matching listings observed'));
    form.reset();
    await Promise.resolve();
    const raw = fixtures.find(item => item.id === 'fixture-heritage-raw');
    const { includeForeign, ...rawFields } = raw.criteria;
    for (const [field, value] of Object.entries(rawFields)) update(field, value);
    form.elements.foreign.checked = includeForeign;
    form.requestSubmit();
    const rawCard = cardFor(doc, 'heritage-auctions');
    equal(rawCard.querySelector('a').href, raw.expected[0].url);
    assert(rawCard.textContent.includes('average grade'));
    assert(rawCard.textContent.includes('Foreign editions may still appear'));
    form.reset();
    await Promise.resolve();
    update('certification', 'certified');
    form.querySelector('[name="company"][value="PSA"]').click();
    form.querySelector('[name="company"][value="CBCS"]').click();
    form.requestSubmit();
    const orCard = cardFor(doc, 'heritage-auctions');
    const orFixture = fixtures.find(item => item.id === 'fixture-heritage-ha11');
    orCard.querySelector('button').click();
    await Promise.resolve();
    equal(copied, orCard.querySelector('a').href);
    equal(copied, orFixture.expected[0].url);
    assert(orCard.textContent.includes('matching listings observed'));
    update('gradeMode', 'range');
    update('gradeMin', '3.0');
    update('gradeMax', '9.8');
    update('priceMax', '1850');
    form.requestSubmit();
    const integratedCard = cardFor(doc, 'heritage-auctions');
    const integratedFixture = fixtures.find(item => item.id === 'fixture-heritage-a02');
    integratedCard.querySelector('button').click();
    await Promise.resolve();
    equal(copied, integratedCard.querySelector('a').href);
    equal(copied, integratedFixture.expected[0].url);
    assert(integratedCard.textContent.includes('Grades 3.0 and 9.8 within the requested range'));
    assert(integratedCard.textContent.includes('Maximum current bid: $1850'));
    const data = structuredClone(directory);
    const dealer = data.dealers.find(item => item.id === 'heritage-auctions');
    const marker = 'SYNTHETIC PRIVATE HERITAGE RESEARCH';
    dealer.notes = marker;
    dealer.evidence['private-replay'].finding = marker;
    const model = result(heritageFixture.criteria, data);
    const link = model.dealers.find(card => card.dealerId === 'heritage-auctions').links[0];
    link.evidenceIds.push(marker);
    link.disclosureCodes.push(marker);
    const container = doc.createElement('div');
    renderResults(container, model);
    assert(!container.textContent.includes(marker));
    const invalid = result({ issue: '181' });
    renderResults(container, invalid);
    const unavailable = cardFor(container, 'heritage-auctions');
    assert(!unavailable.querySelector('a, button'));
    assert(!unavailable.textContent.includes('Featured content'));
  });
}, true, 'heritage-auctions');

await test('HA rejects an unsafe route and preserves the other dealer cards', () => {
  const data = structuredClone(directory);
  const method = data.dealers.find(dealer => dealer.id === 'heritage-auctions').methods[0];
  const input = { title: 'Batman' };
  for (const endpoint of ['https://comics.ha.com.evil.invalid/c/search/results.zx',
    'https://user@comics.ha.com/c/search/results.zx', 'https://comics.ha.com/c/search/results.zx?mode=archive']) {
    method.endpoint = endpoint;
    const model = result(input, data);
    equal(model.dealers.find(card => card.dealerId === 'heritage-auctions').status, 'unavailable');
    equal(model.dealers.filter(card => card.dealerId !== 'heritage-auctions'),
      result(input).dealers.filter(card => card.dealerId !== 'heritage-auctions'));
  }
});

const hipCard = (input, data) => result(input, data).dealers.find(card => card.dealerId === 'hipcomic');
const hipLink = input => hipCard(input).links[0];
const hipParams = input => new URL(hipLink(input).url).searchParams;
const hipFixture = fixtures.find(item => item.id === 'fixture-hipcomic-hc08');

await test('HC exact historic replay and scoped matching evidence', async () => {
  const report = await readText('../docs/research/dealers/hipcomic.md');
  assert(report.includes(hipFixture.expected[0].url));
  equal(hipLink(hipFixture.criteria).evidenceIds, ['owner-private-replay']);
  for (const change of [{ priceMax: '105' }, { title: 'batman' }, { companies: ['CBCS'] }, { issue: '181' }]) {
    equal(hipLink({ ...hipFixture.criteria, ...change }).evidenceIds, []);
  }
  const high = { certification: 'certified', companies: ['CGC'], gradeMode: 'exact', gradeMin: '9.9' };
  equal(hipLink(high).evidenceIds, ['owner-title-free']);
  equal(hipLink({ ...high, gradeMode: 'min' }).evidenceIds, []);
});

await test('HC keyword encoding and marketplace defaults', () => {
  const unquoted = hipLink({ title: 'Batman', issue: '181' });
  equal(unquoted.url, 'https://www.hipcomic.com/search?keywords=Batman+%23181');
  assert(unquoted.approximate.includes('Issue: 181'));
  const literal = hipLink({ title: '"Batman #181"', includeForeign: false });
  equal(literal.url, 'https://www.hipcomic.com/search?keywords=%22Batman+%23181%22');
  assert(literal.unenforced.includes('Foreign editions may still appear.'));
  equal(hipParams({ title: 'Batman & Robin', issue: '#181&listing_type=auction' }).get('keywords'),
    'Batman & Robin #181&listing_type=auction');
  equal([...hipParams({ title: 'Batman & Robin', issue: '#181&listing_type=auction' }).keys()], ['keywords']);
  equal(hipCard({ issue: '181' }).status, 'unavailable');
  equal(hipParams({ issue: '181', gradeMode: 'exact', gradeMin: '9.9' }).get('keywords'), null);
  equal(hipCard({ includeForeign: false }).status, 'unavailable');
});

await test('HC native company OR and independent company fallbacks', () => {
  for (const [company, token] of [['CGC', 'cgc'], ['CBCS', 'cbcs'], ['PSA', 'psa'], ['PGX', 'pgx']]) {
    equal(hipParams({ certification: 'certified', companies: [company] }).get('details_certification'), token);
  }
  const combined = hipLink({ title: 'Batman', certification: 'certified', companies: ['CBCS', 'CGC'] });
  equal(combined.url, 'https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&details_certification=cbcs');
  equal(combined.evidenceIds, ['owner-company-or', 'acceptance-company-or']);
  equal(combined.observed, ['Grading companies: CGC or CBCS']);
  const mixed = hipCard({ title: 'Batman', certification: 'certified',
    companies: ['Other', 'CBCS', 'PSA', 'CGC', 'PGX'], gradeMode: 'exact', gradeMin: '9.8', priceMax: '100' });
  equal(mixed.links.map(link => link.companies), [['CGC', 'CBCS'], ['PSA'], ['PGX']]);
  for (const link of mixed.links) {
    const params = new URL(link.url).searchParams;
    equal(params.get('details_grade'), '9-8-nm-mt');
    equal(params.get('listing_type'), 'product');
    equal(params.get('price_max'), '100');
    assert(link.unenforced.some(message => message.includes('Other')));
    assert(link.disclosureCodes.includes('separate-grader-links'));
  }
  const raw = { certification: 'raw', gradeMode: 'exact', gradeMin: '9.8' };
  equal(hipParams(raw).get('details_certification'), 'uncertified');
  assert(hipLink(raw).disclosureCodes.includes('hipcomic-raw-grade'));
  for (const companies of [[], ['Other']]) {
    equal(hipCard({ certification: 'certified', companies }).status, 'unavailable');
    const broader = hipLink({ title: 'Batman', certification: 'certified', companies });
    equal(new URL(broader.url).searchParams.get('details_certification'), null);
    assert(broader.unenforced.some(message => message.includes('Raw comics')));
  }
});

await test('HC captured grades in exact minimum and maximum modes', async () => {
  const report = await readText('../docs/research/dealers/hipcomic.md');
  const table = report.split('### Captured marketplace grade facets')[1].split('This is the visible')[0];
  const captured = Object.fromEntries([...table.matchAll(/\| (\d+\.\d+) [^|]+ \| `([a-z0-9-]+)`/g)]
    .map(([, number, slug]) => [number, slug]));
  for (const [id, grade] of [['fixture-hipcomic-a01-10', '10.0'], ['fixture-hipcomic-a01-15', '1.5']]) {
    const fixture = fixtures.find(item => item.id === id);
    captured[grade] = new URL(fixture.expected[0].url).searchParams.get('details_grade');
  }
  equal(Object.keys(captured).length, 25);
  equal(grades.map(([grade]) => grade).filter(grade => !captured[grade]), []);
  const scale = grades.map(([grade]) => grade);
  for (const [index, grade] of scale.entries()) {
    for (const [gradeMode, bounds, requested] of [
      ['exact', { gradeMin: grade }, [grade]], ['min', { gradeMin: grade }, scale.slice(0, index + 1)],
      ['max', { gradeMax: grade }, scale.slice(index)],
    ]) {
      const link = hipLink({ certification: 'certified', companies: ['CGC'], gradeMode, ...bounds });
      const selected = requested.map(value => captured[value]);
      equal(new URL(link.url).searchParams.get('details_grade'), selected.join(','));
      if (selected.length > 1) assert(link.url.includes(selected.join(',')));
      equal(link.unenforced, []);
    }
  }
  equal(hipParams({ gradeMode: 'exact', gradeMin: '10.0' }).get('details_grade'), '10-gem-mt');
  equal(hipParams({ gradeMode: 'exact', gradeMin: '1.5' }).get('details_grade'), '1-5-fr-gd');
  equal(hipParams({ gradeMode: 'range', gradeMin: '1.0', gradeMax: '2.0' }).get('details_grade'),
    '2-0-gd,1-8-gd,1-5-fr-gd,1-0-fr');
  equal(hipParams({ gradeMode: 'range', gradeMin: '9.8', gradeMax: '10.0' }).get('details_grade'),
    '10-gem-mt,9-9-mt,9-8-nm-mt');
});

await test('HC requested USD asking-price bounds use the fixed format only', () => {
  for (const [priceMin, priceMax, minimum, maximum] of [
    ['100', '', '100', null], ['', '100', '0', '100'], ['100', '100', '100', '100'],
    ['75', '100', '75', '100'], ['75.01', '100.25', '75.01', '100.25'], ['', '1', '0', '1'],
  ]) {
    const input = { priceMin, priceMax };
    const link = hipLink(input);
    const params = new URL(link.url).searchParams;
    equal(params.get('listing_type'), 'product');
    equal(params.get('price_min'), minimum);
    equal(params.get('price_max'), maximum);
    assert(operationalNotes(link).some(message => message.includes('Verify listing currency')));
  }
  const data = structuredClone(directory);
  data.dealers.find(dealer => dealer.id === 'hipcomic').currency = { mode: 'fixed', code: 'CAD' };
  const input = { title: 'Batman', priceMax: '100' };
  const [link] = hipCard(input, data).links;
  equal(link.url, 'https://www.hipcomic.com/search?keywords=Batman');
  assert(link.unenforced.some(message => message.includes('compatible USD')));
  equal(hipCard({ priceMax: '100' }, data).status, 'unavailable');
  assert(normalizeCriteria({ priceMin: '100', priceMax: '75' }).errors.priceMax);
});

await test('HC owner acceptance preserves exact scopes and lifecycle', async () => {
  const dealer = directory.dealers.find(item => item.id === 'hipcomic');
  const method = dealer.methods.find(item => item.id === 'marketplace-search');
  equal([dealer.lifecycle.implementation.status, dealer.lifecycle.acceptance.status, dealer.lifecycle.production.status],
    ['implemented', 'passed', 'notReady']);
  equal([method.status, method.acceptance.status, method.acceptance.date], ['available', 'passed', '2026-12-10']);
  const report = (await readText('../docs/research/dealers/hipcomic.md')).split('## #075 scoped owner acceptance')[1];
  for (const [suffix, evidenceId] of [
    ['a01-10', 'acceptance-grade-10'], ['a01-15', 'acceptance-grade-15'], ['a02', 'acceptance-company-or'],
  ]) {
    const fixture = fixtures.find(item => item.id === `fixture-hipcomic-${suffix}`);
    const link = hipLink(fixture.criteria);
    equal(link.url, fixture.expected[0].url);
    assert(report.includes(link.url));
    assert(link.evidenceIds.includes(evidenceId));
    if (suffix !== 'a02') equal(link.observed, []);
    const changed = hipLink({ ...fixture.criteria, priceMax: '100' });
    assert(!changed.evidenceIds.includes(evidenceId));
    equal(changed.observed, []);
  }
});

await test('HC Open and Copy match the exact price route and isolate research notes', async () => {
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    const { companies, ...fields } = hipFixture.criteria;
    for (const [field, value] of Object.entries(fields)) update(field, value);
    for (const company of companies) form.querySelector(`[name="company"][value="${company}"]`).click();
    form.requestSubmit();
    const card = cardFor(doc, 'hipcomic');
    equal(card.querySelector('h3').textContent, 'HipComic');
    let copied;
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { copied = url; } } });
    card.querySelector('button').click();
    await Promise.resolve();
    equal(copied, card.querySelector('a').href);
    equal(copied, hipFixture.expected[0].url);
    assert(card.textContent.includes('Verify listing currency'));
    form.reset();
    await Promise.resolve();
    update('title', 'Batman');
    update('certification', 'certified');
    form.querySelector('[name="company"][value="CGC"]').click();
    form.querySelector('[name="company"][value="CBCS"]').click();
    form.requestSubmit();
    const combinedCard = cardFor(doc, 'hipcomic');
    const combinedFixture = fixtures.find(item => item.id === 'fixture-hipcomic-a02');
    combinedCard.querySelector('button').click();
    await Promise.resolve();
    equal(copied, combinedCard.querySelector('a').href);
    equal(copied, combinedFixture.expected[0].url);
    assert(combinedCard.textContent.includes('matching listings observed'));
    const data = structuredClone(directory);
    const dealer = data.dealers.find(item => item.id === 'hipcomic');
    const marker = 'SYNTHETIC INTERNAL HIPCOMIC RESEARCH';
    dealer.notes = marker;
    dealer.evidence['owner-private-replay'].finding = marker;
    const model = result(hipFixture.criteria, data);
    model.dealers.find(card => card.dealerId === 'hipcomic').links[0].disclosureCodes.push(marker);
    model.dealers.find(card => card.dealerId === 'hipcomic').links[0].evidenceIds.push(marker);
    const container = doc.createElement('div');
    renderResults(container, model);
    assert(!container.textContent.includes(marker));
  });
}, true, 'hipcomic');

await test('HC unsafe configuration leaves other dealers independent', () => {
  const input = { title: 'Batman' };
  const baseline = result(input);
  for (const endpoint of ['https://www.hipcomic.com.evil.invalid/search', 'https://user@www.hipcomic.com/search',
    'https://www.hipcomic.com/search?listing_type=auction']) {
    const data = structuredClone(directory);
    data.dealers.find(item => item.id === 'hipcomic').methods[0].endpoint = endpoint;
    const model = result(input, data);
    equal(model.dealers.find(card => card.dealerId === 'hipcomic').status, 'unavailable');
    equal(model.dealers.filter(card => card.dealerId !== 'hipcomic'),
      baseline.dealers.filter(card => card.dealerId !== 'hipcomic'));
  }
});

const wtcCard = (input, data) => result(input, data).dealers.find(card => card.dealerId === 'wtc-comics');
const wtcLink = input => wtcCard(input).links[0];
const wtcParams = input => new URL(wtcLink(input).url).searchParams;
const wtcReplay = fixtures.find(item => item.id === 'fixture-wtc-combined');
const wtcGrade = 'filter.p.m.dpl.grade';
const wtcGrader = 'filter.p.m.dpl.professional_grader';

await test('WTC keyword route reproduces the exact historical replay', async () => {
  const report = await readText('../docs/research/dealers/wtc-comics.md');
  assert(report.includes(wtcReplay.historicalReplay));
  const native = new URL(wtcReplay.historicalReplay);
  equal(native.searchParams.get('filter.v.availability'), '1');
  const link = wtcLink(wtcReplay.criteria);
  equal(link.url, native.href);
  assert(link.approximate.some(message => message.includes('Issue: 2')));
  equal(link.observed, undefined);
});

await test('WTC routes encode phrases and apply the in-stock default', () => {
  const link = wtcLink({ title: 'Absolute Batman', issue: '#2' });
  equal(link.url, 'https://wtccomics.com/search?q=%22Absolute+Batman%22+%22%232%22&options%5Bprefix%5D=last&filter.v.availability=1');
  const params = wtcParams({ title: 'A "B" & filter.v.availability=1', issue: '2' });
  equal([...params.keys()], ['q', 'options[prefix]', 'filter.v.availability']);
  equal(params.get('q'), '"A \\"B\\" & filter.v.availability=1" "#2"');
  const catalog = wtcLink({ issue: '2', gradeMode: 'exact', gradeMin: '9.9' });
  equal(catalog.methodId, 'catalog');
  equal(catalog.url, 'https://wtccomics.com/collections/all?filter.v.availability=1&filter.p.m.dpl.grade=9.9+Mint');
  assert(catalog.unenforced.some(message => message.includes('Issue-only')));
  equal(wtcCard({ issue: '2' }).status, 'unavailable');
  equal(wtcCard({ includeForeign: false }).status, 'unavailable');
  assert(wtcLink({ title: 'Absolute Batman', includeForeign: false }).unenforced.some(message => message.includes('Foreign editions')));
});

await test('WTC audit all grades and both 8.0 aliases on both routes', async () => {
  const report = await readText('../docs/research/dealers/wtc-comics.md');
  const capture = report.split('The catalog displayed these inventory-dependent labels and counts.')[1]
    .split('- Captain America')[0];
  const gradeValues = [...capture.matchAll(/^\| (\d+(?:\.\d+)?[^|]*?) \| \d+ \|$/gm)].map(match => match[1]);
  const inferred = Object.fromEntries([...report.matchAll(/^\| (\d+\.\d+) \| `([^`]+)` \| Inferred \|$/gm)]
    .map(([, grade, label]) => [grade, label]));
  const labels = number => gradeValues.filter(label => Number(label.split(' ', 1)[0]) === Number(number));
  const scale = grades.map(([grade]) => grade);
  equal(Object.keys(inferred).sort(), scale.filter(grade => !labels(grade).length).sort());
  equal(Object.keys(inferred).length, 10);
  const source = directory.dealers.find(dealer => dealer.id === 'wtc-comics');
  for (const method of source.methods.filter(method => ['basic', 'catalog'].includes(method.id))) {
    equal(method.valueMaps['inferred-grade-labels'], inferred);
    equal(Object.values(method.valueMaps['grade-labels']).sort(), [...gradeValues].sort());
  }
  for (const title of ['', 'Captain America']) {
    for (const [index, grade] of scale.entries()) {
      for (const [gradeMode, bounds, requested] of [
        ['exact', { gradeMin: grade }, [grade]], ['min', { gradeMin: grade }, scale.slice(0, index + 1)],
        ['max', { gradeMax: grade }, scale.slice(index)],
      ]) {
        const link = wtcLink({ title, certification: 'certified', companies: ['CGC'], gradeMode, ...bounds });
        const params = new URL(link.url).searchParams;
        equal(params.getAll(wtcGrade), requested.flatMap(grade => inferred[grade] ?? labels(grade)));
        equal(params.getAll('filter.v.availability'), ['1']);
        equal(link.disclosureCodes.includes('wtc-inferred-grade'), requested.some(grade => Object.hasOwn(inferred, grade)));
        equal(link.unenforced, []);
        equal(link.observed, undefined);
      }
    }
  }
  equal(wtcParams({ gradeMode: 'exact', gradeMin: '8.0' }).getAll(wtcGrade), ['8.0', '8.0 Very Fine']);
  equal(wtcParams({ gradeMode: 'range', gradeMin: '9.9', gradeMax: '10.0' }).getAll(wtcGrade), ['10 Gem Mint', '9.9 Mint']);
  equal(wtcParams({ gradeMode: 'range', gradeMin: '4.0', gradeMax: '5.5' }).getAll(wtcGrade), ['5.5 Fine-', '5.0 Very Good/Fine', '4.5 Very Good+', '4.0 Very Good']);
  equal(wtcParams({ gradeMode: 'exact', gradeMin: '4.5' }).getAll(wtcGrade), ['4.5 Very Good+']);
});

await test('WTC company OR retains supported choices with scoped holder warnings', () => {
  const input = { title: 'Batman', certification: 'certified', companies: ['PSA', 'PGX', 'CBCS', 'CGC', 'Other'] };
  const tokens = ['Certified Guaranty Company (CGC)', 'Comic Book Certification Service (CBCS)',
    'Professional Sports Authenticator (PSA)'];
  for (const title of ['', 'Batman']) {
    const link = wtcLink({ ...input, title });
    equal(new URL(link.url).searchParams.getAll(wtcGrader), tokens);
    assert(link.unenforced.some(message => message.includes('PGX, Other')));
    assert(operationalNotes(link).some(message => message.includes('tags can be incorrect')));
    equal(new URL(link.url).searchParams.getAll('filter.v.availability'), ['1']);
    for (const [index, company] of ['CGC', 'CBCS', 'PSA'].entries()) {
      equal(wtcParams({ title, certification: 'certified', companies: [company] }).getAll(wtcGrader), [tokens[index]]);
    }
  }
  for (const search of [{ certification: 'raw' }, { certification: 'certified' },
    { certification: 'certified', companies: ['PGX'] }]) {
    equal(wtcCard(search).status, 'unavailable');
    const link = wtcLink({ ...search, title: 'Batman' });
    const params = new URL(link.url).searchParams;
    equal(params.get('q'), '"Batman"');
    equal(params.has(wtcGrader), false);
    assert(link.unenforced.some(message => message.includes('filtering is unenforced')));
  }
});

await test('WTC USD bounds and CAD market isolation', () => {
  for (const title of ['', 'Batman']) {
    for (const [priceMin, priceMax, min, max] of [
      ['698', '', '698', null], ['', '500', title ? '' : null, '500'], ['698', '698', '698', '698'],
      ['500', '698', '500', '698'], ['500.25', '698.50', '500.25', '698.50'],
    ]) {
      const link = wtcLink({ title, priceMin, priceMax });
      const params = new URL(link.url).searchParams;
      equal(params.get('filter.v.price.gte'), min);
      equal(params.get('filter.v.price.lte'), max);
      equal(params.getAll('filter.v.availability'), ['1']);
      assert(operationalNotes(link).some(message => message.includes('United States / USD')));
    }
  }
  const data = structuredClone(directory);
  data.dealers.find(dealer => dealer.id === 'wtc-comics').currency = { mode: 'fixed', code: 'CAD' };
  const [link] = wtcCard({ ...wtcReplay.criteria }, data).links;
  const params = new URL(link.url).searchParams;
  equal(params.getAll(wtcGrade), ['9.8 Near Mint/Mint']);
  assert(!params.has('filter.v.price.gte') && !params.has('filter.v.price.lte'));
  assert(link.unenforced.some(message => message.includes('United States / USD')));
  assert(link.disclosureCodes.includes('wtc-market-switch'));
  equal(wtcCard({ priceMax: '200' }, data).status, 'unavailable');
  assert(normalizeCriteria({ priceMin: '200', priceMax: '175' }).errors.priceMax);
});

await test('WTC scoped acceptance preserves both exact replay URLs and lifecycle', () => {
  const dealer = directory.dealers.find(item => item.id === 'wtc-comics');
  equal([dealer.lifecycle.implementation.status, dealer.lifecycle.acceptance.status, dealer.lifecycle.production.status],
    ['implemented', 'passed', 'notReady']);
  for (const [methodId, evidenceId, fixtureId] of [
    ['basic', 'acceptance-in-stock-keyword', 'fixture-wtc-combined'],
    ['catalog', 'acceptance-in-stock-catalog', 'fixture-wtc-in-stock-catalog'],
  ]) {
    const method = dealer.methods.find(item => item.id === methodId);
    equal([method.status, method.acceptance.status, method.acceptance.date], ['available', 'passed', '2026-12-10']);
    const fixture = fixtures.find(item => item.id === fixtureId);
    const link = wtcLink(fixture.criteria);
    const evidence = dealer.evidence[evidenceId];
    equal(link.url, evidence.scope.inputs.generatedUrl);
    equal(link.url, fixture.expected[0].url);
    equal(evidence.scope.applicability, 'exactTestCase');
    equal(evidence.coverage, 'scopedConfirmation');
    equal(new URL(link.url).searchParams.getAll('filter.v.availability'), ['1']);
    assert(!link.disclosureCodes.includes('wtc-inferred-grade'));
  }
});

await test(wtcOpenCopyTest, async () => {
  if (wtcOnly && diagnosticQuery.has('warm')) await withLocalApp(390, () => {}, 'prewarm');
  await withLocalApp(390, async ({ doc, form, update, window }) => {
    let copied;
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { copied = url; } } });
    for (const fixture of [wtcReplay, ...fixtures.filter(item => ['fixture-wtc-aliases', 'fixture-wtc-inferred-range'].includes(item.id))]) {
      form.reset();
      await Promise.resolve();
      const { companies = [], ...fields } = fixture.criteria;
      for (const [field, value] of Object.entries(fields)) update(field, value);
      for (const company of companies) form.querySelector(`[name="company"][value="${company}"]`).click();
      form.requestSubmit();
      const card = cardFor(doc, 'wtc-comics');
      equal(card.querySelector('h3').textContent, 'WTC Comics');
      card.querySelector('button').click();
      await Promise.resolve();
      equal(copied, card.querySelector('a').href);
      equal(copied, fixture.expected[0].url);
      assert(card.textContent.includes('Check the listing for current availability'));
      equal(card.textContent.includes('uses inferred grade filter values'), fixture.id === 'fixture-wtc-inferred-range');
    }
    const data = structuredClone(directory);
    const dealer = data.dealers.find(item => item.id === 'wtc-comics');
    const marker = 'SYNTHETIC INTERNAL WTC RESEARCH';
    dealer.notes = marker;
    dealer.evidence['combined-replay'].finding = marker;
    const model = result(wtcReplay.criteria, data);
    const link = model.dealers.find(card => card.dealerId === dealer.id).links[0];
    link.evidenceIds = [marker];
    link.disclosureCodes.push(marker);
    const container = doc.createElement('div');
    renderResults(container, model);
    assert(!container.textContent.includes(marker));
  }, 'WTC');
}, true, 'wtc-comics');

await test('WTC invalid route leaves the other dealer cards independent', () => {
  for (const [methodId, input, endpoint] of [
    ['basic', { title: 'Batman' }, 'https://wtccomics.com.evil.invalid/search'],
    ['catalog', { gradeMode: 'exact', gradeMin: '9.9' }, 'https://user@wtccomics.com/collections/all'],
  ]) {
    const data = structuredClone(directory);
    data.dealers.find(item => item.id === 'wtc-comics').methods.find(method => method.id === methodId).endpoint = endpoint;
    const model = result(input, data);
    equal(model.dealers.at(-1).status, 'unavailable');
    equal(model.dealers.slice(0, -1), result(input).dealers.slice(0, -1));
  }
});

await test('Runtime projection preserves dealer and method isolation and URL safeguards', () => {
  const input = criteria({ title: 'Batman' });
  for (const [dealerId, methodId, endpoint] of [
    ['comiclink', 'exchange', 'https://www.comiclink.com/search_adv.asp'],
    ['comicconnect', 'advanced', 'https://example.invalid/rejected'],
    ['worldwide-comics', 'advanced', 'https://user@www.wwcomics.com/comic_search_results.asp'],
    ['heritage-auctions', 'current-auctions', 'https://comics.ha.com/c/search/results.zx?mode=archive'],
    ['hipcomic', 'marketplace-search', 'https://www.hipcomic.com/search?listing_type=auction'],
    ['wtc-comics', 'basic', 'https://wtccomics.com/search?filter.v.availability=1'],
    ['wtc-comics', 'catalog', 'https://user@wtccomics.com/collections/all'],
  ]) {
    const outcomes = [directory, runtimeDirectory].map(data => {
      const modified = structuredClone(data);
      modified.dealers.find(d => d.id === dealerId).methods.find(method => method.id === methodId).endpoint = endpoint;
      const diagnostics = createLogger({ level: 'DEBUG', sink: () => {} });
      const model = planSearch(input, modified, { diagnostics });
      const entries = diagnostics.entries().map(({ timestamp, ...event }) => event);
      assert(!JSON.stringify(entries).includes('Batman'));
      assert(!JSON.stringify(entries).includes(endpoint));
      return [model, entries];
    });
    equal(outcomes[0], outcomes[1]);
  }
});

await test('Runtime startup uses only the pinned projection and recovers after reload', async () => {
  const source = await readText('../index.html');
  const shellUrl = new URL('../', location.href);
  const brokenResponses = [
    { name: 'missing artifact', script: 'window.fetch = async () => new Response("", {status:404});' },
    { name: 'network rejection', script: 'window.fetch = async () => {throw Error("synthetic private failure");};' },
    { name: 'invalid JSON', script: 'window.fetch = async () => new Response("{invalid");' },
    { name: 'unsupported contract', script: 'window.fetch = async () => new Response(JSON.stringify({runtimeSchemaVersion:2}));' },
    { name: 'invalid record shape', script: 'window.fetch = async () => new Response(JSON.stringify({runtimeSchemaVersion:1,schemaVersion:1,sourceFingerprint:"0".repeat(64),generatorFingerprint:"0".repeat(64),dealers:[]}));' },
    { name: 'mixed release', script: '', pin: 'sha256-' + 'A'.repeat(43) + '=' },
  ];
  for (const { name, script, pin } of brokenResponses) {
    const frame = document.createElement('iframe');
    frame.title = name;
    const shell = pin ? source.replace(/sha256-[A-Za-z0-9+/]+=+/, pin) : source;
    frame.srcdoc = shell.replace('<head>', `<head><base href="${shellUrl.href}"><script>${script}</script>`);
    document.body.append(frame);
    try {
      await new Promise(resolve => frame.addEventListener('load', resolve, { once: true }));
      const doc = frame.contentDocument;
      const alert = doc.querySelector('#error');
      for (let attempt = 0; alert.hidden && attempt < 100; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 20));
      }
      assert(!alert.hidden && alert.textContent.includes('reload'), name);
      assert(doc.querySelector('#controls').disabled, name);
      doc.querySelector('#search').requestSubmit();
      assert(!doc.querySelector('#results a'), name);
      assert(!alert.textContent.includes('synthetic private failure'), name);
    } finally {
      frame.remove();
    }
  }
  await withLocalApp(390, ({ doc, form, update, window }) => {
    const resources = window.performance.getEntriesByType('resource').map(resource => new URL(resource.name).pathname);
    equal(resources.filter(path => path.endsWith('/data/dealers.runtime.json')).length, 1);
    assert(!resources.some(path => path.endsWith('/data/dealers.json')));
    equal(form.elements.certification.value, 'any');
    equal(form.elements.gradeMode.value, 'any');
    assert(form.elements.foreign.checked);
    update('title', 'Batman');
    form.requestSubmit();
    equal(doc.querySelectorAll('#results article').length, order.length);
  });
}, true, 'startup');

if (browserList) {
  [...testIds].forEach((name, index) => console.log(index + 1, name));
} else if (listTests) {
  console.log(JSON.stringify([...testIds]));
} else if (inventory) {
  const targets = new Set(['ui', ...[...groups.values()].map(item => item.group).filter(Boolean)]);
  const selections = {};
  for (const target of targets) {
    selections[target] = [...groups].filter(([, item]) => selectedForDevelopment(item.group, [target]))
      .map(([name]) => name);
  }
  console.log(JSON.stringify({ cases: Object.fromEntries(groups), selections, executed: passed + failures.length }));
} else if (development.length) {
  const available = new Set([...groups.values()].map(item => item.group));
  for (const value of development) {
    if (value !== 'ui' && !available.has(value)) failures.push('No browser group: ' + value);
  }
  if (!passed && !failures.length) failures.push('Empty development selection');
}
if (!browser && !inventory && process.argv.includes('--run-with-ids')) console.log(JSON.stringify([...testIds]));
const summary = (development.length ? `Development: ${filtered} filtered. ` : '') + `${passed} passed, ${failures.length} failed, ${skipped} skipped.`;
const paritySummary = `${parityComparisons} exact model comparisons, ${parityQueries.size} distinct inputs.`;
if (browser) {
  document.querySelector('#summary').textContent = `${summary} ${paritySummary}`;
  document.querySelector('#detail').textContent = failures.join('\n');
  document.body.dataset.testStatus = failures.length ? 'failed' : 'passed';
} else if (!inventory) {
  console.log(summary);
  console.log(paritySummary);
  for (const failure of failures) console.error(failure);
  if (failures.length) process.exitCode = 1;
}
