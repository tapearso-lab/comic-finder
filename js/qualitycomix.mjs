const endpoint = 'https://www.qualitycomix.com/comics/search';
const bindings = [
  ['title', 'title', ''],
  ['issue', 'min_issue', ''],
  ['issue', 'max_issue', ''],
  ['gradingSelection', 'grading_company', '', 'graders'],
  ['gradeMin', 'min_comic_grade_id', '0', 'grade-ids'],
  ['gradeMax', 'max_comic_grade_id', '0', 'grade-ids'],
  [null, 'comic_pedigree_id', '0'],
  [null, 'comic_title_publisher_id', ''],
  ['priceMin', 'min_price', ''],
  ['priceMax', 'max_price', ''],
  [null, 'restored', '1'],
];
const fixed = bindings.filter(([input]) => !input);
const variable = bindings.filter(([input]) => input);
const graders = { CGC: 'CGC', CBCS: 'CBCS', raw: 'Raw Books', certified: 'Certified' };
const gradeIds = {
  '10.0': '2', '9.9': '3', '9.8': '4', '9.6': '5', '9.4': '6',
  '9.2': '7', '9.0': '8', '8.5': '9', '8.0': '10', '7.5': '11',
  '7.0': '12', '6.5': '13', '6.0': '14', '5.5': '15', '5.0': '16',
  '4.5': '17', '4.0': '18', '3.5': '19', '3.0': '20', '2.5': '21',
  '2.0': '22', '1.8': '23', '1.5': '24', '1.0': '25', '0.5': '26',
};

function reviewedMethod(method) {
  return method.endpoint === endpoint && method.bindings?.length === variable.length &&
    variable.every(([input, parameter, unsetValue, valueMap]) => {
      const binding = method.bindings.find(item => item?.parameter === parameter);
      return binding?.input === input && binding.whenUnset === 'literal' &&
        binding.unsetValue === unsetValue && binding.valueMap === valueMap && !binding.encoding;
    }) &&
    Object.keys(method.fixedQuery ?? {}).length === fixed.length + 1 &&
    fixed.every(([, parameter, value]) =>
      method.fixedQuery[parameter]?.value === value &&
      method.fixedQuery[parameter].purpose === 'unrestrictedDefault') &&
    method.fixedQuery.pending?.value === '0' && method.fixedQuery.pending.purpose === 'optionalRestriction' &&
    Object.entries({ graders, 'grade-ids': gradeIds }).every(([map, values]) =>
      Object.keys(method.valueMaps?.[map] ?? {}).length === Object.keys(values).length &&
      Object.entries(values).every(([key, value]) => method.valueMaps[map][key] === value));
}

function buildUrl(method, values) {
  const url = new URL(method.endpoint);
  for (const [input, parameter, fallback] of bindings) {
    url.searchParams.append(parameter, input ? values[input] ?? fallback : fallback);
  }
  return url.href;
}

