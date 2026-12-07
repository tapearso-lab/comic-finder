// This catalog is the only source of Dealer notes. Evidence and adapter prose are not notes.
const messages = new Map([
  ['asking-price', 'Price bounds apply to advertised asking prices in USD. Shipping, taxes and fees may increase the final cost.'],
  ['minimum-price-unconfirmed', 'Minimum-only asking price remains incompletely validated for this search.'],
  ['reece-grader-display', 'The dealer’s reopened filter panel may show CGC unchecked even when it is present in the URL.'],
  ['grouped-series', 'Dealer results can be grouped by series. Expand a series to inspect its listings.'],
  ['related-series', 'Related series may appear. Check the series on the dealer site.'],
  ['separate-grader-links', 'This dealer requires separate searches for the requested companies.'],
]);

export function operationalNotes(link) {
  const notes = [];
  for (const code of link.disclosureCodes ?? []) {
    if (code === 'partial-companies' && link.companies?.length) {
      notes.push(`This search includes ${link.companies.join(' or ')} only.`);
    } else if (messages.has(code)) {
      notes.push(messages.get(code));
    }
  }
  return notes;
}
