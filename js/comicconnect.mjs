import { grades } from './criteria.mjs';

const endpoint = 'https://www.comicconnect.com/browse/';
const fields = [
  ['filtertype', ''], ['title', '', 'title'], ['issue', '', 'issue'],
  ['comments', ''], ['publisher_id', ''], ['genre', ''], ['creator', ''], ['pedigree', ''],
  ['min_grade', '', 'gradeMin', 'grades'], ['max_grade', '', 'gradeMax', 'grades'],
  ['listing_type', ''], ['grader', '999', 'grader', 'graders', 'gradingSelection'],
  ['button', ''], ['advanced_search_on', '1'],
];
const graders = { CGC: '2', CBCS: '12', PGX: '3', PSA: '19', raw: '1' };
const nativeGrades = {
  '0.5': '0.50', '1.0': '1.00', '1.5': '1.50', '1.8': '1.80', '2.0': '2.00',
  '2.5': '2.50', '3.0': '3.00', '3.5': '3.50', '4.0': '4.00', '4.5': '4.50',
  '5.0': '5.00', '5.5': '5.50', '6.0': '6.00', '6.5': '6.50', '7.0': '7.00',
  '7.5': '7.50', '8.0': '8.00', '8.5': '8.50', '9.0': '9.00', '9.2': '9.20',
  '9.4': '9.40', '9.6': '9.60', '9.8': '9.80', '9.9': '9.90', '10.0': '10.00',
};
const successors = new Map(grades.slice(1).map(([grade], index) => [grade, grades[index][0]]));
const ownerReplayId = 'owner-dec08-all-replay';

function matchesOwnerReplay(criteria, method, evidence) {
  return evidence?.kind === 'browser' && evidence.coverage === 'sample' && evidence.state !== 'superseded' &&
    evidence.scope?.methodId === method.id && evidence.scope.applicability === 'exactTestCase' &&
    criteria.title === 'Incredible Hulk' && !criteria.issue && criteria.certification === 'certified' &&
    criteria.companies.length === 1 && criteria.companies[0] === 'CGC' && criteria.gradeMode === 'range' &&
    criteria.gradeMin === '9.0' && criteria.gradeMax === '9.8' && criteria.includeForeign &&
    criteria.priceMin === null && criteria.priceMax === null;
}

function reviewedMethod(method) {
  return method.endpoint === endpoint && method.adapterId === 'comicconnect-advanced' &&
    method.bindings?.length === 5 && Object.keys(method.fixedQuery ?? {}).length === 9 &&
    fields.every(([parameter, value, input, valueMap, bindingInput = input]) => {
      if (!input) {
        const fixed = method.fixedQuery?.[parameter];
        const purpose = { filtertype: 'unknownEffect', button: 'unknownEffect',
          advanced_search_on: 'requiredTechnical' }[parameter] ?? 'unrestrictedDefault';
        return fixed?.value === value && fixed.purpose === purpose;
      }
      const binding = method.bindings.find(item => item?.parameter === parameter);
      return binding?.input === bindingInput && binding.valueMap === valueMap &&
        binding.whenUnset === 'literal' && binding.unsetValue === value && !binding.encoding;
    }) &&
    Object.entries({ graders, grades: nativeGrades }).every(([map, values]) =>
      Object.keys(method.valueMaps?.[map] ?? {}).length === Object.keys(values).length &&
      Object.entries(values).every(([key, value]) => method.valueMaps[map][key] === value));
}

function translateGrades({ gradeMin, gradeMax }, unenforced, codes) {
  const exact = gradeMin !== null && gradeMin === gradeMax;
  const lower = gradeMin;
  let upper = gradeMax;
  if (gradeMax === '9.9') {
    upper = '10.0';
    codes.push(exact ? 'comicconnect-exact-nine-nine' : 'comicconnect-maximum-nine-nine');
  } else if (exact && gradeMax === '10.0') {
    upper = null;
    unenforced.push('Exact grade 10.0 is unenforced. The search sends a 10.0 minimum only.');
  } else if (gradeMax === '10.0') {
    codes.push('comicconnect-maximum-ten');
  } else if (gradeMax) {
    upper = successors.get(gradeMax);
    codes.push('comicconnect-grade-successor');
  }

  if (!upper && (lower === '9.9' || lower === '10.0')) codes.push('comicconnect-high-grade-catalog');
  const description = lower && upper ?
    (exact ? gradeMin : `${gradeMin}–${gradeMax}`) :
    lower ? `${lower} or higher` : upper ? `${gradeMax} or lower` : null;
  return { gradeMin: nativeGrades[lower], gradeMax: nativeGrades[upper], description };
}

