# Raremarq

**Deferred from active Phase 1 by owner decision on December 5, 2026 (#046).** The marketplace worked, but the tested title-and-issue results lacked practical published-comic precision and the marketplace is oriented toward several collectible categories, including original artwork. The ID `raremarq` is reserved for this dealer’s potential reactivation.

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.raremarq.com)
- Initial direct homepage response: HTTP 403.
- External fallback candidate: `site:www.raremarq.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [public marketplace homepage](https://www.raremarq.com/) describes graded comics, bidding and buying. [How it works](https://www.raremarq.com/how-it-works) describes registration for bidding and additional account requirements for escrow auctions. [Buyer/seller guidelines](https://www.raremarq.com/guidelines-to-buy-and-sell) describe auction and sale flows. Public search URL, fields, grade mappings, search authentication, CSRF, JS, developer API and automated access restrictions remain unestablished.

## Outstanding verification

Verify the site’s public search and marketplace terms manually before implementing an adapter. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).

## December 5 public discovery

Public search-index extracts exposed the [configured homepage](https://www.raremarq.com/), [category directory](https://www.raremarq.com/categories), [graded marketplace](https://www.raremarq.com/graded), [live auctions](https://www.raremarq.com/auctions) and [comics index](https://www.raremarq.com/comics). Some direct opens and linked destinations were unavailable to the research extractor, including the sampled product detail. The previous direct HTTP 403 remains historical evidence. These public extracts establish web entry points and inventory references. Interactive desktop and iPhone access, guest listing details, current availability, keyword submission and private replay are still owner checks. Login and signup links are visible. [How it works](https://www.raremarq.com/how-it-works) separately describes registration for bidding and additional escrow requirements.

### Exact public links and query values

| Surface | Observed link or values | Scope |
| --- | --- | --- |
| Graded Comics | [Category 271](https://www.raremarq.com/graded?category_id=271), [same category sorted newest](https://www.raremarq.com/graded?category_id=271&sort=newest) | GET navigation links. The category isolates a Graded Comics surface from broader graded collectibles. It may exclude signed, sketch-cover or raw books in other categories. No universal comics-only rule established. |
| Graded auction and status | [Auction](https://www.raremarq.com/graded?filter=auction), [For Sale](https://www.raremarq.com/graded?filter=for-sale), [Make Me an Offer](https://www.raremarq.com/graded?filter=make-me-an-offer), [Gallery](https://www.raremarq.com/graded?filter=not-for-sale) | Observed `filter` values. Status overlap, active or pending semantics and category composition remain unverified. Gallery can contain nonpurchasable items. |
| Live comic auctions | [Graded Comics Auctions](https://www.raremarq.com/auctions?category_id=271) | Separate live-auction browse URL. Shows All Live Auctions, Featured Live Auctions and View Sold Auctions controls. Upcoming, sold and completed coverage is separate from active purchase discovery. |
| Series and grade browse | [Batman](https://www.raremarq.com/graded/series/batman), [9.9](https://www.raremarq.com/graded/grade/9-9), [10](https://www.raremarq.com/graded/grade/10-0) | Public path links. Other exact grade slugs observed are `9-8`, `9-6`, `9-5`, `9-4`, `9-2`, `9-0`, `8-5`, `8-0`, `7-5`, `7-0`. This is a visible subset. Some pages could contain cards. No continuous range, combined discrete selection or complete vocabulary established. |
| Certification labels | [CGC Universal](https://www.raremarq.com/graded?graded_type=cgc_universal), [CGC Signature Series](https://www.raremarq.com/graded?graded_type=cgc_signature_series), [PSA Cards](https://www.raremarq.com/graded?graded_type=psa) | Observed label subsets. A PSA Cards link gives no PSA comic coverage. CBCS-labeled listings appear in the public activity feed. No CBCS/PGX control, raw-only, any-certified or company OR was established. |
| Sorting | [Newest](https://www.raremarq.com/graded?sort=newest), [Price Low to High](https://www.raremarq.com/graded?sort=price_low_to_high), [For Sale and Z–A](https://www.raremarq.com/graded?filter=for-sale&sort=z-to-a) | Exact observed keys. These combinations do not establish that other controls compose. |
| Listing detail | [Sample linked product](https://www.raremarq.com/u/absolute_xero/pieces/absolute-green-arrow-1-rafael-albuquerque-signature-remarque-cgc-9-8-signature-series) | Observed seller/piece link. Destination unavailable to the research extractor. |
| Activity | [Auction activity feed](https://www.raremarq.com/feed?type=auctions) | Human-readable activity page. It includes listing and auction examples. No authorized inventory feed contract established. |

The graded page displays a keyword field for title, series, signer or grade. Its submission method, search key and encoding remain unknown. Dedicated issue, exact phrase, quoted operators, variant and reprint behavior are unresolved. Series paths are distinct from keyword search. The comics index advertises grouped copies and sales history. The directory also separates Original Comic Art, Original Art, Prints, Sketch Covers, Signed Comics, cards and other collectibles. Sketches and reproductions can be irrelevant to Phase 1. Category presence and published counts do not show current purchasable inventory or strict raw coverage.

### Price, currency and foreign editions

- Graded shows **Price Range** buckets of All Prices, Under $100, $100–$500, $500–$1,000, $1,000–$5,000 and $5,000+. Auctions exposes a separate **Current Bid** control with Any Amount, Under $100, Under $500, Under $1000, $100 to $500, $500 to $1000 and $1000+. No exact price query keys, custom min/max, equal bounds or inclusive boundaries were captured.
- Raremarq documents fixed Buy Now, starting prices, current bids, offers and [seller-defined reserves](https://www.raremarq.com/blog/reserve-prices-are-now-available-on-raremarq-auctions). It advertises no buyer premium, with potential processing costs, location-dependent tax and seller shipping. [How it works](https://www.raremarq.com/how-it-works) · [Buyer and seller guidelines](https://www.raremarq.com/guidelines-to-buy-and-sell)
- The [terms dated February 24, 2026](https://www.raremarq.com/terms-and-conditions) specify U.S. dollars for payments. That provides official denomination evidence. The currency and comparison basis of each search control, particularly across modes or markets, remain unconfirmed. Keep app USD filtering unavailable pending route-specific confirmation.
- No foreign-edition, language or publisher-country control was observed. The global seller marketplace does not establish publication origin. Keep the approved foreign-edition default with unenforced-criteria disclosure. Pagination, optional defaults, blank values, list serialization and session dependencies also remain unknown.

## Authorized API and integration feasibility

Reviewed December 5, 2026 (US Central). The terms restrict automated site access, systematic retrieval without written permission and unauthorized linking. Confirm applicable link permission before using marketplace links as an app integration. No public marketplace REST, SOAP/WSDL, GraphQL, partner or affiliate data API, bulk catalog, CSV/XML/RSS inventory feed or documented third-party search contract was located. Program eligibility, inventory scope, authentication, CORS, costs, rate limits and permissions for search, linking, retention and monitoring remain unknown.

Raremarq’s [March 2026 CGC announcement](https://www.raremarq.com/blog/raremarq-expands-integration-with-cgc-to-support-all-graded-collectibles-creating-a-unified-online-hub-marketplace-for-rare-collectibles) describes first-party certification import. Its [Shopify app](https://www.raremarq.com/shopify) exposes merchant auction tooling. Its [Sites We Crawl page](https://www.raremarq.com/sites) describes its own alerts across third-party sites. These are distinct products and do not grant buyer inventory API access.

| Option | Feasibility |
| --- | --- |
| Native GET browse | The observed category and status links can serve as candidates for user-initiated browser navigation after owner replay, scope and terms review. They open human-readable pages and require no app credentials or backend. Criteria coverage is limited to evidenced controls. |
| Manual navigation and external search | The existing homepage and site-keyword candidates can open pages without the app retrieving data. Inventory relevance, guest usability, stale links and enforcement gaps must remain visible. |
| Authorized Phase 2 retrieval | Seek a provider-supported agreement and inventory contract. A compatible public API could support browser data requests with permitted CORS and a public-client-safe authentication model. Confidential credentials would require server-side handling and separate approval. No current route is established. |

### Draft inquiry for owner review

Send only with owner authorization to Raremarq through its [official contact channel](https://www.raremarq.com/contact). The vendor’s [Shopify listing](https://apps.shopify.com/auction-now) also identifies `support@raremarq.com` as a support address.

> Hi Raremarq team,
>
> I’m developing Comic Finder, a personal, noncommercial comic-collecting search project. Do you support third-party browser search links or an authorized API or feed for active published comic listings, including title, issue, grading company, grade and price?
>
> If so, are personal collector projects eligible? Could you share the documentation, credential, fee and rate-limit requirements, and the terms for linking to listings, consolidating search results or periodically monitoring inventory?
>
> Thanks for your guidance.

The inquiry remains unsent. The [proposed cross-dealer research](../../ROADMAP.md#proposed-authorized-dealer-api-research) records this example for future review. [Archived owner browser test plan](../BEHAVIORAL_TEST_PLAN.md#raremarq)

## December 5 owner closeout

### RM-01 marketplace viability

The owner opened [Graded Comics](https://www.raremarq.com/graded?category_id=271) on desktop and observed certified inventory. Displayed counts were All Graded 7,925, Auctions 4, For Sale 3,447, Make Me an Offer 4,455 and Gallery 3,222. The certification group displayed All 9,104, CGC Universal 5,227, CGC Signature Series 2,896 and PSA Cards 100. The groups may overlap or count different scopes.

Visible grade shortcuts were 10, 9.9, 9.8, 9.6, 9.5, 9.4, 9.2, 9, 8.5, 8, 7.5 and 7. Keep 9.5 as a source value without assuming a canonical CGC comic grade. The owner observed Not for Sale and Make an Offer and opened [Absolute Wonder Woman #1](https://www.raremarq.com/u/maracuya/pieces/absolute-wonder-woman-1-cgc-9-8-signed-by-skottie-young). The observed detail pattern is `/u/{username}/pieces/{listing-slug}`. Mobile access and this listing’s purchasing behavior remain unverified.

### RM-02A–D keyword search

| ID | Exact URL | Owner outcome |
| --- | --- | --- |
| RM-02A | [Batman, all categories](https://www.raremarq.com/pieces?query=batman&search_type=pieces&filter=all&show_nsfw=false&category_id=all&price_range=any&pieceable_type=all) | 3,777 displayed results across art, comics and sketch covers. A featured Dungeon Crawler Carl comic visibly fell outside the query. Log in and Sign up were visible, establishing signed-out general search in this session. |
| RM-02B | [Batman, Graded Comics category](https://www.raremarq.com/pieces?query=batman&search_type=pieces&filter=all&show_nsfw=false&category_id=271&price_range=any&pieceable_type=all) | The URL stayed intact and sponsored artwork appeared. The owner initially accepted the sponsored leakage. No result count or complete nonsponsored category enforcement was established. |
| RM-02C | [Experimental Batman #181 with encoded hash](https://www.raremarq.com/pieces?query=batman%20%23181&search_type=pieces&filter=all&show_nsfw=false&category_id=271&price_range=any&pieceable_type=all) | Search was rejected and returned to the main page. The displayed message allowed English letters, numbers, spaces and common punctuation, listing hyphen, colon, ampersand, apostrophe, exclamation mark, question mark, period, comma and parentheses. The correctly encoded hash failed. Other character combinations were not independently tested. |
| RM-02D | [Experimental Batman 181 without hash](https://www.raremarq.com/pieces?query=batman%20181&search_type=pieces&filter=all&show_nsfw=false&category_id=271&price_range=any&pieceable_type=all) | The owner reported fewer results, predominantly artwork, with no exact count supplied. Published comic isolation and sufficient title-and-issue usefulness remained unestablished for the owner’s Phase 1 needs. |

Native GET endpoint is `https://www.raremarq.com/pieces`. The observed keys are `query`, `search_type=pieces`, `filter=all`, `show_nsfw=false`, `category_id=all` or `271`, `price_range=any` and `pieceable_type=all`. Listing-status labels included All Listings, Live Auctions, Buy Now, Make an Offer, Sold and Not for Sale. Other literal values, required parameters, omission and defaults outside the exact URLs remain open. Future query builders would need to account for the observed issue-hash rejection and assess non-English titles, accents and foreign editions without generalizing one rejected character. The owner’s result applies to the tested route and query.