export function qualityComix(criteria, dealer, planCompanyLinks, onInvalidConfiguration = () => {}) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'advanced' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  if (!method || !reviewedMethod(method)) {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable', reason: 'QualityComix’s advanced search configuration is unavailable or could not be used safely.' };
  }

  const { title, certification, companies, includeForeign } = criteria;
  const issue = /^#?\d+$/.test(criteria.issue) ? criteria.issue.replace(/^#/, '') : '';
  const coverage = planCompanyLinks(companies, { singles: ['CGC', 'CBCS'], certifiedOnly: certification === 'certified' });
  const generalGrader = graders[certification];
  let gradeMin = gradeIds[criteria.gradeMin];
  let gradeMax = gradeIds[criteria.gradeMax];
  const usd = dealer.currency.mode === 'fixed' && dealer.currency.code === 'USD';
  const priceMin = usd ? criteria.priceMin : null;
  const priceMax = usd ? criteria.priceMax : null;
  const unenforced = [];

  if (criteria.issue && !issue) unenforced.push('Only a single numeric issue can be sent to QualityComix.');
  if (coverage.omittedCompanies.length) {
    unenforced.push(`Unsupported grading companies on this method: ${coverage.omittedCompanies.join(', ')}.`);
  }
  if (criteria.gradeMin && !gradeMin && criteria.gradeMin === criteria.gradeMax) {
    unenforced.push(`Exact grade ${criteria.gradeMin}: no documented QualityComix mapping.`);
  } else {
    if (criteria.gradeMin && !gradeMin) unenforced.push(`Minimum grade ${criteria.gradeMin}: no documented QualityComix mapping.`);
    if (criteria.gradeMax && !gradeMax) unenforced.push(`Maximum grade ${criteria.gradeMax}: no documented QualityComix mapping.`);
  }
  if (criteria.gradeMode === 'exact' && (!gradeMin || !gradeMax)) gradeMin = gradeMax = undefined;
  if (!usd && (criteria.priceMin !== null || criteria.priceMax !== null)) {
    unenforced.push('Price: compatible USD filtering is unavailable.');
  }
  if (!title && !issue && !gradeMin && !gradeMax && priceMin === null && priceMax === null && !generalGrader) {
    return { ...identity, status: 'unavailable', unenforced,
      reason: 'No requested criterion can be sent to QualityComix. Add a title, supported issue, grade, price or condition.' };
  }

  const disclosureCodes = ['qualitycomix-pending'];
  const incomplete = [];
  // The historical queries do not establish matching under the current pending omission.
  if (title) incomplete.push(`Title: ${title}`);
  if (issue) incomplete.push(`Issue: ${issue}`);
  if (gradeMin || gradeMax) {
    const equalBounds = gradeMin && gradeMin === gradeMax;
    const description = equalBounds ? criteria.gradeMin :
      gradeMin && gradeMax ? `${criteria.gradeMin}–${criteria.gradeMax}` :
      gradeMin ? `${criteria.gradeMin} or higher` : `${criteria.gradeMax} or lower`;
    incomplete.push(`Grade: ${description}`);
    if (equalBounds) disclosureCodes.push('qualitycomix-equal-grade-heading');
    if (certification !== 'certified') {
      unenforced.push('Raw grade intervals: native numeric bounds cannot guarantee inclusive overlap for raw listings.');
    }
  }
  if (priceMin !== null) incomplete.push(`Minimum asking price: $${priceMin}`);
  if (priceMax !== null) incomplete.push(`Maximum asking price: $${priceMax}`);
  if (priceMin !== null || priceMax !== null) disclosureCodes.push('asking-price');
  if (certification === 'raw') incomplete.push('Raw only');
  if (includeForeign) disclosureCodes.push('qualitycomix-foreign-coverage');
  else unenforced.push('Foreign-edition exclusion is unavailable. Foreign editions may still appear.');
  if (coverage.selections.length > 1) disclosureCodes.push('separate-grader-links');
  if (coverage.supportedCompanies.length && coverage.omittedCompanies.length) disclosureCodes.push('partial-companies');

  const links = coverage.selections.map(selection => {
    const [company] = selection;
    const notes = [...incomplete];
    const codes = [...disclosureCodes];
    if (company) notes.push(`Grading company: ${company}`);
    else if (certification === 'certified') {
      notes.push('Certified only, any company');
      codes.push('qualitycomix-certified-coverage');
    }
    return {
      methodId: method.id, kind: method.kind, label: company ?? 'Advanced search', companies: selection,
      url: buildUrl(method, { title, issue, gradeMin, gradeMax, priceMin, priceMax,
        gradingSelection: graders[company] ?? generalGrader }),
      applied: [], incomplete: notes, observed: [], approximate: [], unenforced, disclosureCodes: codes, evidenceIds: [],
    };
  });
  return { ...identity, status: 'generated', links, companyCoverage: {
    requested: companies, supported: coverage.supportedCompanies, omitted: coverage.omittedCompanies,
    certificationEnforced: coverage.certificationEnforced,
  } };
}
