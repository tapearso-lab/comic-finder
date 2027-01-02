# Requirements

## Approved Phase 1 requirements

The [accelerated public beta](ROADMAP.md#accelerated-public-beta) is an online release within the broader product plan. Apply [essential beta acceptance](TESTING.md#public-beta-acceptance) to the integrated search and Activity experience. Keep every password, encryption, privacy and failure-isolation requirement. The owner moved Safari and physical mobile verification, extended performance, Firefox responsiveness, physical quota and suspended-tab investigations, installation and full offline/PWA work to [Phase 2](ROADMAP.md#phase-2-verification-and-offline-work). The broader requirements below do not imply completed functionality or platform verification.

- Support title and issue search plus publisher, year, variant, format, grading company, grade and price criteria. Allow grade-only and other title-free searches when at least one meaningful criterion is supplied. Examples include `CGC 9.9`, `Amazing Heroes 192`, `Incredible Hulk 340 CGC 9.8`, `Adam Hughes variant` and `Golden Age Batman`. Launch native or external keyword searches where supported.
- Launch searches for individual dealers or selected groups. Support combined external keyword searches and native searches with the criterion disclosures below. Use Google as the configurable default through a lightweight provider interface. Launch by browser navigation with no paid API, backend service or authentication requirement.
- Show native actions immediately in alphabetical dealer order. After verification settles, group rows into Matches, Potential Matches, Check Directly and No Results, alphabetically within each group. Defer regrouping while focus is inside the list. Keep detailed disclosures expandable and place the automated verification notice in the footer before the first submission. Preserve planning order, dealer IDs and the order of links within each card.
- [Compact dealer results](DECISIONS.md#094-c2-progressive-disclosure) show inventory counts or qualitative outcomes, uncertainty, partial coverage, material native-link limits, affiliate notices and destination labels when multiple links exist. Keep shared limits once per dealer and differences with each destination. Never attribute wider native price bounds to locally filtered inventory. Preserve the explicit Reece’s display rules below.
- Keep full criterion assessments, dealer cautions, price adaptations, parameter behavior and troubleshooting available through individual details and Expand all. Maintain accessible names, keyboard focus and expansion state through asynchronous regrouping. Keep touch targets separate at narrow widths.
- Place **Open Search** and an always-visible **Copy URL** action alongside each generated link, including each link within a dealer group. Copy the exact generated destination so the user can paste it into a private browser session.
- Label native dealer and external search engine actions distinctly. For each requested criterion, distinguish behaviorally validated native filtering, native filtering with incomplete validation, approximate or keyword-based filtering, and unsupported or unenforced filtering. Use dealer capability evidence and limitations to produce warnings that match the generated search. Explain external indexing and coverage limits. Failed or unavailable searches leave inventory status unknown.
- Allow a search to proceed when a meaningful search can still be generated. Explicitly identify constraints the dealer cannot enforce, unavoidable inventory restrictions, and unresolved parameter effects. Apply optional inventory restrictions only when requested or approved.
- Save searches locally. Let users add, edit, disable and remove dealers, and import and export local settings.
- Provide responsive desktop and mobile layouts and light and dark modes. Move iPhone installation to Phase 2.
- Provide accessible controls and keyboard navigation. Support Safari and Firefox and work under the GitHub Pages `/comic-finder/` subdirectory.

Phase 1 launches searches and includes the approved [verification extension](#dealer-result-verification). Listing retrieval and consolidation remain Phase 2 work. Deduplication and comprehensive market analysis belong to Phase 4.

## Dealer result verification

The [incremental beta decision](DECISIONS.md#d43--http-first-beta-release) starts with Reece’s advanced searches only. Use the same [qualified shapes](../js/reeces-scope.mjs) in browser and gateway. The second increment adds [High Grade’s evidenced filters](HTTP_BETA_READINESS.md#090-c-filtered-response-evidence) after separate activation. The third increment gates [Superworld Title Contains](HTTP_BETA_READINESS.md#091-b-superworld-filtered-evidence) on separate activation, a simple alphanumeric title and one positive integer issue. Allow unrestricted searches or raw and individual CGC, CBCS or PSA searches with optional inclusive grade bounds. Leave unsupported searches native-only. Preserve the one-request ceiling per dealer and one challenge per eligible search. The [shared Beta frontend](DECISIONS.md#dom-3-public-beta-operation) requires no tester credential. Restrict qualification at the gateway. Normal Beta verification is anonymous. Show the automated search and abuse-control notice before submission when enabled.

[Dale Roberts](HTTP_BETA_READINESS.md#092-d-dale-roberts-inventory-evidence) requires separate activation. Under [B6k](DECISIONS.md#094-b6k-primary-inventory), display “0 results” for the submitted search when a trustworthy primary stock notice matches title case-insensitively, a recognized publication year or ordered range and the exact issue. Separate grade, certification and price echoes are optional unless they contradict the request. Generic explicit emptiness requires reliable reflection of applicable criteria. Never infer absence under other filters. Ignore distinct recommendations regardless of content, count or absence. Preserve unknown coverage for conflicts, wrong identity or incomplete responses. Keep keyword limitations in expandable details and Open Search and Copy URL immediately available. Retain “Potential inventory available” for related primary inventory without a reliable matching count.

Approved behavior under [#086D](DECISIONS.md#086d-gateway-baseline). The deployed browser search remains independent. Render ordinary links immediately. Keep every selected card visible in the display order defined above, with Open and Copy available for every generated link through pending, empty, suspended and failed states. Preserve link bytes and criterion assessments internally. Apply the Reece’s display rules below to search-fidelity caveats.

Automatically verify authorized, qualified dealers asynchronously. [Subset authorization](DECISIONS.md#087b-3a-authorization-and-quotas) must retain eligible links when others are excluded. Treat exclusions as unresolved coverage. Require search-specific superset evidence whenever fidelity varies. No opt-in, toggle, new settings menu or first-use dialog. Cancel queued and outstanding work on a new search and ignore stale responses. Stop sending verification requests during suspension, avoid repeated availability polling and skip third-party security scripts when verification is known to be disabled. A gateway outage, denial, timeout or version mismatch must leave search and encrypted local Activity fully usable, with existing retention and exports unchanged.

V1 recognizes a valid dealer search response. V2 distinguishes positive results from an explicit zero tied to that search. Neither proves the dealer applied the requested filters correctly.

| Evidence for the dealer | Internal verification meaning |
| --- | --- |
| At least one positive | Exact match only for exact fidelity. Otherwise report a potential match. Retain incomplete coverage when other links remain unverified. |
| At least one generated link and every link explicitly empty | Confirmed zero only for exact scope or a proven superset on every link |
| Empty plus any unresolved link, or only some links checked | Partial or unverified, never confirmed zero |
| No links, V1 alone, unsupported, expired or failed checks | Unverified inventory |

**Reece’s result card.** Show only “0 results” as the inventory status for a confirmed zero or when every generated dealer link returns a validated, complete, explicit zero count. Apply this to raw, certified and unrestricted searches. Omit filter qualifications and details on that card while retaining native actions. Missing, excluded, failed, challenged, ambiguous and stale responses cannot supply a zero.

For otherwise eligible Reece’s searches with [USD bounds](#price-criteria), preserve the original inclusive prices in authorization, Activity, displayed criteria and native actions. Apply them locally to the [complete price-unrestricted response](HTTP_BETA_READINESS.md#094-b2-reeces-price-evidence). Report only price-qualified rows with existing matching or potential fidelity. Confirm local exclusion of every listing only with reliable coverage. A locally exhausted partial set remains uncertain without a dealer zero. Missing or conflicting price evidence leaves verification unavailable. The explicit native zero exception above still applies.

For positive raw-only requests, show “Dealer reported 1 result” or “Dealer reported N results” when counted, otherwise “Dealer reported results”. Append “Raw grade filtering not fully supported”. Keep detailed assessments available on demand. A certified listing cannot prove raw availability. Preserve existing matching and potential counts for certified and unrestricted searches.

Distinguish an explicitly disabled shell (“Verification off”) from an unavailable check and uncertain partial coverage. Automatic security checks reserve no space. Show a usable keyboard-accessible challenge whenever interaction is required.

Report verification method, search fidelity, omitted criteria, count completeness and reason separately. Show [reported listing counts](DECISIONS.md#inventory-count-presentation) when available, including incomplete counts. Combine available counts within matching and potential groups separately. Listings may overlap. Keep qualitative positive status without a count. The Reece’s display exception does not change coverage classification. Partial grade coverage and incomplete or ambiguous responses cannot prove absence. Preserve ordinary search through any [verification policy](DECISIONS.md#087b-2-verification-policy) failure.

Future [trusted sessions](GATEWAY_COORDINATION.md#trusted-sessions-and-configuration) preserve admission limits, individual search authorization, dealer quotas and suspension. Rotation must preserve active trust and rate windows. BETA and PROD verification are anonymous, with no accounts, passwords or persistent user identities. This excludes the independent local Activity password. Confirm mandatory interim privacy disclosures before public verification. See [data handling and service limits](ARCHITECTURE.md#portable-verification-gateway).

## Grading criteria

- Offer three condition choices: any condition, raw only and certified only.
- For certified searches, support a configurable company list initially including CGC, CBCS, PSA and PGX, plus Other for unlisted companies and Any company for unrestricted company selection. Any company can be combined with Certified only.
- Allow multiple grading companies with complete OR semantics. Prefer one native multi-company link, then one exact grouped link, then a complete set of native links for individually supported companies. Group separate links under one dealer and identify the company and limitations per link. When only some companies are supported, retain the most complete supported native selection and identify every omitted company. When none are supported, preserve independently supported certified-only filtering or use a meaningful broader search with disclosure and warn if raw copies may appear. Any company does not entail a limited company list. Approximate keywords cannot enforce OR. Avoid partial company subsets presented as complete.
- Offer optional certification label criteria for universal, signature or authenticated, qualified, restored and conserved labels where applicable. Scope label availability and meaning to each grading company. With Any company selected, apply a label only through applicable company-specific mappings.
- Accept raw numeric grades across the complete standard 0.5–10.0 scale, including intermediate grades, and traditional adjectival grades, including abbreviations, plus/minus grades and combined descriptions. Use the approved [25-grade scale and alias table](DECISIONS.md#approved-phase-1-foundational-contracts). Normalize equivalent decimal and recognized alias forms, reject nonmembers without rounding, and retain source-specific grades and ambiguous labels as evidence. Preserve the grade's provenance as dealer-assigned raw or third-party certified.
- Map all 25 shared numeric grades for each Phase 1 dealer wherever its native search supports them. Evaluate minimum, maximum and exact coverage for the applicable route. Include documented values even when current inventory is empty. Document genuine dealer limitations and disclose unavailable or approximate filtering on the affected searches. [Phase 1 grade coverage decision](DECISIONS.md#058b-phase-1-native-grade-coverage)
- Support ungraded, incomplete and coverless as distinct descriptors. A comic without an assigned grade has no numeric value. A descriptor may coexist with an explicitly assigned grade where applicable.
- Offer Any grade, Exact grade, Minimum grade or better, Maximum grade or lower, and an inclusive minimum–maximum range. Validate grade values against the supported scale, require the bounds appropriate to the selected mode and reject ranges where the minimum exceeds the maximum. Equal bounds are valid.
- Use inclusive overlap as the sole raw grade interval intent. A point grade has identical endpoints. Unknown endpoints and nonnumeric descriptions require established mappings before numeric translation. Disclose reviewed dealer translations that cannot enforce this intent. Phase 1 does not retrieve or post-filter listings.
- Allow grade-only searches without a title or issue. Any condition and Any grade leave the respective criteria unrestricted. Clearly identify native filters, keyword approximations and unsupported grading criteria.

Phase 1 translates criteria and launches searches. Phase 2 may normalize individual listing grades and apply application-side filtering.

## Foreign editions

- Provide one **Include foreign editions** checkbox, selected by default, for broad discovery. Phase 1 has no country, language, market, or edition-specific selection.
- Include foreign editions where supported when selected and exclude them where supported when cleared. If exclusion cannot be enforced, state that foreign editions may still appear. Explain dealer-specific coverage and approximations without implying comprehensive coverage.

## Price criteria

- Support unrestricted, minimum-only, maximum-only, and bounded price searches. Both bounds are optional and inclusive, and blank fields leave the corresponding boundary unrestricted. Equal bounds are valid.
- Each entered USD bound must be numeric, finite and at least $1.00. Preserve decimals. For lower values show “Enter a price of at least $1.00 or leave this field blank.” Reject invalid or reversed bounds before planning or verification. Historical Activity records remain readable.
- Where a dealer requires coarser price precision, round the minimum down and maximum up only for that destination. Disclose widening in dealer details. Keep original values for validation, display, Activity and inclusive local filtering wherever reliable listing evidence permits. [High Grade](HTTP_BETA_READINESS.md#094-b1-high-grade-price-bounds) is the only implementation so far. Qualify other dealers individually.
- Use USD as the sole Phase 1 search currency. Pass amounts directly to compatible price filters according to configured dealer currency. All 13 active dealers in the #050 roster use owner-designated USD as the normal US operating default. Keep documented fixed USD distinct from that assumption. Request USD via a selectable mechanism only when documented. Withhold bounds for known incompatible currency, unsupported price controls or unestablished route price basis. Absent an approved USD default or other compatibility evidence, withhold USD bounds. Label the actual reviewed asking-price or current-bid basis and disclose that shipping, tax, premiums and other separate fees may increase acquisition cost. No external-session currency detection or conversion is required.

## Offline behavior

Implement full offline support in Phase 2. The online beta requires connectivity.

Limit offline caching to application resources and the bundled dealer directory. Keep user settings in browser local storage. Identify searches requiring internet access when offline and avoid presenting any dealer inventory as current.

## Settings import and export

Export versioned JSON as `comic-finder-settings.json`. Exclude credentials, API keys and authentication tokens. Treat exported settings as personal data, keep them out of Git and preferably save them outside the repository.

Validate the JSON schema, URLs and search templates before previewing the proposed changes. Require explicit confirmation before replacing existing settings. Preserve all existing settings if validation fails or the user cancels.

## Security and privacy

Limit [private gateway failure evidence](GATEWAY_COORDINATION.md#private-verification-failures) to approved dealer and implementation identifiers, UTC time, numeric response status and size, and fixed stage, category and reason codes. Exclude criteria, URLs, client and listing data, headers, bodies, arbitrary text, errors, tokens and secrets. Never surface this record in browser data, headers, capabilities, verification replies, Activity or public diagnostics.

Treat application source, static assets and shared configuration as public. Keep credentials, personal want lists, collection data and private exports out of the repository. Store Phase 1 preferences and saved searches locally and keep user exports under user control. Review files and staged diffs before committing, even when ignore rules are in place.

Respect dealer terms of service and access restrictions. Investigate search mechanisms individually for all dealers in the [active Phase 1 scope](DECISIONS.md#active-dealer-scope) before release. Document verified, unavailable and unsupported methods, including limits. Never bypass security or anti-bot protections.

## Persistent local logging and search activity

After Batch 4 dealer implementation and before final Phase 1 integration, security, performance and release acceptance, provide persistent local technical diagnostics and search history. Support configurable diagnostic severity, viewing and filtering, export, clearing, bounded retention and capacity management, and privacy controls. A logging or storage failure must leave search usable.

Summarize title-free searches using recorded criteria. Count generated search links and recorded actions independently. Offer a dealer-name dropdown keyed by exact ID. Show readable details and optional raw JSON for unlocked records. Display used and free capacity to three decimal places. Label new diagnostics with a shared application release. Give text exports labeled record blocks and downloads generic profile names with millisecond UTC timestamps. Keep the same projection, consent and redaction rules across formats.

Search history should record timestamps, title and issue, condition, grade mode and bounds, companies, price bounds, edition preference, selected or enabled dealers, generated methods and links, criterion dispositions, planning duration and relevant validation failures. Distinguish submission, successful planning, link generation, Open Search and Copy URL events. A link action establishes only the application action. Dealer results, purchases and post-navigation success remain outside Phase 1 visibility. Preserve enough structured criteria to support a future rerun feature.

Use stable codes and component identifiers for startup and version, metadata, planning, adapters, fallbacks and limitations, URL validation, rendering, performance, settings and import/export, service workers and caches, offline behavior, storage, logging and unexpected errors. Preserve the existing diagnostic privacy boundary. Search activity may contain personal interests and requires explicit user controls.

Default browser-local history and its independent URL capture to enabled, with 90-day retention and 20 MB. Default independent persistent diagnostics to enabled at INFO, with 30-day retention and 5 MB. The existing in-memory and console threshold remains WARN. Offer longer retention, including until the capacity limit. Rotate oldest history first and diagnostics by oldest within DEBUG, INFO, WARN and ERROR in that priority order, independently enforcing age expiry. Use the approved capacity presets and validate higher capacities against the performance gates.

Support online updates with ordinary browser caching enabled. Keep the runtime directory integrity check mandatory. Preserve existing encrypted Activity records, password configuration and preferences across normal reloads, restarts and compatible application updates in the same browser profile, origin and application mount, subject to retention, storage availability and user choices. Reopen locked. Never require clearing site data for an update.

Require first-use disclosure and password setup before durable recording. Continue hybrid-encrypted writes while locked after setup. Lock the Activity workspace on request, after 15 minutes of Activity inactivity and on browser restart. Require unlock for log access, restoration and sharing. Support private-key reprotection on password change and explicit destructive reset for forgotten passwords. Store no plaintext payloads. Preserve explicit privacy choices on migration, settings import and reset. Provide JSON, CSV and text personal and redacted exports and a 256 KiB clipboard limit. [Approved logging and security design](PERSISTENT_LOGGING_DESIGN.md)

Acceptance must cover retention and capacity, event correctness, diagnostic privacy, URL sanitization, export, independent clearing, quota and database initialization failures, migrations, offline use, multiple tabs, browser restart, search overhead, physical iPhone compatibility, repeated-search memory and failure isolation. [Decision history](DECISIONS.md#persistent-logging-and-search-history)
