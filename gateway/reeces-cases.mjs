// #087C-HTTP-1A. Inputs only. Never invoke a live destination in routine regression.
const base = { title: 'Action Comics', issue: '520' };
export const searches = [base, { ...base, issue: '999999' },
  ...[['CGC'], ['CBCS'], ['CGC', 'CBCS']].map(companies => ({
    ...base, certification: 'certified', companies, gradeMode: 'exact', gradeMin: '9.8',
  }))];

// CF052-A/E. Certification is an omitted constraint, including on empty pages.
const raw = { title: 'thor', issue: '148', certification: 'raw' };
export const rawSearches = [raw,
  { ...raw, gradeMode: 'exact', gradeMin: '6.5' },
  { ...raw, gradeMode: 'range', gradeMin: '4.0', gradeMax: '6.5' },
  { ...raw, issue: '999999', gradeMode: 'range', gradeMin: '4.0', gradeMax: '6.5' }];
