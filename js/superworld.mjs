const endpoint = 'https://www.superworldcomics.com/book-results/';
const fields = [
  ['title_starts_with', ''],
  ['title_contains', '', 'title'],
  ['issue_numbers', '', 'issue'],
  ['publisher_id', '0'],
  ['genre_id', '0'],
  ['age_id', '0'],
  ['tp_grader_id', '0', 'gradingSelection', 'graders'],
  ['min_grade_index', '0', 'gradeMin', 'grade-min'],
  ['max_grade_index', '0', 'gradeMax', 'grade-max'],
  ['submit', 'Search'],
];
const graders = { raw: '1', CGC: '2', CGG: '3', CBCS: '4', PGX: '5', PSA: '6' };
const grades = {
  '0.5': '0.5', '1.0': '1', '1.5': '1.5', '1.8': '1.8', '2.0': '2',
  '2.5': '2.5', '3.0': '3', '3.5': '3.5', '4.0': '4', '4.5': '4.5',
  '5.0': '5', '5.5': '5.5', '6.0': '6', '6.5': '6.5', '7.0': '7',
  '7.5': '7.5', '8.0': '8', '8.5': '8.5', '9.0': '9', '9.2': '9.2',
  '9.4': '9.4', '9.6': '9.6', '9.8': '9.8', '9.9': '9.9', '10.0': '10',
};
const reviewedMaps = { graders, 'grade-min': grades, 'grade-max': grades };

function reviewedMethod(method) {
  return method.endpoint === endpoint && method.bindings?.length === 5 &&
    Object.keys(method.fixedQuery ?? {}).length === 5 &&
    fields.every(([parameter, value, input, map]) => {
      if (!input) {
        const fixed = method.fixedQuery?.[parameter];
        return fixed?.value === value &&
          fixed.purpose === (parameter === 'submit' ? 'unknownEffect' : 'unrestrictedDefault');
      }
      const binding = method.bindings.find(item => item?.parameter === parameter);
      return binding?.input === input && binding.whenUnset === 'literal' &&
        binding.unsetValue === value && !binding.encoding && binding.valueMap === map;
    }) &&
    Object.entries(reviewedMaps).every(([map, values]) =>
      Object.entries(values).every(([key, value]) => method.valueMaps?.[map]?.[key] === value));
}

export function superworld(criteria, dealer, planCompanyLinks, onInvalidConfiguration = () => {}) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'custom' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  if (!method || !reviewedMethod(method)) {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable',
      reason: 'Superworld Comics’ custom search configuration is unavailable or could not be used safely.' };
  }

  const { title, certification, companies, includeForeign } = criteria;
  const issue = /^#?\d+$/.test(criteria.issue) ? criteria.issue.replace(/^#/, '') : '';
  const gradeMin = grades[criteria.gradeMin];
  const gradeMax = grades[criteria.gradeMax];
  const raw = certification === 'raw';
  // CGG is a distinct native option with no shared input.
  const coverage = planCompanyLinks(companies, { singles: ['CGC', 'CBCS', 'PGX', 'PSA'] });
  const certifiedUnenforced = certification === 'certified' && !coverage.certificationEnforced;
  const unenforced = [];

  if (criteria.issue && !issue) unenforced.push('Only a single numeric issue can be sent to Superworld Comics.');
  if (coverage.omittedCompanies.length) {
    unenforced.push(`Unsupported grading companies on this method: ${coverage.omittedCompanies.join(', ')}.`);
  }
  if (criteria.gradeMin && !gradeMin && criteria.gradeMin === criteria.gradeMax) {
    unenforced.push(`Exact grade ${criteria.gradeMin}: no documented Superworld Comics mapping.`);
  } else {
    if (criteria.gradeMin && !gradeMin) unenforced.push(`Minimum grade ${criteria.gradeMin}: no documented Superworld Comics mapping.`);
    if (criteria.gradeMax && !gradeMax) unenforced.push(`Maximum grade ${criteria.gradeMax}: no documented Superworld Comics mapping.`);
  }
  if (criteria.priceMin !== null) {
    unenforced.push(`Minimum price $${criteria.priceMin}: Superworld Comics has no native minimum price filter.`);
  }
  if (criteria.priceMax !== null) {
    unenforced.push(`Maximum price $${criteria.priceMax}: Superworld Comics has no native maximum price filter.`);
  }
  if (certifiedUnenforced) {
    unenforced.push('Certified-only filtering requires a supported grading company at Superworld Comics.');
  }
  if (!includeForeign) unenforced.push('Foreign-edition exclusion is unavailable at Superworld Comics.');
  if (!title && !issue && !gradeMin && !gradeMax && !raw && !coverage.supportedCompanies.length) {
    return { ...identity, status: 'unavailable', unenforced,
      reason: 'No requested criterion can be sent to Superworld Comics. Add a title, numeric issue, grade, raw condition or supported grading company.' };
  }

  const incomplete = [];
  const disclosureCodes = ['superworld-submit-default'];
  if (title) disclosureCodes.push('related-series');
  if (issue) incomplete.push(`Issue: ${issue}`);
  if (raw) incomplete.push('Raw only');
  if (gradeMin || gradeMax) {
    const description = gradeMin && gradeMax ?
      (gradeMin === gradeMax ? criteria.gradeMin : `${criteria.gradeMin}–${criteria.gradeMax}`) :
      gradeMin ? `${criteria.gradeMin} or higher` : `${criteria.gradeMax} or lower`;
    incomplete.push(`Grade: ${description}`);
    if (!coverage.certificationEnforced) {
      unenforced.push('Raw grade intervals: native numeric bounds cannot guarantee inclusive overlap for raw listings.');
    }
  }
  if (certifiedUnenforced) unenforced.push('Raw comics may appear.');
  if (includeForeign) disclosureCodes.push('superworld-foreign-coverage');
  else unenforced.push('Foreign editions may still appear.');
  if (coverage.selections.length > 1) disclosureCodes.push('separate-grader-links');
  if (coverage.supportedCompanies.length && coverage.omittedCompanies.length) disclosureCodes.push('partial-companies');

  const links = coverage.selections.map(selection => {
    const [company] = selection;
    const gradingSelection = graders[company] ?? (raw ? graders.raw : undefined);
    const values = { title, issue, gradingSelection, gradeMin, gradeMax };
    const url = new URL(method.endpoint);
    for (const [parameter, fallback, input] of fields) {
      url.searchParams.append(parameter, values[input] ?? fallback);
    }
    return {
      methodId: method.id, kind: method.kind, label: company ?? 'Custom search', companies: selection, url: url.href,
      applied: [], incomplete: company ? [...incomplete, `Grading company: ${company}`] : incomplete,
      observed: [], approximate: title ? [`Title: ${title}. Superworld Comics matches titles containing the search text.`] : [],
      unenforced, disclosureCodes, evidenceIds: [],
    };
  });
  return { ...identity, status: 'generated', links, companyCoverage: {
    requested: companies, supported: coverage.supportedCompanies, omitted: coverage.omittedCompanies,
    certificationEnforced: coverage.certificationEnforced,
  } };
}
