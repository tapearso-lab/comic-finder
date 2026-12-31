// This catalog is the only source of Dealer notes. Evidence and adapter prose are not notes.
const messages = new Map([
  ['asking-price', 'Price bounds apply to advertised asking prices in USD. Shipping, taxes and fees may increase the final cost.'],
  ['minimum-price-unconfirmed', 'Minimum-only asking price remains incompletely validated for this search.'],
  ['reece-grader-display', 'The dealer’s reopened filter panel may show CGC unchecked even when it is present in the URL.'],
  ['grouped-series', 'Dealer results can be grouped by series. Expand a series to inspect its listings.'],
  ['high-grade-variants', 'Other volumes or variants may appear. Check the issue and edition on the listing.'],
  ['high-grade-certified-coverage', 'Any Third-Party Grader has shown multiple companies. Complete coverage and raw exclusion are unverified.'],
  ['high-grade-grader-heading', 'The results heading can say CGC/PGX Graded Books Only for CBCS. Check the holder on the listing.'],
  ['high-grade-outward-price', 'The dealer link rounds prices outward to whole dollars. Verified counts use your original limits.'],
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
  ['comicconnect-category-default', 'Uses the dealer’s All category and default sold-listing setting. Foreign-edition coverage is unverified.'],
  ['comicconnect-related-titles', 'Title searches may include related series and reprints. Check the series and edition on each listing.'],
  ['comicconnect-grade-successor', 'The upper filter uses the next shared grade because ComicConnect can exclude its entered upper boundary. Intermediate grades outside your requested range may appear.'],
  ['comicconnect-exact-nine-nine', 'ComicConnect cannot reliably isolate 9.9. This search may include 10.0 books, and coverage of 9.9 listings is unverified.'],
  ['comicconnect-maximum-nine-nine', 'ComicConnect uses a 10.0 upper boundary. Grade 10.0 books may appear outside your requested range, and coverage of 9.9 listings is unverified.'],
  ['comicconnect-maximum-ten', 'The dealer can include 10.0 at the native 10.0 upper bound. Check the grades shown on listings.'],
  ['comicconnect-high-grade-catalog', 'High minimum grades can surface listings with incorrect catalog grades. Check the grade shown on the comic or holder.'],
  ['comiclink-pending-exchange', 'Exchange searches may include sale-pending listings. Check availability before making an offer.'],
  ['comiclink-pending-auctions', 'Results may include upcoming or pending auctions. Upcoming lots may have no current bid. Check whether each lot is open for bidding.'],
  ['comiclink-related-titles', 'Related titles or variants may appear. Check the series and issue on each listing.'],
  ['comiclink-combined-holders', 'The native filter searches CGC and CBCS together.'],
  ['comiclink-asking-price', 'Exchange price filters use asking prices. Premiums, shipping and taxes may increase the total cost.'],
  ['comiclink-current-bid', 'Auction price filters use current bids for active lots. Price filtering for upcoming lots is unverified. The final price can differ as bids change. Premiums, shipping and taxes may increase the total cost.'],
  ['comiclink-ng-leakage', 'Ungraded listings may appear in this numeric maximum-grade search.'],
  ['comiclink-cbcs-bounded-price', 'Exchange price filters were omitted because CBCS with both grade bounds and a price did not work reliably in testing. Equal grade bounds use the same precaution.'],
  ['comiclink-pg-leakage', 'Incomplete or otherwise nonnumeric listings may appear in this grade range.'],
  ['worldwide-verification', 'Worldwide Comics may ask you to complete visitor verification, even on a repeat search.'],
  ['worldwide-for-sale', 'This search selects For Sale. Check the listing for current purchase options.'],
  ['worldwide-foreign', 'Foreign-edition coverage is unverified at Worldwide Comics.'],
  ['worldwide-related-titles', 'Related titles, variants or reprints may appear. Check the series and edition.'],
  ['worldwide-grouped', 'The dealer groups CGC and CBCS in one filter. An individual company cannot be isolated, and complete holder coverage is unverified. Check the holder on the listing.'],
  ['worldwide-raw', 'Raw results may include books removed from a graded holder.'],
  ['worldwide-raw-grade', 'The grade filter was omitted because it can exclude traditionally graded raw comics.'],
  ['worldwide-price-scope', 'Price filtering on this advanced search is incompletely verified. Check the advertised price on each listing.'],
  ['heritage-current-auctions', 'This search targets current comic auctions. Featured content may include other categories or lots outside current auctions. Check each lot before bidding.'],
  ['heritage-keywords', 'Related series, variants, reprints and group lots may match title and issue keywords. Check the listing for the actual series and issue.'],
  ['heritage-group-grades', 'Heritage can filter group lots by average grade. Individual comics may fall outside the requested bounds.'],
  ['heritage-certified-coverage', 'Any Certified searches cover CGC, CBCS and PSA. Other grading services are outside this search.'],
  ['heritage-current-bid', 'USD filters apply to current bids. Bids can change, and buyer’s premiums, taxes and shipping may increase the total cost.'],
  ['hipcomic-marketplace-results', 'Sponsored listings and lots may appear. Check each listing for availability and purchase options.'],
  ['hipcomic-keywords', 'Title and issue use keywords. Related series, variants or reprints may appear. Check the series and issue.'],
  ['hipcomic-raw', 'The Uncertified facet may miss raw listings that lack certification metadata. Check the listing for its holder status.'],
  ['hipcomic-raw-grade', 'HipComic filters by discrete listed grades. Traditional grade ranges and missing grade labels can affect coverage.'],
  ['hipcomic-buy-it-now-price', 'Price bounds use Buy It Now asking prices under the usual US dollar setting. Verify listing currency. Shipping, taxes and fees may increase the total cost.'],
  ['wtc-availability', 'This search requests the store’s In stock filter. Check the listing for current availability.'],
  ['wtc-keywords', 'Quoted title and issue terms can match descriptions, other series and other issues. Check the exact comic.'],
  ['wtc-grader-tags', 'The store’s grading-company tags can be incorrect. Check the holder shown on each listing.'],
  ['wtc-inferred-grade', 'This search uses inferred grade filter values. The store may ignore them. Check which grade filters are active.'],
  ['wtc-grade-labels', 'The store filters by listed grade labels. Traditional grades and untagged comics can affect coverage.'],
  ['wtc-usd-price', 'Price bounds use advertised prices, including discounts, in the United States / USD storefront. Verify the currency and active filters. Shipping and taxes may increase the total cost.'],
  ['wtc-market-switch', 'Changing storefront markets can remove grade or price filters. Check the active filters after switching.'],
  ['related-series', 'Related series may appear. Check the series on the dealer site.'],
  ['separate-grader-links', 'This dealer requires separate searches for the requested companies.'],
]);

