import { grades } from './criteria.mjs';

const routes = {
  basic: 'https://wtccomics.com/search',
  catalog: 'https://wtccomics.com/collections/all',
};
const companiesSupported = ['CGC', 'CBCS', 'PSA'];
const availabilityParameter = 'filter.v.availability';
const gradeParameter = 'filter.p.m.dpl.grade';
const graderParameter = 'filter.p.m.dpl.professional_grader';
const minPrice = 'filter.v.price.gte';
const maxPrice = 'filter.v.price.lte';

export function wtcComics(criteria, dealer, planCompanyLinks, onInvalidConfiguration) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const { title, issue, certification, companies, gradeMin, gradeMax, priceMin, priceMax, includeForeign } = criteria;
  const route = title ? 'basic' : 'catalog';
  const method = dealer.methods.find(item => item.id === route && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  const gradeLabels = method?.valueMaps?.['grade-labels'];
  const inferred = method?.valueMaps?.['inferred-grade-labels'];
  const graders = method?.valueMaps?.graders;
  const defaults = method?.fixedQuery;
  if (method?.endpoint !== routes[route] || method.adapterId !== 'wtc-marketplace' ||
      defaults?.[availabilityParameter]?.value !== '1' ||
      defaults[availabilityParameter].purpose !== 'unavoidableRestriction' ||
      !gradeLabels || !inferred || !companiesSupported.every(company => typeof graders?.[company] === 'string') ||
      ![gradeParameter, graderParameter, minPrice, maxPrice].every(parameter =>
        method.bindings?.some(binding => binding.parameter === parameter)) ||
      (route === 'basic' && (defaults?.['options[prefix]']?.value !== 'last' ||
        defaults?.sort_by?.value !== 'relevance' || !method.bindings?.some(binding => binding.parameter === 'q')))) {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable', reason: 'WTC Comics search is unavailable or could not be used safely.' };
  }

  const plan = planCompanyLinks(companies, { combined: companiesSupported });
  const holders = companiesSupported.filter(company => plan.supportedCompanies.includes(company));
  const incomplete = [];
  const approximate = [];
  const unenforced = [];
  const disclosureCodes = ['wtc-availability'];
  const keywords = title ? [title, issue && `#${issue.replace(/^#/, '')}`].filter(Boolean).map(term => JSON.stringify(term)).join(' ') : '';
  if (title) {
    approximate.push(`Title: ${title}`);
    if (issue) approximate.push(`Issue: ${issue}`);
    disclosureCodes.push('wtc-keywords');
  } else if (issue) unenforced.push('Issue-only keyword matching is unverified.');
  if (certification === 'raw') unenforced.push('Raw-only filtering is unenforced. Certified comics may appear.');
  if (certification === 'certified' && !plan.certificationEnforced) {
    unenforced.push('Certified-only filtering is unenforced. Raw comics may appear.');
  }
  if (plan.omittedCompanies.length) unenforced.push(`Unsupported grading companies: ${plan.omittedCompanies.join(', ')}.`);
  if (holders.length) {
    incomplete.push(`Grading ${holders.length === 1 ? 'company' : 'companies'}: ${holders.join(' or ')}`);
    disclosureCodes.push('wtc-grader-tags');
  }
  if (!includeForeign) unenforced.push('Foreign editions may still appear.');

  const labels = [];
  if (gradeMin || gradeMax) {
    const requested = grades.map(([grade]) => grade).filter(grade =>
      (!gradeMin || Number(grade) >= Number(gradeMin)) && (!gradeMax || Number(grade) <= Number(gradeMax)));
    const byGrade = new Map();
    for (const label of Object.values(gradeLabels)) {
      const numeric = Number(label.split(' ', 1)[0]).toFixed(1);
      if (!byGrade.has(numeric)) byGrade.set(numeric, []);
      byGrade.get(numeric).push(label);
    }
    const missing = [];
    let usedInference = false;
    for (const grade of requested) {
      if (byGrade.has(grade)) labels.push(...byGrade.get(grade));
      else if (Object.hasOwn(inferred, grade)) {
        labels.push(inferred[grade]);
        usedInference = true;
      } else missing.push(grade);
    }
    if (missing.length) unenforced.push(`Grade values without a WTC Comics filter: ${missing.join(', ')}.`);
    if (usedInference) disclosureCodes.push('wtc-inferred-grade');
    if (labels.length) {
      const description = gradeMin && gradeMax ? (gradeMin === gradeMax ? gradeMin : `${gradeMin}–${gradeMax}`) :
        gradeMin ? `${gradeMin} or higher` : `${gradeMax} or lower`;
      if (missing.length || !plan.certificationEnforced) approximate.push(`Grade: ${description}`);
      else incomplete.push(`Grade: ${description}`);
      if (!plan.certificationEnforced) disclosureCodes.push('wtc-grade-labels');
    }
  }

  const usd = dealer.currency.mode === 'unknown' ||
    (dealer.currency.mode === 'fixed' && dealer.currency.code === 'USD');
  const priceRequested = priceMin !== null || priceMax !== null;
  const priced = usd && priceRequested;
  if (priced) {
    if (priceMin !== null) incomplete.push(`Minimum asking price: $${priceMin}`);
    if (priceMax !== null) incomplete.push(`Maximum asking price: $${priceMax}`);
    disclosureCodes.push('wtc-usd-price');
  } else if (priceRequested) unenforced.push('Price bounds require the United States / USD storefront.');
  if (priced || labels.length) disclosureCodes.push('wtc-market-switch');

  if (!keywords && !holders.length && !labels.length && !priced) {
    return { ...identity, status: 'unavailable', unenforced, reason: 'No requested criteria can be sent to WTC Comics.' };
  }

  const url = new URL(method.endpoint);
  const query = url.searchParams;
  if (keywords) {
    query.append('q', keywords);
    query.append('options[prefix]', defaults['options[prefix]'].value);
  }
  query.append(availabilityParameter, defaults[availabilityParameter].value);
  if (priced) {
    if (priceMin !== null || keywords) query.append(minPrice, priceMin ?? '');
    if (priceMax !== null) query.append(maxPrice, priceMax);
  }
  for (const company of holders) query.append(graderParameter, graders[company]);
  for (const label of labels) query.append(gradeParameter, label);
  if (keywords && (priced || holders.length || labels.length)) query.append('sort_by', defaults.sort_by.value);

  return { ...identity, status: 'generated', links: [{
    methodId: method.id, kind: method.kind, label: title ? 'Keyword search' : 'Catalog search', companies: holders,
    url: url.href, applied: ['In-stock filter'], incomplete, approximate, unenforced, disclosureCodes,
  }], companyCoverage: {
    requested: companies, supported: holders, omitted: plan.omittedCompanies,
    certificationEnforced: plan.certificationEnforced,
  } };
}
