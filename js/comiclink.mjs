const routes = [
  ['exchange', 'Exchange', 'https://clinkexchange.com/search_adv.asp', 'where_forsale'],
  ['auction', 'Auctions', 'https://www.comiclink.com/search_adv.asp', 'where_auctions'],
];
const queryOrder = [
  'all', 'TITLE', 'TITLEOPT', 'ISSUE', 'Condition', 'ConditionTo', 'CGC_CBCS', 'CGC', 'CBCS',
  'CensusRank', 'SearchPageQuality', 'Pedigree', 'publisher', 'PRICEF', 'PRICET',
  'issue_year_from', 'issue_year_to', 'DESCRIPTION', 'DESCRIPTIONOPT', 'SearchRemarks', 'SearchCGC', 'EXCLUDE',
  'CATEGORIES', 'WCATEGORIES', 'SORT', '_where_forsale', '_where_auctions', 'x', 'y',
];
const variableFields = ['TITLE', 'ISSUE', 'Condition', 'ConditionTo', 'CGC_CBCS', 'CGC', 'CBCS', 'PRICEF', 'PRICET'];
const certificationSamples = ['cl-n09', 'cl-n10', 'cl-n14', 'cl-n17', 'cl-n18'];

export const comicLinkHosts = Object.fromEntries(routes.map(([id, , endpoint]) => [id, new URL(endpoint).host]));

