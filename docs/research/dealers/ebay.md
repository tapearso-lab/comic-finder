# eBay

**Strategically deferred from active Phase 1 by owner decision on December 6, 2026 (#047).** The ID `ebay` is reserved for potential reactivation.

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.ebay.com)
- Initial direct homepage response: HTTP 403.
- External fallback candidate: `site:www.ebay.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [official advanced search page](https://www.ebay.com/sch/ebayadvsearch) and [help](https://www.ebay.com/help/advanced-search/buying/advanced-search?id=4049) document keyword or item-number entry, category, price bounds, general item condition, completed/sold inventory and Auction, Buy It Now and Accepts offers filters. An eBay item number is distinct from a comic issue number. Comic-specific grading facets, their values and underlying form parameters remain unknown. The [Browse API](https://developer.ebay.com/api-docs/buy/static/api-browse.html) documents keyword/category/aspect search, uses OAuth through the [Buy APIs](https://developer.ebay.com/api-docs/buy/static/buying-ig-landing.html), and has [production eligibility, review and contract requirements](https://developer.ebay.com/api-docs/buy/buy-requirements.html). Sandbox requires member and developer accounts. The [User Agreement](https://www.ebay.com/help/policies/member-behaviour%E2%80%8C-policies/user-agreement?id=4259) restricts automated access without express permission. Direct form action, cookie, CSRF and script behavior were inaccessible.

## Historical verification plan

Manual browser review should focus on the Comics category and the difference between listing formats and category-specific facets. Review API approval separately for future phases. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).

## Owner decision and future disposition

The owner primarily uses eBay for historical pricing and market information. The owner reports seeing active eBay listings alongside MyComicShop issue-level inventory and considers that indirect discovery sufficient for Phase 1. This is owner-reported experience. Coverage, freshness, equivalent search, identical criteria enforcement, per-issue availability and historical sales coverage are unverified. MyComicShop’s existing capability evidence and directory record are unchanged.

The owner wants to investigate eBay’s established developer ecosystem for market tracking, historical pricing and comparable sales. Deferral avoids a temporary browser integration and keeps API work outside Phase 1. This differs from Gray Skull Hobbies’ inventory relevance decision, Harley Yee Rare Comics’ unavailable practical storefront and Raremarq’s published-comic search precision decision. No eBay integration failure was assessed.

The original #047 eBay discovery work and planned #048 behavioral closeout were superseded. The archived plan captures previously documented browser checks. No priority behavioral result or integration acceptance was recorded. [Archived plan](../BEHAVIORAL_TEST_PLAN.md#ebay) · [Market research roadmap](../../ROADMAP.md#ebay-market-research-candidate)

## Archived directory record

Version 1 snapshot immediately before deferral. The historical enabled flag and lifecycle reflect the former active record.

```json
{
  "id": "ebay",
  "displayName": "eBay",
  "homepageUrl": "https://www.ebay.com",
  "enabled": true,
  "currency": {
    "mode": "unknown"
  },
  "lifecycle": {
    "discovery": {
      "status": "accessBlocked",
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
      "siteDomain": "www.ebay.com"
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
      "source": "docs/research/dealers/ebay.md",
      "scope": {
        "methodId": "site-search",
        "conditions": "Discovery recorded a site restriction."
      },
      "finding": "Site-restricted search is a candidate. Provider query and index coverage remain untested."
    },
    "homepage-discovery": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/ebay.md",
      "scope": {
        "methodId": "homepage",
        "conditions": "Initial public discovery and saved documentation review."
      },
      "finding": "Direct discovery returned HTTP 403. Advanced search documentation identifies comic category and price controls, but comic-specific facets and GET bindings remain unverified. API approval is separate."
    }
  },
  "notes": "Candidate homepage pending verification. Advanced search documentation identifies comic category and price controls, but comic-specific facets and GET bindings remain unverified. API approval is separate."
}
```
