import { grades, normalizeCriteria, normalizeGrade, overlapsGrade } from '../js/criteria.mjs';
import { generateSearch, loadDirectory, planCompanyLinks, validateDirectory } from '../js/search.mjs';
import { copyExact, renderResults } from '../js/view.mjs';

const browser = typeof document !== 'undefined';
const directory = browser ? await loadDirectory() : validateDirectory(JSON.parse(
  await (await import('node:fs/promises')).readFile(new URL('../data/dealers.json', import.meta.url), 'utf8'),
));
let passed = 0;
let skipped = 0;
const failures = [];
const assert = (condition, message = 'Assertion failed') => { if (!condition) throw new Error(message); };
const equal = (actual, expected) => assert(JSON.stringify(actual) === JSON.stringify(expected),
  `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
const test = async (name, run, browserOnly = false) => {
  if (browserOnly && !browser) {
    skipped++;
    return;
  }
  try {
    await run();
    passed++;
  } catch (error) {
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
  ['', '', ['', '']], ['0', '', ['0', '']], ['', '100', ['', '100']],
  ['75', '100', ['75', '100']], ['100.00', '100', ['100.00', '100']],
]) {
  await test(`Price bounds ${min}/${max}`, () => {
    const params = query({ title: 'Batman', priceMin: min, priceMax: max });
    equal([params.get('price_min'), params.get('price_max')], expected);
  });
}
await test('Invalid, negative, nonfinite and reversed prices', () => {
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
  assert(search.warnings.some(warning => /remains incompletely validated/.test(warning)));
});
await test('Scoped price cap and asking-price label', () => {
  const search = link({ title: 'Action Comics', gradeMode: 'exact', gradeMin: '9.8',
    certification: 'certified', companies: ['CGC'], priceMax: '100' });
  assert(search.applied.includes('Maximum asking price: $100'));
  assert(search.evidenceIds.includes('price-cap'));
  assert(search.warnings.some(warning => warning.includes('advertised asking prices in USD')));
  assert(link({ title: 'Batman', priceMax: '100' }).incomplete.includes('Maximum asking price: $100'));
});

await test('Exact documented Action Comics #520 replay URL', () => {
  const expected = 'https://reececomics.com/search?title=Action+Comics&issue_number=520&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree=';
  equal(link({ title: 'Action Comics', issue: '520' }).url, expected);
  assert(link({ title: 'Action Comics', issue: '520' }).applied.includes('Issue: 520'));
});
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
  assert(!scoped.warnings.some(warning => warning.includes('incompletely validated')));
  const other = link({ ...thorGrades, priceMin: '74' });
  assert(other.incomplete.includes('Minimum asking price: $74'));
  assert(other.warnings.some(warning => warning.includes('remains incompletely validated')));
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
    assert(link(input).warnings.some(warning => warning.includes('private replay')));
  }
});
await test('Private replay disclosure is exact and retains checkbox limitation', () => {
  const input = { certification: 'certified', companies: ['CGC'], gradeMode: 'exact', gradeMin: '9.9' };
  const exact = link(input);
  assert(exact.evidenceIds.includes('closeout-cgc-99-private'));
  assert(exact.warnings.some(warning => warning.includes('fresh Firefox private session')));
  assert(exact.warnings.some(warning => warning.includes('exclusion of other grading companies')));
  for (const other of [{ title: 'Thor' }, { priceMax: '750' }, { companies: ['CGC', 'CBCS'] }, { companies: ['CBCS'] }]) {
    const nearby = link({ ...input, ...other });
    assert(!nearby.evidenceIds.includes('closeout-cgc-99-private'));
    assert(nearby.warnings.some(warning => warning.includes('not independently replayed')));
    assert(nearby.warnings.some(warning => warning.includes('CGC unchecked')));
  }
  assert(exact.warnings.some(warning => warning.includes('CGC unchecked')));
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
    assert(search.warnings.includes(`This search includes ${supported.join(' or ')} only.`));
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
  const [original] = fixture.dealers[0].links;
  const saved = fixture.dealers[0];
  saved.links = planCompanyLinks(selected, { singles: selected }).selections.map(([company]) => {
    const url = new URL(original.url);
    url.searchParams.append('grading_company[]', company);
    return { ...original, url: url.href, label: company, warnings: [`Test warning for ${company}`] };
  });
  const container = document.createElement('div');
  renderResults(container, fixture);
  equal(container.querySelectorAll('article').length, 1);
  equal([...container.querySelectorAll('h4')].filter(node => selected.includes(node.textContent)).map(node => node.textContent), selected);
  equal([...container.querySelectorAll('a')].map(a => a.href), saved.links.map(item => item.url));
  for (const anchor of container.querySelectorAll('a')) assert(anchor.rel.includes('noopener'));
  equal(container.querySelectorAll('button').length, 2);
  assert(container.textContent.includes('Test warning for CBCS') && container.textContent.includes('Test warning for CGC'));
  assert(!container.querySelector('img'));
}, true);
await test('Clipboard copies exact URL and reports failures', async () => {
  const url = link({ title: "A + B & C's" }).url;
  let written;
  assert(await copyExact(url, { writeText: async value => { written = value; } }));
  equal(written, url);
  equal(await copyExact(url, { writeText: async () => { throw new Error(); } }), false);
  equal(await copyExact(url, null), false);
});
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
await test('Only Reece’s is operational', () => equal(result({ title: 'Batman' }).dealers.map(d => d.dealerId), ['reeces-rare-comics']));

async function withLocalApp(width, run) {
  const frame = document.createElement('iframe');
  frame.title = 'Local application smoke test';
  frame.style.width = `${width}px`;
  frame.style.height = '420px';
  frame.src = '../';
  let poll;
  let timeout;
  const ready = new Promise((resolve, reject) => {
    timeout = setTimeout(() => reject(new Error('Local application did not initialize')), 4000);
    frame.addEventListener('load', () => {
      poll = setInterval(() => {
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
  } finally {
    clearInterval(poll);
    clearTimeout(timeout);
    frame.remove();
  }
}

for (const width of [1024, 390]) {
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
      equal(doc.querySelector('#results a').href, link({ title: 'Action Comics', issue: '520' }).url);
      // Change values without input events to exercise stale-link clearance on submit itself.
      form.elements.priceMin.value = '-1';
      form.elements.priceMax.value = '-2';
      submit.scrollIntoView();
      form.requestSubmit();
      assert(results.hidden && !results.querySelector('a, button'));
      equal(summary.textContent, 'Search not generated. Correct the highlighted fields.');
      equal(summary.getAttribute('role'), 'status');
      assert(summary.nextElementSibling.contains(submit));
      equal(form.elements.priceMin.value, '-1');
      equal(form.elements.priceMax.value, '-2');
      equal(doc.activeElement, form.elements.priceMin);
      for (const field of [form.elements.priceMin, form.elements.priceMax]) {
        equal(field.getAttribute('aria-invalid'), 'true');
        const feedback = doc.getElementById(field.getAttribute('aria-describedby'));
        assert(feedback?.textContent.includes('nonnegative'));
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
    assert(!root.textContent.includes('Raw comics may appear.'), 'Unexpected raw fallback warning');
    const url = root.querySelector('a').href;
    equal(url, scopeFixtures.at(-1)[2]);
    let copied;
    Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async url => { copied = url; } } });
    root.querySelector('button').click();
    await new Promise(resolve => setTimeout(resolve, 0));
    equal(copied, url);
    assert(root.textContent.includes('URL copied.'), 'Missing copy confirmation');
  });
}, true);

const summary = `${passed} passed, ${failures.length} failed, ${skipped} skipped.`;
if (browser) {
  document.querySelector('#summary').textContent = summary;
  document.querySelector('#detail').textContent = failures.join('\n');
  document.body.dataset.testStatus = failures.length ? 'failed' : 'passed';
} else {
  console.log(summary);
  for (const failure of failures) console.error(failure);
  if (failures.length) process.exitCode = 1;
}
