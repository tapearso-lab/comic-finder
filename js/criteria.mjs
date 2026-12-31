export const grades = [
  ["10.0", "GM", "Gem Mint"],
  ["9.9", "MT", "Mint"],
  ["9.8", "NM/MT", "Near Mint/Mint"],
  ["9.6", "NM+", "Near Mint Plus"],
  ["9.4", "NM", "Near Mint"],
  ["9.2", "NM-", "Near Mint Minus"],
  ["9.0", "VF/NM", "Very Fine/Near Mint"],
  ["8.5", "VF+", "Very Fine Plus"],
  ["8.0", "VF", "Very Fine"],
  ["7.5", "VF-", "Very Fine Minus"],
  ["7.0", "FN/VF", "Fine/Very Fine"],
  ["6.5", "FN+", "Fine Plus"],
  ["6.0", "FN", "Fine"],
  ["5.5", "FN-", "Fine Minus"],
  ["5.0", "VG/FN", "Very Good/Fine"],
  ["4.5", "VG+", "Very Good Plus"],
  ["4.0", "VG", "Very Good"],
  ["3.5", "VG-", "Very Good Minus"],
  ["3.0", "GD/VG", "Good/Very Good"],
  ["2.5", "GD+", "Good Plus"],
  ["2.0", "GD", "Good"],
  ["1.8", "GD-", "Good Minus"],
  ["1.5", "FR/GD", "Fair/Good"],
  ["1.0", "FR", "Fair"],
  ["0.5", "PR", "Poor"],
];

export const companies = ['CGC', 'CBCS', 'PSA', 'PGX', 'Other'];
export const gradeDefaults = { certification: 'any', gradeMode: 'any', includeForeign: true };

const aliases = new Map();
function aliasKey(value) {
  return value.trim().toUpperCase().replace(/[−–]/g, '-').replace(/\s+/g, '');
}
for (const [number, short, long] of grades) {
  aliases.set(aliasKey(short), number);
  aliases.set(aliasKey(long), number);
}

export function normalizeGrade(value) {
  const text = String(value ?? '').trim();
  if (/^\d+(?:\.\d+)?$/.test(text)) {
    const [integer, fraction = ''] = text.split('.');
    const canonical = (integer.replace(/^0+(?=\d)/, '') + '.' + (fraction.replace(/0+$/, '') || '0'));
    return grades.find(([grade]) => grade === canonical)?.[0] ?? null;
  }
  return aliases.get(aliasKey(text)) ?? null;
}

// These comparisons describe application intent. No dealer inventory is fetched.
export function overlapsGrade(listing, min, max) {
  if (min == null && max == null) return true;
  const lower = normalizeGrade(listing.min ?? listing.grade);
  const upper = normalizeGrade(listing.max ?? listing.grade);
  if (lower == null || upper == null || Number(lower) > Number(upper)) return false;
  return (max == null || Number(lower) <= Number(max)) &&
    (min == null || Number(upper) >= Number(min));
}

// Normalized, nonnegative decimal strings. Keep arbitrary fractional precision.
export function wholeDollarBounds({ priceMin, priceMax }) {
  const [minimum = null, lower = ''] = priceMin?.split('.') ?? [];
  const [maximum = null, upper = ''] = priceMax?.split('.') ?? [];
  return {
    priceMin: minimum,
    priceMax: /[1-9]/.test(upper) ? String(BigInt(maximum) + 1n) : maximum,
    widened: /[1-9]/.test(lower + upper),
  };
}

export function compareDecimals(left, right) {
  const [li, lf = ''] = left.split('.');
  const [ri, rf = ''] = right.split('.');
  const width = Math.max(lf.length, rf.length);
  const a = lf.padEnd(width, '0');
  const b = rf.padEnd(width, '0');
  return li.length - ri.length || (li < ri ? -1 : li > ri ? 1 : 0) ||
    (a < b ? -1 : a > b ? 1 : 0);
}

export function normalizeCriteria(input) {
  const { certification, gradeMode, includeForeign } = { ...gradeDefaults, ...input };
  const errors = {};
  const title = String(input.title ?? '').trim();
  const issue = String(input.issue ?? '').trim();
  if (/[\u0000-\u001f\u007f]/.test(title)) errors.title = 'Remove control characters from the comic title.';
  if (/[\u0000-\u001f\u007f]/.test(issue)) errors.issue = 'Remove control characters from the issue number.';
  if (!['any', 'raw', 'certified'].includes(certification)) errors.certification = 'Choose a certification status.';
  if (!['any', 'exact', 'min', 'max', 'range'].includes(gradeMode)) errors.gradeMode = 'Choose a grade mode.';
  const selected = certification === 'certified' ? [...new Set(input.companies ?? [])] : [];
  if (selected.some(company => !companies.includes(company))) errors.companies = 'Choose recognized grading companies.';
  const grade = (field, label) => {
    const normalized = normalizeGrade(input[field]);
    if (!normalized) errors[field] = `Choose a valid ${label} grade.`;
    return normalized;
  };
  const gradeMin = ['exact', 'min', 'range'].includes(gradeMode) ? grade('gradeMin', gradeMode === 'exact' ? 'exact' : 'minimum') : null;
  const gradeMax = gradeMode === 'exact' ? gradeMin : ['max', 'range'].includes(gradeMode) ? grade('gradeMax', 'maximum') : null;
  if (gradeMin && gradeMax && Number(gradeMin) > Number(gradeMax)) {
    errors.gradeMax = 'Maximum grade must be at least the minimum grade.';
  }
  const price = (field, label) => {
    const text = String(input[field] ?? '').trim();
    if (!text) return null;
    if (!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(text) || !Number.isFinite(Number(text))) {
      errors[field] = `Enter a valid ${label} price in USD.`;
      return null;
    }
    const [integer, fraction] = text.split('.');
    const whole = integer.replace(/^0+(?=\d)/, '') || '0';
    if (text.startsWith('-') || whole === '0') {
      errors[field] = 'Enter a price of at least $1.00 or leave this field blank.';
      return null;
    }
    return fraction ? whole + '.' + fraction : whole;
  };
  const priceMin = price('priceMin', 'minimum');
  const priceMax = price('priceMax', 'maximum');
  if (priceMin !== null && priceMax !== null && compareDecimals(priceMin, priceMax) > 0) {
    errors.priceMax = 'Maximum price must be at least the minimum price.';
  }
  if (Object.keys(errors).length) return { errors };
  return { criteria: { title, issue, certification, companies: selected, gradeMode, gradeMin, gradeMax, priceMin, priceMax, includeForeign } };
}
