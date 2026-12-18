# Dealer metadata schema specification

**Approved by the product owner on November 30, 2026 (US Central) · Prompt #017B.** This specification incorporates R01–R08 and preserves the [approved architecture](../ARCHITECTURE.md#approved-dealer-metadata-architecture) and [decisions](../DECISIONS.md#approved-november-30-2026-decisions). The live [dealer directory](../../data/dealers.json) uses version 1 following the authorized Prompt #018 migration.

## Structure and field definitions

Phase 1 uses one consolidated file, `data/dealers.json`. Its root is an object with required `schemaVersion` (positive integer, currently `1`) and `dealers` (array of dealer records). Reject unsupported versions. Phase 1 does not introduce per-dealer configuration files, a build system, or generated metadata infrastructure. The examples below show complete dealer records for that array. Reject unknown keys on fixed-shape objects for the declared version. Dictionaries explicitly identified below allow only keys valid for their role. All listed fields are required unless marked optional.

| Dealer field | Type and rules |
| --- | --- |
| `id`, `displayName`, `homepageUrl` | Nonempty strings. IDs are stable, unique lowercase kebab-case. Preserve all existing IDs. Homepages are absolute approved HTTP(S) URLs, with HTTPS preferred. |
| `category`, `specialization` | Optional nonempty strings. Omit when unknown. Classification vocabulary remains open. |
| `enabled` | Boolean, explicitly set in stored records. Default to `false` when drafting a new record. Preserve existing inclusion settings on migration. This field expresses directory inclusion. |
| `currency` | Required object described under Currency. |
| `lifecycle` | Object with five required members described below. |
| `methods` | Array of method records, sorted in preferred search/fallback order. Empty means there are no configured methods. |
| `evidence` | Dictionary keyed by dealer-local stable evidence IDs. Values are evidence objects. Empty is valid. |
| `notes` | Optional nonempty string for concise context. Store detailed observations in the dealer report. |

### Lifecycle

| Lifecycle member | Required shape | Status values and meaning |
| --- | --- | --- |
| `discovery` | `{status, firstDate}` | `pending`, `completed`, `accessBlocked`. A recorded access barrier can close the initial discovery pass without establishing behavior. |
| `behavior` | `{status, lastDate}` | `pending`, `inProgress`, `priorityComplete`. The last date is the latest documented browser behavior check, including inconclusive checks. Priority completion covers the documented test scope. |
| `implementation` | `{status}` | `notStarted`, `inProgress`, `implemented`. |
| `acceptance` | `{status}` with optional `date`, `reference` | `notRun`, `passed`, `failed`. A pass or fail requires a date and a repository-relative acceptance record. |
| `production` | `{status}` | `notReady`, `ready`, `suspended`. Ready requires implementation, current passing acceptance and accurate disclosure of limits. Complete filter support is optional. |

Dates are ISO calendar dates or `null` if unknown or unrecorded. New drafts start pending, not started, not run and not ready. Bind a passing acceptance result to the reviewed implementation and metadata revision in its referenced record. A behavior date cannot serve as an acceptance date.

### Search methods and declarative mappings

Every method has `id` (unique dealer-local kebab-case), `kind` (`nativeGet`, `externalKeyword`, `homepage`), `status` (`candidate`, `available`, `unavailable`), `capabilities` (dictionary keyed by canonical criterion or operation), and `acceptance`. Optional `limitations` is an array. `candidate` records an investigated route. An eligible production method requires an enabled, ready dealer, method status `available`, a current passing method acceptance, and an available, safe destination for the request. Dealer readiness cannot confer method acceptance.

Method `acceptance` requires `status` (`notRun`, `passed`, `failed`, or `stale`). For every status other than `notRun`, require `date` (ISO date), `implementationRevision` and `metadataRevision` (nonempty revision identifiers), and `references` (nonempty array of repository-relative evidence paths with optional anchors). For `notRun`, omit those fields. Reference the tested search method and the applicable shared or custom implementation and metadata revisions. Mark acceptance stale when those tested revisions no longer apply. Grader, price and other individual filter validation remains independent.

| Method kind | Additional fields |
| --- | --- |
| `nativeGet` | Require `endpoint` (absolute HTTP(S) URL without query or fragment) and `bindings` (array, empty allowed). Optional `fixedQuery` maps parameter names to fixed-parameter objects defined below. Optional `valueMaps` is a dictionary of named string-to-string maps. Optional `currencyParameter` identifies a documented selectable-currency mechanism. Optional `adapterId` is a registry key for a proposed or implemented JavaScript adapter. An absent ID means the shared declarative path. |
| `externalKeyword` | Require `siteDomain` (hostname, no scheme/path). Use the configured provider and approved query conventions. Record keyword mapping evidence by criterion. |
| `homepage` | Uses the dealer homepage. Capability dictionary is empty. |

A binding object requires `input` and `parameter` strings. Allowed inputs are `keywords`, `title`, `issue`, `publisher`, `year`, `variant`, `format`, `condition`, `gradingCompanies`, `gradingSelection`, `certificationLabel`, `gradeMin`, `gradeMax`, `gradeDescriptor`, `priceMin`, `priceMax`, and `includeForeignEditions`. Optional `valueMap` names a method-local lookup table. Optional `encoding` is `single` (default) or `repeat` (one occurrence per selected item). Optional `whenUnset` is `omit` (default) or `literal`. Require string `unsetValue` only for `literal`, including an intentional empty string. Match literal dealer values and preserve empty parameters when evidence calls for them. Binding names and fixed keys are allowlisted by the reviewed method. Disallow duplicate target names and fixed/binding collisions. Mapping the same input to multiple target names is allowed. Missing lookup values leave the criterion unenforced with disclosure.

For dealers with a single combined condition/company selector, `gradingSelection` is a scalar (one selected company, or a supported condition token such as `raw`). Use separate links when enabled by the application-wide OR policy. Disclose every omitted company and never present a subset as complete.

Use canonical decimal strings such as `9.8` and `10.0` for numeric grade input after normalization. The coordinator represents exact grade as equal bounds and lets a custom adapter translate when necessary. The mapping layer does no arithmetic on dealer IDs. Apply the currency and price-filter checks below before emitting price amounts. Bindings describe serialization and carry no assurance of behavior. Custom adapters produce values for reserved targets and report what they actually applied. ComicConnect reserves `min_grade` and `max_grade` in its adapter contract. Validate the assembled destination against the approved dealer origin or provider, encode parameter names and values per component, and copy the exact serialized destination for F01. Adapter IDs resolve through an allowlisted registry. A missing required custom adapter makes that method unavailable for launch.

