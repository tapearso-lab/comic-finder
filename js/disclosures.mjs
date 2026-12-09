// This catalog is the only source of Dealer notes. Evidence and adapter prose are not notes.
const messages = new Map([
  ['asking-price', 'Price bounds apply to advertised asking prices in USD. Shipping, taxes and fees may increase the final cost.'],
  ['minimum-price-unconfirmed', 'Minimum-only asking price remains incompletely validated for this search.'],
  ['reece-grader-display', 'The dealer’s reopened filter panel may show CGC unchecked even when it is present in the URL.'],
  ['grouped-series', 'Dealer results can be grouped by series. Expand a series to inspect its listings.'],
  ['high-grade-variants', 'Other volumes or variants may appear. Check the issue and edition on the listing.'],
  ['high-grade-certified-coverage', 'Any Third-Party Grader has shown multiple companies. Complete coverage and raw exclusion are unverified.'],
  ['high-grade-grader-heading', 'The results heading can say CGC/PGX Graded Books Only for CBCS. Check the holder on the listing.'],
  ['high-grade-displayed-price', 'Bounds apply to displayed USD prices. Make An Offer or Spin the Wheel may apply. Shipping, taxes and fees can affect the final cost.'],
  ['qualitycomix-pending', 'Include Pending is left unset. Preview-only records may be outside these results.'],
  ['qualitycomix-equal-grade-heading', 'The results heading may say “and up” even when both grade bounds are sent. Check the applied filters and listing grades.'],
  ['qualitycomix-certified-coverage', 'The dealer’s Certified filter is sent. Its company coverage and raw exclusion are unverified.'],
  ['qualitycomix-foreign-coverage', 'Foreign-edition coverage is unverified at this dealer.'],
  ['superworld-foreign-coverage', 'Foreign-edition coverage is unverified at this dealer.'],
  ['superworld-submit-default', 'The search keeps the dealer’s standard submit setting. Behavior without it is unverified.'],
  ['mycomicshop-advanced-default', 'This link keeps the dealer’s documented advanced-search fields. Behavior with those fields omitted is unverified.'],
  ['mycomicshop-broadening', 'The dealer may broaden keyword results to related titles or other issues. Reprints and variants may appear. Check the issue and edition.'],
  ['mycomicshop-grade-stock', 'The dealer documents that grade bounds exclude out-of-stock items. Check each listing for its purchase options.'],
  ['mycomicshop-price-basis', 'The minimum applies to advertised USD prices. Results may include auctions or consignment. Eligible consignment premiums, shipping, taxes and other charges can affect final cost.'],
  ['mycomicshop-certified-coverage', 'The available certified-company filter covers CGC and CBCS only.'],
  ['mycomicshop-foreign-coverage', 'Foreign-edition coverage is unverified at this dealer.'],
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
