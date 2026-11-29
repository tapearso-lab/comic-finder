# eBay

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.ebay.com)
- Initial direct homepage response: HTTP 403.
- External fallback candidate: `site:www.ebay.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [official advanced search page](https://www.ebay.com/sch/ebayadvsearch) and [help](https://www.ebay.com/help/advanced-search/buying/advanced-search?id=4049) document keyword or item-number entry, category, price bounds, general item condition, completed/sold inventory and Auction, Buy It Now and Accepts offers filters. An eBay item number is distinct from a comic issue number. Comic-specific grading facets, their values and underlying form parameters remain unknown. The [Browse API](https://developer.ebay.com/api-docs/buy/static/api-browse.html) documents keyword/category/aspect search, uses OAuth through the [Buy APIs](https://developer.ebay.com/api-docs/buy/static/buying-ig-landing.html), and has [production eligibility, review and contract requirements](https://developer.ebay.com/api-docs/buy/buy-requirements.html). Sandbox requires member and developer accounts. The [User Agreement](https://www.ebay.com/help/policies/member-behaviour%E2%80%8C-policies/user-agreement?id=4259) restricts automated access without express permission. Direct form action, cookie, CSRF and script behavior were inaccessible.

## Outstanding verification

Manual browser review should focus on the Comics category and the difference between listing formats and category-specific facets. Review API approval separately for future phases. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
