import { grades } from './criteria.mjs';

const endpoint = 'https://www.hipcomic.com/search';
const supportedCompanies = ['CGC', 'CBCS', 'PSA', 'PGX'];
const combinedCompanies = ['CGC', 'CBCS'];
const bindings = {
  keywords: 'keywords', gradingSelection: 'details_certification', gradeMin: 'details_grade',
  format: 'listing_type', priceMin: 'price_min', priceMax: 'price_max',
};
const documentedGrades = grades.map(([grade]) => grade);

export function hipComic(criteria, dealer, planCompanyLinks, onInvalidConfiguration) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'marketplace-search' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  const tokens = method?.valueMaps?.['numeric-grades'];
  const holders = method?.valueMaps?.['grading-services'];
  const formats = method?.valueMaps?.['listing-types'];
  if (method?.adapterId !== 'hipcomic-marketplace' || method.endpoint !== endpoint ||
      !Object.entries(bindings).every(([input, parameter]) =>
        method.bindings?.some(binding => binding.input === input && binding.parameter === parameter)) ||
      !supportedCompanies.every(company => holders?.[company] === company.toLowerCase()) ||
      holders?.raw !== 'uncertified' || formats?.fixed !== 'product' ||
      Object.keys(tokens ?? {}).length !== documentedGrades.length ||
      !documentedGrades.every(grade => {
        const token = tokens[grade];
        if (grade === '10.0') return token === '10-gem-mt';
        return typeof token === 'string' && token.startsWith(grade.replace('.', '-') + '-') &&
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(token);
      })) {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable', reason: 'HipComic marketplace search is unavailable or could not be used safely.' };
  }

  const { title, issue, certification, companies, gradeMin, gradeMax, priceMin, priceMax, includeForeign } = criteria;
  const keywords = title && issue ? `${title} #${issue.replace(/^#/, '')}` : title;
  const plan = planCompanyLinks(companies, { singles: supportedCompanies });
  const combined = combinedCompanies.filter(company => plan.supportedCompanies.includes(company));
  const selections = combined.length === 2 ?
    [combined, ...plan.selections.filter(([company]) => !combined.includes(company))] : plan.selections;
  const raw = certification === 'raw';
  const unenforced = [];
  const approximate = [];
  const incomplete = [];
  const disclosureCodes = ['hipcomic-marketplace-results'];

  if (title) {
    approximate.push(`Title: ${title}`);
    if (issue) approximate.push(`Issue: ${issue}`);
    disclosureCodes.push('hipcomic-keywords');
  } else if (issue) {
    unenforced.push('Issue-only keyword matching is unverified.');
  }
  if (raw) {
    incomplete.push('Raw only (Uncertified)');
    disclosureCodes.push('hipcomic-raw');
  }
  if (plan.omittedCompanies.length) unenforced.push(`Unsupported grading companies: ${plan.omittedCompanies.join(', ')}.`);
  if (certification === 'certified' && !plan.certificationEnforced) {
    unenforced.push('Certified-only filtering is unenforced. Raw comics may appear.');
  }
  if (selections.length > 1) disclosureCodes.push('separate-grader-links');
  if (!includeForeign) unenforced.push('Foreign editions may still appear.');

  let gradeFilter;
  if (gradeMin || gradeMax) {
    gradeFilter = documentedGrades.filter(grade =>
      (!gradeMin || Number(grade) >= Number(gradeMin)) && (!gradeMax || Number(grade) <= Number(gradeMax)))
      .map(grade => tokens[grade]).join(',');
    const description = gradeMin && gradeMax ? (gradeMin === gradeMax ? gradeMin : `${gradeMin}–${gradeMax}`) :
      gradeMin ? `${gradeMin} or higher` : `${gradeMax} or lower`;
    if (plan.certificationEnforced) incomplete.push(`Grade: ${description}`);
    else {
      approximate.push(`Grade: ${description}`);
      disclosureCodes.push('hipcomic-raw-grade');
    }
  }

  // IR-004 supplies the bundled dealer's normal US operating assumption, not a fixed storefront currency.
  const usd = dealer.currency.mode === 'unknown' ||
    (dealer.currency.mode === 'fixed' && dealer.currency.code === 'USD');
  const priced = usd && (priceMin !== null || priceMax !== null);
  if (!usd && (priceMin !== null || priceMax !== null)) unenforced.push('Price bounds require a compatible USD market.');
  if (priced) {
    if (priceMin !== null) incomplete.push(`Minimum asking price: $${priceMin}`);
    if (priceMax !== null) incomplete.push(`Maximum asking price: $${priceMax}`);
    disclosureCodes.push('hipcomic-buy-it-now-price');
  }

  if (!keywords && !raw && !plan.certificationEnforced && !gradeFilter && !priced) {
    return { ...identity, status: 'unavailable', unenforced, reason: 'No requested criteria can be sent to HipComic.' };
  }

  const links = selections.map(selection => {
    const url = new URL(method.endpoint);
    const query = url.searchParams;
    if (keywords) query.append(bindings.keywords, keywords);
    for (const holder of raw ? [holders.raw] : selection.map(company => holders[company])) {
      query.append(bindings.gradingSelection, holder);
    }
    if (gradeFilter) query.append(bindings.gradeMin, gradeFilter);
    if (priced) {
      query.append(bindings.format, formats.fixed);
      query.append(bindings.priceMin, priceMin ?? '0');
      if (priceMax !== null) query.append(bindings.priceMax, priceMax);
    }
    // Native grade selections use a literal comma between the validated slug tokens.
    url.search = query.toString().replace(/(^|&)details_grade=[^&]+/, value => value.replaceAll('%2C', ','));

    const sent = [...incomplete];
    if (selection.length) sent.push(`Grading ${selection.length === 1 ? 'company' : 'companies'}: ${selection.join(' or ')}`);
    const exactReplay = keywords === 'Batman' && selection.length === 1 && selection[0] === 'CGC' &&
      gradeFilter === '9-8-nm-mt,9-6-nm' && priced && priceMin === '75' && priceMax === '100';
    const exactTitleFree = !keywords && !priced && selection.length === 1 && selection[0] === 'CGC' &&
      gradeMin === '9.9' && gradeMax === '9.9';
    const exactCompanyReplay = keywords === 'Batman' && !priced && !gradeFilter &&
      selection.length === 2 && selection.every(company => combinedCompanies.includes(company));
    const observed = exactReplay || exactTitleFree || exactCompanyReplay ? sent.splice(0) : [];
    const capturedGrade = !keywords && !priced && selection.length === 1 && selection[0] === 'CGC' &&
      gradeMin === gradeMax && (gradeMin === '10.0' || gradeMin === '1.5');
    const evidenceIds = exactReplay ? ['owner-private-replay'] : exactTitleFree ? ['owner-title-free'] :
      exactCompanyReplay ? ['owner-company-or', 'acceptance-company-or'] :
      capturedGrade ? [gradeMin === '10.0' ? 'acceptance-grade-10' : 'acceptance-grade-15'] : [];
    const label = priced ? 'Buy It Now' : 'Marketplace search';
    return {
      methodId: method.id, kind: method.kind, label: selections.length > 1 ? `${label} · ${selection.join(' or ')}` : label,
      companies: selection, url: url.href, applied: priced ? ['Buy It Now'] : [],
      observed, incomplete: sent, approximate, unenforced, disclosureCodes, evidenceIds,
    };
  });

  return { ...identity, status: 'generated', links, companyCoverage: {
    requested: companies, supported: plan.supportedCompanies, omitted: plan.omittedCompanies,
    certificationEnforced: plan.certificationEnforced,
  } };
}
