# Architecture

## Approved Phase 1 architecture

The [public beta](ROADMAP.md#accelerated-public-beta) is a mobile-first online application using HTML, CSS and vanilla JavaScript. Full PWA installation and offline support move to Phase 2. GitHub will host the source and GitHub Pages will provide initial static hosting under `/comic-finder/`. The initial budget is $0. Search requires no account or backend. Activity uses local IndexedDB and a password-protected vault. See the approved dependency and paid-service policy below.

The app will launch searches using native dealer links or external search queries, with evidence-based disclosure for each criterion and will keep dealer-specific behavior in modular adapters. Use project-relative resource and navigation paths so the app can run from the GitHub Pages project subdirectory.

### Permanent origins

[DOM-1](DECISIONS.md#dom-1-permanent-domain) retains the GitHub Pages branch root. Serve the canonical app at `https://mycomicfinder.com` with GitHub handling the www redirect. Support both / and /comic-finder/ through relative paths. The [cutover](PUBLIC_BETA.md#domain-cutover) changes browser origin and Activity namespace. No automatic history transfer or application search state in bookmarks.

[DOM-3](DECISIONS.md#dom-3-public-beta-operation) leaves `https://test.mycomicfinder.com` reserved and unconfigured. Bind only `https://gateway.mycomicfinder.com` to the existing Worker after approval. In both modes use the canonical apex for APP_ORIGIN and shell data-origin. Restrict initial access at gateway ingress. Use the gateway origin for GATEWAY_ORIGIN and shell content, with matching stage. No paths, ports, wildcards or www fallback. Preserve [FE-3 controls](HTTP_BETA_READINESS.md#reeces-release-composition), credential-free CORS, exact frame source and origin, server-side hostname, action and start binding. Keep the same executable bytes, writer, namespace, migration, replay and counters. End restricted gateway mode before BETA.

## Online update consistency

The static shell is the release entry point. [Version generation](../tools/version-assets.mjs) hashes sorted module paths and file digests together with the icon, stylesheet and runtime directory. A common 96-bit SHA-256 prefix identifies cache entries. The shell references the entry point, stylesheet and icon directly and maps every local module URL through a relative native import map. This covers transitive imports and delayed Activity imports. A query on the entry point alone would leave relative imports unversioned. Relative resolution preserves both deployment paths. The storage module still derives the same pathname, so the query never enters the vault name or cryptographic context.

The cache token is for freshness only. The metadata request alone uses `cache: 'no-store'` with the original required SHA-256 integrity value, validation and failure behavior. No cache purge, retry with weaker checks, service worker, migration or storage reset. Normal HTTP caching remains available for other resources. An already cached old document can remain active until normal reload or revalidation. Query strings do not retain prior files on a static server. Publish coherent bytes together and verify after propagation. Old open tabs should reload following an update. Cross-release atomic delivery and offline activation remain outside the online beta.

## Approved dependency policy

Use vanilla HTML, CSS and JavaScript and native browser capabilities wherever practical. Ordinary browser search must remain independent of external runtime dependencies. Turnstile Free is the approved initial security mechanism for gateway verification only. Any additional runtime dependency requires explicit owner approval. Development and testing dependencies are permitted when justified and documented. Distinguish them from dependencies needed by the deployed application.

Prefer established, actively maintained, appropriately licensed libraries and local bundles over CDN hosting. For every introduced dependency, record purpose, version, license, security implications, cost, alternatives considered, and whether it is runtime or development-only. Paid APIs, subscriptions, infrastructure and other paid services require separate product owner approval. The Phase 1 operating cost target is $0.

[D48 approval](DECISIONS.md#d48--early-cloudflare-runtime-qualification) covers Wrangler 4.176.0 (MIT OR Apache-2.0), the sole [development dependency](../package.json). Its [locked graph](../package-lock.json) provides bundling and local workerd via Miniflare at $0. Node fixtures alone cannot verify emitted Data modules or isolate execution. Treat native binaries and deployment capability as privileged. Disable install scripts, isolate credentials, disable telemetry and restrict [regression](TESTING.md#local-regression-workflow) to dry runs and loopback. No application imports or production dependencies.

Future phases may use external dependencies justified by approved requirements. The [verification gateway](#portable-verification-gateway) has a scoped provider and quota store. Other backend, database, automation and commercial service choices remain open.

## Proposed module boundaries

- The interface gathers and validates criteria, selects dealers and explains how each search uses the criteria. Each generated dealer link and its copy button use the same validated destination. Invalid price input prevents destination generation.
- A search coordinator delegates URL generation to adapters and assembles combined external queries for selected dealers. A lightweight provider interface converts a query and optional site restrictions into a navigation URL. Google is the default. Providers are configurable, and searches use browser navigation without paid APIs, external backend services or authentication.
- Dealer adapters interpret verified capabilities and construct search links. Shared configuration lives in [dealers.json](../data/dealers.json).
- A storage module manages saved searches, preferences and local dealer edits, with versioned JSON export and a validate, preview and confirm flow before replacing settings.
- An app manifest and any service worker should use project-relative URLs and project-scoped paths for installation and launch. Offline caching is limited to application resources and the bundled dealer directory. Settings stay in local storage. Identify searches requiring internet access when offline.

## Proposed grading representation

Normalize search criteria before passing them to adapters. Keep condition, the OR selection of certification companies and company-specific label separate from the grade mode and its numeric value or bounds. Use a shared table of standard numeric grade points and traditional aliases so equivalent inputs produce the same canonical number. Combined adjectival aliases that identify one grade resolve to one number. An explicit or documented dealer interval retains both endpoints and the source label. Numeric point, mapped interval, ambiguous/unmapped source and nonnumeric descriptor stay distinguishable. For raw grade intent, a bounded request overlaps when listingMin ≤ requestMax and listingMax ≥ requestMin. Minimum-only compares listingMax and maximum-only compares listingMin. Exact is overlap against a point. Translate only documented applicable dealer categories and disclose incomplete native behavior. This is search intent, with no listing-ingestion or post-filtering component. Keep ungraded, incomplete and coverless as separate descriptors, with a missing numeric grade represented as absent. Keep dealer-assigned raw and third-party certified grades distinct even when their numeric values match.

## Approved dealer metadata architecture

Use standardized, machine-readable, versioned metadata with selected declarative configuration and JavaScript adapters for complex dealer-specific behavior.

> Metadata describes what a dealer supports. Adapters implement how to use it.

Preserve stable dealer IDs and standardized identity information. Renaming an existing ID requires explicit approval. Track initial discovery, behavioral validation, adapter implementation, acceptance testing and production readiness independently. Distinguish discovery dates from behavioral validation dates and support capability-specific evidence dates. A dealer-level date cannot establish that every capability was checked on that date.

Record each capability’s support and validation status independently. Distinguish unknown or unverified, observed or discovered, behaviorally validated, approximate or partially supported, and confirmed unsupported. Absence of evidence leaves support unknown. Scope validation to the tested method, inputs and conditions.

Associate capability claims with dealer research reports, behavioral test IDs and supporting evidence. Support machine-readable limitations and user-facing warnings for approximate, unverified, unsupported or unenforced constraints.

Store straightforward endpoints and parameter mappings declaratively where practical. Use JavaScript adapters for complex grade translations, unusual boundaries, conditional parameters, exceptions and fallback behavior. Keep declarative configuration limited to data and leave general-purpose rules to JavaScript.

Production readiness requires adapter implementation and acceptance testing. A dealer can be ready with limited filter support when the application accurately communicates those limits. Version the schema for controlled evolution and keep its fields scoped to approved needs. The [approved schema specification](research/DEALER_METADATA_SCHEMA.md) defines method acceptance, criteria-aware selection, evidence applicability, currency, fixed-parameter safeguards and versioning for one consolidated metadata file. Prompt #018 migrated the directory to version 1.

## Dealer directory

The [dealer directory](../data/dealers.json) uses the approved version 1 envelope. It stores identity, configured currency, separate lifecycle states, candidate methods, scoped capabilities and evidence. The enabled flag expresses directory inclusion. Method acceptance and production eligibility are independent checks. The legacy date field was empty for all 17 seed records, so discovery and behavioral dates come from research.

## Proposed dealer adapter contract

Use a shared URL-template adapter for ordinary native searches. Add a custom adapter through a registry only when a verified dealer mechanism requires behavior the shared adapter cannot express. The coordinator uses the same contract for each adapter.

| Method | Inputs and behavior |
| --- | --- |
| Native URL template | Substitute documented, allowlisted placeholders. Declare supported criteria and whether each is a native filter or a keyword. |
| External site-restricted search | Pass keywords and the configured dealer site restriction to the selected provider. Report unsupported criteria and explain indexing limits. |
| Homepage-only navigation | Offer the approved homepage with a label that identifies it as navigation when search is unavailable. |
| Custom adapter | Use the same inputs and output as the shared adapter for any future verified mechanism that requires custom logic. |

Return a dealer identity and an ordered set of individual destinations with method, purpose or company, exact URL, applied and unenforced criteria and warnings, or a reason search is unavailable. Group links under one dealer. Prefer native combined, then exact grouped, then complete individual links. Preserve applicable criteria on each link and render individual Open Search and Copy URL actions. Use stable company ordering from the normalized request subject to approved ordering conventions. This creates no automatic tab launches, aggregation or result deduplication. Encode substituted values for their URL component, preserve the configured origin and validate the final destination. Allow only approved HTTP or HTTPS destinations and prefer HTTPS. Document the fallback order per dealer. Use the [approved selection policy](research/DEALER_METADATA_SCHEMA.md#method-selection-and-disclosure) for eligible native and external routes. Offer homepage navigation separately when no meaningful search can be generated. Surface unavailable methods and distinguish behaviorally validated native filters, incompletely validated native filters, approximations and unenforced criteria. Allow a meaningful search to proceed with disclosures for any criteria it cannot enforce. Represent requested, supported, omitted and per-link companies separately from certification enforcement. If complete OR cannot be generated, select the most complete supported native representation and disclose every omission. If none are supported, prefer a meaningful broader route, preserve independently supported certified-only filtering and disclose possible raw results where that status cannot be enforced. Use [configured currency](research/DEALER_METADATA_SCHEMA.md#currency) and the [owner-approved operating default](DECISIONS.md#approved-phase-1-foundational-contracts) independently of reviewed native price support. A known incompatible market overrides the default. Expose per-link price basis and caveats. Deferred conversion belongs in a shared application component.

Record behavioral validation separately for each method and criterion. Manually check the destination and expected behavior in a browser with representative criteria and record the observations, scope, date and known limitations. Method acceptance is a separate result bound to the tested implementation and metadata revisions. An external query check establishes query behavior and its site restriction, while index coverage and inventory remain unknown. Record unsupported or unavailable methods as completed investigation outcomes. Migrated methods remain candidates until implemented and accepted.

### Grading capabilities

Record capabilities per dealer and search method for raw versus certified condition, grading company, company-specific certification labels, numeric grades, traditional descriptions, exact grades, minimum grades, maximum grades, inclusive ranges and grade-related keyword searches. Record the supported values, verified parameter or keyword mappings, and any restrictions by condition, company or label. Keep unknown capabilities distinct from those confirmed unsupported.

Translate canonical criteria using documented dealer-specific mappings. Distinguish incomplete native validation from verified behavior. Disclose where the native filter cannot enforce the requested meaning, including exactness or inclusive bounds. Report any partial support explicitly. For example, applying a supported minimum with no supported maximum leaves the maximum unsupported. Label grade terms in a free-text query as keyword approximations, including when submitted to a dealer's native search page. Never label keyword matching as a verified grade filter. If no suitable filter or keyword translation exists, report the criterion as unsupported. These capabilities govern search launch in Phase 1. Listing-level normalization and filtering may be added in Phase 2.

### Foreign-edition capabilities

Pass the checkbox state as one search criterion. Keep dealer-specific edition rules in adapters. Record by search method whether foreign editions can be included or excluded through verified native behavior, approximated by keywords, or left unrestricted because the method cannot enforce the requested behavior. Preserve broad discovery without requiring market, language or edition inputs. Surface any coverage limits or unsupported exclusion in the method’s criterion disclosure. Phase 1 applies these rules when preparing search launches.

## Portable verification gateway

[Private failure observations](GATEWAY_COORDINATION.md#private-verification-failures) follow the authorized dispatch through transport, extraction and normalization. Only the gateway sees the observation. Core isolates persistence after deciding an unverified outcome. Admission supplies trusted dealer identity and writer time. No change to browser Activity, verification wire, planner, native fallback, holds or accounting.

[Approved design](DECISIONS.md#086d-gateway-baseline), pending [qualification](TESTING.md#gateway-qualification). GitHub Pages owns local link generation and Activity. Verification runs separately on Workers Free. Keep gateway-only code outside the frontend asset and publication graph. Apply the [two 90% portability gates](TESTING.md#gateway-qualification) to the whole application scope of the gateway and separately to gateway-only source. Isolate provider transport, security including Turnstile, quota storage, secrets and monitoring behind provider-independent interfaces.

### Local SQLite coordinator

The [single writer](GATEWAY_COORDINATION.md#local-sqlite-writer) uses a separate [local Wrangler entry](../tests/d48/sqlite.jsonc). Only the [Cloudflare bridge](../gateway/cloudflare/coordinator.mjs) handles namespace identity, synchronous transactions and the durability barrier. The same [SQLite implementation](../gateway/sqlite.mjs) runs against Node’s built-in SQLite. Core, admission and the synthetic final send stay inside the object. No browser integration, external validation, real transport or changes to the isolated TEST deployment.

### Isolated TEST adapter

[#087B-4A entry](../gateway/cloudflare/worker.mjs) uses a dedicated [Wrangler configuration](../gateway/cloudflare/wrangler.jsonc) with no routes, preview URLs, workers.dev, observability or service/storage bindings. TEST is a fixed deployment variable, never authentication. The [adapter](../gateway/cloudflare/adapter.mjs) supplies only release and planner to the existing core. No installed policies, authority, session enrollment, budget, validation, persistence, transport or caller-selected service. The provider still has network capability. There is no application egress path. The browser has no dependency on this service.

Import exact runtime JSON as binary Data. Verify the independent release pin inside request context before caching the completed handler. On planner changes review code and bytes together, assign a new immutable planner revision and update the pin from the reviewed projection. Update gateway release independently and retain API v1. No fallback on mismatch. Only one planner packaged. The adapter accepts HTTPS without query or encoding overrides, bounds POST streams before decoding and returns uncached JSON without CORS. Core ingress follows body reading and initialization here. Before enabling authority, carry trusted first receipt through all delays. See [qualification limits](TESTING.md#087b-4a-isolated-runtime).

### Shared planning and API

[planner-core.mjs](../js/planner-core.mjs) owns the ordered registry, company planning, adapter execution, result and destination safety checks, and directory shape validation. Call `generateSearch` with [normalized criteria](../js/criteria.mjs) and validated data. Optional diagnostics are injected per call. The core imports all 12 existing dealer adapters. Five import the shared grade vocabulary from criteria. No browser, logger, Activity, storage, network or provider imports are required.

[search.mjs](../js/search.mjs) preserves the browser API, fetch integrity, [runtime contract](../js/runtime-directory.mjs) checks and default logger. It binds immutable destination snapshots only for the built-in registry. Activity and rendering stay in the frontend. The [generator](../tools/generate-runtime-directory.mjs) uses the same core validator. [Authoritative metadata](../data/dealers.json) remains the sole source for the [runtime projection](RUNTIME_METADATA_PROJECTION_DESIGN.md#implemented-runtime-contract).

The offline loader verifies exact directory bytes against the supplied release digest before contract and shape validation. Future packaging must supply a trusted pin for each revision. Fingerprint format alone cannot establish integrity. Reuse the same planner and adapters. Browser destination checks alone cannot grant server-side access.

| Endpoint | Contract boundary |
| --- | --- |
| `GET /health` | Minimal service health without dealer probes or sensitive configuration |
| `GET /v1/capabilities` | Supported versions, eligible verification scope and suspension status |
| `POST /v1/authorize` | Validate Turnstile once per search and issue bounded, short-lived authority for that search and permitted links |
| `POST /v1/verify` | Reconstruct and verify exactly one generated link, checking the authorized dealer, link index and digest |

Version the API contract, planner revision and gateway release independently. Target current and previous planner compatibility subject to resource qualification. Incompatibility disables verification gracefully. Accept only structured canonical criteria. Strictly validate schema, types, byte lengths, versions and permitted fields before normalization. Regenerate the ordered plan server-side using the matching revision. Reject missing, ambiguous or mismatched link identities before dispatch. Never accept destinations from clients.

### Coordination design

[#087B-3C-2 portable grants](GATEWAY_COORDINATION.md#portable-search-grants) integrate the admission store with the closed authority ports in offline fixtures. Atomic disposition and issuance precede independent binding redemption. Trusted ingress and policy context stay internal. The [capacity model](GATEWAY_COORDINATION.md#grant-capacity) separates grant slots from admission rows. [D21–D36](DECISIONS.md#087b-3c-2-admission-and-trust-policy) govern operating settings and the future session boundary. No durable provider is enabled.

[Owner decisions D11–D20](DECISIONS.md#087b-3a-authorization-and-quotas) govern the next contract revision. The [#087B-3A design](GATEWAY_COORDINATION.md) specifies deterministic v1 identity and proposes subset authorization, atomic enforcement and compact wire changes for review. **#087B-3B and #087B-3BR-1 offline implementation.** See [closed authority schemas and dispatch checks](GATEWAY_COORDINATION.md#offline-enforcement). [Scope planning](../gateway/scope.mjs) implements the [compact contract](GATEWAY_COORDINATION.md#scope-and-wire-format). The original contract fixtures retain fake authority ports alongside the integrated reference lifecycle. Static policy flags model suspension and exhaustion. The decoder checks advertised masks and retains method-bound slots and null exclusions. Future frontend consumers must use the shared response validator before trusting counts or aggregating. Broadened coverage requires a synchronous provesSuperset predicate on criteria, native link, actual URL, method and classified facts. No production predicate is installed. The following describes the historical #087B-2 implementation.

### Offline gateway contracts

[Core](../gateway/core.mjs) accepts only an in-memory `{method, path, body}` envelope and returns `{status, body}`. Bodies are UTF-8 JSON strings, empty for GET requests. Health returns only `ok`. Capabilities expose release, API version, planner revisions, suspension and eligible dealer/method IDs with verification methods. There are no installed policies, network listeners or transports.

[Contract validation](../gateway/contracts.mjs) rejects unknown and duplicate members. Both POSTs require `apiVersion: 1`, `plannerRevision` and the complete canonical criteria object including null bounds. Authorization adds a challenge and unique dealer IDs. It returns an opaque grant. Verification adds that grant, dealer ID, zero-based link index and lowercase SHA-256 hex digest of the exact UTF-8 planned URL. Only a matching packaged revision may regenerate the link. Allow the current revision plus one explicitly qualified previous package. Never substitute revisions.

Local implementation bounds pending sizing review are 12 dealers, 64 link bindings, 64 ASCII characters per identifier, 2,048 printable non-space ASCII characters per challenge and 1,024 per grant. Canonical criteria allow 2 KiB of serialized JSON, 512 bytes for title and 64 for other scalar strings. Reject invalid requests, incompatible revisions, denied grants and unavailable services with fixed reasons and 400, 409, 403 and 503 respectively. Cap every response at 2 KiB.

The grant interface issues against permitted bindings and consumes one binding for a shared search ID and absolute deadline in milliseconds. Each binding hashes the UTF-8 JSON array of API version, planner revision, normalized criteria in shared field order, dealer ID, index, URL digest and verification method. The future coordinator owns replay, global and IP safeguards, expiration, suspension and consistent search identity across invocations.

[Dispatch](../gateway/dispatch.mjs) requires separate permission and qualification for a dealer and native method. Prefer qualified API mappings over HTML without retry or failure fallback. Validate exact HTTPS endpoint, required keys, multiplicity and values. The transport receives only a single GET instruction, manual redirects, no cookies and an authentication mode. It alone may add a secret header. An HTML redirect requires an approved second endpoint and unchanged query. Reserve each hop before sending against the shared search and method limits. Qualified numeric remaining quota, including zero, goes to the budget interface. Never let feedback increase the approved ceilings.

[Results](../gateway/results.mjs) project binding, method, outcome, fidelity, omitted fields, coverage completeness, nullable count, count completeness and fixed reason. Aggregate against all expected bindings from the current dealer plan, including unresolved links. Ignore stale searches at the caller. No raw responses or exceptions enter diagnostics. Handler deadline checks reject late results. A future transport must abort at the supplied deadline, enforce streaming byte caps and provide accurate transferred and decoded sizes.

### Authorization and transport

Turnstile Free is the initial abuse control. Validate server-side and keep private credentials out of the frontend. CORS, origin checks and application IDs cannot authenticate a caller. Bind authorization to the search and permitted link set, enforce expiry and bounded use, and atomically prevent replay at issuance and redemption. Keep only transient enforcement identifiers and counters. Never persist tokens or criteria. Restrict TEST to authorized testers. Cloudflare Access remains a candidate pending free-tier qualification.

Maintain explicit dealer permission independently of navigation capability metadata. Permit only exact reviewed HTTPS hosts, paths and methods. Allow at most one explicitly authorized redirect, validating and charging the next hop before following it. No automatic retries, secondary inventory requests, dealer session cookies or access-control bypass. Stop on restrictions. Return minimal classification and coverage information.

### Frontend verification checkpoint

#091-B local candidate. [Browser verification](../js/verification.mjs) intersects the plan with available HTML masks, requests one grant and runs two workers across the search. Each dealer aggregates only its own bindings. Existing Reece’s-only capabilities suppress the additional card status. High Grade retains native caveats and actions for every outcome. A High Grade-only filter cannot extend Reece’s authorization. Unsupported searches retain native links.

[Reece’s](../gateway/reeces.mjs) keeps the original canonical criteria, link digest, grant and dispatch allowlist. For [#094-B2](HTTP_BETA_READINESS.md#094-b2-reeces-price-evidence), the bounded transport blanks only the two price values on the server-planned advanced GET and checks the resulting route independently. Require reflected blank prices, original title, issue and grade selections. For an explicit zero require the empty sentence with no conflicting listings or pagination. Only otherwise unrestricted searches qualify for the price-only superset proof. Preserve partial fidelity for raw and selected-grader native empties.

For positive priced responses validate unique SKUs, matching cart IDs, label and heading, consistent product paths, the captured price structure and article totals. Compare each displayed amount against both original bounds with shared decimal arithmetic. Validate requested identity, grades and companies across all rows before claiming exact coverage. A derived empty with uncertain scope carries no count, preventing aggregation as an explicit dealer zero. No extra fetch, wire or storage change.

B2 changes eligibility and transport, leaving native planner output unchanged. The combined B1/B2 release still requires a fresh [immutable planner revision](GATEWAY_COORDINATION.md#scope-and-wire-format) for B1 normalization and adapter changes. Do not activate changed bytes under the deployed revision. Coordinate browser and Worker manifests, compatibility checks and rollback.

[Dale Roberts](../gateway/dale.mjs) requires `DALE_ROBERTS_HTTP=enabled` at ingress and writer. Default off. Bind the grant to the exact native advanced link, independently validate the [canonical mapping](HTTP_BETA_READINESS.md#092-d-dale-roberts-inventory-evidence) and send only that fixed-origin search through bounded transport with extended restriction guards. The private DRC-16 window remains independent. No storage or quota change.

[Dale primary evidence](DECISIONS.md#094-b6k-primary-inventory). Keep the document, destination, search form, query and sort checks. Separate a trailing nested “in stock” article after the primary intro by its header and article boundaries. Ignore its contents. Reject ambiguous boundaries and check the remaining page for competing notices, pagination, totals, listing markers and inventory metadata. A unique issue notice permits absent or blank filter echoes. Reject explicit differences. Generic emptiness and ordinary inventory retain strict reflection. Both negatives use the existing partial zero contract. Only the Dale status text changes in the view.

[Superworld](../gateway/superworld.mjs) requires `SUPERWORLD_HTTP=enabled` at ingress and writer. Default off. Only a single custom GET to the fixed book-results endpoint with all ten expected parameters can reach the shared bounded transport. The private status, hold, resume and reconcile commands use `-superworld` with existing independent accounting. See [filtered response limits](HTTP_BETA_READINESS.md#091-b-superworld-filtered-evidence).

[High Grade](../gateway/high-grade.mjs) uses the existing advanced adapter and checks all 15 parameters against the [dealer-specific scopes](../js/reeces-scope.mjs). Both use [bounded HTML transport](../gateway/html-transport.mjs). The browser intersects that scope with advertised availability. Normal ingress and the writer both require the explicit Worker binding `HIGH_GRADE_HTTP=enabled`. Its absence excludes High Grade. The original private single-case qualification stays isolated. No browser input can activate the route. The private operator commands status, hold, resume and reconcile accept the suffix `-high-grade` for independent control under the existing authorization window. No ledger migration or session change. See [filtered qualification and limits](HTTP_BETA_READINESS.md#090-c-filtered-response-evidence).

#087C-FE-1 uses [shared wire decoding](../js/verification-wire.mjs) and [result validation and aggregation](../js/verification-results.mjs) in both runtimes. The [client](../js/verification.mjs) takes a reviewed planner revision, an abortable v1 envelope sender and a challenge provider. The view builds every native card first, then starts the check for Reece’s advanced GET only. Search edits, reset and resubmission cancel work. The view labels [indicative totals](DECISIONS.md#inventory-count-presentation) as reported listings or potential matches. Aggregate available positive counts by outcome across validated bindings, independently of coverage. For Reece’s, aggregation marks a partial outcome with `dealerZero` only when distinct validated zero counts with complete totals cover every planned slot. This local presentation flag leaves wire fields, omissions and filter fidelity unchanged. Apply the [result card policy](REQUIREMENTS.md#dealer-result-verification) without replacing native controls. Keep verification out of Activity, logs and storage.

#087C-FE-3 uses one [browser transport](../js/browser-gateway.mjs) and [v1 ingress](../gateway/browser.mjs) for restricted TEST and anonymous BETA. The shell defaults off. Activation shows the verification notice. Scope requires an alphanumeric title with spaces allowed, a positive integer issue, foreign editions included and no price bounds. Permit unrestricted searches, certified exact grades with CGC and/or CBCS, and raw searches with optional native grades. Raw certification remains unenforced. All other shapes keep native links. These are generalized form shapes, not an assertion of live evidence for every input.

#088. The isolated [frame](../gateway/cloudflare/browser.mjs) uses [interaction-only appearance](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/). The parent opts in with the local fragment `#interaction-v1`. Only that parent receives single-field boolean `interactive` messages acknowledging support before render (false), requesting interaction (true) and ending interaction (false). If no valid signal arrives within 250 ms after frame load, reveal the legacy frame. Valid presentation signals and terminal cleanup cancel the fallback. Validate origin and source before changing visibility. The frame starts outside layout and enters normal keyboard order before results when needed. Legacy tabs still receive only terminal responses. Each check retains its own start, token, cancellation and deadline.

Capabilities advertises the single HTML route. For each POST independently replan canonical criteria and bind the exact URL. The [writer composition](../gateway/test-round.mjs) exposes separate operator and browser functions sharing the existing admission store. Normal requests require neither the operator window nor the FE-2 bearer or attempt table. Keep the challenge frame isolated, no retries or sessions. See [identity and accounting](GATEWAY_COORDINATION.md#http-and-ports) and [release settings](HTTP_BETA_READINESS.md#reeces-release-composition).

Historical #087C-FE-2 keeps the ordinary shell disabled. The [TEST browser port](../js/test-gateway.mjs) consumes a separately entered disposable tester capability only for the first approved Reece’s case. It pins exact HTTPS origins, release and planner. No cookies, redirects, referrer, storage or retry. A separate gateway-origin frame receives only the opaque start after active capabilities. Check message source and origin in both directions and remove the frame on completion or abort. The [TEST ingress](../gateway/browser.mjs) permits only three v1 calls with exact origin, tester digest and server-reviewed scope. Public preflight and frame carry no authority. [Turnstile validation](../gateway/cloudflare/browser.mjs) checks success, hostname, action and start after the durable claim. No external sessions. [Configuration and shutdown](HTTP_BETA_READINESS.md#restricted-browser-window).

### Restricted Reece’s verification

[Qualification composition](../gateway/reeces.mjs) requires the accounting authority and a trusted host-selected [case](../gateway/reeces-cases.mjs). In private mode the [functional Worker](../gateway/cloudflare/functional.mjs) admits only fixed commands over the isolated binding with a time-limited operator capability. Its [TEST round](../gateway/test-round.mjs) uses an internal challenge tied to the operator, case and window. This tests the grant path without exposing general user ingress or external sessions. [Deployment and recovery](HTTP_BETA_READINESS.md#first-functional-test-promotion). Bind the planner URL byte for byte, allowing the repeated grader key only on the advanced endpoint. No redirects. Require bounded identity HTML, matching form echoes, one results total and consistent product articles or the explicit empty sentence. Missing or contradictory structure is unknown. Conservative fidelity applies to incomplete listings, unmatched filters and unchecked grader scope on empty pages. Never infer absence from missing articles. [Observed limits](research/dealers/reeces-rare-comics.md#local-http-qualification).

### Initial operating budgets

| Scope | Limit |
| --- | --- |
| Verification per IP | 20/minute and 120/hour |
| Global verification | 5,000/day |
| HTML outbound per dealer, including redirects | 10/minute, 500/day and [5/search](DECISIONS.md#http-beta-decisions) |
| HipComic API outbound, provisional and inactive | 5/second, 120/minute, 5,000/day, 60/user search across all invocations, zero retries |
| Browser scheduling | Two concurrent verifications, 30 seconds overall per search |
| Worker CPU per verification | Preferred 5 ms, hard 10 ms. Assess Durable Objects separately under [D55–D57](DECISIONS.md#d55d57-and-op18op19--functional-test-resumption). |
| Verification elapsed time including redirects | Preferred 5 seconds, hard 10 seconds |
| Dealer response, transferred and decoded independently | Preferred 250 KiB, hard 1 MiB for each |
| `/v1/verify` request / response bodies | 4 KiB / 2 KiB maximum |
| `/v1/authorize` request / response bodies | 8 KiB / 2 KiB maximum |

Enforce the approved UTF-8 body limits and bound canonical criteria, challenge token, dealer and link counts and grant size. Reject oversized input before expensive work. Thresholds are configuration, adjustable without code changes only on operational evidence and owner approval. Stricter dealer restrictions prevail.

### Quotas and suspension

Use a small SQLite-backed Durable Object quota coordinator for atomic shared counters, temporary authorization state and kill switches. Aggregate dealer and provider budgets across environments even with isolated credentials and configuration. Check and reserve usage atomically before dispatch. Deny dealer traffic when quota or authorization state is unavailable. Enforce hard limits even when a response is incomplete and report unknown coverage on interruption. The gateway must enforce suspension even for stale clients and outstanding grants.

[Continuous public BETA](DECISIONS.md#continuous-beta-infrastructure-monitoring) uses provider monitoring without internal infrastructure cutoffs or daily expiry. For budgeted TEST under [D47](DECISIONS.md#d47--initial-http-beta-limits), warn at 70% and automatically suspend before 80% of relevant provider and supporting-service quotas. Suspend application or dealer verification automatically at the applicable budget and recover only when capacity is safely available. Independent manual global and dealer disables survive automatic recovery. Gateway-wide security or financial failures block all verification. Isolate dealer-specific failures to that dealer. Ordinary search always continues. Free-tier exhaustion is an additional financial backstop and may interrupt verification.

### Data minimization

Never persist gateway criteria, generated URLs, response bodies, personal search histories or authorization tokens. Limit pseudonymized IP state to the enforcement window. Explicitly configure provider logs, including automatic invocation and error capture, to prevent sensitive request retention. Use sanitized statistics and diagnostic codes, native seven-day operational log retention and free native monitoring and notifications where available. No custom monitoring platform, log store or administrative dashboard. Keep [local Activity](REQUIREMENTS.md#persistent-local-logging-and-search-activity) separate.

## Future architecture

Python, FastAPI, PostgreSQL and Supabase are provisional options for later phases. Integration methods and hosting choices require separate decisions.

## Operational disclosures and research evidence

- Research and validation evidence belongs to the report and v1 evidence dictionary. Preserve captured cases and provenance. Link internal diagnostics through result `evidenceIds`; the UI never reads them.
- Adapters translate criteria and assess confidence within the actual outgoing query. `applied` is supported within scope, `observed` represents visible matching samples, and `incomplete` is transmitted with incomplete behavioral validation. Approximate and unenforced fields are explicit user-facing descriptions. A URL alone or an empty result supplies no positive matching evidence.
- Dealer notes are an allowlisted operational presentation channel. Adapters return `disclosureCodes`. The view calls `operationalNotes` in `js/disclosures.mjs`, which ignores unknown codes and uses reviewed messages. A partial grader message derives its company labels from that link’s selected companies. Raw research text and free-form `warnings` are outside this contract.
- Use effective certified-only filtering to decide whether raw interval limitations apply. If no URL can be produced, explain the unsupported request without suggesting that a live result can contain raw comics.

This compatible in-memory refinement leaves stored v1 records unchanged in shape. The catalog controls Dealer notes. Criterion wording and any new catalog entry still need evidence-scope review and targeted tests.

### December 7 disclosure acceptance

Previously both adapters put evidence narratives and operational warnings in the same free-form warnings array. The coordinator passed it through and the renderer printed every entry. The corrected adapter contract emits internal evidence IDs, separate criterion dispositions and reviewed disclosure codes. The application derives applicability from effective transmitted criteria. The view resolves codes through the shared catalog and renders criterion labels separately. Unknown codes and the evidence fields do not enter Dealer notes. No-link results bypass result-dependent notes.

New adapters must use the shared catalog and code resolver for operational notes, keep provenance in internal fields, and review criterion wording for any new generated status. Exact scope matching can be sensitive to query encoding and defaults. Cover scope differences with deterministic fixtures, unknown-code isolation at the renderer, and tests for broader and unavailable searches. Owner T1–T4 and T7–T9 reviewed those paths across both dealers. [Acceptance](TESTING.md#dale-roberts-december-7-owner-acceptance)

## Runtime diagnostics

The dependency-free [logger](../js/logger.mjs) centralizes runtime diagnostic events. Previously application failures used local fallback text or booleans, and test output used the console. A thrown adapter could interrupt independent cards. Unstructured console calls would duplicate policy, and a persistent store or remote service would add privacy and lifecycle obligations.

- The event catalog defines severity, component, stable lowercase dot-separated code and diagnostic message. The logger attaches an ISO timestamp and optionally a reviewed dealer ID, local search sequence and typed facts. Unknown codes and uncontrolled strings are dropped.
- DEBUG covers planning detail. INFO covers normal lifecycle and completed planning. WARN covers recoverable degradation such as invalid configuration or clipboard fallback. ERROR covers metadata initialization failure, adapter exceptions and unsafe destinations. Expected unsupported criteria and ordinary invalid form inputs retain their existing feedback.
- WARN and ERROR are the default. Call the exported logger’s setLevel method with DEBUG or INFO for a development session. OFF disables the console and ring. The persistent diagnostic threshold is evaluated independently against the same sanitized event. Search history has its own enablement policy.
- The sink calls the corresponding console method. The logger maintains a 100-entry in-memory FIFO with snapshot retrieval and clearing. Tests can supply a clock and sink. Sink failure cannot interrupt application work.
- The coordinator checks returned links for an approved host, HTTPS, credentials and fragments. A failed dealer becomes an unavailable card while the others continue. The adapters retain their own reviewed endpoint and parameter checks.
- Per-event context admits title and issue presence, grade mode, price-bound presence, small counts, bounded durations and closed sets of initialization stages and error classes. It excludes full URLs, criteria values, cookies, browser storage and exception payloads. A future diagnostic export can use the sanitized snapshot with a separately approved UI. Copy/export and iPhone troubleshooting controls remain deferred.

Directory loading, search coordination, adapter configuration and clipboard fallback are logging boundaries. Evidence and provenance remain in the directory and reports. Criterion dispositions remain scope-derived, operational notes remain in the disclosure catalog, and test output remains in the runner. Runtime log events never enter these display paths.

### Approved persistent extension

The #080A design adds an independent persistent threshold and a separate search activity channel. A public-key writer seals independent search, action and diagnostic v4 RFC 9180 X25519 HPKE envelopes into IndexedDB. New vaults use v4 exclusively under the [approved cryptographic specification](PERSISTENT_LOGGING_DESIGN.md#native-web-crypto-envelope-and-key-lifecycle). Password-bound private-key access is confined to unlocked Activity operations. An Open/Copy action appends its own envelope under an opaque parent ID, allowing locked recording without decrypting the search. The writer and maintenance are independent of startup and the search coordinator. [Storage and key lifecycle](PERSISTENT_LOGGING_DESIGN.md#password-protection-and-recording-availability)

### Activity storage boundary

[openActivity](../js/activity/storage.mjs) opens the version 1 [IndexedDB layout](../js/activity/database.mjs) under an origin and mount-specific name. Call it asynchronously outside form startup. The caller owns handling unavailable storage and closing the connection. The logger loads the capture module dynamically after the form is enabled or startup has reported its failure. The approved [v4 profile](PERSISTENT_LOGGING_DESIGN.md#native-web-crypto-envelope-and-key-lifecycle) uses the validated single-record implementation extracted into the Activity modules. The earlier synthetic experiments remain independently runnable.

The database holds three encrypted row stores plus control state, including separate policy generations, the URL barrier revision, vault generation, lock revision, password descriptor and parent overflow counts. BroadcastChannel carries only a numeric revision. Readers recheck the lock and reject concurrent changes before delivery. A locked writer accepts prevalidated typed payloads via enqueue and returns a generated ID and completion promise, or null on admission failure. History and actions share a FIFO budget and a parent is committed before its queued actions. Each tab seals one row at a time outside transactions. A transaction checks the live policy and generations, performs insertion and pruning, and updates usage atomically. Quota recovery prunes at most one eligible parent group or diagnostic before a single retry of the sealed row. The caller can inspect suspension and explicitly retry recording.

An unlocked caller can read individual parents with joined actions, inspect usage and delete records or categories. Explicit reset requires confirmation and clears the vault across both categories. Scrubbing advances a URL revision and hides URLs while encrypted parents are rewritten individually. A subsequent unlock can resume from the beginning, skipping already sanitized records. An unreadable row leaves the barrier active for cleanup. Call touch only for unlocked workspace interactions. The capture layer owns reviewed event facts, URL reconstruction and startup diagnostic buffering. The future workspace owns browsing, selection, user interaction and export. [Storage validation](TESTING.md#081b-persistent-storage-and-rotation)

### Activity capture integration

The [event catalog](../js/logger.mjs) admits only reviewed codes and typed context. The console and 100-event ring share a threshold. The persistent observer receives the sanitized event before that threshold, omits console text and the numeric search sequence, then applies the vault's current policy. Storage rotation, recovery and suspension reports bypass persistence to prevent recursion. Rotation is coalesced per category per hour. The unhandled error and rejection listeners use object identity to suppress duplicate reports and discard messages and stacks. The directory loader relies on browser-enforced subresource integrity. A fetch rejection can reflect either network or integrity failure. The integrity milestone records successful progression past the browser check. The app initializes form defaults and has no saved form settings loader.

Before the writer is available, the page buffers at most 32 bounded startup diagnostics for up to five minutes. Navigation discards pending startup facts. The writer checks the configured vault and independent category policies before admission. A missing setup or unverified policy prevents durable capture. Submissions made before writer readiness are never replayed. Password setup and the Activity workspace load on demand. The diagnostic correlation value belongs to one submission and its link actions. It is separate from local console sequence numbers and clear storage IDs.

[Capture](../js/activity/capture.mjs) projects final dealer dispositions, link-local keys, criterion classifications, reviewed disclosures and optional destinations. The coordinator retains immutable destination snapshots keyed weakly by the original link objects from the built-in registry. The [URL rules](../js/activity/destinations.mjs) require the approved method, HTTPS authority and route. They rebuild ordered query fields, preserve repeated keys and native HipComic comma encoding, and require exact agreement with the planner snapshot. The projector omits untrusted destinations and keeps evidence IDs and free-form adapter messages outside the record. A link click records an invocation. Successful and refused clipboard operations produce distinct action records. None establishes dealer behavior after navigation.

### High Grade advanced adapter

High Grade reuses the approved planner’s separate-link representation and the existing dealer card renderer. The adapter keeps the dealer’s single grader value per URL, retains the unrestricted values recorded in submitted URLs and checks the bindings and endpoint before serialization. Both grade selectors use the same 25 documented shared mappings. Only reviewed exact or control-specific outgoing values affect criterion confidence. The diagnostic planner event adds bounded link and omitted-company counts without URLs or entered values. [Dealer implementation](research/dealers/high-grade-comics.md#058-local-implementation)

[Whole-dollar bounds](../js/criteria.mjs) split normalized decimal strings and use integer carry for fractional maxima. The adapter and [Worker validator](../gateway/high-grade.mjs) independently derive the same parameters. Grant identity retains original criteria and the generated link digest. Compare normalized digits without floating-point rounding after [response validation](HTTP_BETA_READINESS.md#094-b1-high-grade-price-bounds). Planner `http-1c` requires matching browser and Worker releases. API v1 and directory bytes are unchanged.

### Complementary ComicLink inventory channels

The ComicLink adapter plans Exchange and Auctions separately and returns both meaningful links under one dealer. The routes expose distinct inventory and price meanings. R02 ranking continues to apply to alternative methods for the same inventory and retains existing behavior for previously accepted dealers. The runtime registry checks each of ComicLink’s method IDs against its own allowlisted HTTPS host. The adapter validates the corresponding endpoint and method configuration before emitting each link, so a misconfigured route can be skipped independently. Existing result, evidence and metadata shapes support this behavior. [ComicLink implementation and scope](research/dealers/comiclink.md#068-local-exchange-and-auctions-implementation)

### Generated runtime directory

The static shell loads a single generated directory pinned by SHA-256 integrity in its HTML. The runtime schema is separately versioned from the authoritative source. Startup validates the pinned directory before enabling search, and dealer adapters retain method-specific launch validation and isolation. Engineering and research use the authoritative directory directly. [Implemented runtime contract](RUNTIME_METADATA_PROJECTION_DESIGN.md#implemented-runtime-contract)

### Activity workspace and exports

The Activity button dynamically imports [workspace](../js/activity/workspace.mjs) and its [panel templates](../js/activity/panels.mjs), [query](../js/activity/query.mjs) and [export](../js/activity/export.mjs) modules. Search never waits for them. The modal uses the capture connection with its existing v4 reader lease. Setup commits capture choices with the wrapped key. Closing discards the local grant. Manual lock advances the shared revision. The vault notifies the workspace on local expiry, remote lock and revisions. Changing a password rewraps the recipient and locks the workspace. Reset deletes both categories while retaining capture choices.

The time index supplies an ordered snapshot of opaque keys for a local calendar interval. Scans use up to 12 parallel parent reads and retain page cursors by ID, with 50 visible rows plus lookahead. Key lists and selection sets scale with retained record count. The reader joins actions, authenticates payloads and checks expiry. Revision checks across windows and before handoff reject mixed snapshots. Any intervening write can require refresh, even an unrelated append. Bulk deletion verifies the revision inside its write transaction. A scrub hides old URLs until completion. Stale operations lose their UI grant and pending Blob URLs are revoked on lock.

Use text nodes for record data. Restoration checks current criteria and returns to the editable form without submitting. Closing or locking does not erase criteria deliberately restored to the main form. The version 1 serializers share a projection that omits internal identifiers and remaps nested link keys for sharing. Excluding criteria also omits result company lists. Downloads accumulate Blob chunks with a 65,536-character flush threshold. The UTF-8 clipboard and preview limit is 256 KiB. The final Blob still scales with file size. [Format and security contract](PERSISTENT_LOGGING_DESIGN.md#export-and-clipboard)
