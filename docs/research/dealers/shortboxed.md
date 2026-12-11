# Shortboxed

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.shortboxed.com)
- Initial direct homepage response: HTTP 403.
- External fallback candidate: `site:www.shortboxed.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [publisher’s app listing](https://play.google.com/store/apps/details?hl=en_US&id=com.shortboxed) describes app browsing for graded and ungraded comics, a marketplace, auctions and collection tools. It establishes inventory and app features rather than native web search filters. Public inventory URL, advanced interface, form values, login requirements for search, session, CSRF, JS, official API and automated access terms remain unknown.

## Outstanding verification

Check for public browser navigation before treating an app feature as a web adapter capability. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).

## December 5 public discovery

| Public entry | Observed evidence |
| --- | --- |
| [Directory homepage](https://www.shortboxed.com/) | Unavailable to the public research extractor on December 5. The earlier direct HTTP 403 remains historical evidence. The interactive browser host was unavailable before navigation, so there was no ordinary browser result from that attempt. |
| [Bare-domain homepage](https://shortboxed.com/) | Public extract returned a JavaScript-required shell. This is a Shortboxed-branded web entry. The configured homepage is retained while redirect and canonical-host preference remain unverified. |
| [Indexed raw product example](https://shortboxed.com/product/UHJvZHVjdDo4ZTdhZTMwYi1mM2VmLTQ1YmItODI2MC1mYTdmODI1MGM0MzU%3D) | Indexed as Amazing Spider-Man #389 RAW 9.0. The indexed presentation included a fetch error. The direct extract was unavailable on December 5. |
| [Indexed auction lot example](https://shortboxed.com/auction-lot/QXVjdGlvbkxvdDo4NjlmOGJhOS0zNWNjLTQwNzYtYjEzZC1iZDg0OTNjYTdmMjY%3D) | Indexed as Simpsons Comics #1, CGC 9.8. The tool reported a destination with literal trailing `=` and returned a JavaScript-required shell. Availability, authentication and browser rendering remain unknown. |

The examples expose public navigation paths `/product/<opaque-id>` and `/auction-lot/<opaque-id>`, with observed `%3D` suffix encoding. Preserve the full paths as seen. They are detail references. No marketplace search, form submission, search GET endpoint, HTTP submission method, query key or value, sort or paging mapping, defaults, blank handling, list serialization, session requirements or guest replay were established. The observed lot URL normalization does not establish interchangeable formats generally.

### Marketplace and search coverage

- Shortboxed’s [Google Play description](https://play.google.com/store/apps/details?hl=en_US&id=com.shortboxed) documents graded and ungraded app inventory, curated auctions and price-guide sales history drawn from multiple platforms. Its [App Store release history](https://apps.apple.com/us/app/shortboxed/id1497091986) describes app search results that include auctions and app auction filtering. The marketplace is documented as mixed raw and certified. Browser searchability, current inventory, mobile browser behavior and login requirements remain unresolved.
- Title and issue matching, structured issues, variants, reprints, quoted phrases and title-free browser search all remain open. The indexed CGC lot confirms a label in that reference only. Certifier controls, raw/any-certified selection, company OR, exact grade, continuous or discrete grade choices, 9.9, 10.0 and nonnumeric classifications remain unverified on the web.
- The developer describes seller-entered prices, seller fees and auction invoices in the app listing. It names the US, Canada and UK as markets. Buyer pricing currency and selection, asking versus discounted or offer prices, min/max, auction bid basis, shipping, taxes and premiums remain unverified for browser search. Keep directory currency unknown and withhold app USD price bounds.
- Marketplace listings, app auctions and price-guide history have different purposes. Active, sold and pending browser inventory, Buy It Now or offer controls and independent availability selection remain unknown. No application-wide availability or auction default is established.
- Foreign-edition categories, publisher country, language and inclusion/exclusion remain unknown. Marketplace geography alone cannot establish publication origin. Preserve the approved Include foreign editions default and disclose unverified coverage.

### Candidate methods and owner decision

The existing homepage and site-restricted keyword candidates remain. Search indexing has surfaced bare-domain detail references, but active status and practical coverage are unverified. There is no established native search method. Begin with the [owner viability plan](../BEHAVIORAL_TEST_PLAN.md#shortboxed). If a normal guest browser cannot search active inventory or replay a meaningful URL, report the observed limitation for an owner decision on retaining limited navigation or deferring Shortboxed. The active scope stays unchanged pending that decision.

## December 5 owner browser outcomes

**SB-01A.** The owner opened the [marketplace](https://www.shortboxed.com/shop), searched Batman and found relevant raw and certified inventory. The address stayed at `/shop`. The interface exposed All Books, keyword search, Sort, Filter, Marketplace and Auctions. Results included Absolute Batman #25 (raw 9.6–9.8, timed), Batman #11 (CGC 9.6, $44), Batman #500 (raw 9.6–9.8, $20), Absolute Batman #20 (CGC 9.8, $49) and Detective Comics #40 (CGC restored 8.5). Browser marketplace viability is established for this owner session. Exact title matching, guest access across sessions and canonical redirects remain open.

**SB-01B.** The owner observed these controls. The individual filters await paired inventory checks.

| Control | Options |
| --- | --- |
| Price | Low, High |
| Fair Market Value | Good Price, Moderate Price, Premium Price |
| Grading Authority | CGC, CBCS, RAW, PSA |
| Grade | Low, High |
| Year Published | Low, High |
| Comic Age | Golden Age, Silver Age, Bronze Age, Copper Age, Modern Age |
| Label | Universal, Signature, Restored, Conserved or Qualified |
| Unique Comic Notes | Double Cover, Triple Cover, Newsstand, Mark Jewelers, International, National Diamond |
| Actions | Reset Filters, Apply Filters |

International is a notes facet with unverified publication-origin coverage and exclusion behavior. Preserve raw 9.6–9.8 as a range. Future matching needs a reviewed rule for interval overlap and containment. A displayed dollar sign is insufficient for fixed USD designation.

**SB-01C.** The owner applied Batman, CGC, grade 9.6–9.8 and price $50–$100. Results changed as expected and the address remained [the same marketplace URL](https://www.shortboxed.com/shop). This supports scoped manual combined filtering. Individual boundary inclusion, completeness, request serialization, transport and state mechanism remain unknown. No fresh private replay, listing-detail check or iPhone check was supplied.

Earlier #043 extracts and access limitations remain historical evidence. The owner result closes initial **discovery** of the manual marketplace, with **behavior in progress** while portability and remaining manual scope are reviewed. Current candidate methods and currency are unchanged. [Owner test reconciliation](../BEHAVIORAL_TEST_PLAN.md#shortboxed-december-5-reconciliation)

## Programmatic access feasibility

Sources checked December 5, 2026 (US Central). The [developer’s Google Play listing](https://play.google.com/store/apps/details?hl=en_US&id=com.shortboxed), which showed an October 11, 2026 update in the inspected extract, documents marketplace, auctions, fair market values and sales history, and links to support. The [App Store release history](https://apps.apple.com/us/app/shortboxed/id1497091986) documents first-party app functions. The public privacy entry redirected to a JavaScript shell. Public searches for official developer documentation, terms, help, repositories, partner or affiliate materials and feeds did not establish a supported third-party inventory interface. Authorization, commercial terms and access requirements remain unknown pending confirmation from Shortboxed.

### Historical release REST service

A [2021 implementer’s account](https://hackaday.io/project/178201-marvel-and-dc-weekly-comics-release-list-tracker/details) shows then-used JSON GET paths under `https://api.shortboxed.com`: `/comics/v1/new`, `/comics/v1/previous` and `/comics/v1/future`. The project provides contemporaneous response examples with release dates, publishers, creators, titles, catalog prices and Diamond IDs. This supports historical operation as a new-release service. A [third-party GraphQL wrapper](https://github.com/kuuurt13/comic-book-releases-graphql) describes searches, release-date and Diamond ID lookup on its own interface. Those query names are not confirmed dealer REST paths. The historical host root was unavailable to the research tool. Current endpoint operation, ownership continuity and marketplace affiliation remain unverified. No inventory, availability, grading or marketplace price access follows from release catalog data.