function planMethod([id, label, endpoint, channel], dealer, criteria, plan, onInvalidConfiguration) {
  const method = dealer.methods.find(item => item.id === id && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  if (!method) return { label, unenforced: ['Search configuration is unavailable.'] };
  const auction = id === 'auction';
  const fixed = method.fixedQuery;
  const maps = method.valueMaps;
  if (method.adapterId !== `comiclink-${id}` || method.endpoint !== endpoint ||
      fixed?.[channel]?.value !== 'y' || fixed?._where_auctions?.value !== 'y' ||
      fixed?._where_forsale?.value !== (auction ? undefined : 'y') || fixed.ExcludeSP ||
      !maps?.grades || !['CGC', 'CBCS', 'CGC+CBCS'].every(key => maps.holders?.[key] === 'YES') ||
      queryOrder.some(key => !variableFields.includes(key) && !(auction && key === '_where_forsale') &&
        typeof fixed[key]?.value !== 'string')) {
    onInvalidConfiguration();
    return { label, unenforced: ['Search configuration is unavailable.'] };
  }

  const { title, certification, companies, gradeMin, gradeMax, gradeMode, includeForeign } = criteria;
  const issue = /^#?\d+$/.test(criteria.issue) ? criteria.issue.replace(/^#/, '') : '';
  const anyCertified = certification === 'certified' && companies.length === 0;
  const selected = anyCertified ? ['CGC', 'CBCS'] : plan.supportedCompanies;
  const holder = selected.length === 2 ? 'CGC_CBCS' : selected[0];

  const gradeValues = method.valueMaps.grades;
  const lower = gradeValues[gradeMin] ?? '';
  const upper = gradeValues[gradeMax] ?? '';
  const usd = dealer.currency.mode === 'fixed' && dealer.currency.code === 'USD';
  const { priceMin, priceMax } = criteria;
  const incomplete = [];
  const observed = [];
  const unenforced = [];
  const disclosureCodes = [auction ? 'comiclink-pending-auctions' : 'comiclink-pending-exchange'];

  if (title) incomplete.push(`Title: ${title}`);
  if (issue) incomplete.push(`Issue: ${issue}`);
  if (title || issue) disclosureCodes.push('comiclink-related-titles');
  if (criteria.issue && !issue) unenforced.push('Only a single numeric issue can be sent to ComicLink.');
  if (holder === 'CGC_CBCS') {
    incomplete.push('Grading companies: CGC and CBCS');
    disclosureCodes.push('comiclink-combined-holders');
  }
  if (anyCertified) {
    unenforced.push('Comprehensive any-certified coverage is unenforced. This search covers CGC and CBCS.');
  }
  if (plan.omittedCompanies.length) {
    unenforced.push(`Requested companies without enforceable coverage: ${plan.omittedCompanies.join(', ')}.`);
  }
  if (certification === 'certified' && !holder) {
    unenforced.push('Certified-only is unenforced for this company selection.');
  }
  if (certification === 'raw') unenforced.push('Raw-only is unenforced. Certified books may appear.');
  if (!includeForeign) unenforced.push('Foreign-edition exclusion is unenforced. Foreign editions may appear.');

  if (gradeMin && !lower) unenforced.push(`Minimum grade ${gradeMin} has no documented mapping for ${label}.`);
  if (gradeMax && !upper) unenforced.push(`Maximum grade ${gradeMax} has no documented mapping for ${label}.`);
  if (lower || upper) {
    incomplete.push(`Grade: ${lower && upper ? (gradeMin === gradeMax ? gradeMin : `${gradeMin}–${gradeMax}`) :
      lower ? `${gradeMin} or higher` : `${gradeMax} or lower`}`);
    if (!holder) unenforced.push('Raw grade intervals: these numeric bounds cannot guarantee inclusive overlap.');
    if (!auction && title.toLowerCase() === 'batman' && !criteria.issue && holder === 'CGC_CBCS' &&
        gradeMode === 'max' && gradeMax === '3.0' && priceMin === null && priceMax === null) {
      disclosureCodes.push('comiclink-ng-leakage');
    }
    if (!auction && !title && !criteria.issue && holder === 'CGC_CBCS' && gradeMin === '9.9' && gradeMax === '10.0' &&
        priceMin === null && priceMax === null) disclosureCodes.push('comiclink-pg-leakage');
  }

  const hasPrice = priceMin !== null || priceMax !== null;
  const withholdPrice = hasPrice && !auction && holder === 'CBCS' && Boolean(lower && upper);
  const sendPrice = usd && hasPrice && !withholdPrice;
  if (withholdPrice) disclosureCodes.push('comiclink-cbcs-bounded-price');
  if (certification === 'certified' && !holder) unenforced.push('Raw comics may appear.');
  if (sendPrice) disclosureCodes.push(auction ? 'comiclink-current-bid' : 'comiclink-asking-price');
  for (const [label, price] of [['Minimum price', priceMin], ['Maximum price', priceMax]]) {
    if (price === null) continue;
    const note = `${label}: $${price}`;
    if (sendPrice) incomplete.push(note);
    else unenforced.push(`${note} was omitted.`);
  }
  if (!title && !issue && !lower && !upper && !holder && !sendPrice) return { label, unenforced };

  const inputs = {
    TITLE: title, ISSUE: issue, Condition: lower, ConditionTo: upper,
    CGC_CBCS: undefined, CGC: undefined, CBCS: undefined,
    PRICEF: sendPrice ? priceMin ?? '' : '', PRICET: sendPrice ? priceMax ?? '' : '',
  };
  if (holder) inputs[holder] = maps.holders[holder === 'CGC_CBCS' ? 'CGC+CBCS' : holder];
  const url = new URL(endpoint);
  for (const key of queryOrder) {
    const value = Object.hasOwn(inputs, key) ? inputs[key] : fixed[key]?.value;
    if (value !== undefined) url.searchParams.append(key, value);
  }
  url.searchParams.append(channel, fixed[channel].value);

  let evidenceId;
  if (holder && holder !== 'CGC_CBCS') {
    if (includeForeign && !plan.omittedCompanies.length) evidenceId = certificationSamples.find(evidenceId => {
      const record = dealer.evidence[evidenceId];
      const sample = record?.scope?.inputs;
      return record?.kind === 'browser' && record.coverage === 'sample' && record.state !== 'superseded' &&
        record.scope?.methodId === id && record.scope.applicability === 'exactTestCase' &&
        sample?.route === 'complete-advanced' && sample.title === title && sample.issue === criteria.issue &&
        sample.gradingCompanies?.length === 1 && sample.gradingCompanies[0] === holder &&
        sample.gradeMin === (gradeMin ?? '') && sample.gradeMax === (gradeMax ?? '') &&
        sample.priceMin === (priceMin ?? '') && sample.priceMax === (priceMax ?? '') &&
        sample.priceMin === inputs.PRICEF && sample.priceMax === inputs.PRICET;
    });
    (evidenceId ? observed : incomplete).push(`Grading company: ${holder}`);
  }

  return {
    methodId: id, kind: method.kind, label, companies: selected, url: url.href,
    applied: [], approximate: [], observed, incomplete, unenforced, disclosureCodes,
    evidenceIds: evidenceId ? [evidenceId] : [],
  };
}

export function comicLink(criteria, dealer, planCompanyLinks, onInvalidConfiguration) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName };
  const plan = planCompanyLinks(criteria.companies, { combined: ['CGC', 'CBCS'] });
  const outcomes = routes.map(route => {
    try {
      return planMethod(route, dealer, criteria, plan, onInvalidConfiguration);
    } catch {
      onInvalidConfiguration();
      return { label: route[1], unenforced: ['Search configuration is unavailable.'] };
    }
  });
  const links = outcomes.filter(item => item.url);
  if (!links.length) return {
    ...identity, status: 'unavailable', links,
    reason: 'No requested criterion can be sent to ComicLink. Add a title, numeric issue, mapped grade, supported grading company or price.',
    unenforced: [...new Set(outcomes.flatMap(item => item.unenforced))],
  };
  for (const item of outcomes.filter(item => !item.url)) {
    for (const link of links) {
      link.unenforced.push(`${item.label} search unavailable for this request.`);
    }
  }
  return {
    ...identity, status: 'generated', links,
    companyCoverage: {
      requested: criteria.companies, supported: plan.supportedCompanies,
      omitted: plan.omittedCompanies, certificationEnforced: plan.certificationEnforced,
    },
  };
}
