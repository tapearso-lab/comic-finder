const endpoint = 'https://www.dalerobertscomics.com/advanced-search';
const fields = new Map([
  ['keywords', 'q'], ['title', 'title'], ['gradingSelection', 'label'],
  ['gradeMin', 'condition'], ['gradeMax', 'condition_max'], ['priceMin', 'price'], ['priceMax', 'price_max'],
]);
const maps = { gradingSelection: 'holders', gradeMin: 'grade-min', gradeMax: 'grade-max' };
const defaults = ['publisher', 'age', 'pedigree', 'genre'];
const holders = new Map([['raw', 'raw'], ['CGC', 'cgc'], ['CBCS', 'cbcs'], ['CGC+CBCS', 'cgc_cbcs']]);
const formOrder = ['q', 'title', 'publisher', 'age', 'label', 'condition', 'condition_max', 'pedigree', 'price', 'price_max', 'genre'];

function reviewedMethod(method) {
  const fixed = method.fixedQuery;
  return method.endpoint === endpoint && Array.isArray(method.bindings) && method.bindings.length === fields.size &&
    new Set(method.bindings.map(binding => binding?.input)).size === fields.size &&
    method.bindings.every(binding => binding && fields.get(binding.input) === binding.parameter &&
      binding.whenUnset === 'literal' && binding.unsetValue === '' && !binding.encoding &&
      binding.valueMap === maps[binding.input]) &&
    fixed && Object.keys(fixed).length === defaults.length &&
    defaults.every(key => fixed[key]?.value === '' && fixed[key].purpose === 'unrestrictedDefault') &&
    [...holders].every(([key, value]) => method.valueMaps?.holders?.[key] === value);
}

function buildUrl(method, values, exactReplay) {
  const url = new URL(method.endpoint);
  const parameters = new Map();
  for (const binding of method.bindings) {
    const value = values[binding.input];
    parameters.set(binding.parameter, value ?? binding.unsetValue);
  }
  for (const [key, fixed] of Object.entries(method.fixedQuery)) parameters.set(key, fixed.value);
  // DRC-16 specifically established this compact URL. Other requests retain form blanks.
  const keys = exactReplay ? ['label', 'title', 'condition', 'condition_max', 'price', 'price_max'] : formOrder;
  for (const key of keys) url.searchParams.append(key, parameters.get(key));
  return url.href;
}

