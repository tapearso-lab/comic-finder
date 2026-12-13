import { grades } from './criteria.mjs';

const endpoint = 'https://comics.ha.com/c/search/results.zx';
const profile = {
  si: '1', live_state: '5318', dept: '1938', dept_child: '4385',
  mode: 'live', page: '48~1', ic: 'KeywordSearch-A-071316',
};
const order = ['term', 'si', 'live_state', 'curr_bid', 'dept', 'dept_child', 'comic_grade', 'service', 'mode', 'page', 'ic', 'ic4'];
const companyTokens = { CBCS: '1819', CGC: '1840', PSA: '3556' };
const supportedCompanies = Object.keys(companyTokens);

export function heritageAuctions(criteria, dealer, planCompanyLinks, onInvalidConfiguration) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'current-auctions' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  const defaults = method?.fixedQuery;
  const gradeTokens = method?.valueMaps?.['numeric-grades'];
  const services = method?.valueMaps?.['grading-services'];
  const serviceProfile = method?.valueMaps?.['service-refinement'];
  if (method?.endpoint !== endpoint || method.adapterId !== 'heritage-current-auctions' ||
      !Object.entries(profile).every(([key, value]) => defaults?.[key]?.value === value) ||
      serviceProfile?.si !== '2' || serviceProfile?.ic4 !== 'Refine-GradingService-102615' ||
      Object.keys(serviceProfile).length !== 2 ||
      services?.raw !== '4156' ||
      !supportedCompanies.every(company => services?.[company] === companyTokens[company]) ||
      Object.keys(gradeTokens ?? {}).length !== grades.length ||
      !grades.every(([grade]) => gradeTokens[grade] === String(Number(grade) * 10))) {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable', reason: 'Heritage Current Auctions is unavailable or could not be used safely.' };
  }

  const { title, issue, certification, companies, gradeMin, gradeMax, priceMin, priceMax, includeForeign } = criteria;
  const anyCertified = certification === 'certified' && !companies.length;
  const plan = planCompanyLinks(companies, { combined: supportedCompanies });
  const selectedCompanies = supportedCompanies.filter(company => anyCertified || plan.supportedCompanies.includes(company));
  const raw = certification === 'raw';
  const certified = selectedCompanies.length > 0;
  const service = raw ? services.raw : certified ? selectedCompanies.map(company => services[company]).join('~') : undefined;
  const unenforced = [];
  const approximate = [];
  const incomplete = [];
  const observed = [];
  const disclosureCodes = ['heritage-current-auctions'];
  const term = title && issue ? `${title} #${issue.replace(/^#/, '')}` : title;
  if (title) {
    approximate.push(`Title: ${title}`);
    if (issue) approximate.push(`Issue: ${issue}`);
    disclosureCodes.push('heritage-keywords');
  } else if (issue) {
    unenforced.push('Issue-only keyword matching is unverified.');
  }
  if (plan.omittedCompanies.length) unenforced.push(`Unsupported grading companies: ${plan.omittedCompanies.join(', ')}.`);
  if (certification === 'certified' && !certified) unenforced.push('Certified-only filtering is unenforced. Raw comics may appear.');
  if (raw) incomplete.push('Raw only (Uncertified)');
  const companyDescription = selectedCompanies.length === 1 ? `Grading company: ${selectedCompanies[0]}` :
    `Grading companies: ${selectedCompanies.join(' or ')}`;
  if (anyCertified) disclosureCodes.push('heritage-certified-coverage');
  if (!includeForeign) unenforced.push('Foreign editions may still appear.');

  const lower = gradeTokens[gradeMin];
  const upper = gradeTokens[gradeMax];
  let comicGrade;
  let certifiedGrade;
  if (gradeMin || gradeMax) {
    if ((!gradeMin || lower) && (!gradeMax || upper)) {
      comicGrade = `~~${lower ?? ''}t${upper ?? gradeTokens['10.0']}`;
      const description = gradeMin && gradeMax ? (gradeMin === gradeMax ? gradeMin : `${gradeMin}–${gradeMax}`) :
        gradeMin ? `${gradeMin} or higher` : `${gradeMax} or lower`;
      if (!certified) {
        approximate.push(`Grade: ${description}`);
        disclosureCodes.push('heritage-group-grades');
      } else {
        certifiedGrade = `Grade: ${description}`;
      }
    } else {
      unenforced.push('Grade bounds were omitted because a requested grade lacks a documented native value.');
    }
  }

  let currentBid;
  if (priceMin !== null || priceMax !== null) {
    if (dealer.currency.mode !== 'fixed' || dealer.currency.code !== 'USD') {
      unenforced.push('Current-bid bounds require a compatible USD search.');
    } else if ([priceMin, priceMax].some(value => value !== null && !/^\d+$/.test(value))) {
      unenforced.push('Current-bid bounds were omitted because Heritage requires positive whole-dollar amounts.');
    } else if (priceMax === '0') {
      unenforced.push('A $0 maximum cannot be sent because Heritage requires positive whole-dollar amounts.');
    } else {
      const minimum = priceMin === '0' ? null : priceMin;
      if (priceMin === '0') unenforced.push('A $0 minimum cannot be sent because Heritage requires positive whole-dollar amounts.');
      if (minimum !== null || priceMax !== null) {
        currentBid = `~~${minimum ?? ''}t${priceMax ?? ''}`;
        if (minimum !== null) incomplete.push(`Minimum current bid: $${minimum}`);
        if (priceMax !== null) incomplete.push(`Maximum current bid: $${priceMax}`);
        disclosureCodes.push('heritage-current-bid');
      }
    }
  }

  if (!term && !service && !comicGrade && !currentBid) {
    return { ...identity, status: 'unavailable', unenforced, reason: 'No requested criteria can be sent to Heritage Current Auctions.' };
  }

  const url = new URL(method.endpoint);
  // Title-free service refinements have their own captured navigation profile.
  const serviceRefinement = !term && !comicGrade && !currentBid && certified;
  // The title-free integrated owner replay used the facet scope with keyword navigation.
  const titleFreeCombination = !term && selectedCompanies.length > 1;
  const values = { term: term || undefined, curr_bid: currentBid, comic_grade: comicGrade, service,
    si: titleFreeCombination ? serviceProfile.si : undefined };
  for (const key of order) {
    if (serviceRefinement && key === 'ic') continue;
    const value = (serviceRefinement ? serviceProfile[key] : undefined) ?? values[key] ?? defaults[key]?.value;
    if (value !== undefined) url.searchParams.append(key, value);
  }

  const exactReplay = term === 'batman' && service === services.CGC && comicGrade === '~~65t65' && currentBid === '~~1850t1850';
  const observedOr = serviceRefinement && service === '1819~3556';
  const observedHighRange = term === 'batman' && !service && !currentBid && comicGrade === '~~96t98';
  const observedIntegrated = titleFreeCombination && service === '1819~3556' &&
    comicGrade === '~~30t98' && currentBid === '~~t1850';
  const negativeIntegrated = term === 'batman' && service === '1819~3556' &&
    comicGrade === '~~92t98' && currentBid === '~~t1850';
  if (certifiedGrade && !observedIntegrated) incomplete.unshift(certifiedGrade);
  if (certified) (observedOr || observedIntegrated ? observed : incomplete).push(companyDescription);
  if (exactReplay) observed.push(...incomplete.splice(0));
  if (observedHighRange) observed.push('Grade 9.8 within the requested range');
  if (observedIntegrated) observed.push('Grades 3.0 and 9.8 within the requested range');
  const evidenceIds = [];
  if (exactReplay) evidenceIds.push('private-replay');
  if (observedOr) evidenceIds.push('service-or');
  if (observedHighRange) evidenceIds.push('high-grade-range');
  if (observedIntegrated) evidenceIds.push('owner-integrated-sample');
  if (negativeIntegrated) evidenceIds.push('owner-integrated-empty');

  return { ...identity, status: 'generated', links: [{
    methodId: method.id, kind: method.kind, label: 'Current Auctions', companies: selectedCompanies,
    url: url.href, applied: ['Current Auctions · Comics'], observed, incomplete, approximate, unenforced, disclosureCodes,
    evidenceIds,
  }], companyCoverage: {
    requested: companies, supported: selectedCompanies, omitted: plan.omittedCompanies, certificationEnforced: certified,
  } };
}
