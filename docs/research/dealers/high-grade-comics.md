# High Grade Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://www.highgradecomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:www.highgradecomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The homepage links an [online catalog](https://www.highgradecomics.com/online-catalog/) and alphabet navigation. It exposes an inventory quick-search action and a separate Google site-search action. The native form has no separate issue, raw/certified, grade, price, listing type, availability, publisher or pedigree control. JavaScript interception and account features were not established. No official inventory API or automation permission was located.

## Basic form

[Source HTML page](https://www.highgradecomics.com). Action `GET https://www.highgradecomics.com/search-results/` (GET is the HTML default).

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `dynamic` | hidden | `search_results` | No |
| `quick_search` | text | `""` | No |
| `submit_search` | image | Coordinate inputs on click | No |

Hidden controls: `dynamic`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## External form

[Source HTML page](https://www.highgradecomics.com). Action `GET https://www.google.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | text | `""` | No |
| `sitesearch` | hidden | `highgradecomics.com` | No |
| `submit_search` | image | Coordinate inputs on click | No |

Hidden controls: `sitesearch`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Outstanding verification

Check where the catalog exposes additional facets and verify quick-search input and site restriction in a browser. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