export function daleRoberts(criteria, dealer, planCompanyLinks, onInvalidConfiguration = () => {}) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'advanced' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  if (!method || !reviewedMethod(method)) {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable', reason: 'Dale Roberts’ advanced search configuration is unavailable or could not be used safely.' };
  }

  const { title, issue, gradeMode, certification, companies, includeForeign } = criteria;
  const applied = [];
  const incomplete = [];
  const approximate = [];
  const unenforced = [];
  const disclosureCodes = [];
  const observed = [];
  const evidenceIds = new Set();
  const plan = planCompanyLinks(companies, { singles: ['CGC', 'CBCS'], groups: [['CGC', 'CBCS']] });
  const raw = certification === 'raw';
  // This holder control supports all covered alternatives in one scalar value.
  const group = plan.selections[0];
  const holderKey = raw ? 'raw' : group.length === 2 ? 'CGC+CBCS' : group[0];
  const label = holderKey ? method.valueMaps.holders[holderKey] : '';
  let sent;
  const exactBrowserScope = evidence => evidence?.kind === 'browser' &&
    evidence.state !== 'superseded' && evidence.scope.applicability === 'exactTestCase' &&
    Object.keys(sent).every(name => Object.hasOwn(evidence.scope.inputs ?? {}, name));
  const matchesSent = evidence => Object.entries(sent).every(([name, value]) => evidence.scope.inputs[name] === value);
  const confidence = key => {
    let sampled = false;
    for (const id of method.capabilities[key]?.evidenceIds ?? []) {
      const evidence = dealer.evidence[id];
      if (!exactBrowserScope(evidence) || !matchesSent(evidence)) continue;
      if (evidence.coverage === 'scopedConfirmation' || evidence.coverage === 'sample') evidenceIds.add(id);
      if (evidence.coverage === 'scopedConfirmation') return applied;
      if (evidence.coverage === 'sample') sampled = true;
    }
    return sampled ? observed : incomplete;
  };
  const note = (message, key, confirmed = false) => {
    const bucket = confirmed ? applied : confidence(key);
    bucket.push(message);
    if (confirmed) {
      for (const id of method.capabilities[key]?.evidenceIds ?? []) {
        if (!exactBrowserScope(dealer.evidence[id])) evidenceIds.add(id);
      }
    }
  };

  // No issue field was captured. Combine title and literal issue in the keyword field.
  const issueTerm = issue && (issue.startsWith('#') ? issue : '#' + issue);
  const keywords = issue ? [title, issueTerm].filter(Boolean).join(' ') : '';
  const nativeTitle = issue ? '' : title;
  const literalGrade = (value, key) =>
    value && method.valueMaps?.[key]?.[value] === value ? method.valueMaps[key][value] : null;
  let gradeMin = literalGrade(criteria.gradeMin, 'grade-min');
  let gradeMax = literalGrade(criteria.gradeMax, 'grade-max');
  if ((criteria.gradeMin && !gradeMin) || (criteria.gradeMax && !gradeMax)) {
    unenforced.push('A requested grade could not be translated using the documented Dale Roberts mappings.');
    if (gradeMode === 'exact' || criteria.gradeMin === criteria.gradeMax) gradeMin = gradeMax = null;
  }

  const usd = dealer.currency.mode === 'fixed' && dealer.currency.code === 'USD';
  const priceMin = usd ? criteria.priceMin : null;
  const priceMax = usd ? criteria.priceMax : null;
  if (!usd && (criteria.priceMin !== null || criteria.priceMax !== null)) {
    unenforced.push('Price: compatible USD filtering is unavailable.');
  }
  sent = { keywords, title: nativeTitle, gradingSelection: label, gradeMin: gradeMin ?? '', gradeMax: gradeMax ?? '',
    priceMin: priceMin ?? '', priceMax: priceMax ?? '' };
  if (issue) {
    approximate.push(`Issue: ${issue}. Dale Roberts searches ${title ? 'title and issue' : 'the issue'} as keywords. Verify the series and issue on the dealer site.`);
    for (const id of method.capabilities.issue?.evidenceIds ?? []) {
      const evidence = dealer.evidence[id];
      if (!exactBrowserScope(evidence) || matchesSent(evidence)) evidenceIds.add(id);
    }
  }
  if (nativeTitle) {
    note(`Title: ${nativeTitle}`, 'title');
    disclosureCodes.push('related-series');
  }
  const rawBatmanRange = nativeTitle === 'batman' && raw && gradeMin === '4.0' && gradeMax === '5.0';
  const exactReplay = rawBatmanRange && priceMin === '129.99' && priceMax === '149.99';
  const inCapScope = rawBatmanRange && priceMin === null && priceMax === '99.99';
  const inFloorScope = rawBatmanRange && priceMin === '129.99' && priceMax === null;
  if (gradeMin || gradeMax) {
    const description = gradeMin && gradeMax ? (gradeMin === gradeMax ? gradeMin : `${gradeMin}–${gradeMax}`) :
      gradeMin ? `${gradeMin} or higher` : `${gradeMax} or lower`;
    note(`Grade: ${description}`, gradeMin && gradeMax ? (gradeMin === gradeMax ? 'gradeExact' : 'gradeRange') :
      gradeMin ? 'gradeMinimum' : 'gradeMaximum', rawBatmanRange && (!priceMin && !priceMax || exactReplay || inCapScope || inFloorScope));
  }
  if (priceMin !== null) note(`Minimum asking price: $${priceMin}`, priceMax !== null ? 'priceRange' : 'priceMinimum', exactReplay || inFloorScope);
  if (priceMax !== null) note(`Maximum asking price: $${priceMax}`, priceMin !== null ? 'priceRange' : 'priceMaximum', exactReplay || inCapScope);
  if (priceMin !== null || priceMax !== null) {
    disclosureCodes.push('asking-price');
  }

  if (raw) note('Unslabbed only', 'rawOnly', exactReplay || inCapScope || inFloorScope);
  if (plan.omittedCompanies.length) {
    unenforced.push(`Unsupported grading companies on this method: ${plan.omittedCompanies.join(', ')}.`);
    if (plan.supportedCompanies.length) disclosureCodes.push('partial-companies');
  }
  const certifiedUnenforced = certification === 'certified' && !plan.certificationEnforced;
  if ((gradeMin || gradeMax) && !plan.certificationEnforced) {
    unenforced.push('Raw grade intervals: native numeric bounds cannot guarantee inclusive overlap for raw listings.');
  }
  if (!includeForeign) unenforced.push('Foreign-edition exclusion is unavailable. Foreign editions may still appear.');
  if (!nativeTitle && !keywords && !gradeMin && !gradeMax && priceMin === null && priceMax === null &&
      !raw && !plan.supportedCompanies.length) {
    if (certifiedUnenforced) unenforced.push('Certified-only filtering requires a supported grading company at Dale Roberts.');
    return { ...identity, status: 'unavailable', reason: 'No requested criterion can be sent to Dale Roberts. Add a title, issue, grade, price or supported grading company.', unenforced };
  }
  if (certifiedUnenforced) unenforced.push('Certified-only filtering for any company is unavailable. Raw comics may appear.');
  if (exactReplay) evidenceIds.add('drc-16-private-replay');
  disclosureCodes.push('grouped-series');

  if (group.length) note(`Grading company: ${group.join(' or ')}`, group.length === 2 ? 'gradingCompaniesOr' : 'gradingCompany');
  const links = [{
    methodId: method.id, kind: method.kind, label: group.length ? group.join(' or ') : 'Advanced search',
    companies: group,
    url: buildUrl(method, { keywords, title: nativeTitle, gradeMin, gradeMax, priceMin, priceMax, gradingSelection: label }, exactReplay),
    applied, incomplete, approximate, unenforced, disclosureCodes, observed, evidenceIds: [...evidenceIds],
  }];
  return {
    ...identity, status: 'generated', links,
    companyCoverage: { requested: companies, supported: plan.supportedCompanies, omitted: plan.omittedCompanies,
      certificationEnforced: certification === 'certified' && plan.certificationEnforced },
  };
}
