# Decisions

## 094-C2 progressive disclosure

The owner approved the C1 visual direction and moving detailed explanations into expandable controls. Keep the [collector’s decision and immediate actions](REQUIREMENTS.md#approved-phase-1-requirements) visible. Shorten counted matching and potential labels while retaining classification and coverage. The [shared catalog](../js/disclosures.mjs) uses reviewed codes, dealer capability distinctions, requested fields and company coverage. Use a general limitation when the planner supplies only prose. Never parse evidence or infer inventory from native link limitations. Existing verification exceptions, affiliate and privacy disclosures stand. [Local evidence](TEST_EVIDENCE.md#094-c2-results-density).

## 094-B6n stock paragraph

Owner approved recognizing the primary issue-specific stock paragraph independently of presentation wrappers, empty filler, trailing layout and recommendation details. Retain [B6k identity and contradiction safeguards](#094-b6k-primary-inventory). Limit recognition to the dealer’s primary result context. Separate merchandising must not supply absence evidence. [Evidence and limitations](TEST_EVIDENCE.md#094-b6n-paragraph-checks).

## 094-B6k primary inventory

Owner decision. To spare users unnecessary dealer visits, evaluate the primary response to the submitted search. Exclude clearly separate recommendations, suggestions and merchandising. Apply this change only to [Dale Roberts](REQUIREMENTS.md#dealer-result-verification). The [Thor controls](HTTP_BETA_READINESS.md#094-b6a-dale-filtered-inventory) show that unfiltered copies can coexist with a filtered stock notice. B6a through B6h treated shelf content as possible counterevidence. That produced avoidable uncertainty and made results depend on unrelated product labels. Preserve those findings as history. Ambiguous primary evidence still means unknown coverage.

## 094-B6e private failure diagnostics

Owner approved permanent private verification failure evidence, initially Dale only. Use [one bounded record](GATEWAY_COORDINATION.md#private-verification-failures) in the existing SQLite writer. Aggregate analytics cannot identify the failed check. Worker settings showed no configured observability and Logpush false. Structured logging would require configuration, privacy review of associated request metadata and separate retention controls. Process memory disappears on eviction and lacks independent inspection. Existing restriction evidence covers holds only. Preserve it independently. No new resource, public route, production logging, change to D45 or inventory decision. Activation remains separate.

## 095-A frontend performance policy

January 1, 2027. Owner approved permanent revision. The primary frontend gate remains submission and rendering **under 100 ms** under [established workload and measurement conditions](PERFORMANCE.md#scope-and-reproduction). At 75 ms or more, review current performance, scalability as dealers increase and remaining headroom. Review alone neither mandates redesign nor blocks release below 100 ms. Preserve independent startup, accessibility, reliability, planning and other application requirements.

Require [Activity qualification](PERFORMANCE.md#095-incremental-recording-procedure) when actual dependencies materially affect capture, persistence, relevant encryption or storage, Submit, Open or Copy execution, or benchmark rendering or planning. Apply [T21](#project-wide-engineering-and-regression-policy). Document the comparison revision and affected dependencies. Exempt Worker-only changes with demonstrably unchanged relevant frontend assets, behavior and paths. Documentation alone is exempt unless it changes executable benchmark inputs or methodology. Hosted Regression remains required.

Apply the [five-run statistic](PERFORMANCE.md#activity-submit-overhead-gate) independently to Submit, Open and Copy.

| Paired p95 result | Required disposition |
| --- | --- |
| Median ≤ 2.0 ms | Engineering target met |
| Median > 2.0 through 4.0 ms | Record and monitor without automatic release hold |
| Median > 4.0 ms or any individual run > 5.0 ms regardless of median | Investigate and record findings. No automatic release hold. Obtain owner disposition for unresolved material concerns. |

A confirmed Activity-attributable long task of 50 ms or more blocks release regardless of these statistics. See [#095-A evidence review](TEST_EVIDENCE.md#095-a-release-review).

## 095 Activity comparison

January 1, 2027. Owner approved measuring incremental recording with both persistent categories off versus on in identical configured copies of the candidate. Keep common logger, planning, verification presentation, rendering and interaction work in both arms. Use [isolated test mounts](PERFORMANCE.md#activity-submit-overhead-gate) and retain the [five-run rule](#activity-submit-overhead-gate) independently for all three handlers. Overall responsiveness and startup objectives remain independent. The [B4 failure and B5 exception](#094-b5-pricing-release-decision) retain their original scope.

## 094-B5 pricing release decision

January 1, 2027. Owner approved coordinated publication of combined B1/B2 at main `e4c1bff2d3b0b13c76f9dbbb7373de05712ae441`. Retain API v1, immutable `http-1c`, `reeces-1a` and the existing directory pin. The planner revision distinguishes public 1b and retains B1 planning semantics. It cannot identify the combined build alone. Use [publication identities and module hashes](PUBLIC_BETA.md#094-b5-coordinated-pricing) for that purpose. Never publish B1 alone. This supersedes the B4 recommendation to mint another revision.

Owner granted a one-time exception only for this SHA and combined release. [All five original measurements](TEST_EVIDENCE.md#094-b4-release-qualification) stand as failed for Submit (2.4 ms median, 4.1 ms maximum against 2.0 and 3.0). Historical comparison spans unrelated application evolution and cannot isolate Activity overhead. No threshold changes or replacement runs. Owner approved separate #095 to compare equivalent application revisions with Activity recording enabled and disabled. Complete it before the next application release.

## Documentation governance

Owner accepted and closed #087B-3DOC-A on the five-domain model and phased migration. #087B-3DOC-B1 introduces [routing](CONTEXT.md) at existing paths.

- **DOC1** Organize by responsibility across project governance, frontend, gateway, shared components and dealer integration. Cross-component and release work span domains.
- **DOC2** Maintain one authoritative source for each requirement, decision, contract or evidence category.
- **DOC3** Keep a concise project context index.
- **DOC4** Assignments identify initial domains. Expand for justified needs.
- **DOC5** Read relevant sections by default. Universal obligations always apply.
- **DOC6** Expand for dependencies, security, privacy, compatibility, migration, conflicting guidance, pertinent defects or uncertainty.
- **DOC7** Update affected authorities, required generated records and consequential references.
- **DOC8** Consolidated into DOC2. Link canonical policies and retain essential safety reminders.
- **DOC9** Separate active guidance from historical evidence.
- **DOC10** Preserve decision history, traceability and historical evidence throughout migration.
- **DOC11** Keep active handoffs concise and current.
- **DOC12** Report significant documents or sections consulted, documents modified and material expansion reasons at completion without a separate administrative log.

Aim for 60–80% less routine documentation reading, a 400–700 word index, a 300–600 word handoff and typically three to five documentation updates per implementation where appropriate. Preserve all evidence and traceability. Efficiency targets never limit necessary work.

### Reading footprint

Compare the same task at a named revision. Count raw Markdown words with UTF-8 `len(text.split())`, including headings, tables and links. Select each named heading through the next equal or higher heading, counting overlapping lines once. Report common context (AGENTS.md, CONTEXT, PROJECT_STATUS current engineering milestone and active SESSION_HANDOFF) separately from assignment additions. Track required expansions. Report non-Markdown inputs such as dealer JSON, code, fixtures and execution output separately. These estimates describe prescribed reading, independent of actual model consumption or tokens.

For repeatable samples use the following routes in addition to common context. Names identify headings by unique title or prefix. Include Documentation governance and Project-wide engineering and regression policy here and Engineering policy in TESTING for every route.

| #087B-3DOC-A baseline | Assignment additions under selective routing |
| --- | --- |
| Frontend Activity (91,635 words) | README Using Activity, REQUIREMENTS Persistent local logging and Security and privacy, ARCHITECTURE Runtime diagnostics, DECISIONS Persistent logging and search history, PERSISTENT_LOGGING_DESIGN in full, TESTING #081D Activity |
| Gateway grants (93,348 words) | REQUIREMENTS Dealer result verification and Security and privacy, ARCHITECTURE Portable verification gateway, DECISIONS Gateway capacity ceilings, #087B-3C-2 and #087B-3A, GATEWAY_COORDINATION in full, TESTING #087B-3C-2 and Gateway qualification |
| Cross-component (98,886 words) | Union of both routes plus TESTING #087B-1 planner parity |

Reduction equals 100 × (1 − (common + assignment) / baseline). Use these samples for comparison only. Follow [routing and expansion](CONTEXT.md) for actual work.

## #087B-3C-2 admission and trust policy

Owner approved December 19, 2026. These supersede the earlier proposed admission values. [Portable grant implementation](GATEWAY_COORDINATION.md#portable-search-grants) and [offline fixtures](TESTING.md#087b-3c-2-grant-lifecycle) cover search authorization. Operational approval and free-tier qualification remain separate.

| ID | Approved policy | Trace |
| --- | --- | --- |
| D21 | Rolling admission window 60 seconds | Admission windowMs |
| D22 | 20 starts per client per minute | clientStarts |
| D23 | 120 starts globally per minute | globalStarts |
| D24 | 5 outstanding starts per client | clientOpen |
| D25 | 50 outstanding starts globally | globalOpen |
| D26 | Provisional 1,024 retained admission rows (superseded by [D37](#gateway-capacity-ceilings)) | maxRows, [capacity review](GATEWAY_COORDINATION.md#grant-capacity) |
| D27 | 64 deletions per cleanup batch | cleanupBatch |
| D28 | Demand-driven idle cleanup, including capacity pressure. Avoid recurring idle beta invocations. Preserve a configurable future scheduling option | [Cleanup](GATEWAY_COORDINATION.md#grant-capacity) |
| D29 | Challenge replay retention 360 seconds subject to provider qualification | replayMs |
| D30 | Challenge validation timeout 10 seconds clipped to original search expiry | validationMs |
| D31 | Zero tolerance for clock rollback pending operational qualification | [Clock handling](GATEWAY_COORDINATION.md#portable-admission-and-claims) |
| D32 | Client identity rotation daily at 03:00 America/Chicago | [Future trust boundary](GATEWAY_COORDINATION.md#trusted-sessions-and-configuration) |
| D33 | Trusted client session duration 180 minutes | #087B-3C-3 |
| D34 | Fixed expiration with configurable duration | #087B-3C-3 |
| D35 | Centralized, validated, environment-specific configuration. Preserve essential security and cost controls | #087B-3C-3 |
| D36 | Usability-first beta within security and cost safeguards | [Verification requirements](REQUIREMENTS.md#dealer-result-verification) |

Rotation must preserve valid trusted sessions and applicable rate windows. Sessions cannot bypass admission, individual authorization, dealer quotas or suspension. Replay, trust and search lifetimes are independent. Preserve the 30-second search deadline, 10-second verification limit, [outbound budgets](ARCHITECTURE.md#initial-operating-budgets) and [70/80% controls](ARCHITECTURE.md#quotas-and-suspension). No combined grant or quota capacity is approved by D26.

## Gateway capacity ceilings

The owner approved D37–D40 in #087B-3DOC-B2 and D41–D42 in #087B-3CR on December 19, 2026. These configurable upper bounds supersede D26’s sizing and the [earlier reference estimate](GATEWAY_COORDINATION.md#grant-capacity). No preallocation is required.

| ID | Reference store | Ceiling |
| --- | --- | ---: |
| D37 | Admission pool | 2,048 rows |
| D38 | Grant pool | 128 slots |
| D39 | Administrative control | 1 record |
| D40 | Combined admission, grant and control | 2,177 rows |
| D41 | Configurable trusted-session pool separate from admission, grants and quotas | 1,024 records |
| D42 | Aggregate reference authorization store including D40 and D41, excluding future quota storage | 3,201 records |

Allocate on demand. D42 is subject to [operational qualification](TESTING.md#gateway-qualification). Size future quota storage independently. Keep trusted sessions disabled pending external credential integration and qualification. These decisions do not change executable defaults.

## HTTP beta decisions

Owner approved D43–D50 on December 20, 2026. These decisions supersede conflicting [readiness proposals](HTTP_BETA_READINESS.md). Earlier requirements otherwise remain in force. Deferred work remains unqualified. Approval of the sequence grants no deployment or live access authority.

### D43 — HTTP-first beta release

**#092-G, December 31, 2026.** The owner accepted gateway-first qualification and retained the [consolidated deployment procedure](PUBLIC_BETA.md#092-f-dale-roberts-activation). Verify a backward-compatible frontend publication before enabling the new dealer in one Worker deployment, then obtain attended owner acceptance.

**Owner preference, December 29, 2026.** Following [#090 acceptance](TESTING.md#090-owner-acceptance), prefer incremental public activation of each subsequent dealer alongside operating dealers, with attended owner acceptance. Retain release gates and separate activation approval.

**FE-3 owner revision, December 23, 2026.** Permit incremental public beta delivery starting with Reece’s alone once its release gates pass. The other three dealers no longer block this increment. Keep D44–D50 safeguards, HipComic deferral and separate owner approval for public activation. [Release procedure](HTTP_BETA_READINESS.md#reeces-release-composition).

**Original sequence, superseded for incremental delivery.** The next functional Comic Finder beta release shall include live HTTP verification for all four dealers.

1. Reece’s Rare Comics.
2. High Grade Comics.
3. Superworld Comics.
4. Dale Roberts Comics.

HipComic authenticated API integration follows this release.

All four HTTP dealers must be qualified before public beta republication. Individual dealers may be implemented and qualified incrementally in restricted TEST.

### D44 — Essential authorization remediation

Correct B2, B3 and the demonstrated S4 cross-record temporal inconsistency before enabling live dealer verification.

Establish coherent authorization boundaries and preserve approved expiration, suspension, replay protection and result accuracy requirements.

Comprehensive arbitrary coordinated storage corruption resistance is not a prerequisite for the HTTP beta.

Preserve verified S1, S3 and M1 corrections.

### D45 — Trusted-session deferral

Defer S5 remediation and external trusted-session qualification until after the HTTP beta.

Keep trusted-session issuance and enrollment disabled.

Preserve existing implementation and regression coverage.

S5 must be corrected before trusted sessions are activated.

### D46 — HTTP-only quota scope

Implement the transactional accounting, authorization, suspension and resource protection necessary for HTTP verification.

Deferred work

- Authenticated dealer API transport.
- Dealer API credential management.
- HipComic-specific quota feedback.
- API request batching.
- External trusted-session activation.

These deferrals do not waive safeguards applicable to HTTP verification.

### D47 — Initial HTTP beta limits

Approve the following configurable initial operational limits:

| Control | Limit |
|---|---:|
| Verification requests per client per minute | 20 |
| Verification requests per client per hour | 120 |
| Global verification requests per day | 5,000 |
| Outbound HTTP requests per dealer per minute | 10 |
| Outbound HTTP requests per dealer per day | 500 |
| Outbound HTTP requests per dealer per search | 5 |
| Concurrent browser verification requests | 2 |
| Overall verification deadline | 30 seconds |
| Individual verification deadline | 10 seconds |
| Automatic retries | 0 |
| Provider consumption warning | 70% |
| Provider consumption suspension | Before 80% |

The five-request ceiling applies to actual outbound HTTP requests to each dealer within one search, including redirects.

Count every actual outbound request. Preserve shared dealer accounting across environments.

These limits are configurable initial beta values, subject to subsequent owner-approved adjustment informed by operational evidence.

Previously approved admission, authorization and storage limits remain unchanged.

### D48 — Early Cloudflare runtime qualification

**#087B-4A-1, December 20, 2026.** Owner approved [Wrangler](ARCHITECTURE.md#approved-dependency-policy) for local synthetic qualification only, with an exact development pin and lockfile, no additional direct dependencies and both portability gates retained. Remote actions require separate approval.

**#087B-4A-OP, December 20, 2026.** Owner authorized OP1 one isolated Cloudflare Free TEST Worker, OP2 one temporary private synthetic driver if necessary, OP3 deployment of the accepted TEST adapter, OP4 at most 100 synthetic probes and 200 total Worker invocations including driver calls, OP5 aggregate performance and resource measurements and OP6 rollback or removal of temporary TEST resources. Apply the [D48 checklist](HTTP_BETA_READINESS.md#d48-test-procedure). Confirm Free status, isolation, private invocation, baseline and enforceable limits before deployment. Warn at 70% and suspend before 80%. No paid upgrades, public routes or previews, dealer traffic, persistent storage, secrets, production bindings, grants or enrollment. New executable changes and dependencies require separate approval.

**OP7, December 20, 2026.** Owner approved the minimal temporary synthetic [driver](HTTP_BETA_READINESS.md#d48-test-procedure) with a private Cloudflare service binding and permanent source and regression coverage. Remove the deployed driver after qualification. The 100-probe and 200-invocation ceilings are cumulative over the entire exercise, across instances and restarts, including driver calls. No new dependencies, persistent storage or public endpoints. Verify actual account Workers Free entitlement before deployment. OP1–OP6 otherwise unchanged.

**OP7 entitlement evidence, December 20, 2026.** The owner accepts the [authenticated dashboard observations and API evidence](TESTING.md#087b-4a-op-preflight) as sufficient evidence of Workers Free for this account and exercise. The dashboard did not explicitly name the plan. This closes only the entitlement prerequisite. All OP1–OP7 restrictions remain in force.

**OP8–OP10, December 20, 2026.** For this isolated exercise only the owner approved the following amendments to OP1–OP7. Other restrictions remain. These choices establish no beta or production policy.

- OP8 permits one additional temporary Cloudflare-managed preview proxy subject to verified private access, lifecycle control and resource accounting.
- OP9 permits a conservative local operator ledger in place of distributed restart-resistant admission. Precharge attempted calls including driver and proxy hops. Run sequentially with fixed workloads, no automatic retries and stop on uncertain accounting.
- OP10 sets the initial target at 20 synthetic probes. The cumulative ceilings remain 100 probes and 200 total Worker invocations. See [remote evidence](TESTING.md#087b-4a-op-remote-qualification).

Advance isolated Cloudflare runtime qualification immediately following essential authorization remediation and focused independent verification.

An isolated runtime smoke test may use synthetic inputs with dealer egress disabled, under separate owner authorization.

This is an internal engineering activity, not a separate beta release milestone.

Approved implementation and qualification sequence

1. Essential authorization remediation.
2. Focused independent verification.
3. Isolated Cloudflare runtime integration and qualification.
4. HTTP quota coordination design informed by provider findings.
5. Required HTTP quota implementation and qualification.
6. Reece’s HTTP verification qualification.
7. Initial frontend integration in restricted TEST.
8. High Grade, Superworld and Dale Roberts verification qualification.
9. Complete four-dealer frontend integration.
10. HTTP beta acceptance and republication.
11. Operational measurement.
12. HipComic authenticated API integration.

Preserve separate owner authorization gates for deployments, live dealer qualification and public republication.

### D49 — Reuse existing dealer access qualification

The owner confirms that permissible dealer access was investigated during original dealer qualification.

Reuse existing accepted dealer research and access qualification evidence.

Do not repeat completed research, permission investigations or dealer outreach without material new evidence warranting reconsideration.

Technical HTTP verification qualification, Cloudflare compatibility and inventory classification accuracy remain required.

Live dealer requests require separate owner authorization.

Respect newly encountered access restrictions.

### D50 — Evidence-driven incremental engineering

Prioritize functional delivery, controlled operational qualification and measured performance.

**Owner-approved sequencing, December 30, 2026.** Whenever practical, establish that the dealer accepts requests from the deployed gateway before extensive parser and filter implementation. Local responses alone cannot establish gateway compatibility. Follow D49 for access and live authorization. [Superworld evidence](TESTING.md#091-d4-firefox-qualification).

Introduce additional testing infrastructure where justified by actual risks, recurring defects or demonstrated engineering efficiency.

Do not make a comprehensive new testing framework, exhaustive offline testing initiative or unrelated historical retrospective a prerequisite for the HTTP beta.

Existing T1–T23 and DOC1–DOC12 remain unchanged.

### D51–D54 — Functional qualification and regression

Approved December 21, 2026 for #087C-HTTP-1A. These supersede conflicting synthetic-only sequencing.

- **D51** Implement locally, run focused component and integration checks, obtain owner authorization for restricted Cloudflare TEST promotion, smoke test remotely and require comprehensive hosted acceptance.
- **D52** Combine first-dealer and infrastructure qualification in the functional Worker. Retire standalone #087B-3D-C.
- **D53** Both AC1 provider-accounted storage and AC2 representative contention, CPU, latency and recovery remain mandatory on that first deployment.
- **D54** Routine changes run applicable deterministic checks. Full release acceptance requires separate deterministic and live functional results. Scheduled operational runs check compatibility and availability at a frequency still to be decided. Hosted live traffic must use restricted TEST. Start with a configurable five searches per qualified HTTP dealer per run, counting every outbound request separately under D47. Use inventory-independent assertions. Report outages, access restrictions and defects separately. Incomplete qualification blocks release. Preserve separate live authorization.

### OP11–OP17 — Restricted functional TEST

Owner accepted #087C-HTTP-1A and authorized #087C-HTTP-1B, reaffirmed December 22 for recovery. Preserve cumulative budgets across interruptions. [Operational evidence](TESTING.md#functional-test-recovery).

- OP11 permits isolated functional Reece’s TEST, SQLite namespace, migration and restricted caller.
- OP12 requires suspended installation and infrastructure checks before enabling Reece’s alone.
- OP13 permits at most 20 remote dealer HTTP requests including redirects under D47/D49, beginning with the five accepted cases. Local raw work shares the original 20-request local ceiling.
- OP14 permits bounded replay, rejection, contention, persistence and recovery checks for AC1 and AC2.
- OP15 retains pinned tooling, accepted Free evidence, conservative accounting and private access. No upgrades.
- OP16 retains qualified TEST for hosted and frontend work. Remove temporary qualification resources.
- OP17 requires stop on material failure, unexpected consumption, access restrictions or uncertain accounting. Preserve rollback. No commit, push, public activation, scheduled run or hosted acceptance authorized.

### D55–D57 and OP18–OP19 — Functional TEST resumption

December 22, 2026. Owner accepted HTTP-1B-M1. D55 retains Worker CPU targets of 5 ms preferred and 10 ms hard. D56 removes the inherited 10 ms Durable Object engineering ceiling. Set distinct object targets after representative functional measurement. D57 evaluates object CPU against provider limits alongside end-to-end latency, contention, workload and consumption. Preserve deadlines, resource budgets and Free protections.

OP18 authorizes the corrected restricted TEST artifact on the existing Worker, preserving namespace and migration history. OP19 resumes OP11–OP17 only after affected smoke checks and accounting reconciliation. No budget reset or hosted acceptance authority.

### D58–D60 and OP20 — Clock domains

December 22, 2026. D58 distinguishes backward time within the authoritative domain from differences between isolates. D59 requires a qualified cross-isolate strategy retaining the original deadlines, replay protection, session expiry and fail-closed authorization. D60 requires permanent tests for both skew directions, delay and actual rollback. OP20 permits redeploying the locally validated correction to the existing restricted TEST and resuming functional qualification after affected checks. OP17 and all resource and dealer budgets remain in force. [Execution review](GATEWAY_COORDINATION.md#submission-gates).

### Hosted live regression

Owner approved #087C-TEST-2B decisions on December 22, 2026. **Owner sequencing, #087C-FE-1.** Defer the [dedicated endpoint proposal](HTTP_BETA_READINESS.md#hosted-live-regression-proposal) and TEST-2C/2D. D66–D71 remain unapproved proposals. Retain D54 and D61–D65. Revisit automated live regression after functional frontend and four-dealer integration, evaluating the normal gateway path first. No operational authorization.

- **D61** Preserve cumulative accounting. Historical qualification ceilings expire with their assignments. Apply separate recurring budgets without resetting active provider, dealer or replay state.
- **D62** Hosted regression credentials must grant no general infrastructure deployment or administration rights.
- **D63** Authorize regression searches independently of gateway administration.
- **D64** Accommodate hosted runner initialization while preserving individual search deadlines.
- **D65** Minimize recurring owner intervention through automated bounded execution, accounting and cleanup wherever practical.

Initial allowance per regression covers Reece’s alone, five searches and **100 conservative operational accounting units**. Validate the provisional unit ceiling during operational qualification. Retain [D47](#d47--initial-http-beta-limits) outbound limits, count every outbound request separately, allow zero automatic dealer retries, warn at 70% provider consumption and suspend before 80%. Free plan only.

### Inventory count presentation

Owner revision #087C-FE-1-M1, December 22, 2026. See [verification requirements](REQUIREMENTS.md#dealer-result-verification).

- **D72** Show readily available listing counts from existing verified responses. Keep qualitative status when counts are absent.
- **D73** Distinguish matching from potential listings. Originally only confirmed zero could display zero. See the Reece’s exception below. Preserve authorization and outcome rules.
- **D74** Allow indicative totals across responses even when listings may overlap. No deduplication, overlap analysis or exhaustive enumeration is required.
- **D75** Withdrawn.
- **D76** Do not request more pages or dealer searches for counts. Defer accuracy refinements until operational evidence or user feedback warrants them.

**Owner clarification after #088-B, December 27, 2026 Central.** For Reece’s, the displayed zero describes the complete native search. This supersedes D73’s display restriction only for an explicit [dealer zero](REQUIREMENTS.md#dealer-result-verification). The owner’s raw minimum-grade example showed how an accurate partial fidelity label obscured the native total. Keep exact and proven-superset classification unchanged. Never treat omitted certification or uncertain raw interval overlap as a superset proof. Attribute positive raw-request counts to the dealer and retain one concise warning.

## Project-wide engineering and regression policy

December 27, 2026 owner clarification. Scale validation to risk. Ordinary read-only inventory searches are low risk within approved access and consumption limits. Target reversible deployment checks to the change and rollback path. Require focused security tests for security-sensitive changes and explicit authorization for destructive operations. Reuse valid evidence and avoid redundant regression or independent audits. Preserve mandatory acceptance and live authorization. Deliver incrementally, observe operation, defer nonblocking improvements and edge cases, and consolidate documentation at meaningful milestones. Minimize token and purchased credit consumption. Reassess after two unsuccessful corrective attempts or sooner under existing stop rules. This grants no retries.

Owner approved December 18, 2026. T1–T11 apply permanently across Comic Finder, starting with #087B-3BR-1. See [execution and evidence](TESTING.md#engineering-policy) and [agent instructions](../AGENTS.md#regression-workflow).

| ID | Mandatory policy |
| --- | --- |
| T1 | Accompany every new executable behavior with automated tests. |
| T2 | Wherever practical reproduce each defect in a failing automated test before correction and show it passing afterward. |
| T3 | Retain defect-specific tests permanently in the appropriate regression suite. |
| T4 | Exercise malformed input, rejected operations, invalid state and failures alongside success. |
| T5 | Test immediately below, at and above numerical thresholds. |
| T6 | Exercise applicable races, asynchronous state changes, replay and transaction conflicts. |
| T7 | Never weaken, remove, bypass or silently skip assertions to make an implementation pass. |
| T8 | Associate new tests with applicable requirements, architectural decisions, assignments or defect IDs. |
| T9 | Integrate automatic discovery and execution into appropriate local and hosted regression suites. |
| T10 | For behavior that cannot reasonably be automated, document the limitation, propose alternative evidence and obtain explicit owner approval. |
| T11 | In every implementation report identify new and changed tests, defect coverage, results, suite integration and remaining gaps. |

Owner-approved additions recorded in #087B-3DOC-B2 extend T1–T11. The [execution matrix](TESTING.md#execution-matrix) defines the levels and targets.

| ID | Mandatory policy |
| --- | --- |
| T12 | Use standard execution levels and component targets. |
| T13 | Identify applicable testing targets in each assignment. |
| T14 | Select tests from affected components and their dependencies. |
| T15 | Prefer focused development and defect checks. Include inexpensive affected suites at discretion. |
| T16 | Run affected component regression at implementation completion. |
| T17 | Run affected integration tests when interfaces or dependencies change. |
| T18 | Document why each comprehensive local regression is needed. |
| T19 | Require comprehensive hosted regression for executable implementation acceptance. |
| T20 | Obtain separate owner authorization for live operational qualification. |
| T21 | Distinguish executed, planned, omitted and reused checks. Reuse relevant evidence only when pertinent code, fixtures, configuration and dependencies are unchanged. |
| T22 | Provide independently executable component targets through existing regression infrastructure. Runner changes belong to #087B-3T. |
| T23 | Report available execution counts and durations without disproportionate administration. |

Owner-approved additions for [#087C-TEST-1](TESTING.md#087c-test-1-hosted-browser-startup), December 22, 2026.

| ID | Mandatory policy |
| --- | --- |
| T24 | Establish browser and DevTools readiness before executing hosted application tests. |
| T25 | Allow one automatic startup retry for recognized transient infrastructure failures before application execution. |
| T26 | Preserve diagnostics for every attempt and explicitly report recovered infrastructure failures even on success. |
| T27 | Never automatically retry failed application assertions to obtain a pass. Exhausted startup retries fail hosted acceptance. |
| T28 | Identify affected tests and infrastructure, including indirect dependencies, before executable edits. |
| T29 | Inspect all consumers of changed shared interfaces, signatures and data structures, including fixtures, tests, mocks and instrumentation. |
| T30 | Review inventory, registration, selection and discovery when changing tests. |
| T31 | Review the cumulative diff for missed dependencies and obsolete test assumptions before completion. |
| T32 | Investigate broader automated recommendations. Run necessary coverage or document why narrower coverage suffices. |
| T33 | Include impact review in ordinary development. Require a separate assignment only with specific justification. |

Maintain comprehensive test coverage. Use focused checks during development and remediation. Preserve comprehensive hosted regression at acceptance milestones. Repeat unaffected comprehensive suites only when governance or a specific documented risk requires it.

## #087B-3A authorization and quotas

Owner approved December 18, 2026. These decisions extend [D1–D10](#087b-2-verification-policy). The linked design proposes implementation details for review. The #087B-3B working tree updates the offline wire contracts only.

| Decision | Approved rule | Design trace |
| --- | --- | --- |
| D11 | Authorize eligible links independently. Return explicit authorized and excluded scope with reasons. Preserve every native link. | [Scope](GATEWAY_COORDINATION.md#scope-and-wire-format) |
| D12 | Short-lived opaque grants with at least 128 random bits, preferably 256. One atomic redemption per binding. Honor current suspensions and the original 30 seconds without extension. Retain 64 bindings provisionally, two concurrent browser requests, zero automatic retries and no persistent search history. | [Lifecycle](GATEWAY_COORDINATION.md#authorization-lifecycle) |
| D13 | Local ceilings always apply. Qualified lower allowances constrain reservations. Exhaustion blocks subsequent requests. Stale feedback cannot restore capacity. Malformed feedback fails the affected check. Qualify missing data per dealer and require trustworthy resets. | [Feedback](GATEWAY_COORDINATION.md#dealer-feedback) |
| D14 | Retain complete canonical criteria with explicit defaults. | [Identity](GATEWAY_COORDINATION.md#identity-and-compatibility) |
| D15 | Retain provisional field and request bounds. Qualify worst-case inputs and Turnstile compatibility. Configure dealer counts within reviewed limits. Keep binding and outbound limits independent. | [Sizing](GATEWAY_COORDINATION.md#scope-and-wire-format) |
| D16 | Immutable integrity-verified packages. Separate API, planner and gateway versions. Aim for current and immediately preceding qualified revisions where practical. Defer dual packaging. | [Identity](GATEWAY_COORDINATION.md#identity-and-compatibility) |
| D17 | Retain SHA-256 hexadecimal URL digests and deterministic ordered JSON v1 bindings. | [Serialization](GATEWAY_COORDINATION.md#identity-and-compatibility) |
| D18 | Require search-specific superset proof when fidelity varies. Broadened positives remain potential. Only genuine supersets can establish broadened zero. | [Classification](GATEWAY_COORDINATION.md#identity-and-compatibility) |
| D19 | Completed attempts including unverified return 200. Define 400, 403, 409, 413, 429 and 503. Support trustworthy Retry-After without automatic retries. Errors never establish zero. | [HTTP](GATEWAY_COORDINATION.md#http-and-ports) |
| D20 | Retain provisional 2 KiB responses. Evaluate worst cases and prefer compact dealer and link-index descriptors. Increase individual limits only if needed. | [Sizing](GATEWAY_COORDINATION.md#scope-and-wire-format) |

## #087B-2 verification policy

December 18, 2026. Owner decisions based on the [HipCommerce response and outstanding evidence](research/dealers/hipcomic.md#hipcommerce-access). These govern future integrations. No dealer is enabled.

- **D1–D2.** Prefer authorized, qualified official APIs. Use one provider-independent contract for API and HTML verification.
- **D3.** Prefer exact multi-value filtering once qualified. Retain the 60% grade coverage threshold when individual grade requests are necessary. Meeting the threshold alone cannot establish full coverage or an empty result.
- **D4–D6.** Cap HipComic provisionally at 60 outbound API calls across one user search, shared by all invocations. Configure limits per dealer and method. Use qualified remaining-quota feedback to tighten local budgets. See [limits](ARCHITECTURE.md#initial-operating-budgets).
- **D7.** Use header authentication, allowlisted read-only requests, no method overrides and no authenticated redirects.
- **D8.** Keep method, fidelity and count completeness independent. See [coverage semantics](REQUIREMENTS.md#dealer-result-verification).
- **D9–D10.** Implement required browser attribution in a separate focused change. Defer complex batching until multi-value filtering is qualified.

## DOM-3 public Beta operation

December 26, 2026. The owner accepted fresh Activity at the permanent origin without historical transfer. This closes the DOM-1 preservation gate. With only the owner known to use the application, use one public Beta frontend for bounded functional qualification and normal operation. Defer dedicated TEST hosting and reconsider broader separation before production readiness. No alternate UI, segmentation, extra deployment infrastructure or paid services for hypothetical adoption.

This supersedes separate frontend and restricted static hosting requirements. Retain local deterministic development, hosted Regression, restricted gateway TEST for live qualification, separate live and activation authority, and all [HTTP protections](ARCHITECTURE.md#quotas-and-suspension), including Turnstile, authorization, accounting, privacy, independent holds and native fallback. After acceptance and activation leave verification available for ordinary Beta use, with administrative suspension during extended inactivity or as needed. See the subsequent [DOM-4 decision](#dom-4-attended-beta) for live qualification and renewal authority.

## DOM-1 permanent domain

December 26, 2026. Owner approved [permanent origins](ARCHITECTURE.md#permanent-origins) with GitHub Pages, GitHub source and Actions, existing Cloudflare Worker and durable accounting unchanged. Move the existing public application first. Keep verification disabled until separately qualified and authorized. Preserve [old-origin access before cutover](PUBLIC_BETA.md#domain-cutover). Historical vault import would need separate approval. No additional service or security exception approved.

## #087B-1 gateway implementation authorization

December 18, 2026. The owner authorized verification gateway development independently of direct dealer API integration. This supersedes the #087B prerequisite for an authorized useful integration or separate offline proof. HipCommerce access does not block development. This step covers shared planning only. Retain all dealer access restrictions. Require explicit operational authorization for live dealer access and [qualification](TESTING.md#gateway-qualification) before enabling verification. No deployment authority is implied.

## #086D gateway baseline

The owner closed #086D on December 17, 2026, approving the [authorization body limits](ARCHITECTURE.md#initial-operating-budgets) of 8 KiB request and 2 KiB response. The design approval alone granted no implementation or service activation authority. See the [subsequent development authorization](#087b-1-gateway-implementation-authorization). Apply these priorities in descending order.

1. Security, privacy and dealer restrictions.
2. Zero recurring operating cost.
3. Uninterrupted standard search.
4. Verification accuracy.
5. User experience and performance.
6. Portability.
7. Operational convenience.

The original browser-only, no-backend rule continues for ordinary search. The narrow exception is a separate [V1/V2 gateway](ARCHITECTURE.md#portable-verification-gateway) with temporary enforcement state. Listing retrieval and consolidation remain deferred. Cloudflare Workers Free is primary. AWS is a deferred migration option only if justified and approved. Do not provision or implement it. Paid services, payment methods, automatic upgrades and provider failover require explicit owner approval. There is no automatic fallback.

[Automatic per-link verification](REQUIREMENTS.md#dealer-result-verification) supersedes opt-in and one-dealer-per-invocation proposals. Explicit zero changes status only, superseding the #086A hiding rule. Separate opt-in diagnostic reporting and local Activity consent are unchanged. Both portability measurements are mandatory. [Readiness gates](IMPLEMENTATION_READINESS.md#gateway-readiness) distinguish design approval from technical qualification and dealer permission. The owner approved permanent [hosted Regression reactivation](TESTING.md#084i-hosted-regression-closeout) under #084I.

## #087A-P beta exception

December 17, 2026. Following [owner acceptance](TESTING.md#087a-affiliate-acceptance), the owner approved the [2.8 ms paired p95 Activity submit overhead](PERFORMANCE.md#087a-local-activity-sample) for the [affiliate beta candidate](PUBLIC_BETA.md#087a-p-publication) only. Production still requires ≤2 ms. Causation has not been established. Retain the [#085C exceptions and unresolved reliability dispositions](#085c-desktop-beta-authorization) in their original scope. No new failure is waived and all production qualification requirements remain in force. Publication requires separate authorization.

## Activity submit overhead gate

December 24, 2026. The owner approved a change in how the 2 ms Activity handler overhead is judged. The 2 ms target does not change. A single paired p95 over 30 samples is the second-largest sample and moves with system noise. Thirteen consecutive local runs of unchanged code ranged from 1.5 to 2.7 ms with a 1.8 ms median, and the fixture's 0.1 ms timer can report a 2.0 ms result as 2.0000000298.

**Historical rule superseded by [#095-A](#095-a-frontend-performance-policy).** The median of five consecutive paired p95s had to be at most 2.0 ms with no run above 3.0 ms. Either miss required investigation before approval.

Earlier single-run misses stay recorded. The [#085C](#085c-desktop-beta-authorization) and [#087A-P](#087a-p-beta-exception) exceptions keep their original scope. [Procedure and December 24 evidence](PERFORMANCE.md#activity-submit-overhead-gate)

## #086B gateway direction

The owner selected Cloudflare Workers Free for a future verification gateway, with AWS Lambda as fallback. Retain the GitHub Pages frontend. Target zero recurring infrastructure cost and at least 90% portable application code. Option B accepts structured search criteria. An arbitrary URL proxy is excluded.

This was the preliminary direction. [#086D](#086d-gateway-baseline) resolves the design choices and supersedes the fallback and pending-design language. [#086A feasibility](ROADMAP.md#dealer-search-result-verification-feasibility) alone confers no access rights.

## #085C desktop beta authorization

December 15, 2026. The owner confirmed all ten final local smoke checks after the nine #085 and nine #085A checks. Release preparation is authorized for the [exact candidate](PUBLIC_BETA.md#candidate-manifest) only. The owner approved these desktop beta exceptions.

| Measure | Observed | Unchanged requirement |
| --- | ---: | ---: |
| Root 4× cold startup added p95 | 12.7 ms | ≤10 ms |
| Cumulative critical asset increase | 20,518 B | ≤10,000 B |
| Standard capture submit added p95 | 2.1 ms | ≤2 ms |

The fourth exception covers only the [unresolved nested HipComic zero-worker virtual-clock timeout](TESTING.md#nested-cancellation-investigation). Keep it recorded as failed. Defer the four unexecuted six-worker cells (real and virtual at both mounts). None passed by exception. Preserve [all measurements](PERFORMANCE.md#085b-1-exception-assessment), first failures, timeouts, production requirements and the full matrix for future qualification. No exception covers a new failure, real user impact, privacy, security or data loss. No commit, push or deployment authority accompanies preparation.

## Approved at initialization

Historical baseline. The [#086D exception](#086d-gateway-baseline) applies only to supplemental verification.

- Use a mobile-first PWA with HTML, CSS and vanilla JavaScript, responsive layouts, and light and dark modes.
- Use GitHub for source control and GitHub Pages for initial static hosting. Support the project subdirectory.
- Use JSON dealer configuration and modular adapters. Seed 17 candidate homepages and defer verification of search mechanisms.
- Use browser local storage for initial preferences and saved searches. Provide settings import and export.
- Keep Phase 1 within a $0 budget with no backend, database, authentication or paid services. Phase 1 launches searches, with consolidated retrieval deferred to Phase 2.
- Treat repository content and client-side configuration as public. The project currently has no explicit open-source license.

## Approved foundation refinements

- Use Google by default through a lightweight, configurable external search provider interface. Launch searches through browser navigation. Phase 1 requires no paid APIs, external backend services or authentication.
- The initial scope called for individual investigation of all 17 seeded dealers before release. Use the [current active scope](#active-dealer-scope) for the release checklist. Record unsupported or unavailable mechanisms as valid outcomes.
- Allow title-free searches when at least one meaningful criterion is supplied. Phase 1 launches searches, with comprehensive market research reserved for Phase 4.
- Distinguish native dealer searches from external search engine searches. Use the evidence-based classifications in the November 30 decisions below. A failed or unavailable search leaves inventory unknown.
- Require validation, preview and explicit confirmation before replacing settings. Invalid or canceled imports preserve existing settings. Use versioned JSON and the standard filename `comic-finder-settings.json`.
- Limit offline caching to application resources and the bundled dealer directory. Keep user settings in browser local storage and identify searches that require internet access when offline.

## Approved grading amendment

- Support raw and certified grading criteria, including company-specific labels, standard numeric grades and traditional aliases, inclusive grade bounds and title-free grading searches.
- Distinguish verified dealer filter mappings from incomplete evidence, keyword approximations and unenforced criteria. Phase 2 may normalize and filter retrieved listing grades.

## Approved foreign-edition amendment

- Use one **Include foreign editions** checkbox selected by default for broad discovery. Phase 1 excludes country, language, edition and market selection.
- Disclose dealer-specific inclusion and exclusion limits. When a method cannot enforce exclusion, tell users that foreign editions may still appear.

## Approved November 30, 2026 decisions

- **F01–F03.** Copy the exact dealer search destination. Support one or more graders with OR and disclose dealer limits. Select Include foreign editions by default and disclose coverage and exclusion limits.
- **F04–F08.** Support optional inclusive USD price bounds, including equal bounds. Block search generation with a validation message for invalid values and reversed ranges. Blank bounds are unrestricted. Defer other currencies and conversion.
- **F09–F10.** Proceed when a meaningful search is possible and disclose unenforced constraints. Distinguish validated and incompletely validated native filtering, approximations, and unsupported or unenforced filtering. [Functional requirements](REQUIREMENTS.md#approved-phase-1-requirements)
- **A01–A08.** Prefer native browser capabilities. No external runtime dependencies are planned. Require explicit runtime and separate paid-service approvals. Permit justified, documented development dependencies. Prefer maintained, licensed, locally bundled libraries, document their tradeoffs and keep future technology selections open. [Dependency policy](ARCHITECTURE.md#approved-dependency-policy)
- **M01–M06.** Use versioned structured metadata. Preserve dealer identity and stable IDs. Track five independent lifecycle stages, separate discovery and behavioral dates, and scoped capability states. Prompt #016B supplied the approved M06 states.
- **M07–M12.** Trace capability claims to evidence. Record machine-readable limits and user warnings. Use declarative mappings for straightforward cases and JavaScript for complex behavior. Require implementation and acceptance testing for production readiness, with accurate disclosure of any limits. Evolve the schema in a controlled manner for approved needs. [Metadata architecture](ARCHITECTURE.md#approved-dealer-metadata-architecture)
- **Documentation ownership.** Keep detailed decisions and evidence in their assigned sources. Maintain matrix consistency until automated generation is implemented. [Ownership and maintenance](../AGENTS.md#documentation-ownership)

## Approved schema refinements

On November 30, 2026, the product owner approved the version 1 [dealer metadata schema](research/DEALER_METADATA_SCHEMA.md) with refinements R01–R08 in Prompt #017B. The refinements cover independent revision-bound method acceptance, criteria-aware selection, reviewed evidence applicability, safe incompletely validated native filters, configured currency, inventory safeguards, strict versioning and a single Phase 1 metadata file. USD is designated for ComicConnect, QualityComix and Reece’s Rare Comics. The product owner authorized migration separately in Prompt #018 on December 1, 2026.

## Active dealer scope

In Prompt #032, the product owner removed Gray Skull Hobbies from active Phase 1 scope because of sparse, predominantly modern inventory, limited relevance to their collecting interests, and no previous purchasing relationship. This is a scope decision. Its behavioral plan was never run. The [research and retired directory record](research/dealers/gray-skull-hobbies.md) and [archived tests](research/BEHAVIORAL_TEST_PLAN.md#gray-skull-hobbies) remain available. Never reassign `gray-skull-hobbies` to another dealer.

After #033 preparation, the owner deferred Harley Yee Rare Comics because they could not find a practical website search or purchase flow and the dealer says its website is being worked on. Preserve the [research and archived record](research/dealers/harley-yee-rare-comics.md) and [prepared tests](research/BEHAVIORAL_TEST_PLAN.md#harley-yee-rare-comics). Reserve `harley-yee-rare-comics` against reassignment. No behavioral outcome is assigned.

The original scope contained 17 dealers. Gray Skull’s removal left 16. Harley Yee’s removal left 15. Raremarq’s #046 deferral left 14 active. The #047 eBay deferral leaves 13 active, all priority research complete, with four archived or deferred. Reconsider Harley Yee after its new website launches. Release investigation applies to the active scope.

The owner deferred Raremarq on December 5 in #046 because the working marketplace did not isolate published comics with practical precision in the tested searches. Reserve `raremarq` for potential reactivation. Artwork expansion is a possibility pending explicit approval. [Raremarq archive](research/dealers/raremarq.md#archived-directory-record)

The owner retained Shortboxed in active scope in #044 based on its functional manual browser marketplace. [Shortboxed closeout](research/dealers/shortboxed.md#december-5-priority-research-closeout)

The owner deferred direct eBay integration on December 6, 2026. Owner-reported MyComicShop issue-level eBay links provide sufficient indirect discovery for current needs. Prioritize eBay for future historical pricing and comparable sales, subject to authorized access. Reserve `ebay` for reactivation. [eBay disposition](research/dealers/ebay.md#owner-decision-and-future-disposition)

## Worldwide Comics identity and currency

In #036 the owner approved `https://www.wwcomics.com/` as the canonical homepage and designated fixed USD based on purchasing experience. The original domain remains [historical evidence](research/dealers/worldwide-comics.md#capabilities-and-limitations). A redirect relationship is unestablished. Phase 1 is limited to user-initiated browser navigation. Automated retrieval needs separately authorized access.

## Heritage Auctions scope

In #040 the owner selected Current Auctions as Heritage’s Phase 1 native integration target. Fixed-price behavioral validation is deferred, and historical results, coming-soon inventory, post-auction purchases and private offerings remain outside the validated native scope. This dealer-specific decision leaves application-wide auction and availability choices open. [Evidence](research/dealers/heritage-auctions.md#december-5-priority-validation-closeout)

## Open decisions
- Query conventions and any additional providers.
- Each dealer's canonical homepage, classification, specialization, supported search methods, and native filters, with Worldwide Comics’ canonical domain approved above. Research consolidation and implementation readiness review follow the dealer closeouts.
- Exact settings schema and version compatibility policy.
- Cache versioning and update strategy.
- Future backend, database, monitoring and ComicBase infrastructure. Python, FastAPI, PostgreSQL and Supabase remain provisional.
- Reference for the complete canonical grade table and alias spellings, including ambiguous aliases, and the initial company-specific label mappings. Dealer grading capabilities remain pending verification.

## Approved dealer implementation sequence

In #049 the owner approved prioritizing reliable native searches with substantial scoped behavioral evidence. The batches preserve all 13 active dealers and change development order only.

1. **Foundational:** Reece’s Rare Comics, Dale Roberts Comics, High Grade Comics.
2. **Core expansion:** QualityComix, Superworld Comics, MyComicShop.
3. **Specialized:** ComicConnect, ComicLink, Worldwide Comics, Heritage Auctions, HipComic.
4. **Limited:** WTC Comics, Shortboxed.

Start with Reece’s and broaden the shared architecture through Dale Roberts and High Grade. Review any proposed reordering with the owner. IR-001–004 remain pending, and implementation still requires authorization. [Implementation plan](IMPLEMENTATION_PLAN.md)

## Approved Phase 1 foundational contracts

The owner approved IR-001–004 in #050. Prioritize useful native discovery and simple controls, preserve search intent, disclose dealer limits, and handle demonstrated shortcomings as defects or enhancements. Keep the #049 batches and existing implementation authorization boundary.

- **IR-001 · shared numeric scale.** 0.5, 1.0, 1.5, 1.8, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0, 9.2, 9.4, 9.6, 9.8, 9.9, 10.0. Use the same vocabulary for raw and certified intent while preserving provenance. Normalize equivalent spellings, reject nonmembers without rounding, and keep descriptors and source-only values outside the shared numeric selector.
- **IR-002 · traditional and interval intent.** The standard aliases below are points. Explicit or documented dealer ranges retain both endpoints. Inclusive overlap supersedes containment and is the sole Phase 1 raw interval policy. Bounded overlap requires listing minimum ≤ request maximum and listing maximum ≥ request minimum. A minimum-only request compares the listing maximum, a maximum-only request compares the listing minimum, and exact uses a point request. Unknown and nonnumeric labels do not acquire numeric matches unless mapped. Preserve original labels and disclose limits of native translation.
- **IR-003 · hybrid OR.** Initial configurable companies are CGC, CBCS, PSA, PGX, Other and Any company. Keep status and company-specific labels separate. Prefer complete combined links, exact grouped links, then complete labeled individual links. Preserve applicable criteria on every link. When coverage is partial, retain the most complete supported native company set and disclose each omitted company. With no supported requested company, preserve independently supported certified-only filtering or use a meaningful disclosed broader search and warn that raw copies may appear. Any company uses independent certified-only support where available, without substituting a known-company subset. Approximation cannot enforce OR.
- **IR-004 · reviewed price and operating default.** Apply inclusive USD bounds only where supported on a reviewed amount, such as advertised ask or current bid. Separate shipping, tax, premiums and fees. Owner-approved normal US operating default is USD for Reece’s, Dale Roberts, High Grade, QualityComix, Superworld, MyComicShop, ComicConnect, ComicLink, Worldwide, Heritage, HipComic, WTC and Shortboxed. This policy does not establish fixed currency or any new filter. Keep known non-USD cases unenforced and disclose market limitations. No geographic detection, currency selection or conversion is added. Availability and format defaults remain IR-005.

| Traditional grade | Abbreviation | Numeric equivalent |
|---|---|---:|
| Gem Mint | GM | 10.0 |
| Mint | MT | 9.9 |
| Near Mint/Mint | NM/MT | 9.8 |
| Near Mint Plus | NM+ | 9.6 |
| Near Mint | NM | 9.4 |
| Near Mint Minus | NM- | 9.2 |
| Very Fine/Near Mint | VF/NM | 9.0 |
| Very Fine Plus | VF+ | 8.5 |
| Very Fine | VF | 8.0 |
| Very Fine Minus | VF- | 7.5 |
| Fine/Very Fine | FN/VF | 7.0 |
| Fine Plus | FN+ | 6.5 |
| Fine | FN | 6.0 |
| Fine Minus | FN- | 5.5 |
| Very Good/Fine | VG/FN | 5.0 |
| Very Good Plus | VG+ | 4.5 |
| Very Good | VG | 4.0 |
| Very Good Minus | VG- | 3.5 |
| Good/Very Good | GD/VG | 3.0 |
| Good Plus | GD+ | 2.5 |
| Good | GD | 2.0 |
| Good Minus | GD- | 1.8 |
| Fair/Good | FR/GD | 1.5 |
| Fair | FR | 1.0 |
| Poor | PR | 0.5 |

The v1 currency object cannot encode a distinct operating assumption. Apply the approved bundled roster policy separately from v1 currency evidence. Preserve existing fixed-mode designations and leave the four previously unknown modes unchanged. [Schema disposition](IMPLEMENTATION_DECISIONS.md#currency-representation) · [Requirements](REQUIREMENTS.md)

### #052 IR-003 revision after owner acceptance

The #050 fallback dropped the entire company constraint when complete OR was unavailable. In Thor #148 acceptance, requesting CGC or PSA removed CGC and returned raw inventory alongside CGC copies. The owner rejected that tradeoff. #052 supersedes the earlier fallback with disclosed partial coverage, preserving other criteria. Choose full combined, exact group or complete separate links first. For partial coverage choose the largest supported requested set, with the same ordering for ties. With no representable company, retain any independently supported certified-only filter. Never add an unrequested company or describe a subset as complete. [Defect register](ACCEPTANCE_REGISTER.md)

### #055 IR-003 reconciliation

The latest approved policy remains #052, accepted for Reece’s in #053. Dale Roberts retaining CGC while disclosing omitted PSA is compliant, including when the grader is the sole meaningful filter. CF-001 remains closed. The contrary testing expectation is a policy discrepancy. The owner passed T7 in #056 under Option A, confirming the existing policy. Options B and C remain historical proposals requiring separate authorization. [Options and consequences](IMPLEMENTATION_DECISIONS.md#055-grader-policy-reconciliation)

### #058B Phase 1 native grade coverage

On December 8, 2026, the owner approved full coverage of the shared 25-grade scale wherever each Phase 1 dealer's native method permits it. This extends IR-001 from shared input to dealer mapping. Complete native parameter vocabulary capture is an implementation requirement. Preserve exact submitted values and document route-specific gaps. Never invent undocumented values.

Native parameter support and behavioral verification are independent. An empty inventory result does not disqualify a documented value. Representative behavioral checks are sufficient when supported by documented mappings, automated URL-generation coverage for every mapped grade and disclosures that match the evidence. Document and disclose genuine dealer limitations. Apply this gate to subsequent Phase 1 dealers. [Requirements](REQUIREMENTS.md#grading-criteria) · [Implementation gate](../AGENTS.md#dealer-implementation-definition-of-done) · [Testing](TESTING.md#grading-acceptance-after-implementation)

## #066A ComicConnect 9.9 upper boundary

The owner approved Option B for ComicConnect on December 8, 2026. A normalized requested ceiling of 9.9 sends its documented native 10.00 ceiling and retains the requested floor or blank minimum. The app classifies the requested grade criterion as approximate and discloses possible 10.0 results and unverified genuine 9.9 recall. This supersedes the provisional #066 withholding policy for that ceiling.

Dispositions and disclosures follow normalized intent, including when the same URL represents a genuine 10.0 ceiling. Shared inclusive grades, raw interval overlap and other dealer behavior retain their existing contracts. Owner approval establishes a translation policy and adds no live result evidence or inventory post-filtering. [Dealer policy and evidence](research/dealers/comicconnect.md#066a-approved-99-ceiling)

## #067A ComicConnect category default

The owner approved retaining native All on December 8, 2026. All is the captured default, sent as `filtertype=`. The All and Comics links each displayed 112 results, with no obvious non-comic inventory among the eight sampled listings. The comparison showed no clear benefit from imposing Comics, and the native form lists Foreign Books separately. Broad discovery remains the Phase 1 policy. Full category equivalence, foreign-edition coverage and possible non-comic results outside the sample remain unresolved. [Owner comparison](research/dealers/comicconnect.md#067a-owner-replay-and-category-comparison)

## #068A ComicLink certification and Exchange price compatibility

The owner approved independent CGC and CBCS flags for the complete ComicLink advanced profiles. The combined flag serves the pair and explicit any-certified requests, with CGC/CBCS coverage disclosed. Shared company planning and R02 continue to apply unchanged elsewhere. The grouped result count differed from the sum of independent searches, with cause unresolved.

For Exchange independent CBCS with two numeric grade bounds, preserve certification and grades and leave requested price fields blank. Four owner-reported failures establish a scoped reliability concern with unequal bounds and an unknown failure mechanism. Equal bounds are included as an approved precaution. The rule leaves one-sided grades, Auction prices, and other company representations unchanged. [Owner evidence and native profiles](research/dealers/comiclink.md#068a-owner-captures-and-observations)

## Persistent logging and search history

On December 9, 2026, the owner approved a Phase 1 engineering milestone after Batch 4 and before final release validation. Local search activity is an intentional expansion of recorded information. Until implementation is separately approved, #057 continues to exclude titles, complete URLs and sensitive data from technical diagnostics. Keep technical diagnostics and search history logically separate, with independent export and clearing so diagnostic records can be shared without search interests.

When search activity recording is enabled by the user, limit URL capture to trusted application-generated destinations already validated against approved scheme, host and route. Rebuild from an allowlist of known method-specific search parameters and approved values, dropping unknown keys and fragments. Store neither unvalidated URLs nor arbitrary query strings. Exclude credentials, tokens, session cookies, authorization headers, passwords, private account identifiers and raw exception payloads. External telemetry and automatic transmission are excluded.

Propose IndexedDB, asynchronous writes, separate diagnostic and search activity stores, and retention of the bounded in-memory diagnostic logger. Propose DEBUG, INFO, WARN and ERROR settings, separate history and URL recording controls, a Diagnostics and Search History interface, JSON/CSV/text exports, and oldest-eligible-record removal. The proposed defaults are 90 days, 25 MB and INFO when enabled. Defaults, opt-in behavior, schema, UI and export formats require owner review. Storage failures should degrade gracefully and leave search execution independent.

Persistence is limited to the browser, profile and origin. Mac, Windows and iPhone records do not synchronize. Private sessions may discard records, and users or browsers can clear or evict them. Browser storage does not provide backup. Exported records may reveal collecting interests and should be handled accordingly. Cross-device synchronization remains a later-phase option. [Requirements](REQUIREMENTS.md#persistent-local-logging-and-search-activity)

The revised #080 owner prompt approves default-on browser-local history and URL capture, default-on INFO persistence for diagnostics, independent controls, longer retention options, password-protected access, export controls and logging performance gates. The #080A owner decision adopts hybrid Web Crypto recording while locked after password setup, a 15-minute Activity inactivity lock, locked restarts, private-key reprotection on password change and destructive-only forgotten-password reset. Only routing IDs, timestamps, diagnostic severity, encrypted sizes and protocol versions are exposed per envelope. Capacity rotation is oldest-first for history and severity-first for diagnostics, with independent age limits. History presets are 5, 10, 20, 50 and 100 MB and diagnostic presets are 1, 5, 10, 25 and 50 MB. The 20 MB and 5 MB defaults stay in place. Higher capacities require validation. This supersedes the initial 25 MB proposal and earlier opt-in design. [Final design](PERSISTENT_LOGGING_DESIGN.md)

## #069B approved runtime metadata decisions

RM01–RM04 keep `data/dealers.json` authoritative, derive a deterministic compact directory, commit it with its source and prohibit manual edits. RM05–RM08 require freshness checks, an independent versioned runtime contract, complete authoritative evidence preservation and planning parity before the startup switch. RM09–RM10 require fail-closed recovery from unusable or detectably mixed runtime assets and preserve static root and nested mounts and future offline compatibility. RM11–RM12 target under 200,000 startup bytes at the eight-adapter scope while retaining the 500,000-byte provisional budget and the other performance budgets. RM13 prohibits new runtime dependencies, backends and paid services. RM14 makes regeneration and freshness mandatory for subsequent dealer metadata work. [Implemented contract and release safeguards](RUNTIME_METADATA_PROJECTION_DESIGN.md#implemented-runtime-contract)

## #070 Worldwide Comics For Sale policy

The owner approved default For Sale selection on the Worldwide Comics advanced candidate, with a dealer note stating the inventory scope. This applies to the Worldwide Comics method only, under the approved optional restriction policy. Availability remains subject to the listing. [Implementation and verification scope](research/dealers/worldwide-comics.md#070-advanced-adapter)

## #076A WTC Comics in-stock default

On December 10, 2026 the owner approved `filter.v.availability=1` on both WTC keyword and catalog searches. Both links disclose the filter and ask the user to verify current listing availability. This policy is dealer-specific. A shared availability control and sold-inventory controls remain deferred. [Evidence and replay scope](research/dealers/wtc-comics.md#076a-owner-approved-in-stock-default)

## #076B WTC grade vocabulary exception

On December 10, 2026, the owner confirmed that ten shared grade labels were absent from current WTC selections and approved using inferred labels on both WTC routes. This dealer-specific exception supersedes the no-inference requirement for these ten values only. Keep the captured and inferred maps separate, disclose inferred values in outgoing links, and treat future discrepancies as mapping defects. Availability remains governed by #076A. [Full mapping and evidence](research/dealers/wtc-comics.md#076b-grade-vocabulary-exception-and-owner-evidence)

## #078 Shortboxed deferral and Batch 4 closeout

On December 10, 2026, the owner deferred Shortboxed from Phase 1 because its native URLs could not reliably transfer search criteria. This supersedes the #044 scope decision. Manual navigation, external keyword fallback and undocumented API access are outside the approved integration. Reconsider in Phase 2 only with supported search links or explicit programmatic authorization and adequate inventory coverage. #078 incorporates the planned #079 closeout. All 12 remaining active dealers are accepted in scope. [Deferral and archived record](research/dealers/shortboxed.md#078-phase-1-deferral)

## #081A-3 tiered export completion targets

The owner replaced the bulk export performance threshold with desktop/iPhone p95 targets of 2/3 seconds for up to 100 records, 10/20 seconds at default retained capacity and 30/60 seconds at maximum capacity. Both categories and all export formats must provide progress, cancellation, bounded working memory and pending-output suppression upon lock. Other security, retention, capacity and responsiveness requirements remain in effect. At this checkpoint the independent HPKE envelope was a feasibility candidate. The owner subsequently approved it in [#081A-4A](#081a-4a-independent-v4-hpke-adoption). [Approved limits](PERSISTENT_LOGGING_DESIGN.md#export-completion-limits)

## #081A-4A Independent v4 HPKE adoption

On December 12, 2026, the owner approved independent per-record v4 RFC 9180 Base HPKE with X25519, HKDF-SHA256 and AES-256-GCM. New vaults use the approved v4 profile exclusively. Earlier feasibility formats remain historical prototypes with no migration authorized. Keep the approved password wrapper, locked public-only recording, disclosure, retention and performance policies.

Close #081A through #081A-4. #081B is ready for separate authorization. Safari and physical iPhone verification are mandatory pre-release gates. Carry unresolved Firefox window timer delays into #081E and retain the existing responsiveness requirements and bounded release reliability protocol. [Authoritative design](PERSISTENT_LOGGING_DESIGN.md) · [Feasibility evidence](CRYPTO_FEASIBILITY.md#081a-4a-approved-architecture-closeout)

## Accelerated Phase 1 public beta

On December 13, 2026 the owner accepted #081C **functionally** and prioritized externally accessible GitHub Pages hosting. This decision supersedes the timing of earlier #079B, #080A, #081A-4A and #081B–C release obligations for the beta. It leaves the approved security design, numerical targets, reliability incident register and 12 dealer acceptance scopes intact. The [#081C-1 evidence](TESTING.md#081c-1-logging-integration-review) records two failed performance gates. Neither is a pass.

Complete #081D Activity and exports, then essential #081E integration, security and privacy checks. Keep the bounded browser reliability protocol. Move directly from candidate approval to separately authorized Pages publication and hosted smoke checks. Public beta availability is distinct from general production readiness. No dealer lifecycle flags change.

Move Safari and physical mobile validation, extended performance and Firefox responsiveness work, physical storage pressure and suspended-tab investigations, installation and full offline/PWA enhancements to [Phase 2](ROADMAP.md#phase-2-verification-and-offline-work). Continue to block release on actual security, privacy, data integrity or core search failures. No authorization to publish accompanies this decision. [Beta acceptance](TESTING.md#public-beta-acceptance)

## DOM-4 attended beta

On December 27, 2026 the owner ended restricted TEST work and authorized direct public BETA qualification of Reece’s alone, one supervised search, then publication on success. For this attended UTC window only the owner accepts the risk of Free request exhaustion before emergency isolation as an exception to the [upstream bound](GATEWAY_COORDINATION.md#operating-controls). No new edge limiter. Keep existing accounting, warning, cutoff, Turnstile, origin, dealer and application controls, emergency block and rollback. No unattended renewal.

The owner accepted pages-beta e6e4f74 and subsequently authorized continuous unattended operation subject to existing safeguards and consumption limits. This supersedes the administrative deadline. [Technical expiry](GATEWAY_COORDINATION.md#operating-controls) remains enforced. The owner subsequently extended the upstream request exhaustion exception to unattended public beta and manages Cloudflare rule enablement. This exception covers only traffic reaching the Worker before application controls. Retain all ledger, warning, cutoff, suspension and reconciliation requirements.

## Continuous BETA infrastructure monitoring

December 27, 2026. The owner superseded D47 infrastructure thresholds and the attended budget and reconciliation requirements for public BETA. Use Cloudflare aggregate reporting and provider enforcement for CPU, row reads and writes, storage, monitoring, duration and both invocation counts. Accept temporary verification loss on Free exhaustion. Keep native fallback, rolling dealer and client limits, global request controls, security and state validation, holds, timeouts and emergency suspension. No automatic clearing, new services or paid fallback. [Operating controls](GATEWAY_COORDINATION.md#operating-controls).
