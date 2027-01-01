import { compareDecimals } from './criteria.mjs';

function validPrices(c) {
  return [c.priceMin, c.priceMax].every(v => v === null ||
      (typeof v === 'string' && /^[1-9]\d*(?:\.\d+)?$/.test(v) && Number.isFinite(Number(v)))) &&
    (!c.priceMin || !c.priceMax || compareDecimals(c.priceMin, c.priceMax) <= 0);
}

// FE-3. Generalize the qualified advanced form shapes, never the observed inventories.
// Raw searches omit certification upstream and remain partial even on empty pages.
export function reecesScope(c) {
  if (!c || !/^[a-z0-9 ]+$/i.test(c.title) || !/^[1-9]\d*$/.test(c.issue) ||
      !validPrices(c) || !c.includeForeign) return false;
  if (c.certification === 'raw') return !c.companies.length;
  if (c.certification === 'any') return !c.companies.length && !c.gradeMin && !c.gradeMax;
  return c.certification === 'certified' && c.companies.length > 0 &&
    c.companies.every(name => ['CGC', 'CBCS'].includes(name)) &&
    Boolean(c.gradeMin) && c.gradeMin === c.gradeMax;
}

// #090-C. One advanced GET, with outward whole-dollar bounds for displayed prices.
export function highGradeSearch(c) {
  if (!c || !/^[a-z0-9][a-z0-9 -]*$/i.test(c.title) || !/^[1-9]\d*$/.test(c.issue) ||
      !c.includeForeign || !validPrices(c)) return false;
  if (c.certification === 'raw' || c.certification === 'any') return !c.companies.length;
  return c.certification === 'certified' && c.companies.length <= 1 &&
    c.companies.every(name => ['CGC', 'CBCS', 'PGX'].includes(name));
}

// One Title Contains link with a positive integer issue. No split or unspecified slabs.
export const superworldId = 'superworld-comics';
export function superworldSearch(c) {
  if (!c || !/^[a-z0-9]+(?: [a-z0-9]+)*$/i.test(c.title) || !/^[1-9]\d*$/.test(c.issue) ||
      c.priceMin !== null || c.priceMax !== null || !c.includeForeign) return false;
  if (c.certification === 'any') return !c.companies.length && c.gradeMode === 'any' && !c.gradeMin && !c.gradeMax;
  if (c.certification === 'raw') return !c.companies.length;
  return c.certification === 'certified' && c.companies.length === 1 &&
    ['CGC', 'CBCS', 'PSA'].includes(c.companies[0]);
}

// Dale searches keywords. Require a title and either an issue or a bounded filter.
export const daleId = 'dale-roberts-comics';
export function daleSearch(c) {
  if (!c || !c.includeForeign || !/^[a-z0-9]+(?: [a-z0-9]+)*$/i.test(c.title) ||
      (c.issue && !/^[1-9]\d*$/.test(c.issue)) ||
      !(c.issue || c.gradeMin || c.gradeMax || c.priceMin || c.priceMax) ||
      ![c.priceMin, c.priceMax].every(v => v === null || /^[1-9]\d{0,6}(?:\.\d{2})?$/.test(v))) return false;
  if (c.certification === 'any') return !c.companies.length && !c.gradeMin && !c.gradeMax;
  if (c.certification === 'raw') return !c.companies.length;
  return c.certification === 'certified' && c.companies.length > 0 && c.companies.length <= 2 &&
    c.companies.every(name => ['CGC', 'CBCS'].includes(name));
}
