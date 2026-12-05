# Gray Skull Hobbies

**Removed from active Phase 1 scope by owner decision in #032.** The owner cited sparse inventory, predominantly modern comics, limited relevance to their collecting interests, and no previous purchasing relationship. Priority behavioral testing was never run. The [#031 plan is archived](../BEHAVIORAL_TEST_PLAN.md#gray-skull-hobbies), and no further owner testing is required. The retired ID `gray-skull-hobbies` is reserved and must never be assigned to another dealer.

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

## Public interface follow-up

The public homepage and linked collection snapshots rendered through the research tool. The direct Batman search query was unavailable through that tool. That leaves live search results and refinements uninspected and does not establish a dealer block or CAPTCHA. No separate advanced search interface was identified on the inspected public pages.

| Surface | Observed route, inputs and limitations |
| --- | --- |
| Header keyword form | Prior HTML capture establishes GET `/search`, text key `q` with a blank initial value, and hidden `options[prefix]=last`. Neither input was HTML-required. Keep the captured hidden value in baseline URLs. Encode spaces as `+`, quotes as `%22`, a literal issue hash as `%23` and bracketed keys as `%5B` and `%5D`. The URL can be constructed as a candidate. Actual matches, session dependence, JS interception and hidden-field omission remain unverified. Predictive-search assets are evidence of theme markup only. |
| [Items In Stock](https://www.grayskullhobbies.com/collections/entire-in-house-catalog) | Direct public GET collection path with no query required to open the observed page. The rendered page also offers In stock and Out of stock availability choices, so the collection name leaves stock enforcement unresolved. |
| [CGC In Stock](https://www.grayskullhobbies.com/collections/cgc-in-stock) · [CGC Presales](https://www.grayskullhobbies.com/collections/cgc-presales) · [FOC Preorders](https://www.grayskullhobbies.com/collections/foc-preorder) | Separate public GET browse paths. The CGC In Stock snapshot included a Sold out listing. A collection can offer relevant discovery while still requiring listing-level stock checks. Preserve presale, purchasable in-stock and sold-out distinctions. |
| Collection refinements | Rendered collection controls include Availability, FOC Date, Release Date, Cover Artist, Writer, More filters and Sort. More filters is labeled Match all and includes inventory-dependent labels such as `CGC`, `9.8` and `graded`. The rendered views did not expose submitted keys, wire values, hidden inputs, sort choices or selected default sort. No active selection was shown for the inspected FOC and Release Date controls. Capture actual submission URLs and payload behavior via ordinary Apply actions. |
| External fallback | Candidate Google GET with a `site:www.grayskullhobbies.com` term in `q`. Dealer-hosted external form, provider behavior and index coverage are unverified. An indexed result leaves current inventory unknown. |

Displayed listing prices explicitly used USD in the inspected state. No market selector was identified in the rendered homepage. Currency remains unknown for integration because market initialization, other storefront states and price-filter currency were not established. No USD designation is made.

### Capability scope and WTC comparison

Gray Skull and WTC share a captured Shopify-style keyword GET and public collection routes. Gray Skull’s collection labels reflect dealer configuration. WTC’s confirmed discrete grade and grader facets and repeated-key OR do not carry over. Gray Skull’s visible Match all group warrants an intersection comparison before selecting any serialization strategy. Check duplicates by exact submitted values and listing metadata if grade aliases appear. The observed artist labels `J Scott Campbell` and `J. Scott Campbell` show why visually similar labels need literal capture. No duplicate grade labels were identified.

[Shopify storefront search guidance](https://shopify.dev/docs/storefronts/themes/navigation-search/search#query-parameters) describes `options[prefix]` as a last-term partial matching option for pages and articles, with product partial-word matching automatic. [Shopify query syntax](https://shopify.dev/docs/api/usage/search-syntax) describes quoted phrases. Both are platform references. Gray Skull title, issue and phrase behavior remain open.

| Criterion | Discovery classification |
| --- | --- |
| Title, partial title, quoted title and issue | Native keyword control observed. Prefix, substring, phrase and exact issue behavior are unknown. No dedicated issue, list or range field captured. |
| Title-free discovery | Collection navigation observed. Grade/holder-only search and collection refinement behavior are unverified. |
| Numeric and traditional grades | Listing text and a general `9.8` tag observed. Dedicated exact, minimum, maximum, inclusive range and traditional grade filters remain unknown. |
| Grading company and raw/certified | CGC collections and tag observed. Company filtering, multiple-company OR, any-certified and raw-only behavior are unverified. No dedicated selector was identified. |
| Prices | USD display observed. No dedicated minimum or maximum price control was identified on inspected collection views. Bounds and market behavior remain open. |
| Availability | Public collection control and both stock states observed. Enforcement and implications for presales remain open. No application-wide availability default is approved. |
| Foreign editions | Inclusion, exclusion and dedicated filtering remain unknown. |

Potential shared logic includes encoding keywords, describing approximations, replaying a captured GET and preserving repeated parameters when a dealer actually emits them. Route selection, tag values, Boolean behavior, currency and stock defaults need dealer-specific evidence. See the [archived owner test plan](../BEHAVIORAL_TEST_PLAN.md#gray-skull-hobbies).

## Archived directory record

Snapshot immediately before #032 removal. The pending lifecycle reflects the historical record at retirement.

```json
{
  "id": "gray-skull-hobbies",
  "displayName": "Gray Skull Hobbies",
  "homepageUrl": "https://www.grayskullhobbies.com",
  "enabled": true,
  "currency": {
    "mode": "unknown"
  },
  "lifecycle": {
    "discovery": {
      "status": "completed",
      "firstDate": "2026-11-29"
    },
    "behavior": {
      "status": "pending",
      "lastDate": null
    },
    "implementation": {
      "status": "notStarted"
    },
    "acceptance": {
      "status": "notRun"
    },
    "production": {
      "status": "notReady"
    }
  },
  "methods": [
    {
      "id": "basic",
      "kind": "nativeGet",
      "status": "candidate",
      "capabilities": {
        "keywords": {
          "support": "native",
          "validation": "observed",
          "evidenceIds": [
            "basic-form",
            "search-follow-up"
          ]
        }
      },
      "acceptance": {
        "status": "notRun"
      },
      "endpoint": "https://www.grayskullhobbies.com/search",
      "bindings": [
        {
          "input": "keywords",
          "parameter": "q",
          "whenUnset": "literal",
          "unsetValue": ""
        }
      ],
      "fixedQuery": {
        "options[prefix]": {
          "value": "last",
          "purpose": "unknownEffect",
          "warning": "Prefix matching and omission behavior have not been validated for this dealer."
        }
      }
    },
    {
      "id": "catalog",
      "kind": "nativeGet",
      "status": "candidate",
      "endpoint": "https://www.grayskullhobbies.com/collections/entire-in-house-catalog",
      "bindings": [],
      "capabilities": {},
      "acceptance": {
        "status": "notRun"
      }
    },
    {
      "id": "site-search",
      "kind": "externalKeyword",
      "status": "candidate",
      "capabilities": {
        "keywords": {
          "support": "approximate",
          "validation": "observed",
          "evidenceIds": [
            "fallback"
          ]
        }
      },
      "acceptance": {
        "status": "notRun"
      },
      "siteDomain": "www.grayskullhobbies.com"
    },
    {
      "id": "homepage",
      "kind": "homepage",
      "status": "candidate",
      "capabilities": {},
      "acceptance": {
        "status": "notRun"
      }
    }
  ],
  "evidence": {
    "fallback": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/gray-skull-hobbies.md",
      "scope": {
        "methodId": "site-search",
        "conditions": "Discovery recorded a site restriction."
      },
      "finding": "Site-restricted search is a candidate. Provider query and index coverage remain untested."
    },
    "homepage-discovery": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/gray-skull-hobbies.md",
      "scope": {
        "methodId": "homepage",
        "conditions": "Initial public discovery and saved documentation review."
      },
      "finding": "The in-house catalog link does not establish a stock or preorder filter."
    },
    "basic-form": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/gray-skull-hobbies.md#basic-form",
      "scope": {
        "methodId": "basic",
        "conditions": "Public HTML discovery. The mappings reflect submitted form values."
      },
      "finding": "GET action and controls recorded in the form. Search execution remains unverified."
    },
    "public-collections": {
      "kind": "discovery",
      "date": null,
      "source": "docs/research/dealers/gray-skull-hobbies.md#public-interface-follow-up",
      "scope": {
        "methodId": "catalog",
        "conditions": "Public collection snapshots and homepage navigation. Snapshot ages vary. No facet submissions were performed."
      },
      "finding": "In-house catalog and CGC stock/presale routes observed. Collection facets include availability and Match all tags such as CGC and 9.8. Stock naming and display USD do not establish availability enforcement or price-filter currency."
    },
    "search-follow-up": {
      "kind": "discovery",
      "date": null,
      "source": "docs/research/dealers/gray-skull-hobbies.md#public-interface-follow-up",
      "scope": {
        "methodId": "basic",
        "conditions": "Public homepage rendered; research tool could not open the direct keyword example."
      },
      "finding": "Prior header capture supplies the keyword GET mapping. Current search result behavior, additional facets and replay await ordinary browser testing."
    }
  },
  "notes": "Candidate homepage pending verification. The in-house catalog link does not establish a stock or preorder filter. Public collection controls and separate CGC stock and presale routes observed. Facet mappings, behavior and currency remain pending."
}
```
