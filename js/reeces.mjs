const endpoint = 'https://reececomics.com/search';
const priceWarning = 'Price bounds apply to advertised asking prices in USD. Shipping, taxes and fees may increase the final cost.';
const formFields = new Map([
  ['title', 'title'], ['issue', 'issue_number'], ['gradeMin', 'condition_min'],
  ['gradeMax', 'condition_max'], ['priceMin', 'price_min'], ['priceMax', 'price_max'],
  ['gradingCompanies', 'grading_company[]'],
]);
const defaults = new Map([
  ['publisher', ''], ['signature_series', '0'], ['page_quality', ''], ['since', ''], ['pedigree', ''],
]);

function reviewedMethod(method) {
  if (!Array.isArray(method.bindings) || method.bindings.length !== formFields.size ||
      new Set(method.bindings.map(binding => binding.input)).size !== formFields.size ||
      !method.bindings.every(binding => formFields.get(binding.input) === binding.parameter &&
        (binding.input === 'gradingCompanies'
          ? binding.encoding === 'repeat' && binding.valueMap === 'graders' && binding.whenUnset === 'omit'
          : binding.whenUnset === 'literal' && binding.unsetValue === '' && !binding.encoding && !binding.valueMap)) ||
      !method.fixedQuery || Object.keys(method.fixedQuery).length !== defaults.size ||
      ![...defaults].every(([key, value]) => method.fixedQuery[key]?.value === value &&
        method.fixedQuery[key].purpose === 'unrestrictedDefault') ||
      method.valueMaps?.graders?.CGC !== 'CGC' || method.valueMaps?.graders?.CBCS !== 'CBCS') {
    throw new Error('The Reece’s search configuration does not match the reviewed form.');
  }
}

function buildUrl(method, values) {
  const url = safeSearchEndpoint(method.endpoint, endpoint);
  // Preserve the captured form’s ordering and blank fields, including for the replay fixture.
  const parameters = new Map();
  for (const binding of method.bindings) {
    const value = values[binding.input];
    if (binding.encoding === 'repeat') {
      parameters.set(binding.parameter, value.map(item => method.valueMaps[binding.valueMap][item]));
    } else {
      parameters.set(binding.parameter, [value ?? binding.unsetValue]);
    }
  }
  for (const [key, fixed] of Object.entries(method.fixedQuery)) parameters.set(key, [fixed.value]);
  for (const key of [
    'title', 'issue_number', 'publisher', 'signature_series', 'page_quality',
    'condition_min', 'condition_max', 'price_min', 'price_max', 'since', 'pedigree', 'grading_company[]',
  ]) {
    for (const value of parameters.get(key)) url.searchParams.append(key, value);
  }
  return url.href;
}