export function comicConnect(criteria, dealer, planCompanyLinks, onInvalidConfiguration = () => {}) {
  const identity = { dealerId: dealer.id, dealerName: dealer.displayName, links: [] };
  const method = dealer.methods.find(item => item.id === 'advanced' && item.kind === 'nativeGet' &&
    ['candidate', 'available'].includes(item.status));
  if (!method || !reviewedMethod(method)) {
    if (method) onInvalidConfiguration();
    return { ...identity, status: 'unavailable',
      reason: 'ComicConnect’s advanced search configuration is unavailable or could not be used safely.' };
  }

  const { title, certification, companies, includeForeign } = criteria;
  const issue = /^#?\d+$/.test(criteria.issue) ? criteria.issue.replace(/^#/, '') : '';
  const plan = planCompanyLinks(companies, { singles: ['CGC', 'CBCS', 'PGX', 'PSA'] });
  const raw = certification === 'raw';
  const unenforced = [];
  const codes = ['comicconnect-category-default'];
  const { gradeMin, gradeMax, description } = translateGrades(criteria, unenforced, codes);

  if (criteria.issue && !issue) unenforced.push('Only a single numeric issue can be sent to ComicConnect.');
  if (criteria.priceMin !== null) unenforced.push(`Minimum price $${criteria.priceMin}: ComicConnect has no documented native minimum price filter.`);
  if (criteria.priceMax !== null) unenforced.push(`Maximum price $${criteria.priceMax}: ComicConnect has no documented native maximum price filter.`);
  if (!includeForeign) unenforced.push('Foreign-edition exclusion is unavailable at ComicConnect.');
  if (plan.omittedCompanies.length) {
    unenforced.push(`Unsupported grading companies on this method: ${plan.omittedCompanies.join(', ')}.`);
  }
  const certifiedUnenforced = certification === 'certified' && !plan.certificationEnforced;
  if (certifiedUnenforced) {
    unenforced.push('Certified-only filtering requires a supported grading company at ComicConnect.');
  }
  if (!title && !issue && !description && !raw && !plan.supportedCompanies.length) {
    return { ...identity, status: 'unavailable', unenforced,
      reason: 'No requested criterion can be sent to ComicConnect. Add a title, numeric issue, supported grade or grading selection.' };
  }

  const incomplete = [];
  const approximate = [];
  const observed = [];
  const replay = matchesOwnerReplay(criteria, method, dealer.evidence[ownerReplayId]);
  if (title) {
    (replay ? observed : incomplete).push(`Title: ${title}`);
    codes.push('comicconnect-related-titles');
  }
  if (issue) incomplete.push(`Issue: ${issue}`);
  if (raw) incomplete.push('Raw only');
  if (description) {
    const disposition = criteria.gradeMax === '9.9' ? approximate : replay ? observed : incomplete;
    disposition.push(`Grade: ${description}`);
    if (!plan.certificationEnforced) {
      unenforced.push('Raw grade intervals: native numeric bounds cannot guarantee inclusive overlap for raw listings.');
    }
  }
  if (certifiedUnenforced) unenforced.push('Raw comics may appear.');
  if (!includeForeign) unenforced.push('Foreign editions may still appear.');
  if (plan.selections.length > 1) codes.push('separate-grader-links');
  if (plan.supportedCompanies.length && plan.omittedCompanies.length) codes.push('partial-companies');

  const links = plan.selections.map(selection => {
    const [company] = selection;
    const grader = graders[company] ?? (raw ? graders.raw : undefined);
    const values = { title, issue, grader, gradeMin, gradeMax };
    const url = new URL(method.endpoint);
    for (const [parameter, fallback, input] of fields) {
      url.searchParams.append(parameter, values[input] ?? fallback);
    }
    return {
      methodId: method.id, kind: method.kind, label: company ?? 'Advanced search', companies: selection, url: url.href,
      approximate, applied: [],
      observed: replay ? [...observed, `Grading company: ${company}`] : observed,
      evidenceIds: replay ? [ownerReplayId] : [],
      incomplete: company && !replay ? [...incomplete, `Grading company: ${company}`] : incomplete,
      unenforced, disclosureCodes: codes,
    };
  });
  return { ...identity, status: 'generated', links, companyCoverage: {
    requested: companies, supported: plan.supportedCompanies, omitted: plan.omittedCompanies,
    certificationEnforced: plan.certificationEnforced,
  } };
}
