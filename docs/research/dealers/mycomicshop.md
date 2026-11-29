# MyComicShop

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.mycomicshop.com)
- Initial direct homepage response: HTTP 200.
- A targeted advanced-page request also returned HTTP 200 with an Incapsula challenge. Both response bodies were classified after the request batch. No challenge resource was requested.
- External fallback candidate: `site:www.mycomicshop.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [official advanced search](https://www.mycomicshop.com/advancedsearch) documents title, publisher, publication date, new-release timing, minimum price, grading company, signature status and signer, grade bounds and pedigree. Its search tips describe issue numbers, comma-separated issues and ranges embedded in title text. The site says setting either grade bound excludes out-of-stock items, and searching issue notes requires an account. [Dealer help](https://www.mycomicshop.com/help) separately documents preorder and auction workflows. Exact controls, values, method, CSRF and JavaScript remain inaccessible. No official inventory API or automation permission was located.

## Outstanding verification

With normal browser access, capture the public form and check stock behavior, grading choices and the issue-number syntax. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
