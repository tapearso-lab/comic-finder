const endpoint = 'https://www.mycomicshop.com/search';
const fields = [
  ['isadvanced', '1'], ['q', '', 'query'], ['pl', ''],
  ['minyr', ''], ['maxyr', ''], ['asm', ''], ['minprc', '', 'priceMin'],
  ['tpg', '', 'grader'], ['ss', ''], ['ssq', ''],
  ['mingr', '', 'gradeMin'], ['maxgr', '', 'gradeMax'], ['ped', ''],
  ['TVGroupID', ''], ['TVGroupID', ''], ['TVGroupID', ''], ['TVGroupID', ''], ['diamondid', ''],
];
const bindings = [
  ['tpg', 'gradingSelection', 'graders'], ['mingr', 'gradeMin', 'grades'],
  ['maxgr', 'gradeMax', 'grades'], ['minprc', 'priceMin'], ['minyr', 'year'], ['maxyr', 'year'],
];
const graders = { CGC: 'CGC', CBCS: 'CBCS', 'CGC+CBCS': 'all' };
const grades = {
  '0.5': '5', '1.0': '10', '1.5': '15', '1.8': '18', '2.0': '20',
  '2.5': '25', '3.0': '30', '3.5': '35', '4.0': '40', '4.5': '45',
  '5.0': '50', '5.5': '55', '6.0': '60', '6.5': '65', '7.0': '70',
  '7.5': '75', '8.0': '80', '8.5': '85', '9.0': '90', '9.2': '92',
  '9.4': '94', '9.6': '96', '9.8': '98', '9.9': '99', '10.0': '100',
};

function reviewedMethod(method) {
  return method.endpoint === endpoint && method.adapterId === 'mycomicshop-advanced' &&
    method.bindings?.length === bindings.length && bindings.every(([parameter, input, valueMap]) => {
      const binding = method.bindings.find(item => item?.parameter === parameter);
      return binding?.input === input && binding.whenUnset === 'literal' &&
        binding.unsetValue === '' && binding.valueMap === valueMap && !binding.encoding;
    }) &&
    Object.keys(method.fixedQuery ?? {}).length === 2 &&
    method.fixedQuery.AffID?.purpose === 'publicAttribution' &&
    /^[A-Z0-9]{8}$/.test(method.fixedQuery.AffID.value) &&
    method.fixedQuery.isadvanced?.value === '1' && method.fixedQuery.isadvanced.purpose === 'unknownEffect' &&
    Object.entries({ graders, grades }).every(([map, values]) =>
      Object.keys(method.valueMaps?.[map] ?? {}).length === Object.keys(values).length &&
      Object.entries(values).every(([key, value]) => method.valueMaps[map][key] === value));
}

// These cases match search fields only. Public attribution was absent from the historical requests.
const scoped = [
  ['grade-minimum-80', 'observed', ['amazing spider-man 129', '80', '', '', '']],
  ['grade-maximum-80', 'observed', ['amazing spider-man 129', '', '80', '', '']],
  ['minimum-price', 'applied', ['amazing spider-man 129', '', '', '2250', '']],
];

