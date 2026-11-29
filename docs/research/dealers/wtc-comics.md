# WTC Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://wtccomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:wtccomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The public header is a Shopify-style keyword form. The markup references predictive-search assets, and the plain GET provides a browser navigation candidate. No separate issue, grading, price, listing format, availability, publisher or pedigree controls appeared in the inspected form. Shop-specific accounts and search authentication were untested. [Store terms link](https://wtccomics.com/policies/terms-of-service) was observed but its automation provisions remain unreviewed. [Shopify API authentication](https://shopify.dev/docs/api/usage/authentication) documents tokenless basic data and token options in general. Dealer-authorized API scope is unknown.

## Basic form

[Source HTML page](https://wtccomics.com). Action `GET https://wtccomics.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | search | `""` | No |
| `options[prefix]` | hidden | `last` | No |

Hidden controls: `options[prefix]`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Outstanding verification

Check live keyword behavior and whether actual search results expose usable public facets. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
