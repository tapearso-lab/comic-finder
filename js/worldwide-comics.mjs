import { grades } from './criteria.mjs';

const endpoint = 'https://www.wwcomics.com/comic_search_results.asp';
const numericGrades = grades.map(([grade]) => grade).reverse();
const supportedCompanies = ['CGC', 'CBCS'];
const defaultParameters = [
  'customSearch', 'sortOrder', 'era', 'txtsearchParamMan', 'pedigree', 'txtsearchParamTxt',
  'txtsearchParamType', 'genre', 'btnSearch', 'prodStatus', 'PAGE', 'PageSize', 'sortBy',
];
const boundParameters = ['prodnameplural', 'issue', 'cgc', 'grade', 'txtPriceStart', 'txtPriceEnd'];
const queryOrder = [
  ...defaultParameters.slice(0, 8), 'issue', 'btnSearch', 'prodnameplural', 'grade', 'cgc',
  'prodStatus', 'txtPriceStart', 'txtPriceEnd', 'PAGE', 'PageSize', 'sortBy',
];

export function worldwideComics(criteria, dealer, planCompanyLinks, onInvalidConfiguration) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'advanced' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  const defaults = method?.fixedQuery;
  const gradeTokens = method?.valueMaps?.numericGrades;
  const holders = method?.valueMaps?.graders;
  if (method?.endpoint !== endpoint || method.adapterId !== 'worldwide-advanced' ||
      !defaultParameters.every(key => typeof defaults?.[key]?.value === 'string') ||
      defaults.txtsearchParamType.value !== 'ALL' || defaults.prodStatus.value !== 'For Sale' ||
      !boundParameters.every(key => method.bindings?.some(binding => binding.parameter === key)) ||
      !numericGrades.every(grade => gradeTokens?.[grade] === grade) ||
      holders?.certified !== 'CGC' || holders?.raw !== 'NOT_CGC') {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable', reason: 'Worldwide Comics advanced search is unavailable or could not be used safely.' };
  }

  const { title, certification, companies, gradeMin, gradeMax, priceMin, priceMax, includeForeign } = criteria;
  const issue = /^#?\d+$/.test(criteria.issue) ? criteria.issue.replace(/^#/, '') : '';
  const plan = planCompanyLinks(companies, { combined: supportedCompanies });
  const certified = certification === 'certified' && (!companies.length || plan.certificationEnforced);
  const raw = certification === 'raw';
  const compatiblePrice = dealer.currency.mode === 'fixed' && dealer.currency.code === 'USD';
  const gradesRequested = Boolean(gradeMin || gradeMax);
  const grade = certified && gradesRequested ? numericGrades.filter(value =>
    (!gradeMin || Number(value) >= Number(gradeMin)) && (!gradeMax || Number(value) <= Number(gradeMax)))
    .map(value => gradeTokens[value]).join(',') : '';
  const unenforced = [];
  if (criteria.issue && !issue) unenforced.push('Worldwide Comics can receive only a single numeric issue.');
  if (plan.omittedCompanies.length) unenforced.push(`Unsupported grading companies: ${plan.omittedCompanies.join(', ')}.`);
  if (certification === 'certified' && !certified) unenforced.push('Certification is unenforced. Raw comics may appear.');
  if (gradesRequested && !grade) unenforced.push('Grade restriction is unenforced.');
  if (!compatiblePrice && (priceMin !== null || priceMax !== null)) unenforced.push('Price bounds require a compatible USD search.');
  if (!includeForeign) unenforced.push('Foreign editions may still appear.');
  if (!title && !issue && !raw && !certified && !(compatiblePrice && (priceMin !== null || priceMax !== null))) {
    return { ...identity, status: 'unavailable', unenforced, reason: 'No requested criteria can be sent to Worldwide Comics.' };
  }

  const incomplete = [];
  const approximate = [];
  const disclosureCodes = ['worldwide-verification', 'worldwide-for-sale', 'worldwide-foreign'];
  if (title) {
    incomplete.push(`Title: ${title}`);
    disclosureCodes.push('worldwide-related-titles');
  }
  if (issue) incomplete.push(`Issue: ${issue}`);
  if (raw) {
    incomplete.push('Raw only');
    disclosureCodes.push('worldwide-raw');
  }
  if (certified) {
    disclosureCodes.push('worldwide-grouped');
    if (plan.supportedCompanies.length === 1) approximate.push(`Grading company: ${plan.supportedCompanies[0]}`);
    else incomplete.push(plan.supportedCompanies.length ? 'Grading companies: CGC or CBCS' : 'Certified only');
  }
  if (gradesRequested && !grade && certification !== 'certified') disclosureCodes.push('worldwide-raw-grade');
  if (grade) incomplete.push(`Grade: ${gradeMin && gradeMax ? (gradeMin === gradeMax ? gradeMin : `${gradeMin}–${gradeMax}`) :
    gradeMin ? `${gradeMin} or higher` : `${gradeMax} or lower`}`);
  if (compatiblePrice && (priceMin !== null || priceMax !== null)) {
    if (priceMin !== null) incomplete.push(`Minimum asking price: $${priceMin}`);
    if (priceMax !== null) incomplete.push(`Maximum asking price: $${priceMax}`);
    disclosureCodes.push('asking-price', 'worldwide-price-scope');
  }

  const values = {
    prodnameplural: title, issue, grade, cgc: raw ? holders.raw : certified ? holders.certified : undefined,
    txtPriceStart: compatiblePrice ? priceMin ?? '' : '', txtPriceEnd: compatiblePrice ? priceMax ?? '' : '',
  };
  const url = new URL(method.endpoint);
  for (const key of queryOrder) {
    const value = values[key] ?? defaults[key]?.value;
    if (value !== undefined) url.searchParams.append(key, value);
  }
  return { ...identity, status: 'generated', links: [{
    methodId: method.id, kind: method.kind, label: 'Advanced search', companies: plan.supportedCompanies,
    url: url.href, applied: [], incomplete, approximate, unenforced, disclosureCodes,
  }], companyCoverage: {
    requested: companies, supported: plan.supportedCompanies, omitted: plan.omittedCompanies,
    certificationEnforced: certified,
  } };
}
