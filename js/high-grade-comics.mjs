import { wholeDollarBounds } from './criteria.mjs';

const endpoint = 'https://www.highgradecomics.com/search-results/';
const fields = [
  ['dynamic', 'search_results'],
  ['title_starts_with', '', 'title'],
  ['title_contains', ''],
  ['issue_numbers', '', 'issue'],
  ['publisher_id', '0'],
  ['genre_id', '0'],
  ['age_id', '0'],
  ['pedigree_id', '0'],
  ['tp_grader_id', '0', 'gradingSelection', 'graders'],
  ['min_grade_index', '0', 'gradeMin', 'grades'],
  ['max_grade_index', '0', 'gradeMax', 'grades'],
  ['min_price', '', 'priceMin'],
  ['max_price', '', 'priceMax'],
  ['location_id', '0'],
  ['submit', 'Search'],
];
const graders = { certified: '-1', raw: '1', CGC: '2', PGX: '3', CBCS: '4', PSA: '5' };
const grades = {
  '0.5': '0.5', '1.0': '1', '1.5': '1.5', '1.8': '1.8', '2.0': '2',
  '2.5': '2.5', '3.0': '3', '3.5': '3.5', '4.0': '4', '4.5': '4.5',
  '5.0': '5', '5.5': '5.5', '6.0': '6', '6.5': '6.5', '7.0': '7',
  '7.5': '7.5', '8.0': '8', '8.5': '8.5', '9.0': '9', '9.2': '9.2',
  '9.4': '9.4', '9.6': '9.6', '9.8': '9.8', '9.9': '9.9', '10.0': '10',
};
const technical = new Set(['dynamic', 'submit']);

function reviewedMethod(method) {
  return method.endpoint === endpoint && method.bindings?.length === 7 &&
    Object.keys(method.fixedQuery ?? {}).length === 8 &&
    fields.every(([parameter, value, input, map]) => {
      if (!input) {
        const fixed = method.fixedQuery[parameter];
        return fixed?.value === value &&
          fixed.purpose === (technical.has(parameter) ? 'unknownEffect' : 'unrestrictedDefault');
      }
      const binding = method.bindings.find(item => item?.input === input);
      return binding?.parameter === parameter && binding.whenUnset === 'literal' &&
        binding.unsetValue === value && !binding.encoding && binding.valueMap === map;
    }) &&
    Object.entries({ graders, grades }).every(([map, values]) =>
      Object.entries(values).every(([key, value]) => method.valueMaps?.[map]?.[key] === value));
}

// Compare the complete set of variable outgoing values. Only literal URLs support
// replay. The other scoped rows use documented controls with unrecorded final URLs.
const scopes = [
  ['replay-45', ['batman', '73', '2', '4.5', '4.5', '', ''], ['issue', 'company', 'grade']],
  ['price-19', ['batman', '73', '2', '4.5', '5.5', '250', '1350'], ['issue', 'company', 'grade', 'max']],
  ['grader-cbcs', ['', '', '4', '0', '0', '', ''], ['company']],
  ['grader-pgx', ['', '', '3', '0', '0', '', ''], ['company']],
  ['grader-psa', ['', '', '5', '0', '0', '', ''], ['company']],
  ['any-certified', ['', '', '-1', '0', '0', '', ''], ['certified']],
  ['raw-range', ['batman', '', '1', '4', '5', '', ''], ['raw', 'grade']],
  ['grade-minimum', ['Batman', '73', '2', '4.5', '0', '', ''], ['grade']],
  ['grade-maximum', ['Batman', '73', '2', '0', '4.5', '', ''], ['grade']],
  ['grade-range', ['Batman', '73', '2', '4.5', '5.5', '', ''], ['grade']],
  ['exact-99', ['', '', '2', '9.9', '9.9', '', ''], ['grade', 'company']],
  ['exact-98', ['', '', '2', '9.8', '9.8', '', ''], ['grade', 'company']],
  ['price-15', ['Batman', '73', '0', '0', '0', '1350', ''], ['min']],
  ['price-16', ['Batman', '73', '0', '0', '0', '', '1350'], ['max']],
  ['price-17', ['Batman', '73', '0', '0', '0', '1350', '1750'], ['min', 'max']],
  ['price-18', ['Batman', '73', '0', '0', '0', '1350', '1350'], ['min', 'max']],
];
const literalConfirmations = new Set(['replay-45', 'price-19', 'raw-range']);
const variableKeys = fields.filter(([, , input]) => input).map(([, , input]) => input);

