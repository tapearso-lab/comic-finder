// FE-3. Generalize the qualified advanced form shapes, never the observed inventories.
// Raw searches omit certification upstream and remain partial even on empty pages.
export function reecesScope(c) {
  if (!c || !/^[a-z0-9 ]+$/i.test(c.title) || !/^[1-9]\d*$/.test(c.issue) ||
      c.priceMin || c.priceMax || !c.includeForeign) return false;
  if (c.certification === 'raw') return !c.companies.length;
  if (c.certification === 'any') return !c.companies.length && !c.gradeMin && !c.gradeMax;
  return c.certification === 'certified' && c.companies.length > 0 &&
    c.companies.every(name => ['CGC', 'CBCS'].includes(name)) &&
    Boolean(c.gradeMin) && c.gradeMin === c.gradeMax;
}
