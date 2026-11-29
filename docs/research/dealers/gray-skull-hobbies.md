# Gray Skull Hobbies

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://www.grayskullhobbies.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:www.grayskullhobbies.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The public header is a Shopify-style keyword form with predictive-search assets and a plain GET action. The site presents graded comics and presales and links an [in-house catalog](https://www.grayskullhobbies.com/collections/entire-in-house-catalog). A catalog is not a verified inventory-availability or preorder search filter. No separate issue, grading, price, format, publisher or pedigree control appeared in the header. [Store terms link](https://www.grayskullhobbies.com/policies/terms-of-service) was identified. Automation provisions, account-specific search and dealer API scope remain unknown. [Shopify authentication guidance](https://shopify.dev/docs/api/usage/authentication) is platform-level only.

## Basic form

[Source HTML page](https://www.grayskullhobbies.com). Action `GET https://www.grayskullhobbies.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | search | `""` | No |
| `options[prefix]` | hidden | `last` | No |

Hidden controls: `options[prefix]`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Outstanding verification

Check whether presales and in-house stock have stable public navigation and whether search result facets exist. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
