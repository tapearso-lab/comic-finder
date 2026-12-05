# Harley Yee Rare Comics

**Deferred from active Phase 1 scope by owner decision.** The owner could not find a practical website search or purchase flow and noted that the dealer says it is working on its website. This is a scope decision. During HY-01, the owner attempted public inventory discovery without confirming a positive purchasable comic. The owner reported that the dealer indicates a new website is under development. These are owner observations. The earlier form capture and tool-level access results remain separate discovery evidence and do not independently establish the absence of a working storefront. No priority behavioral outcome is assigned. No further testing is required while deferred. Reconsider this dealer after the new website launches. Reserve `harley-yee-rare-comics` against reassignment.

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

## Public interface follow-up

The rendered [homepage](https://harleyyeerarecomics.com/) still presents a product search box. The [Purchase Comics page](https://harleyyeerarecomics.com/103-2/) describes a graded-book gallery and embeds and links a separate inventory list. The [All DC Titles index](https://harleyyeerarecomics.com/all-dc-titles/) links series, including the [Batman product category](https://harleyyeerarecomics.com/product-category/batman/). Keep the inventory list, static gallery and WooCommerce products distinct. An item in one surface may be absent from another, and current purchase availability remains unknown until confirmed. No listing-level metadata discrepancy was established.

| Surface | Captured parameters and open questions |
| --- | --- |
| Header product search | Earlier HTML captured `GET /`, text `s` initially blank and hidden `post_type=product`. Preserve that hidden value in candidates. No HTML-required input, CSRF field or Set-Cookie header was observed in that capture. Encode spaces as `+`, quotes as `%22` and issue hash as `%23`. The predictive-search plugin reference establishes no separately verified route. Appropriate omission, result coverage, replay, JS and session requirements remain open. |
| Inventory and category navigation | Public links are ordinary GET paths. Purchase Comics is a title-free entry point to the published inventory list. The DC index is series navigation, including the Batman category path. No query knobs were observed for the index or purchase page. Catalog or taxonomy links alone do not establish a configurable structured search. |
| External fallback | Candidate Google GET using `q` containing `site:harleyyeerarecomics.com` and keywords. No dealer-hosted external form was identified. Indexed content leaves currency and actual stock unknown. |

The research tool rendered the homepage, purchase page and series index. It could not open the Batman category or one direct Batman results URL. Those outcomes describe tool access, with the dealer's ordinary browser behavior unresolved. No separate advanced form or market selector was identified in the inspected views.

### Capability assessment and reuse

- **Keyword title and issue:** Native keyword control observed. Full title, partial word, quoted phrase, exact issue, issue list and range behavior remain unverified. Issue syntax, grading terms and price text are keyword hypotheses only.
- **Title-free:** Published inventory and category navigation observed. Title-free product filtering remains unverified.
- **Grade and holder:** The homepage advertises CGC and CBCS inventory. No dedicated visible grade or holder controls were observed in the inspected pages. Numeric, traditional, exact and inclusive grade filters, individual companies, arbitrary OR, any-certified and raw-only remain unverified.
- **Price, stock and editions:** A cart dollar symbol alone does not determine the currency code. Currency remains unknown. Minimum and maximum price, stock and sold-out filters, market switching and foreign-edition filtering remain unverified. There is no new availability default.

[WooCommerce Product Filters](https://woocommerce.com/document/woocommerce-store-editing/customizing-shop-page-catalog/filter-products/) describes configurable attribute, category, tag, price and availability filters. It does not establish dealer configuration. Shared logic could encode `s`, preserve the captured product post type and replay a known public URL. Capture any future dealer-exposed filter keys from normal submissions before considering structured mapping. Keep keyword approximations separate from grade, grader, price and availability enforcement. See the [owner plan](../BEHAVIORAL_TEST_PLAN.md#harley-yee-rare-comics).

## Archived directory record

Snapshot before deferral. The pending lifecycle is historical.

```json
{
  "id": "harley-yee-rare-comics",
  "displayName": "Harley Yee Rare Comics",
  "homepageUrl": "https://harleyyeerarecomics.com",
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
      "endpoint": "https://harleyyeerarecomics.com/",
      "bindings": [
        {
          "input": "keywords",
          "parameter": "s",
          "whenUnset": "literal",
          "unsetValue": ""
        }
      ],
      "fixedQuery": {
        "post_type": {
          "value": "product",
          "purpose": "unavoidableRestriction",
          "warning": "The search form limits results to products."
        }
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
      "siteDomain": "harleyyeerarecomics.com"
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
      "source": "docs/research/dealers/harley-yee-rare-comics.md",
      "scope": {
        "methodId": "site-search",
        "conditions": "Discovery recorded a site restriction."
      },
      "finding": "Site-restricted search is a candidate. Provider query and index coverage remain untested."
    },
    "homepage-discovery": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/harley-yee-rare-comics.md",
      "scope": {
        "methodId": "homepage",
        "conditions": "Initial public discovery and saved documentation review."
      },
      "finding": "Keyword search is restricted to products and result facets remain unverified."
    },
    "basic-form": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/harley-yee-rare-comics.md#basic-form",
      "scope": {
        "methodId": "basic",
        "conditions": "Public HTML discovery. The mappings reflect submitted form values."
      },
      "finding": "GET action and controls recorded in the form. Search execution remains unverified."
    },
    "public-inventory-navigation": {
      "kind": "discovery",
      "date": null,
      "source": "docs/research/dealers/harley-yee-rare-comics.md#public-interface-follow-up",
      "scope": {
        "methodId": "homepage",
        "conditions": "Rendered public homepage, purchase page and DC titles index. Inventory list contents and linked category results not tested."
      },
      "finding": "Purchase page exposes a gallery and separate inventory-list link. DC titles index links series taxonomy navigation. Product search coverage and stock await owner testing."
    },
    "search-follow-up": {
      "kind": "discovery",
      "date": null,
      "source": "docs/research/dealers/harley-yee-rare-comics.md#public-interface-follow-up",
      "scope": {
        "methodId": "basic",
        "conditions": "Rendered homepage still shows product search. Research tool could not open the direct Batman GET."
      },
      "finding": "Earlier HTML provides s and post_type=product. Search behavior, hidden value omission and structured filters remain unverified."
    }
  },
  "notes": "Candidate homepage pending verification. Keyword search is restricted to products and result facets remain unverified. Public purchase inventory list and DC series navigation are separate from candidate product keyword results. Replay, controls and currency remain pending."
}
```