### GraphQL, SOAP and feeds

A [third-party connector report](https://git.spboucher.ai/rareindex/blob/d4d0eca058cf804c0faa88365b76751d7e30b154/docs/connectors/SOURCES.md) claims GraphQL use for auction, historical sales and fair market value data, and reports authentication failures without a user token. The report is an unverified lead consistent with possible first-party infrastructure. Neither the marketplace UI nor the unrelated release wrapper independently verifies it. No official marketplace GraphQL endpoint, schema, inventory coverage, developer credentials, rate limits, CORS policy or third-party permission was located. No official SOAP/WSDL, partner or affiliate search API, CSV/XML/RSS inventory feed, downloadable marketplace catalog, public search form contract or supported search deep-link syntax was located. No private requests, credentials, schema probes or inventory retrieval were used.

### Integration comparison

| Option | Evidence and authorization | Phase 1 and Phase 2 assessment |
| --- | --- | --- |
| Parameterized browser search | The tested UI preserved only the bare shop URL. Supported GET or POST fields and search deep links are unknown. | A documented navigable URL could fit Phase 1 without app credentials or a backend. Browser navigation differs from cross-origin data requests. Recheck desktop, iPhone and private replay if a supported link is supplied. Search pages alone give no Phase 2 data permission. |
| Public REST | Historical release JSON only. Current marketplace endpoint and authorization unknown. | Release data cannot search live inventory. An approved API would require documented access and inventory scope. Direct browser data access would also require compatible CORS and an authentication model safe for a public client. Backend need depends on the actual contract. |
| Public GraphQL | Secondary first-party-use lead only. No public authorization or schema established. | No actionable route in either phase. Reassess only with a provider-supported contract. |
| Authenticated or partner API | Program, eligibility, credentials and coverage unknown. | Potential Phase 2 option if Shortboxed authorizes search and monitoring. Confidential keys require server-side handling and a separate architecture decision. |
| Public marketplace feed | No authorized feed or affiliate catalog located. | Potential Phase 2 source only with explicit permission and adequate inventory, update, retention and linking terms. |
| External keyword search | Indexed detail links are visible. Their guest status, freshness and title coverage remain open. | Browser-navigation fallback with no app backend or secrets. Search provider results approximate keywords and do not guarantee inventory or enforce filters. No Phase 2 data authorization. Index and URL changes affect usefulness. |
| Direct marketplace navigation | Owner-confirmed `/shop` entry with manual search and filters. Guest relation to session and iPhone page behavior are open. | Recommended Phase 1 navigation option for owner review. The browser opens a human-readable page and the owner enters criteria. No app backend or secret is needed for navigation. UI and access changes can affect it. It does not provide Phase 2 retrieval. |

API and feed fees, rate limits, agreement terms and maintenance guarantees remain unknown. A static app can launch a public browser destination independently of the site's CORS policy. Programmatic retrieval requires separate permission and technical review. Keep the existing metadata candidates during owner review.

### Draft inquiry for owner review

**To** `hello@shortboxed.com`, the support address listed by Shortboxed on [Google Play](https://play.google.com/store/apps/details?hl=en_US&id=com.shortboxed).

> Hi Shortboxed team,
>
> I’m building Comic Finder, a personal, noncommercial comic-collecting search project. Do you offer supported public search links or an authorized REST, GraphQL, partner API or feed for searching active marketplace listings by title, issue, grading authority, grade and price? Are personal collector projects eligible?
>
> If so, could you share the documentation and any credential, fee, rate-limit or agreement requirements? May the project display direct marketplace listing links, and would consolidated listing discovery or periodic inventory monitoring be permitted?
>
> Thanks for your guidance.

This draft has not been sent.

## December 5 priority research closeout

- **SB-01** groups SB-01A–C above. The scoped manual combined test establishes that the results changed as expected for the tested combination. Individual filter enforcement and boundary inclusion remain unverified.
- **SB-02.** The owner opened the [base marketplace](https://www.shortboxed.com/shop) in a clean private browser session and reported, “the batman filter did not remain and i got the full marketplace.” Direct marketplace navigation worked. The base URL did not preserve the tested criteria. A supported parameterized URL or deep link remains an open possibility.
- **SB-03.** The owner opened [Ms. Marvel #18](https://www.shortboxed.com/product/UHJvZHVjdDoxMTMyYjZjNC02Y2U5LTQ5NDctOTIyMy01ZmM4NjMyMGNmMTY=). The observed pattern is `/product/{productId}`; the supplied URL ends with literal `=`. The opaque identifier appears Base64-encoded. This gives no API permission or basis for generating arbitrary listing IDs. Guest access was not independently established for this listing. Price, grade, purchase controls and current availability were not separately confirmed.
- **SB-04.** For the [Google query `site:shortboxed.com/product/ "Batman"`](https://www.google.com/search?q=site%3Ashortboxed.com%2Fproduct%2F%20%22Batman%22), the owner reported, “these results arent particularly useful.” This is a practical-utility assessment of one exact query. Result count, relevance distribution, sales status and performance of other queries remain unknown.

The owner retained Shortboxed in active scope. Recommend opening the verified `/shop` destination for manual filtering and disclosing that the app’s criteria do not transfer. External keyword search remains a candidate with limited demonstrated usefulness. A direct listing link is useful as a listing destination when known. It does not perform an inventory search. Keep the configured root homepage and the existing candidate methods. The `/shop` recommendation is research guidance for Phase 1 and carries no method acceptance or implementation approval.

Priority behavioral research is complete for this scope. iPhone access, isolated filters, currency compatibility, raw range matching, foreign-edition coverage and supported search links remain open. Preserve the API findings above as research and the inquiry as an unsent draft. [Test reconciliation](../BEHAVIORAL_TEST_PLAN.md#shortboxed-december-5-reconciliation)

## #078 Phase 1 deferral

The owner deferred Shortboxed from Phase 1 because native links did not reliably carry the requested search criteria into a fresh browser session. The tested base marketplace opened successfully without retaining the Batman filter. The scoped Google fallback had limited practical utility. The Phase 1 roster excludes Shortboxed under this decision. The historical recommendation above for manual navigation is superseded.

Reconsider in Phase 2 if Shortboxed documents stable, replayable search links or explicitly authorizes a supported marketplace API or feed. Verify transfer of title, issue, certification, grade and price where supported, with a fresh-session replay and representative inventory. For programmatic retrieval, confirm marketplace inventory scope, access and credential handling, terms for display and monitoring, rate limits, fees and technical compatibility before deciding on integration. The draft inquiry remains unsent. [Owner decision](../../DECISIONS.md#078-shortboxed-deferral-and-batch-4-closeout)

## Archived directory record

Version 1 snapshot at #078 deferral. The historical enabled flag and lifecycle describe the former active record.

```json
{
  "id": "shortboxed",
  "displayName": "Shortboxed",
  "homepageUrl": "https://www.shortboxed.com",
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
      "status": "priorityComplete",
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
      "siteDomain": "www.shortboxed.com",
      "limitations": [
        {
          "code": "external-utility",
          "criteria": [
            "keywords"
          ],
          "trigger": "approximate",
          "warning": "The owner found the tested Google product-path Batman query of limited practical use. Indexed links may have unknown availability.",
          "evidenceIds": [
            "owner-external-utility"
          ]
        }
      ]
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
      "source": "docs/research/dealers/shortboxed.md",
      "scope": {
        "methodId": "site-search",
        "conditions": "Discovery recorded a site restriction."
      },
      "finding": "Site-restricted search is a candidate. Provider query and index coverage remain untested."
    },
    "homepage-discovery": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/shortboxed.md",
      "scope": {
        "methodId": "homepage",
        "conditions": "Initial public discovery and saved documentation review."
      },
      "finding": "Direct discovery returned HTTP 403. App browsing is documented. A public inventory search endpoint remains unresolved."
    },
    "public-web-shells": {
      "kind": "discovery",
      "date": "2026-12-05",
      "source": "docs/research/dealers/shortboxed.md#december-5-public-discovery",
      "scope": {
        "methodId": "homepage",
        "conditions": "Public homepage and indexed product and auction references. Interactive browser host unavailable."
      },
      "finding": "Bare-domain homepage and sampled auction destination returned JavaScript shells. The configured www homepage and sampled product extract were unavailable. Working guest search and replay remain unverified."
    },
    "indexed-detail-paths": {
      "kind": "discovery",
      "date": "2026-12-05",
      "source": "docs/research/dealers/shortboxed.md#december-5-public-discovery",
      "scope": {
        "methodId": "site-search",
        "conditions": "Public search index references on the bare shortboxed.com host."
      },
      "finding": "Raw product and auction detail URLs were indexed. Current status, guest visibility and configured www site-scope coverage remain unverified."
    },
    "owner-shop-a": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/shortboxed.md#december-5-owner-browser-outcomes",
      "scope": {
        "methodId": "homepage",
        "conditions": "Owner opened /shop directly and searched Batman in the manual interface.",
        "applicability": "exactTestCase"
      },
      "coverage": "scopedConfirmation",
      "finding": "Relevant raw and certified listings appeared. Address stayed at /shop. Evidence concerns marketplace navigation and manual browsing only.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#shortboxed-december-5-reconciliation",
          "id": "SB-01A"
        }
      ]
    },
    "owner-shop-b": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/shortboxed.md#december-5-owner-browser-outcomes",
      "scope": {
        "methodId": "homepage",
        "conditions": "Owner inspected /shop manual filter controls.",
        "applicability": "exactTestCase"
      },
      "coverage": "observation",
      "finding": "Price and grade bounds, CGC/CBCS/RAW/PSA, FMV, year, era, labels and notes including International were visible. Individual enforcement unverified.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#shortboxed-december-5-reconciliation",
          "id": "SB-01B"
        }
      ]
    },
    "owner-shop-c": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/shortboxed.md#december-5-owner-browser-outcomes",
      "scope": {
        "methodId": "homepage",
        "conditions": "Owner manually combined Batman, CGC, grade 9.6–9.8 and price $50–$100 at /shop.",
        "applicability": "exactTestCase"
      },
      "coverage": "scopedConfirmation",
      "finding": "Results changed as expected and address remained /shop. No portable search URL, individual boundary validation or currency designation established.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#shortboxed-december-5-reconciliation",
          "id": "SB-01C"
        }
      ]
    },
    "owner-private-shop": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/shortboxed.md#december-5-priority-research-closeout",
      "scope": {
        "methodId": "homepage",
        "conditions": "Owner navigated directly to https://www.shortboxed.com/shop in a clean private session.",
        "applicability": "exactTestCase"
      },
      "finding": "The full marketplace loaded and Batman criteria did not carry over. This establishes direct shop navigation only.",
      "coverage": "scopedConfirmation",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#shortboxed-december-5-reconciliation",
          "id": "SB-02"
        }
      ]
    },
    "owner-detail-url": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/shortboxed.md#december-5-priority-research-closeout",
      "scope": {
        "methodId": "homepage",
        "conditions": "Owner opened the supplied Ms. Marvel #18 product URL with trailing equals.",
        "applicability": "exactTestCase"
      },
      "finding": "Observed /product/{productId}. Guest visibility, commercial details and arbitrary identifier construction are unconfirmed.",
      "coverage": "observation",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#shortboxed-december-5-reconciliation",
          "id": "SB-03"
        }
      ]
    },
    "owner-external-utility": {
      "kind": "browser",
      "date": "2026-12-05",
      "source": "docs/research/dealers/shortboxed.md#december-5-priority-research-closeout",
      "scope": {
        "methodId": "site-search",
        "conditions": "Google query site:shortboxed.com/product/ followed by quoted Batman. The tested site scope differs from the configured www host restriction.",
        "applicability": "exactTestCase"
      },
      "finding": "The owner found this query of limited practical value. Counts, listing status and broader provider usefulness remain unknown.",
      "coverage": "observation",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#shortboxed-december-5-reconciliation",
          "id": "SB-04"
        }
      ]
    }
  },
  "notes": "Priority research complete. Owner retained Shortboxed in active scope. Direct /shop navigation worked privately, with criteria entered manually. No portable search or authorized inventory API established."
}
```
