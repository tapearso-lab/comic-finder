# Heritage Auctions

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.ha.com)
- Initial direct homepage response: HTTP 403.
- External fallback candidate: `site:www.ha.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [comics search interface](https://comics.ha.com/c/search/results.zx?auction_name=40385&dept=1938&mode=live) describes guided keywords and category filters. The [archive URL](https://comics.ha.com/c/search/results.zx?mode=archive) is an observed public navigation link, and the [fixed-price comics market](https://comics.ha.com/comic-book-online-market.s) describes Buy Now and Make Offer. Treat query keys in the observed links as examples only. [Auction terms](https://comics.ha.com/c/ref/terms-and-conditions.zx?view=terms) document bidder requirements. The [website use agreement](https://comics.ha.com/c/ref/website-use-agreement.zx) restricts downloading and reuse of site data outside stated allowances. Exact search controls, grading maps, pricing semantics, sessions, CSRF, JS and developer inventory API access remain unknown.

## Outstanding verification

Manually distinguish live auction, archive, fixed-price and offer flows before considering deep links. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