### Deferral and reconsideration

This strategic deferral follows a working marketplace and an unsuccessful attempt to achieve useful comic search precision. Gray Skull Hobbies was removed over inventory relevance and purchasing history, and Harley Yee Rare Comics over the lack of a practical current online inventory interface pending a new site. Raremarq may be reconsidered if original comic artwork enters product scope, published comic search improves, a supported search interface or authorized API/feed becomes available, or the owner requests review. Original art is a potential product expansion with no approved phase or date.

Certification behavior and company OR, grade boundaries and title-free high grades, price and USD compatibility, fixed-price and auction controls, active isolation, foreign editions, fresh combined replay, mobile, external keyword fallback and additional parameter research remain deferred. None was passed or failed in this closeout. The API review found no documented authorized marketplace REST, SOAP or GraphQL API, partner/affiliate data interface or inventory feed. The CGC import, Shopify tooling, [feasibility assessment and contact draft](#authorized-api-and-integration-feasibility) remain preserved. The inquiry remains unsent.

[Archived original and executed test plans](../BEHAVIORAL_TEST_PLAN.md#raremarq)

## Archived directory record

Version 1 research snapshot at deferral, incorporating owner evidence. The historical `enabled` flag and `inProgress` behavioral state do not convey current inclusion or completed validation.

```json
{
  "id": "raremarq",
  "displayName": "Raremarq",
  "homepageUrl": "https://www.raremarq.com",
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
      "status": "inProgress",
      "lastDate": "2026-12-05"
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
      "id": "pieces-search",
      "kind": "nativeGet",
      "status": "candidate",
      "endpoint": "https://www.raremarq.com/pieces",
      "bindings": [
        {
          "input": "keywords",
          "parameter": "query"
        }
      ],
      "fixedQuery": {
        "search_type": {
          "value": "pieces",
          "purpose": "unknownEffect",
          "warning": "Observed in the exact owner URLs. Requirement and omission effects remain unverified."
        },
        "filter": {
          "value": "all",
          "purpose": "unknownEffect",
          "warning": "Observed in the exact owner URLs. Requirement and omission effects remain unverified."
        },
        "show_nsfw": {
          "value": "false",
          "purpose": "unknownEffect",
          "warning": "Observed in the exact owner URLs. Requirement and omission effects remain unverified."
        },
        "category_id": {
          "value": "all",
          "purpose": "unknownEffect",
          "warning": "Observed in the exact owner URLs. Requirement and omission effects remain unverified."
        },
        "price_range": {
          "value": "any",
          "purpose": "unknownEffect",
          "warning": "Observed in the exact owner URLs. Requirement and omission effects remain unverified."
        },
        "pieceable_type": {
          "value": "all",
          "purpose": "unknownEffect",
          "warning": "Observed in the exact owner URLs. Requirement and omission effects remain unverified."
        }
      },
      "capabilities": {
        "keywords": {
          "support": "native",
          "validation": "behaviorallyValidated",
          "evidenceIds": [
            "owner-keyword",
            "owner-category",
            "owner-hash",
            "owner-no-hash"
          ]
        },
        "title": {
          "support": "approximate",
          "validation": "behaviorallyValidated",
          "evidenceIds": [
            "owner-keyword",
            "owner-category",
            "owner-hash",
            "owner-no-hash"
          ]
        },
        "issue": {
          "support": "approximate",
          "validation": "observed",
          "evidenceIds": [
            "owner-keyword",
            "owner-category",
            "owner-hash",
            "owner-no-hash"
          ]
        }
      },
      "limitations": [
        {
          "code": "mixed-inventory",
          "criteria": [
            "keywords",
            "title",
            "issue"
          ],
          "trigger": "approximate",
          "warning": "Tested results included artwork and unrelated featured inventory. Category 271 did not establish reliable published-comic isolation. Encoded issue hash was rejected.",
          "evidenceIds": [
            "owner-keyword",
            "owner-category",
            "owner-hash",
            "owner-no-hash"
          ]
        }
      ],
      "acceptance": {
        "status": "notRun"
      }
    },
    {
      "id": "graded-browse",
      "kind": "nativeGet",
      "status": "candidate",
      "endpoint": "https://www.raremarq.com/graded",
      "bindings": [],
      "fixedQuery": {
        "category_id": {
          "value": "271",
          "purpose": "optionalRestriction"
        }
      },
      "capabilities": {
        "format": {
          "support": "partial",
          "validation": "observed",
          "evidenceIds": [
            "graded-browse-discovery"
          ]
        },
        "directReplay": {
          "support": "unknown",
          "validation": "unverified",
          "evidenceIds": [
            "graded-browse-discovery"
          ]
        }
      },
      "limitations": [
        {
          "code": "browse-scope",
          "criteria": [
            "format",
            "title",
            "issue",
            "directReplay",
            "foreignEditionInclude",
            "foreignEditionExclude"
          ],
          "trigger": "incompleteValidation",
          "warning": "Observed browse route. Category 271 is a Graded Comics restriction. Keyword criteria, broad edition coverage and exact replay require review.",
          "evidenceIds": [
            "graded-browse-discovery"
          ]
        }
      ],
      "acceptance": {
        "status": "notRun"
      }
    },
    {
      "id": "live-auction-browse",
      "kind": "nativeGet",
      "status": "candidate",
      "endpoint": "https://www.raremarq.com/auctions",
      "bindings": [],
      "fixedQuery": {
        "category_id": {
          "value": "271",
          "purpose": "optionalRestriction"
        }
      },
      "capabilities": {
        "format": {
          "support": "native",
          "validation": "observed",
          "evidenceIds": [
            "live-auction-browse-discovery"
          ]
        },
        "directReplay": {
          "support": "unknown",
          "validation": "unverified",
          "evidenceIds": [
            "live-auction-browse-discovery"
          ]
        }
      },
      "limitations": [
        {
          "code": "browse-scope",
          "criteria": [
            "format",
            "title",
            "issue",
            "directReplay",
            "foreignEditionInclude",
            "foreignEditionExclude"
          ],
          "trigger": "incompleteValidation",
          "warning": "Observed browse route. Category 271 is a Graded Comics restriction. Keyword criteria, broad edition coverage and exact replay require review.",
          "evidenceIds": [
            "live-auction-browse-discovery"
          ]
        }
      ],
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
      "siteDomain": "www.raremarq.com"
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
      "source": "docs/research/dealers/raremarq.md",
      "scope": {
        "methodId": "site-search",
        "conditions": "Discovery recorded a site restriction."
      },
      "finding": "Site-restricted search is a candidate. Provider query and index coverage remain untested."
    },
    "homepage-discovery": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/raremarq.md",
      "scope": {
        "methodId": "homepage",
        "conditions": "Initial public discovery and saved documentation review."
      },
      "finding": "Direct discovery returned HTTP 403. Marketplace flows are documented; public search endpoint and access requirements remain unresolved."
    },
    "graded-browse-discovery": {
      "kind": "discovery",
      "date": "2026-12-05",
      "source": "docs/research/dealers/raremarq.md#exact-public-links-and-query-values",
      "scope": {
        "methodId": "graded-browse",
        "conditions": "Public category and format links and rendered page extracts."
      },
      "finding": "Observed Graded Comics category 271 and filter links for auction, for-sale, make-me-an-offer and not-for-sale. Keyword submission, criteria composition and private replay remain unverified."
    },
    "live-auction-browse-discovery": {
      "kind": "discovery",
      "date": "2026-12-05",
      "source": "docs/research/dealers/raremarq.md#exact-public-links-and-query-values",
      "scope": {
        "methodId": "live-auction-browse",
        "conditions": "Public category and format links and rendered page extracts."
      },
      "finding": "Observed Graded Comics live auction category 271 and visible Current Bid buckets. Exact bucket serialization, currency basis and private replay remain unverified."
    },
    "owner-marketplace": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/raremarq.md#december-5-owner-closeout",
      "scope": {
        "methodId": "graded-browse",
        "conditions": "Owner desktop Graded Comics category and listing inspection.",
        "applicability": "exactTestCase"
      },
      "coverage": "observation",
      "finding": "Certified comic inventory and category, format, certification and grade controls observed. Mobile and purchasing behavior remain unknown.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#raremarq",
          "id": "RM-01"
        }
      ]
    },
    "owner-keyword": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/raremarq.md#december-5-owner-closeout",
      "scope": {
        "methodId": "pieces-search",
        "conditions": "Signed-out Batman query with category_id=all and other values preserved in report.",
        "applicability": "exactTestCase"
      },
      "coverage": "scopedConfirmation",
      "finding": "3,777 results in mixed inventory. Unrelated featured comic appeared.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#raremarq",
          "id": "RM-02A"
        }
      ]
    },
    "owner-category": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/raremarq.md#december-5-owner-closeout",
      "scope": {
        "methodId": "pieces-search",
        "conditions": "Batman with category_id=271.",
        "applicability": "exactTestCase"
      },
      "coverage": "observation",
      "finding": "URL retained. Sponsored art leaked. Count and full nonsponsored enforcement unverified.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#raremarq",
          "id": "RM-02B"
        }
      ]
    },
    "owner-hash": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/raremarq.md#december-5-owner-closeout",
      "scope": {
        "methodId": "pieces-search",
        "conditions": "Experimental Batman #181, with hash encoded as %23 and category_id=271.",
        "applicability": "exactTestCase"
      },
      "coverage": "observation",
      "finding": "Rejected with allowed-character message and returned to main page.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#raremarq",
          "id": "RM-02C"
        }
      ]
    },
    "owner-no-hash": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/raremarq.md#december-5-owner-closeout",
      "scope": {
        "methodId": "pieces-search",
        "conditions": "Experimental Batman 181 without hash and category_id=271.",
        "applicability": "exactTestCase"
      },
      "coverage": "observation",
      "finding": "Fewer results, mostly art. Exact count absent. Published comic isolation unresolved.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#raremarq",
          "id": "RM-02D"
        }
      ]
    }
  },
  "notes": "Public graded and live-auction browse links are documented. Owner behavior, portable keyword search, filter currency and authorized inventory access remain open. Owner deferred Phase 1 on December 5 after scoped desktop and mixed-inventory keyword observations. Reserved ID."
}
```
