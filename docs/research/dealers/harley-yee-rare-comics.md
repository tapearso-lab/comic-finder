# Harley Yee Rare Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://harleyyeerarecomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:harleyyeerarecomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The homepage exposes a WooCommerce product keyword form with a product-type hidden field and references a predictive search plugin. No independent issue, grading, price, listing format, availability, publisher or pedigree control was observed in that form. No dealer API, search-account requirements or automated access terms were established. WooCommerce [Store API](https://developer.woocommerce.com/docs/apis/store-api/) and [key-based REST API](https://developer.woocommerce.com/docs/apis/rest-api/authentication) documentation describe the platform in general. Dealer availability and authorization remain unverified.

## Basic form

[Source HTML page](https://harleyyeerarecomics.com). Action `GET https://harleyyeerarecomics.com/`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `s` | search | `""` | No |
| `post_type` | hidden | `product` | No |

Hidden controls: `post_type`. No Set-Cookie header was observed on this page response. No CSRF field was observed in this search form.

## Outstanding verification

Verify direct keyword navigation and any search-results facets using ordinary browser interaction. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