export function reeces(criteria, dealer, planCompanyLinks) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'advanced' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  if (!method) return { ...identity, status: 'unavailable', reason: 'The advanced search method is unavailable.' };
  try {
    reviewedMethod(method);
    const applied = [];
    const incomplete = [];
    const unenforced = [];
    const warnings = [];
    const evidenceIds = new Set();
    const { title, issue, gradeMin, gradeMax, gradeMode, certification, companies, includeForeign } = criteria;
    let { priceMin, priceMax } = criteria;
    const priceRequested = priceMin !== null || priceMax !== null;
    if (priceRequested && (dealer.currency.mode !== 'fixed' || dealer.currency.code !== 'USD')) {
      priceMin = priceMax = null;
      unenforced.push('Price: compatible USD filtering is unavailable.');
    }
    const noBounds = !gradeMin && !gradeMax && !priceRequested;
    const isThor = title === 'thor' && issue === '148' && !companies.length;
    const thorRange = isThor && gradeMin === '4.0' && gradeMax === '6.5';
    const isAsking = (bound, amount) => bound !== null && bound.replace(/\.0+$/, '') === amount;
    const isReplay = noBounds && !companies.length &&
      ((title === 'Action Comics' && issue === '520') || isThor);
    const scopedCap = (title === 'Action Comics' && !issue && gradeMin === '9.8' && gradeMax === '9.8' &&
      companies.length === 1 && companies[0] === 'CGC' && priceMin === null && isAsking(priceMax, '100')) ||
      (thorRange && (priceMin === null || isAsking(priceMin, '50')) && isAsking(priceMax, '75'));
    const scopedMinimum = thorRange && (
      (isAsking(priceMin, '75') && priceMax === null) ||
      (isAsking(priceMin, '50') && isAsking(priceMax, '75'))
    );
    const note = (text, key, confirmed = false) => {
      (confirmed ? applied : incomplete).push(text);
      for (const id of method.capabilities[key]?.evidenceIds ?? []) evidenceIds.add(id);
    };
    if (title) note(`Title: ${title}`, 'title', isReplay);
    if (issue) note(`Issue: ${issue}`, 'issue', isReplay);
    if (gradeMin || gradeMax) {
      const description = gradeMode === 'exact' ? gradeMin :
        gradeMin && gradeMax ? `${gradeMin}–${gradeMax}` : gradeMin ? `${gradeMin} or higher` : `${gradeMax} or lower`;
      note(`Grade: ${description}`, { exact: 'gradeExact', min: 'gradeMinimum', max: 'gradeMaximum', range: 'gradeRange' }[gradeMode], thorRange && (!priceRequested || scopedCap || scopedMinimum));
      if (certification !== 'certified') {
        unenforced.push('Raw grade intervals: native numeric bounds cannot guarantee inclusive overlap for raw listings.');
      }
    }
    if (priceMin !== null || priceMax !== null) warnings.push(priceWarning);
    if (priceMin !== null) {
      note(`Minimum asking price: $${priceMin}`, priceMax === null ? 'priceMinimum' : 'priceRange', scopedMinimum);
      if (priceMax === null && !scopedMinimum) warnings.push('Minimum-only asking price was verified for the tested Thor #148 query. Enforcement for this query remains incompletely validated.');
    }
    if (priceMax !== null) note(`Maximum asking price: $${priceMax}`, 'priceMaximum', scopedCap);
    const plan = planCompanyLinks(companies, { combined: ['CGC', 'CBCS'] });
    if (certification === 'raw') {
      unenforced.push(method.limitations?.find(limit => limit.code === 'raw-filter-unenforced')?.warning ??
        'Raw-only filtering is unverified. Certified comics may appear.');
    }
    if (plan.omittedCompanies.length) {
      unenforced.push(`Unsupported grading companies on this method: ${plan.omittedCompanies.join(', ')}.`);
      if (plan.supportedCompanies.length) warnings.push(`This search includes ${plan.supportedCompanies.join(' or ')} only.`);
    }
    if (certification === 'certified' && !plan.certificationEnforced) {
      unenforced.push('Certified-only filtering is unavailable without a supported company selection. Raw comics may appear.');
    }
    if (plan.selections[0].length) {
      const exactCgcReplay = !title && !issue && gradeMin === '9.9' && gradeMax === '9.9' &&
        !priceRequested && plan.supportedCompanies.length === 1 && plan.supportedCompanies[0] === 'CGC';
      if (exactCgcReplay) {
        warnings.push('The title-free CGC 9.9 URL returned matching copies in an owner’s fresh Firefox private session. This did not establish exclusion of other grading companies.');
        evidenceIds.add('closeout-cgc-99-private');
      } else {
        warnings.push('Fresh private replay is confirmed for the tested title-free CGC 9.9 URL only. This grader query was not independently replayed in a fresh private session.');
      }
      warnings.push('The dealer’s reopened filter panel may show CGC unchecked even when it is present in the URL.');
    }
    if (!includeForeign) unenforced.push('Foreign-edition exclusion is unavailable. Foreign editions may still appear.');
    if (!title && !issue && !gradeMin && !gradeMax && priceMin === null && priceMax === null && !plan.selections[0].length) {
      return { ...identity, status: 'unavailable', reason: 'No requested criterion can be sent to Reece’s. Add a title, issue, grade, price or supported grading company.', unenforced };
    }
    if (plan.kind === 'separate') warnings.push('This dealer requires separate searches for the requested companies.');
    const links = plan.selections.map(selection => {
      const graderKey = selection.length > 1 ? 'gradingCompaniesOr' : 'gradingCompany';
      const linkEvidence = new Set(evidenceIds);
      if (selection.length) {
        for (const id of method.capabilities[graderKey]?.evidenceIds ?? []) linkEvidence.add(id);
      }
      return {
        methodId: method.id, kind: 'nativeGet', label: selection.length ? selection.join(' or ') : 'Advanced search',
        companies: selection,
        url: buildUrl(method, { title, issue, gradeMin, gradeMax, priceMin, priceMax, gradingCompanies: selection }),
        applied, incomplete: selection.length ? [...incomplete, `Grading company: ${selection.join(' or ')}`] : incomplete,
        approximate: [], unenforced, warnings, evidenceIds: [...linkEvidence],
      };
    });
    return { ...identity, status: 'generated', links,
      companyCoverage: { requested: companies, supported: plan.supportedCompanies, omitted: plan.omittedCompanies,
        certificationEnforced: certification === 'certified' && plan.certificationEnforced } };
  } catch {
    return { ...identity, status: 'unavailable', reason: 'Reece’s search configuration could not be used safely.' };
  }
}

export function safeSearchEndpoint(endpoint, approved) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.href !== approved || url.username || url.password || url.search || url.hash) {
    throw new Error('The dealer search destination is not approved.');
  }
  return url;
}