export function myComicShop(criteria, dealer, planCompanyLinks, onInvalidConfiguration = () => {}) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'advanced' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  if (!method || !reviewedMethod(method)) {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable',
      reason: 'MyComicShop’s advanced search configuration is unavailable or could not be used safely.' };
  }

  const { title, issue, certification, companies, includeForeign } = criteria;
  const issueKeyword = /^#\d+$/.test(issue) ? issue.slice(1) : issue;
  const query = [title, issueKeyword].filter(Boolean).join(' ');
  const coverage = planCompanyLinks(companies, { groups: [['CGC', 'CBCS']], singles: ['CGC', 'CBCS'] });
  const anyCertified = certification === 'certified' && !companies.length;
  const usd = dealer.currency.mode === 'fixed' && dealer.currency.code === 'USD';
  const priceMin = usd ? criteria.priceMin : null;
  const gradeMin = grades[criteria.gradeMin];
  const gradeMax = grades[criteria.gradeMax];
  const unenforced = [];

  if (coverage.omittedCompanies.length) {
    unenforced.push(`Unsupported grading companies on this method: ${coverage.omittedCompanies.join(', ')}.`);
  }
  if (criteria.priceMin !== null && !usd) unenforced.push('Minimum price: compatible USD filtering is unavailable.');
  if (criteria.priceMax !== null) unenforced.push(`Maximum price $${criteria.priceMax}: MyComicShop has no verified maximum-price filter.`);
  if (certification === 'raw') unenforced.push('Raw-only filtering is unavailable at MyComicShop.');
  if (!includeForeign) unenforced.push('Foreign-edition exclusion is unavailable at MyComicShop.');
  if (!query && !gradeMin && !gradeMax && priceMin === null && !anyCertified && !coverage.supportedCompanies.length) {
    return { ...identity, status: 'unavailable', unenforced,
      reason: 'No requested criterion can be sent to MyComicShop. Add a title, issue keyword, documented grade, minimum price or supported grading selection.' };
  }

  const approximate = [];
  const codes = ['mycomicshop-affiliate', 'mycomicshop-advanced-default'];
  if (title) approximate.push(`Title: ${title}. MyComicShop searches it as keywords.`);
  if (issue) approximate.push(`Issue: ${issue}. MyComicShop searches it as a keyword.`);
  if (query) codes.push('mycomicshop-broadening');
  if (gradeMin || gradeMax) {
    codes.push('mycomicshop-grade-stock');
    if (!anyCertified && !coverage.certificationEnforced) {
      unenforced.push('Raw grade intervals: native numeric bounds cannot guarantee inclusive overlap for raw listings.');
    }
  }
  if (priceMin !== null) codes.push('mycomicshop-price-basis');
  if (anyCertified) codes.push('mycomicshop-certified-coverage');
  if (certification === 'raw') unenforced.push('Certified comics may appear.');
  if (certification === 'certified' && companies.length && !coverage.supportedCompanies.length) {
    unenforced.push('The requested grading-company filter could not be applied. Raw comics may appear.');
  }
  if (includeForeign) codes.push('mycomicshop-foreign-coverage');
  else unenforced.push('Foreign editions may still appear.');
  if (coverage.supportedCompanies.length && coverage.omittedCompanies.length) codes.push('partial-companies');

  const links = coverage.selections.map(selection => {
    const companyLabel = selection.join(' or ');
    const grader = selection.length === 2 || anyCertified ? graders['CGC+CBCS'] :
      (graders[selection[0]] ?? '');
    const values = { query, gradeMin, gradeMax, priceMin, grader };
    const url = new URL(method.endpoint);
    for (const [parameter, fallback, input] of fields) url.searchParams.append(parameter, values[input] ?? fallback);
    url.searchParams.set('AffID', method.fixedQuery.AffID.value);
    const outgoing = [query, gradeMin ?? '', gradeMax ?? '', priceMin ?? '', grader];
    const scope = scoped.find(([, , expected]) => expected.every((value, index) => value === outgoing[index]));
    const record = scope && dealer.evidence[scope[0]];
    const verified = record?.kind === 'browser' && record.state !== 'superseded' &&
      record.coverage === 'scopedConfirmation' && record.scope.methodId === method.id &&
      record.scope.applicability === 'exactTestCase';
    const applied = [], observed = [], incomplete = [];
    if (gradeMin || gradeMax) {
      const description = gradeMin && gradeMax ?
        (gradeMin === gradeMax ? criteria.gradeMin : `${criteria.gradeMin}–${criteria.gradeMax}`) :
        gradeMin ? `${criteria.gradeMin} or higher` : `${criteria.gradeMax} or lower`;
      (verified && scope[1] === 'observed' ? observed : incomplete).push(`Grade: ${description}`);
    }
    if (priceMin !== null) {
      (verified && scope[1] === 'applied' ? applied : incomplete).push(`Minimum advertised price: $${priceMin}`);
    }
    if (companyLabel) incomplete.push(`Grading company: ${companyLabel}`);
    if (anyCertified) incomplete.push('Third-party graded: CGC or CBCS');
    return {
      methodId: method.id, kind: method.kind, label: companyLabel || 'Advanced search', companies: selection, url: url.href,
      approximate, applied, incomplete, observed, unenforced, disclosureCodes: codes,
      evidenceIds: verified ? [scope[0]] : [],
    };
  });
  return { ...identity, status: 'generated', links, companyCoverage: {
    requested: companies, supported: coverage.supportedCompanies, omitted: coverage.omittedCompanies,
    certificationEnforced: anyCertified || coverage.certificationEnforced,
  } };
}