function makeLink(method, dealer, coverage, selection, values, base, options) {
  const applied = [];
  const incomplete = [];
  const observed = [];
  const evidenceIds = [];
  const unenforced = [...base];
  const disclosureCodes = [];
  const { title, issue, gradingSelection, gradeMin, gradeMax, priceMin, priceMax } = values;
  const { gradeMin: requestedMin, gradeMax: requestedMax } = options;
  const scope = !values.widened && scopes.find(([, expected]) =>
    variableKeys.every((input, index) => values[input] === expected[index]));
  const evidence = scope && dealer.evidence[scope[0]];
  const applicable = evidence?.kind === 'browser' && evidence.state !== 'superseded' &&
    evidence.scope.methodId === method.id && evidence.scope.applicability === 'exactTestCase';
  if (applicable) evidenceIds.push(scope[0]);

  function note(key, message) {
    if (!applicable || !scope[2].includes(key) ||
        !['sample', 'scopedConfirmation'].includes(evidence.coverage)) {
      incomplete.push(message);
    } else if (evidence.coverage === 'scopedConfirmation' && literalConfirmations.has(scope[0]) &&
        (scope[0] !== 'price-19' || key === 'max')) {
      applied.push(message);
    } else {
      observed.push(message);
    }
  }

  if (title) disclosureCodes.push('related-series', 'high-grade-variants');
  if (issue) note('issue', `Issue: ${issue}`);
  if (selection.length) note('company', `Grading company: ${selection[0]}`);
  if (gradingSelection === graders.raw) note('raw', 'Raw only');
  if (gradingSelection === graders.certified) {
    note('certified', 'Any third-party grader');
    disclosureCodes.push('high-grade-certified-coverage');
  }
  if (selection[0] === 'CBCS') disclosureCodes.push('high-grade-grader-heading');
  if (coverage.kind === 'separate' && coverage.selections.length > 1) disclosureCodes.push('separate-grader-links');
  if (coverage.omittedCompanies.length && selection.length) disclosureCodes.push('partial-companies');
  if (options.certification === 'certified' && gradingSelection === '0') {
    unenforced.push('The requested grading-company filter could not be applied. Raw comics may appear.');
  }
  if (gradeMin !== '0' || gradeMax !== '0') {
    const grade = gradeMin !== '0' && gradeMax !== '0' ?
      (gradeMin === gradeMax ? requestedMin : `${requestedMin}–${requestedMax}`) :
      gradeMin !== '0' ? `${requestedMin} or higher` : `${requestedMax} or lower`;
    note('grade', `Grade: ${grade}`);
    if (!selection.length) {
      unenforced.push('Raw grade intervals: native numeric bounds cannot guarantee inclusive overlap for raw listings.');
    }
  }
  if (priceMin || priceMax) disclosureCodes.push('high-grade-displayed-price');
  if (values.widened) disclosureCodes.push('high-grade-outward-price');
  if (priceMin) note('min', `Minimum displayed price: $${options.priceMin}`);
  if (priceMax) note('max', `Maximum displayed price: $${options.priceMax}`);

  const url = new URL(method.endpoint);
  for (const [parameter, fallback, input] of fields) {
    url.searchParams.append(parameter, input ? values[input] : fallback);
  }
  return {
    methodId: method.id, kind: method.kind, label: selection[0] ?? 'Advanced search', url: url.href,
    companies: selection, applied, incomplete, observed, unenforced, disclosureCodes, evidenceIds,
    approximate: title ? [`Title: ${title}. High Grade Comics matches the start of the title.`] : [],
  };
}

export function highGradeComics(criteria, dealer, planCompanyLinks, onInvalidConfiguration = () => {}) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'advanced' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  if (!method || !reviewedMethod(method)) {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable', reason: 'High Grade Comics’ advanced search configuration is unavailable or could not be used safely.' };
  }

  const unenforced = [];
  const { title, certification, companies, includeForeign } = criteria;
  const issue = /^#?\d+$/.test(criteria.issue) ? criteria.issue.replace(/^#/, '') : '';
  if (criteria.issue && !issue) unenforced.push('Only a single numeric issue can be sent to High Grade Comics.');
  const coverage = planCompanyLinks(companies, { singles: ['CGC', 'CBCS', 'PSA', 'PGX'] });
  if (coverage.omittedCompanies.length) {
    unenforced.push(`Unsupported grading companies on this method: ${coverage.omittedCompanies.join(', ')}.`);
  }
  const generalGrader = certification === 'raw' ? graders.raw :
    certification === 'certified' && companies.length === 0 ? graders.certified : '0';
  const gradeMin = grades[criteria.gradeMin];
  const gradeMax = grades[criteria.gradeMax];
  if (criteria.gradeMin && !gradeMin && criteria.gradeMin === criteria.gradeMax) {
    unenforced.push(`Exact grade ${criteria.gradeMin}: no documented High Grade Comics mapping.`);
  } else {
    if (criteria.gradeMin && !gradeMin) {
      unenforced.push(`Minimum grade ${criteria.gradeMin}: no documented High Grade Comics mapping.`);
    }
    if (criteria.gradeMax && !gradeMax) {
      unenforced.push(`Maximum grade ${criteria.gradeMax}: no documented High Grade Comics mapping.`);
    }
  }
  const usd = dealer.currency.mode === 'fixed' && dealer.currency.code === 'USD';
  if (!usd && (criteria.priceMin !== null || criteria.priceMax !== null)) {
    unenforced.push('Price: compatible USD filtering is unavailable.');
  }

  const bounds = wholeDollarBounds(criteria);
  const values = {
    title, issue, gradeMin: gradeMin ?? '0', gradeMax: gradeMax ?? '0',
    priceMin: usd ? bounds.priceMin ?? '' : '', priceMax: usd ? bounds.priceMax ?? '' : '',
    widened: usd && bounds.widened,
  };
  if (!title && !issue && values.gradeMin === '0' && values.gradeMax === '0' &&
      !values.priceMin && !values.priceMax && generalGrader === '0' && !coverage.supportedCompanies.length) {
    return { ...identity, status: 'unavailable', unenforced,
      reason: 'No requested criterion can be sent to High Grade Comics. Add a title, numeric issue, supported grade, price or grading company.' };
  }

  if (!includeForeign) unenforced.push('Foreign-edition exclusion is unavailable. Foreign editions may still appear.');
  const links = coverage.selections.map(selection => makeLink(method, dealer, coverage, selection, {
    ...values, gradingSelection: graders[selection[0]] ?? generalGrader,
  }, unenforced, criteria));
  return { ...identity, status: 'generated', links, companyCoverage: {
    requested: companies, supported: coverage.supportedCompanies, omitted: coverage.omittedCompanies,
    certificationEnforced: coverage.certificationEnforced,
  } };
}