// Short versions for closed cards. Unlisted disclosures stay visible in full.
const highlights = new Map([
  ['asking-price', 'USD asking prices exclude shipping, taxes and fees.'],
  ['reece-grader-display', 'CGC may appear unchecked on the dealer site.'],
  ['grouped-series', 'Listings may be grouped by series.'],
  ['high-grade-variants', 'Other volumes or variants may appear.'],
  ['qualitycomix-pending', 'Preview-only records may be excluded.'],
  ['qualitycomix-equal-grade-heading', 'The heading may say “and up” despite both grade bounds.'],
  ['superworld-submit-default', 'Behavior without the standard submit setting is unverified.'],
  ['mycomicshop-advanced-default', 'Behavior without the advanced fields is unverified.'],
  ['mycomicshop-broadening', 'Related titles, other issues, reprints or variants may match.'],
  ['mycomicshop-grade-stock', 'Grade bounds exclude out-of-stock items.'],
  ['comicconnect-related-titles', 'Related series and reprints may appear.'],
  ['comiclink-pending-exchange', 'Sale-pending listings may appear.'],
  ['comiclink-pending-auctions', 'Pending or upcoming lots may have no current bid.'],
  ['worldwide-verification', 'Visitor verification may be required.'],
  ['worldwide-for-sale', 'For Sale selected. Check availability.'],
  ['worldwide-related-titles', 'Related titles, variants or reprints may appear.'],
  ['worldwide-grouped', 'CGC and CBCS are grouped. Individual filtering is unavailable and coverage is unverified.'],
  ['heritage-current-auctions', 'Featured lots may fall outside current comic auctions.'],
  ['heritage-keywords', 'Related series, variants, reprints and group lots may match.'],
  ['hipcomic-marketplace-results', 'Sponsored listings and lots may appear. Check availability.'],
  ['hipcomic-keywords', 'Keywords may match related series, variants or reprints.'],
  ['wtc-availability', 'In stock requested. Check availability.'],
  ['wtc-keywords', 'Quoted terms can match descriptions, other series or issues.'],
  ['wtc-grader-tags', 'Grading-company tags may be incorrect.'],
  ['wtc-market-switch', 'Changing markets can remove grade or price filters.'],
]);

const affiliateCode = 'mycomicshop-affiliate';
export const affiliateNotice = link => link.disclosureCodes?.includes(affiliateCode)
  ? 'Affiliate link: Comic Finder may earn a commission from qualifying purchases made through MyComicShop.'
  : '';

function notesFor(link, compact) {
  const notes = [];
  for (const code of link.disclosureCodes ?? []) {
    if (compact && code === 'high-grade-outward-price') continue;
    if (code === 'partial-companies' && link.companies?.length) {
      notes.push(`This search includes ${link.companies.join(' or ')} only.`);
    } else if (messages.has(code)) {
      notes.push((compact && highlights.get(code)) || messages.get(code));
    }
  }
  return notes;
}

export const operationalNotes = link => notesFor(link, false);
export const operationalHighlights = link => notesFor(link, true);

export const knownDisclosure = code => code === affiliateCode || code === 'partial-companies' || messages.has(code);