### Method selection and disclosure

The [#050 approved contract](../DECISIONS.md#approved-phase-1-foundational-contracts) supersedes the earlier single-link-only interpretation. Complete individually supported searches can jointly satisfy company OR. The stored method shape is unchanged.

Evaluate eligible search methods against the requested criteria and the parameters each can actually apply. Discard search candidates that cannot generate a meaningful search. Prefer the method enforcing the most requested criteria, counting a multi-company OR request as one constraint. When enforcement coverage ties, prefer the method covering more remaining criteria by approximation, then the native method over an external keyword method where coverage is comparable. Break remaining ties by configured method order. Report every approximated or unenforced constraint on the chosen method. If no method can generate a meaningful search, offer eligible homepage navigation as navigation and report search unavailable.

An accepted method may use a documented native filter with incomplete behavioral validation when its mapping is sufficiently established, safe, and covered by that method’s acceptance. Classify each actual outcome as **validated native**, **incompletely validated native**, **approximate**, or **unenforced**. An accepted method can contain more than one of these outcomes. If complete coverage is unavailable, prefer the most complete supported native set and disclose omitted companies. With no supported company selection, preserve independently supported certified-only filtering and disclose potential raw results if certified-only cannot be enforced.

### Currency

The [#050 owner operating default](../DECISIONS.md#approved-phase-1-foundational-contracts) applies to the explicitly designated roster separately from this field. The meaning, version and validation of the v1 currency object are unchanged.

Dealer `currency` requires `mode` (`fixed`, `selectable`, or `unknown`). Require `code` (uppercase ISO 4217 code) only for `fixed`. For `selectable`, a native method can declare `currencyParameter` with a required `parameter` name and nonempty `values` map from ISO 4217 codes to documented dealer literals. Alternatively, an accepted custom adapter may implement a documented selection mechanism. Validate currency parameter names alongside other query keys and prohibit collisions. In the absence of a documented USD mechanism, do not assume the dealer accepts a currency parameter.

The product owner may designate currency based on known dealer operations. ComicConnect, QualityComix, and Reece’s Rare Comics are designated fixed USD. Currency compatibility does not establish price-filter support. Send validated USD amounts directly to supported, compatible filters. For selectable routes, request USD only when documented for that method. For known incompatible currency, or unknown currency without an approved operating default, withhold USD amounts and disclose the unenforced constraint. The operating default does not establish price support or detect an external session’s currency. Currency conversion is deferred until international integration creates a practical need. It belongs in a shared application component. Provider, API, rounding and infrastructure choices remain open.

### Fixed parameters and inventory restrictions

Each `fixedQuery` entry requires string `value` and `purpose` from the table. Require a nonempty plain-text `warning` for unavoidable restrictions and unknown effects. Other purposes omit `warning`.

| Purpose | Emission and disclosure |
| --- | --- |
| `publicAttribution` | Reviewed public affiliate parameter for MyComicShop advanced links only. Require visible commission disclosure. |
| `requiredTechnical` | Emit only when required for the reviewed route. |
| `unrestrictedDefault` | Emit the documented neutral value. A broadening toggle does not prove comprehensive coverage. |
| `unavoidableRestriction` | Emit the required value and disclose its inventory effect. |
| `optionalRestriction` | Do not emit automatically. A reviewed adapter may emit this reserved key only when specifically requested or approved. A future declarative binding can replace the fixed entry without duplicating the target. |
| `unknownEffect` | Retain the observed value and disclose unresolved effects when relevant, including unresolved omission behavior. Emission requires method-level review. |

Review dealer defaults as well as the emitted query. Omission alone cannot establish unrestricted behavior. QualityComix’s `restored=1` is the form’s Include Restored default, with exclusion behavior still unverified. The tested `restored=0` variant is historical evidence only. The recorded `pending=0` exclusion is optional and cannot be emitted by default. Verify and disclose pending behavior on omission before accepting this method. Neither the form’s defaults nor past test settings establish approved app inventory restrictions.

### Capabilities, evidence and warnings

| Object | Fields and validation |
| --- | --- |
| Capability entry | Required `support`: `unknown`, `native`, `partial`, `approximate`, or `unsupported`. Required `validation`: `unverified`, `observed`, or `behaviorallyValidated`. Required `evidenceIds`: unique local references. Optional `note` explains scope or next test. A capability omitted from a method reads as unknown and unverified. |
| Evidence | Required `kind` (`discovery`, `browser`), `date` (date or null), `source` (repo-root-relative report path with optional anchor), `scope` object, and `finding` (nonempty summary). Browser evidence also requires `coverage`: `scopedConfirmation`, `sample`, `counts`, `observation`, or `inconclusive`. Optional `testRefs` array of objects with required `source` (plan path and section anchor) and optional existing `id`. Optional `state` is `current` (default) or `superseded`. Browser checks may be observational, sampled, conclusive for a stated behavior, or inconclusive. Describe the strength in the finding and restrict the capability classification accordingly. |
| Evidence scope | Required `methodId`, and `conditions` (nonempty string). Optional `inputs` dictionary records known test inputs using canonical names, decimal strings, booleans or arrays of strings. Use an empty array for an explicitly unrestricted grader and an empty string for an explicitly blank input. Omitted input keys mean unspecified, except where the conditions describe them. Browser scope requires `applicability`: `exactTestCase`, `conditionalCapability`, or `generalCapability`. Conditional and general scopes require `reviewReference` (repository-relative review evidence with optional anchor) and `appliesTo` (nonempty plain-text statement of approved limits). Exact scopes may omit those fields. Preserve original inputs, conditions and findings even when a separate review authorizes generalization. |
| Limitation | Required `code` (method-local kebab-case), `criteria` (nonempty unique array of capability keys), `trigger` (`requested`, `unenforced`, `incompleteValidation`, `approximate`), and `warning` (plain text). Optional `evidenceIds` links specific limitations to evidence. A trigger matches any listed criterion in the actual method response. |

Capability keys cover Phase 1 criteria and modes, including `directReplay`, `title`, `issue`, `titleFree`, `rawOnly`, `anyCertified`, `gradingCompany`, `gradingCompaniesOr`, `certificationLabel`, `gradeExact`, `gradeMinimum`, `gradeMaximum`, `gradeRange`, `gradeDescriptor`, `priceMinimum`, `priceMaximum`, `priceRange`, `foreignEditionInclude`, `foreignEditionExclude`, `restoration`, `pending`, `publisher`, `year`, `variant`, `format` and `keywords`. More detailed tested values live in evidence scope. A method's operations may share an evidence reference, but each association needs support from the finding.

Support and validation are independent. A discovered native mapping can have observed evidence while validation remains incomplete. Partial or approximate support can itself be behaviorally validated. `unsupported` requires affirmative scoped evidence of lack of support. Unknown and unverified entries can include evidence explaining an unresolved question. Require current evidence for stronger claims and a relevant browser `scopedConfirmation` for `behaviorallyValidated`. A capability can link both confirming and weaker evidence. Weaker evidence never expands the verified scope. Do not promote a count, visible control or empty replay to proof of matching. An exact test case supports the behavior for its recorded inputs and conditions. Conditional applicability supports the reviewed constraints, such as a particular grader or bound mode, without requiring unrelated historical inputs to match. General applicability requires explicit review of the broader capability within the named method. Capture the review in the evidence record and keep applicability handling in reviewed shared or adapter code. Scope prose is never executable. For a different or ambiguous case, use the conservative incomplete, approximate or unenforced classification as appropriate. General disclosure is required even when no dealer-specific warning is recorded.

Use omitted keys for optional attributes that do not apply, such as an endpoint on a homepage method or a currency-related binding where none exists. Use `null` only for defined unknown dates. Use explicit `unknown` and `unverified` for recorded uncertainty. A missing required key is invalid. A literal empty string is a submitted blank value only where specified. Keep expressions, conditions, transformations and exception handling out of the declarative format. Evidence scope text is for review, and must not be evaluated as a rule.

## Example dealer records

All methods shown remain candidates with method acceptance `notRun`. Statuses reflect documented research, and each dealer has independent `notStarted`, `notRun`, and `notReady` lifecycle entries. Detailed form fields beyond the illustrated launch paths stay in their dealer reports. No example authorizes any filter outside its linked scope. Historical cases with unrecorded settings cannot validate a generated query whose equivalence cannot be established. In particular, the QualityComix toggle evidence does not validate a query with pending omitted.

### ComicConnect

```json
{
  "id": "comicconnect",
  "displayName": "ComicConnect",
  "homepageUrl": "https://www.comicconnect.com",
  "enabled": true,
  "lifecycle": {
    "discovery": {"status": "completed", "firstDate": "2026-11-29"},
    "behavior": {"status": "priorityComplete", "lastDate": "2026-11-29"},
    "implementation": {"status": "notStarted"},
    "acceptance": {"status": "notRun"},
    "production": {"status": "notReady"}
  },
  "methods": [
    {
      "id": "advanced",
      "kind": "nativeGet",
      "status": "candidate",
      "endpoint": "https://www.comicconnect.com/browse/",
      "bindings": [
        {"input": "title", "parameter": "title", "whenUnset": "literal", "unsetValue": ""},
        {"input": "issue", "parameter": "issue", "whenUnset": "literal", "unsetValue": ""},
        {
          "input": "gradingSelection",
          "parameter": "grader",
          "valueMap": "graders",
          "whenUnset": "literal",
          "unsetValue": "999"
        }
      ],
      "capabilities": {
        "titleFree": {"support": "native", "validation": "observed", "evidenceIds": ["range-positive", "min-99-positive", "min-100-positive"], "note": "Positive samples apply to the recorded historical probes. Unrecorded settings leave exact replay and broader validation incomplete."},
        "gradingCompany": {"support": "native", "validation": "observed", "evidenceIds": ["range-positive", "min-99-positive", "min-100-positive"], "note": "Positive samples apply to the recorded historical probes. Unrecorded settings leave exact replay and broader validation incomplete."},
        "gradeMinimum": {"support": "partial", "validation": "observed", "evidenceIds": ["boundary-tests", "min-99-positive", "min-100-positive"]},
        "gradeMaximum": {"support": "partial", "validation": "observed", "evidenceIds": ["boundary-tests", "range-positive"]},
        "gradeRange": {"support": "partial", "validation": "observed", "evidenceIds": ["boundary-tests", "translation", "range-positive"]},
        "gradeExact": {"support": "unknown", "validation": "unverified", "evidenceIds": ["boundary-tests", "translation", "range-positive", "min-100-positive"]},
        "directReplay": {"support": "unknown", "validation": "unverified", "evidenceIds": []}
      },
      "fixedQuery": {
        "filtertype": {
          "value": "Comics",
          "purpose": "unknownEffect",
          "warning": "Comics was a historical probe setting. Category requirements, omission behavior and foreign-edition coverage remain unverified. Review before emitting this parameter."
        },
        "comments": {"value": "", "purpose": "unrestrictedDefault"},
        "publisher_id": {"value": "", "purpose": "unrestrictedDefault"},
        "genre": {"value": "", "purpose": "unrestrictedDefault"},
        "creator": {"value": "", "purpose": "unrestrictedDefault"},
        "pedigree": {"value": "", "purpose": "unrestrictedDefault"},
        "listing_type": {"value": "", "purpose": "unrestrictedDefault"},
        "button": {
          "value": "",
          "purpose": "unknownEffect",
          "warning": "The effect of the blank submit control and its omission has not been independently validated."
        },
        "advanced_search_on": {"value": "1", "purpose": "requiredTechnical"}
      },
      "valueMaps": {"graders": {"CGC": "2", "CBCS": "12", "PGX": "3", "raw": "1"}},
      "adapterId": "comicconnect-advanced",
      "limitations": [
        {
          "code": "grade-boundaries-and-catalog",
          "criteria": ["gradeExact", "gradeMinimum", "gradeMaximum", "gradeRange"],
          "trigger": "requested",
          "warning": "ComicConnect applies grade limits differently and some listings have incorrect catalog grades. Results may omit matching grades or include listings outside your requested range. Check the grade on each listing.",
          "evidenceIds": ["boundary-tests", "translation", "range-positive", "min-99-positive", "min-100-positive"]
        }
      ],
      "acceptance": {"status": "notRun"}
    },
    {
      "id": "site-search",
      "kind": "externalKeyword",
      "status": "candidate",
      "siteDomain": "www.comicconnect.com",
      "capabilities": {"keywords": {"support": "approximate", "validation": "observed", "evidenceIds": ["fallback"]}},
      "acceptance": {"status": "notRun"}
    },
    {
      "id": "homepage",
      "kind": "homepage",
      "status": "candidate",
      "capabilities": {},
      "acceptance": {"status": "notRun"}
    }
  ],
  "evidence": {
    "boundary-tests": {
      "kind": "browser",
      "coverage": "observation",
      "date": "2026-11-29",
      "source": "docs/research/dealers/comicconnect.md#manual-browser-findings",
      "scope": {
        "methodId": "advanced",
        "conditions": "Grouped historical title-free CGC probes. Individual equal bounds and ancillary settings are not fully recorded. Maximum-only 9.8 was sorted highest grade first. The archive does not establish filtertype or other ancillary values for individual T08 runs.",
        "inputs": {
          "title": "",
          "issue": "",
          "gradingCompanies": [
            "CGC"
          ]
        },
        "applicability": "exactTestCase"
      },
      "finding": "Equal bounds returned no results. Lower bounds appeared inclusive; upper bounds below 10.0 appeared exclusive. The maximum-only 9.8 probe showed 9.6 comics first. Positive high-grade samples are recorded separately.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#comicconnect-grading-investigation-t08at08h",
          "id": "T08A–T08H"
        }
      ]
    },
    "range-positive": {
      "kind": "browser",
      "coverage": "sample",
      "date": "2026-11-29",
      "source": "docs/research/dealers/comicconnect.md#manual-browser-findings",
      "scope": {
        "methodId": "advanced",
        "conditions": "Historical title-free advanced probe with grader=2. Final URL, category, sold toggle, sort and other ancillary settings are unrecorded for this probe.",
        "inputs": {
          "title": "",
          "issue": "",
          "gradingCompanies": [
            "CGC"
          ],
          "gradeMin": "9.9",
          "gradeMax": "10.0"
        },
        "applicability": "exactTestCase"
      },
      "finding": "Four genuine CGC 10.0 comics returned. Genuine 9.9 inclusion is unverified.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#comicconnect-grading-investigation-t08at08h",
          "id": "T08A–T08H"
        }
      ]
    },
    "min-99-positive": {
      "kind": "browser",
      "coverage": "sample",
      "date": "2026-11-29",
      "source": "docs/research/dealers/comicconnect.md#manual-browser-findings",
      "scope": {
        "methodId": "advanced",
        "conditions": "Historical title-free advanced probe with grader=2. Final URL, category, sold toggle, sort and other ancillary settings are unrecorded for this probe.",
        "inputs": {
          "title": "",
          "issue": "",
          "gradingCompanies": [
            "CGC"
          ],
          "gradeMin": "9.9",
          "gradeMax": ""
        },
        "applicability": "exactTestCase"
      },
      "finding": "Twelve results matched the minimum-only 10.0 result set: four genuine CGC 10.0 comics and eight listings incorrectly cataloged above 10.0.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#comicconnect-grading-investigation-t08at08h",
          "id": "T08A–T08H"
        }
      ]
    },
    "min-100-positive": {
      "kind": "browser",
      "coverage": "sample",
      "date": "2026-11-29",
      "source": "docs/research/dealers/comicconnect.md#manual-browser-findings",
      "scope": {
        "methodId": "advanced",
        "conditions": "Historical title-free advanced probe with grader=2. Final URL, category, sold toggle, sort and other ancillary settings are unrecorded for this probe.",
        "inputs": {
          "title": "",
          "issue": "",
          "gradingCompanies": [
            "CGC"
          ],
          "gradeMin": "10.0",
          "gradeMax": ""
        },
        "applicability": "exactTestCase"
      },
      "finding": "Twelve results matched the minimum-only 9.9 result set: four genuine CGC 10.0 comics and eight listings incorrectly cataloged above 10.0.",
      "testRefs": [
        {
          "source": "docs/research/BEHAVIORAL_TEST_PLAN.md#comicconnect-grading-investigation-t08at08h",
          "id": "T08A–T08H"
        }
      ]
    },
    "translation": {
      "kind": "discovery",
      "date": null,
      "source": "docs/research/dealers/comicconnect.md#proposed-grade-translation",
      "scope": {"methodId": "advanced", "conditions": "Research proposal based on tested CGC boundaries."},
      "finding": "Next exposed valid grade is a provisional upper-bound translation below 10.0. Exact 9.9 and 10.0 remain unresolved. Keep out-of-scale grades out of translation."
    },
    "fallback": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/comicconnect.md",
      "scope": {"methodId": "site-search", "conditions": "Site restriction proposed in discovery."},
      "finding": "Candidate site-restricted query. Query behavior and index coverage untested."
    }
  },
  "currency": {"mode": "fixed", "code": "USD"}
}
```

### QualityComix

```json
{
  "id": "qualitycomix",
  "displayName": "QualityComix",
  "homepageUrl": "https://www.qualitycomix.com",
  "enabled": true,
  "lifecycle": {
    "discovery": {"status": "completed", "firstDate": "2026-11-29"},
    "behavior": {"status": "priorityComplete", "lastDate": "2026-11-29"},
    "implementation": {"status": "notStarted"},
    "acceptance": {"status": "notRun"},
    "production": {"status": "notReady"}
  },
  "methods": [
    {
      "id": "advanced",
      "kind": "nativeGet",
      "status": "candidate",
      "endpoint": "https://www.qualitycomix.com/comics/search",
      "bindings": [
        {"input": "title", "parameter": "title", "whenUnset": "literal", "unsetValue": ""},
        {"input": "issue", "parameter": "min_issue", "whenUnset": "literal", "unsetValue": ""},
        {"input": "issue", "parameter": "max_issue", "whenUnset": "literal", "unsetValue": ""},
        {
          "input": "gradingSelection",
          "parameter": "grading_company",
          "valueMap": "graders",
          "whenUnset": "literal",
          "unsetValue": ""
        },
        {
          "input": "gradeMin",
          "parameter": "min_comic_grade_id",
          "valueMap": "grade-ids",
          "whenUnset": "literal",
          "unsetValue": "0"
        },
        {
          "input": "gradeMax",
          "parameter": "max_comic_grade_id",
          "valueMap": "grade-ids",
          "whenUnset": "literal",
          "unsetValue": "0"
        },
        {"input": "priceMin", "parameter": "min_price", "whenUnset": "literal", "unsetValue": ""},
        {"input": "priceMax", "parameter": "max_price", "whenUnset": "literal", "unsetValue": ""}
      ],
      "capabilities": {
        "title": {"support": "native", "validation": "observed", "evidenceIds": ["replay"]},
        "issue": {"support": "native", "validation": "observed", "evidenceIds": ["replay"]},
        "directReplay": {"support": "native", "validation": "behaviorallyValidated", "evidenceIds": ["replay"]},
        "titleFree": {"support": "native", "validation": "behaviorallyValidated", "evidenceIds": ["exact-99"]},
        "gradingCompany": {"support": "native", "validation": "behaviorallyValidated", "evidenceIds": ["exact-99", "exact-98"]},
        "gradeExact": {"support": "native", "validation": "behaviorallyValidated", "evidenceIds": ["exact-99", "exact-98"]},
        "rawOnly": {"support": "native", "validation": "observed", "evidenceIds": ["batman-sample", "batman-range"]},
        "gradeMinimum": {"support": "native", "validation": "observed", "evidenceIds": ["batman-sample"]},
        "gradeRange": {"support": "native", "validation": "observed", "evidenceIds": ["batman-range"]},
        "gradeMaximum": {"support": "native", "validation": "unverified", "evidenceIds": ["form"]},
        "priceMaximum": {"support": "native", "validation": "observed", "evidenceIds": ["batman-sample"]},
        "priceMinimum": {"support": "native", "validation": "unverified", "evidenceIds": ["form"]},
        "anyCertified": {"support": "unknown", "validation": "observed", "evidenceIds": ["form"]},
        "restoration": {"support": "native", "validation": "unverified", "evidenceIds": ["form"]},
        "pending": {"support": "native", "validation": "unverified", "evidenceIds": ["form"]}
      },
      "fixedQuery": {
        "comic_pedigree_id": {"value": "0", "purpose": "unrestrictedDefault"},
        "comic_title_publisher_id": {"value": "", "purpose": "unrestrictedDefault"},
        "restored": {"value": "1", "purpose": "unrestrictedDefault"},
        "pending": {"value": "0", "purpose": "optionalRestriction"}
      },
      "valueMaps": {
        "graders": {"CGC": "CGC", "CBCS": "CBCS", "raw": "Raw Books", "certified": "Certified"},
        "grade-ids": {
          "10.0": "2",
          "9.9": "3",
          "9.8": "4",
          "9.6": "5",
          "9.4": "6",
          "9.2": "7",
          "9.0": "8",
          "8.5": "9",
          "8.0": "10",
          "7.5": "11",
          "7.0": "12",
          "6.5": "13",
          "6.0": "14",
          "5.5": "15",
          "5.0": "16",
          "4.5": "17",
          "4.0": "18",
          "3.5": "19",
          "3.0": "20",
          "2.5": "21",
          "2.0": "22",
          "1.8": "23",
          "1.5": "24",
          "1.0": "25",
          "0.5": "26"
        }
      },
      "limitations": [
        {
          "code": "equal-grade-heading",
          "criteria": ["gradeExact"],
          "trigger": "requested",
          "warning": "The results heading can say “and up” even with equal grade bounds. Check the applied filters and listing grades.",
          "evidenceIds": ["form", "exact-99", "exact-98"]
        }
      ],
      "acceptance": {"status": "notRun"}
    },
    {
      "id": "site-search",
      "kind": "externalKeyword",
      "status": "candidate",
      "siteDomain": "www.qualitycomix.com",
      "capabilities": {"keywords": {"support": "approximate", "validation": "observed", "evidenceIds": ["fallback"]}},
      "acceptance": {"status": "notRun"}
    },
    {
      "id": "homepage",
      "kind": "homepage",
      "status": "candidate",
      "capabilities": {},
      "acceptance": {"status": "notRun"}
    }
  ],
  "evidence": {
    "form": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/qualitycomix.md#capabilities-and-limitations",
      "scope": {"methodId": "advanced", "conditions": "Advanced HTML and documented UI caveat."},
      "finding": "Both grade selectors share IDs. Company options include CGC, CBCS, Raw Books and Certified. The report documents the heading caveat and defers CBCS, any-certified, restoration, pending and maximum-only checks."
    },
    "replay": {
      "kind": "browser",
      "coverage": "scopedConfirmation",
      "date": "2026-11-29",
      "source": "docs/research/dealers/qualitycomix.md#browser-evidence-and-implementation-implications",
      "scope": {
        "methodId": "advanced",
        "conditions": "Historical fresh private-session T02 direct GET preserved the parameters. The planned URL uses restored=1 and pending=0; the actual final URL and toggle values are not independently recorded. Confirmation is limited to that historical replay and does not apply to queries with pending omitted.",
        "inputs": {
          "title": "Incredible Hulk",
          "issue": "340",
          "gradingCompanies": ["CGC"],
          "gradeMin": "9.8",
          "gradeMax": "9.8"
        },
        "applicability": "exactTestCase"
      },
      "finding": "The link loaded and criteria were reflected. Zero results leave inventory matching inconclusive.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#qualitycomix-browser-outcomes", "id": "T02"}]
    },
    "exact-99": {
      "kind": "browser",
      "coverage": "scopedConfirmation",
      "date": "2026-11-29",
      "source": "docs/research/dealers/qualitycomix.md#browser-evidence-and-implementation-implications",
      "scope": {
        "methodId": "advanced",
        "conditions": "Historical T05 with title and issue blank. The planned URL uses restored=1 and pending=0; actual toggle values and the final URL are unrecorded. Confirmation is limited to the observed listings and does not apply to queries with pending omitted.",
        "inputs": {"title": "", "issue": "", "gradingCompanies": ["CGC"], "gradeMin": "9.9", "gradeMax": "9.9"},
        "applicability": "exactTestCase"
      },
      "finding": "Four observed listings matched CGC 9.9, using grade IDs 3–3.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#qualitycomix-browser-outcomes", "id": "T05"}]
    },
    "exact-98": {
      "kind": "browser",
      "coverage": "sample",
      "date": "2026-11-29",
      "source": "docs/research/dealers/qualitycomix.md#browser-evidence-and-implementation-implications",
      "scope": {
        "methodId": "advanced",
        "conditions": "Historical T09 with title and issue blank. Both toggles were reported set to exclude; the final URL is unrecorded. The sample establishes matching grades only. Inventory exclusion and behavior with pending omitted are unverified.",
        "inputs": {"title": "", "issue": "", "gradingCompanies": ["CGC"], "gradeMin": "9.8", "gradeMax": "9.8"},
        "applicability": "exactTestCase"
      },
      "finding": "First four of 207 matched CGC 9.8 with IDs 4–4.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#qualitycomix-browser-outcomes", "id": "T09"}]
    },
    "batman-sample": {
      "kind": "browser",
      "coverage": "sample",
      "date": "2026-11-29",
      "source": "docs/research/dealers/qualitycomix.md#browser-evidence-and-implementation-implications",
      "scope": {
        "methodId": "advanced",
        "conditions": "Raw Books, minimum only, maximum price $100.",
        "inputs": {"title": "Batman", "condition": "raw", "gradeMin": "4.0", "priceMax": "100"},
        "applicability": "exactTestCase"
      },
      "finding": "Sixteen sampled listings out of 44 met the criteria.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#qualitycomix-browser-outcomes", "id": "T06"}]
    },
    "batman-range": {
      "kind": "browser",
      "coverage": "scopedConfirmation",
      "date": "2026-11-29",
      "source": "docs/research/dealers/qualitycomix.md#browser-evidence-and-implementation-implications",
      "scope": {
        "methodId": "advanced",
        "conditions": "Raw Batman range control.",
        "inputs": {"title": "Batman", "condition": "raw", "gradeMin": "4.0", "gradeMax": "5.0"},
        "applicability": "exactTestCase"
      },
      "finding": "All eight returned listings were within the requested inclusive range.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#qualitycomix-browser-outcomes", "id": "T07"}]
    },
    "fallback": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/qualitycomix.md",
      "scope": {"methodId": "site-search", "conditions": "Site restriction proposed in discovery."},
      "finding": "Candidate site-restricted query. Query behavior and index coverage untested."
    }
  },
  "currency": {"mode": "fixed", "code": "USD"}
}
```

### Reece's Rare Comics

```json
{
  "id": "reeces-rare-comics",
  "displayName": "Reece's Rare Comics",
  "homepageUrl": "https://reececomics.com",
  "enabled": true,
  "lifecycle": {
    "discovery": {"status": "completed", "firstDate": "2026-11-29"},
    "behavior": {"status": "priorityComplete", "lastDate": "2026-11-30"},
    "implementation": {"status": "notStarted"},
    "acceptance": {"status": "notRun"},
    "production": {"status": "notReady"}
  },
  "methods": [
    {
      "id": "advanced",
      "kind": "nativeGet",
      "status": "candidate",
      "endpoint": "https://reececomics.com/search",
      "bindings": [
        {"input": "title", "parameter": "title", "whenUnset": "literal", "unsetValue": ""},
        {"input": "issue", "parameter": "issue_number", "whenUnset": "literal", "unsetValue": ""},
        {"input": "gradeMin", "parameter": "condition_min", "whenUnset": "literal", "unsetValue": ""},
        {"input": "gradeMax", "parameter": "condition_max", "whenUnset": "literal", "unsetValue": ""},
        {"input": "priceMin", "parameter": "price_min", "whenUnset": "literal", "unsetValue": ""},
        {"input": "priceMax", "parameter": "price_max", "whenUnset": "literal", "unsetValue": ""},
        {
          "input": "gradingCompanies",
          "parameter": "grading_company[]",
          "valueMap": "graders",
          "encoding": "repeat",
          "whenUnset": "omit"
        }
      ],
      "capabilities": {
        "title": {"support": "native", "validation": "behaviorallyValidated", "evidenceIds": ["fresh-replay"]},
        "issue": {"support": "native", "validation": "behaviorallyValidated", "evidenceIds": ["fresh-replay"]},
        "directReplay": {"support": "native", "validation": "behaviorallyValidated", "evidenceIds": ["fresh-replay", "hulk-replay"]},
        "titleFree": {"support": "native", "validation": "observed", "evidenceIds": ["company-or", "grade-range"]},
        "gradingCompany": {"support": "native", "validation": "observed", "evidenceIds": ["company-or", "hulk-replay"]},
        "gradingCompaniesOr": {"support": "native", "validation": "observed", "evidenceIds": ["company-or"]},
        "gradeExact": {"support": "native", "validation": "observed", "evidenceIds": ["company-or"]},
        "gradeRange": {"support": "native", "validation": "observed", "evidenceIds": ["grade-range", "mixed"]},
        "gradeMinimum": {"support": "native", "validation": "observed", "evidenceIds": ["one-sided"]},
        "gradeMaximum": {"support": "native", "validation": "observed", "evidenceIds": ["one-sided"]},
        "priceMaximum": {"support": "native", "validation": "behaviorallyValidated", "evidenceIds": ["price-cap", "mixed"]},
        "priceRange": {"support": "native", "validation": "observed", "evidenceIds": ["price-range"]},
        "priceMinimum": {"support": "native", "validation": "unverified", "evidenceIds": ["form"]},
        "rawOnly": {"support": "unknown", "validation": "unverified", "evidenceIds": ["mixed"]},
        "anyCertified": {"support": "unknown", "validation": "unverified", "evidenceIds": ["mixed"]},
        "certificationLabel": {"support": "unknown", "validation": "unverified", "evidenceIds": ["form"]}
      },
      "fixedQuery": {
        "publisher": {"value": "", "purpose": "unrestrictedDefault"},
        "signature_series": {"value": "0", "purpose": "unrestrictedDefault"},
        "page_quality": {"value": "", "purpose": "unrestrictedDefault"},
        "since": {"value": "", "purpose": "unrestrictedDefault"},
        "pedigree": {"value": "", "purpose": "unrestrictedDefault"}
      },
      "valueMaps": {"graders": {"CGC": "CGC", "CBCS": "CBCS"}},
      "limitations": [
        {
          "code": "raw-filter-unenforced",
          "criteria": ["rawOnly"],
          "trigger": "unenforced",
          "warning": "Reece's does not have a verified raw-only filter. Results may include professionally graded comics.",
          "evidenceIds": ["mixed"]
        },
        {
          "code": "grader-checkbox-display",
          "criteria": ["gradingCompany", "gradingCompaniesOr"],
          "trigger": "requested",
          "warning": "A grading-company filter may be present in the URL even if the reopened form shows the checkbox unchecked.",
          "evidenceIds": ["hulk-replay"]
        }
      ],
      "acceptance": {"status": "notRun"}
    },
    {
      "id": "site-search",
      "kind": "externalKeyword",
      "status": "candidate",
      "siteDomain": "reececomics.com",
      "capabilities": {"keywords": {"support": "approximate", "validation": "observed", "evidenceIds": ["fallback"]}},
      "acceptance": {"status": "notRun"}
    },
    {
      "id": "homepage",
      "kind": "homepage",
      "status": "candidate",
      "capabilities": {},
      "acceptance": {"status": "notRun"}
    }
  ],
  "evidence": {
    "form": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/reeces-rare-comics.md#advanced-form",
      "scope": {"methodId": "advanced", "conditions": "Advanced form markup."},
      "finding": "Price bounds and signature controls were observed. PSA and Other are visible company options with unverified behavior."
    },
    "fresh-replay": {
      "kind": "browser",
      "coverage": "scopedConfirmation",
      "date": "2026-11-30",
      "source": "docs/research/dealers/reeces-rare-comics.md#direct-url-replay-and-exact-issue",
      "scope": {
        "methodId": "advanced",
        "conditions": "Fresh private-session replay with grading company, grade and price unrestricted.",
        "inputs": {"title": "Action Comics", "issue": "520", "gradingCompanies": []},
        "applicability": "exactTestCase"
      },
      "finding": "Both expected CGC and CBCS 9.8 listings at $150 returned, confirming exact title and issue for this query.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes"}]
    },
    "hulk-replay": {
      "kind": "browser",
      "coverage": "observation",
      "date": "2026-11-29",
      "source": "docs/research/dealers/reeces-rare-comics.md#direct-url-replay-and-exact-issue",
      "scope": {
        "methodId": "advanced",
        "conditions": "Grader-specific private-session replay unconfirmed.",
        "inputs": {
          "title": "Incredible Hulk",
          "issue": "340",
          "gradingCompanies": ["CGC"],
          "gradeMin": "9.8",
          "gradeMax": "9.8"
        },
        "applicability": "exactTestCase"
      },
      "finding": "The request loaded and reflected the title, issue and grade bounds. CGC was unchecked when the form reopened. Zero results left matching inconclusive.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes", "id": "T02"}]
    },
    "company-or": {
      "kind": "browser",
      "coverage": "counts",
      "date": "2026-11-29",
      "source": "docs/research/dealers/reeces-rare-comics.md#title-free-grading-searches",
      "scope": {
        "methodId": "advanced",
        "conditions": "Title-free exact 9.8 comparisons included single, combined and unrestricted companies.",
        "inputs": {"title": "", "issue": "", "gradeMin": "9.8", "gradeMax": "9.8"},
        "applicability": "exactTestCase"
      },
      "finding": "CGC 1,739 plus CBCS 363 equaled the combined 2,102. Counts support OR for this pair at equal 9.8 bounds.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes"}]
    },
    "grade-range": {
      "kind": "browser",
      "coverage": "observation",
      "date": "2026-11-29",
      "source": "docs/research/dealers/reeces-rare-comics.md#title-free-grading-searches",
      "scope": {
        "methodId": "advanced",
        "conditions": "Title-free CGC range searches.",
        "inputs": {"title": "", "issue": "", "gradingCompanies": ["CGC"]},
        "applicability": "exactTestCase"
      },
      "finding": "CGC 9.6–9.8 returned 2,515. CGC 9.9–10.0 returned two observed CGC 9.9 listings. Counts and boundary observations support inclusive behavior without proving every boundary.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes"}]
    },
    "one-sided": {
      "kind": "browser",
      "coverage": "counts",
      "date": "2026-11-29",
      "source": "docs/research/dealers/reeces-rare-comics.md#title-free-grading-searches",
      "scope": {
        "methodId": "advanced",
        "conditions": "Title-free CGC one-sided comparisons against exact, higher-grade and unrestricted results.",
        "inputs": {"title": "", "issue": "", "gradingCompanies": ["CGC"]},
        "applicability": "exactTestCase"
      },
      "finding": "Counts reconciled for minimum-only and maximum-only 9.8, supporting inclusive one-sided bounds.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes"}]
    },
    "price-cap": {
      "kind": "browser",
      "coverage": "scopedConfirmation",
      "date": "2026-11-29",
      "source": "docs/research/dealers/reeces-rare-comics.md#action-comics-price-filters",
      "scope": {
        "methodId": "advanced",
        "conditions": "Action Comics, issue unrestricted, minimum price blank.",
        "inputs": {
          "title": "Action Comics",
          "issue": "",
          "gradingCompanies": ["CGC"],
          "gradeMin": "9.8",
          "gradeMax": "9.8",
          "priceMin": "",
          "priceMax": "100"
        },
        "applicability": "exactTestCase"
      },
      "finding": "Ten inspected results met the $100 cap, including two at $100.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes"}]
    },
    "price-range": {
      "kind": "browser",
      "coverage": "counts",
      "date": "2026-11-29",
      "source": "docs/research/dealers/reeces-rare-comics.md#action-comics-price-filters",
      "scope": {
        "methodId": "advanced",
        "conditions": "Same Action Comics CGC 9.8 search with both price bounds.",
        "inputs": {
          "title": "Action Comics",
          "issue": "",
          "gradingCompanies": ["CGC"],
          "gradeMin": "9.8",
          "gradeMax": "9.8",
          "priceMin": "90",
          "priceMax": "100"
        },
        "applicability": "exactTestCase"
      },
      "finding": "Nine results matched the predicted count after excluding the $75 listing. Individual matching was not established for every result.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes"}]
    },
    "mixed": {
      "kind": "browser",
      "coverage": "sample",
      "date": "2026-11-29",
      "source": "docs/research/dealers/reeces-rare-comics.md#batman-raw-and-mixed-inventory",
      "scope": {
        "methodId": "advanced",
        "conditions": "Batman, issue and grader unrestricted, grades 4.0–5.0, compared with and without a $100 cap.",
        "inputs": {"title": "Batman", "issue": "", "gradingCompanies": [], "gradeMin": "4.0", "gradeMax": "5.0"},
        "applicability": "exactTestCase"
      },
      "finding": "With the cap, 84 results were reported raw and six were inspected, including both grade endpoints. Without the cap, 89 results included raw and CGC. Unrestricted company selection cannot enforce raw-only or any-certified.",
      "testRefs": [{"source": "docs/research/BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes"}]
    },
    "fallback": {
      "kind": "discovery",
      "date": "2026-11-29",
      "source": "docs/research/dealers/reeces-rare-comics.md",
      "scope": {"methodId": "site-search", "conditions": "Site restriction proposed in discovery."},
      "finding": "Candidate site-restricted query. Query behavior and index coverage untested."
    }
  },
  "currency": {"mode": "fixed", "code": "USD"}
}
```

## Rationale and alternatives

- **Versioned envelope rather than the seed array.** Readers can reject unknown versions before interpreting records. This changes the directory root and requires a coordinated reader and migration when authorized. Settings export versioning stays a separate decision.
- **Separate support, validation and lifecycle.** The fields add repetition, but a selector found in HTML, an observed count, a verified replay and a passing adapter test answer different questions. A single verification flag would hide those differences.
- **Named bindings rather than opaque templates.** Structured query keys preserve repeated parameters, literal empty values and component encoding. Keeping a single URL-template string would be shorter but make parameter validation and cross-dealer comparison harder.
- **Shared declarative path plus custom JavaScript.** QualityComix needs grade ID lookup and Reece’s needs repeated keys and blank fields. ComicConnect’s exceptional boundaries belong in reviewed JavaScript. An all-code directory would obscure shared data, while generalized configuration rules would duplicate JavaScript.
- **Evidence references rather than duplicating inventory data.** Summaries support application disclosure and matrix generation. Detailed result lists and test URLs remain in the research records.

## Maintenance, warnings and validation

1. Add a dealer with a stable ID, approved identity and homepage, explicit inclusion and pending lifecycle. Add candidate routes only when documented. Record discovery sources, including access barriers. Leave unsupported assertions out until evidence establishes them.
2. After testing, record dated evidence, the exact method, known inputs and conditions, and the outcome in the dealer report or test plan. Link the evidence to each affected capability. Update the latest behavioral date when warranted. Keep implementation, acceptance and production transitions separate.
3. After a website or parameter change, mark obsolete evidence superseded and retain the historical reference. Reassess affected capability classifications and method availability. Suspend readiness where current acceptance no longer applies. Rerun only affected tests and document the new scope.
4. Keep endpoint and mapping ownership in metadata and algorithm ownership in adapters. Review metadata and adapter changes together. Test query encoding, repeated keys, literal blanks, lookup misses, exact-copy equality, meaningful partial searches and safe fallback behavior. Add fixture cases for ComicConnect’s exceptions, QualityComix’s ID mapping and Reece’s unrestricted-grader replay and raw-only limitation.
5. For each generated search, compare the requested criteria with what the selected method will actually send. Apply scoped validation evidence only where applicable. Show whether each constraint is verified native, incompletely validated native, approximate or unenforced. Match method warnings to that actual outcome and keep fallback disclosures separate from native ones. Disclose unenforced constraints even if the method is useful for other criteria.
6. After Phase 1, a future generator can build the matrix from method and capability records with links to evidence. Show discovery and lifecycle separately, and include scope or caveats where compact cells would overstate coverage. Until generation exists, reconcile the [manual matrix](DEALER_CAPABILITY_MATRIX.md) with dealer reports and migrated metadata.

Use a small development-only check with existing standard-library tooling for JSON parsing, shapes, types, allowed values, unique IDs, parameter collisions, date ordering, link targets and cross-references. Require browser evidence for validated capabilities, current evidence for active claims, and implementation plus passing acceptance for readiness. Reject credential-bearing URLs, unsafe schemes and unsafe casts of unknown fields. Verify registry IDs once adapters exist and reject unrecognized IDs in production. Use application-side native-browser checks at trust boundaries. The proposed checks need no installed runtime package. Validate representative invalid fixtures as part of the authorized implementation. [Acceptance criteria](../TESTING.md#dependency-and-dealer-metadata-acceptance)

Increment the schema version whenever an existing strict reader would reject or misinterpret a schema change, including a newly introduced field it rejects. Ordinary dealer additions, evidence updates and parameter-value changes keep the existing version. Test each migration against a saved input and expected output before replacing live data. Avoid speculative fields for consolidated inventory, infrastructure or later phases.

## Migration plan for all 17 dealers

The approved migration plan required #018 to inventory the seed entries and map every existing ID, display name, homepage, enabled flag and documented identity field. Preserve unknown identity by omission. Keep Worldwide Comics’ existing homepage and document its candidate domain separately until approved. Map known initial discovery dates from the reports, distinguish access-blocked discovery, and leave unknown behavior dates null. Do not reinterpret the seed’s legacy verification field as a behavior or acceptance date.

Use the three examples as fixture patterns. For the remaining 14, carry forward documented endpoints and candidate site restrictions where evidenced, and retain access limitations and test gaps. Preserve notes or link their authoritative evidence. Seed every integration as not implemented, not acceptance-tested and not ready. Compare output against all 17 original IDs and inclusion settings, render or manually reconcile the matrix, and review claims against reports. Request authorization before committing or pushing. Prompt #017B approved the design, and Prompt #018 applied the validated migration separately.

## Remaining open decisions and implementation checks

Canonical grade aliases, company-specific grading mappings, search-engine query conventions, settings and cache versions, Worldwide Comics’ canonical domain, future infrastructure and the next dealer remain open. See the [decision log](../DECISIONS.md#open-decisions). Currency conversion design remains deferred. No conflict among R01–R08 prevents design approval.

Before method acceptance, confirm QualityComix pending behavior when omitted and review any unknown fixed-parameter effects. For ComicConnect, compare the captured categories and omission, and assess compatibility with the selected-by-default foreign-edition checkbox before deciding a launch category. Candidate routes and the illustrative adapter identifier establish neither implementation nor release eligibility. Matrix comparison remains manual in Phase 1.

### Operational display guidance

Internal dealer/method notes, evidence findings and even legacy limitation warning prose may contain historical context. Preserve them for provenance. Adapters translate a relevant limitation into a reviewed operational disclosure code or explicit user-facing criterion message. Do not copy metadata strings into result notes. The application result contract does not change v1 shape or require migration. [Disclosure boundary](../ARCHITECTURE.md#operational-disclosures-and-research-evidence)
