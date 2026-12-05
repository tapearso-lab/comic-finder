# Requirements

## Approved Phase 1 requirements

- Support title and issue search plus publisher, year, variant, format, grading company, grade and price criteria. Allow grade-only and other title-free searches when at least one meaningful criterion is supplied. Examples include `CGC 9.9`, `Amazing Heroes 192`, `Incredible Hulk 340 CGC 9.8`, `Adam Hughes variant` and `Golden Age Batman`. Launch native or external keyword searches where supported.
- Launch searches for individual dealers or selected groups. Support combined external keyword searches and native searches with the criterion disclosures below. Use Google as the configurable default through a lightweight provider interface. Launch by browser navigation with no paid API, backend service or authentication requirement.
- Place a **Copy URL** button alongside each generated dealer search link. Copy the exact generated destination so the user can paste it into a private browser session.
- Label native dealer and external search engine actions distinctly. For each requested criterion, distinguish behaviorally validated native filtering, native filtering with incomplete validation, approximate or keyword-based filtering, and unsupported or unenforced filtering. Use dealer capability evidence and limitations to produce warnings that match the generated search. Explain external indexing and coverage limits. Failed or unavailable searches leave inventory status unknown.
- Allow a search to proceed when a meaningful search can still be generated. Explicitly identify constraints the dealer cannot enforce, unavoidable inventory restrictions, and unresolved parameter effects. Apply optional inventory restrictions only when requested or approved.
- Save searches locally. Let users add, edit, disable and remove dealers, and import and export local settings.
- Provide an installable iPhone home screen app, responsive desktop and mobile layouts, and light and dark modes.
- Provide accessible controls and keyboard navigation. Support Safari and Firefox and work under the GitHub Pages `/comic-finder/` subdirectory.

Phase 1 launches searches. Retrieval, consolidation and inventory verification belong to Phase 2. Deduplication and comprehensive market analysis belong to Phase 4.

## Grading criteria

- Offer three condition choices: any condition, raw only and certified only.
- For certified searches, support a configurable company list initially including CGC, CBCS and PGX, plus Other for unlisted companies and Any company for unrestricted company selection. Any company can be combined with Certified only.
- Allow one or more grading companies to be selected with OR semantics. If the dealer cannot enforce the multiple-company selection, disclose that limitation. Preserve the requested OR semantics and avoid silently substituting AND or unrestricted selection.
- Offer optional certification label criteria for universal, signature or authenticated, qualified, restored and conserved labels where applicable. Scope label availability and meaning to each grading company. With Any company selected, apply a label only through applicable company-specific mappings.
- Accept raw numeric grades across the complete standard 0.5–10.0 scale, including intermediate grades, and traditional adjectival grades, including abbreviations, plus/minus grades and combined descriptions. Maintain a canonical numeric representation with traditional aliases. Preserve the grade's provenance as dealer-assigned raw or third-party certified.
- Support ungraded, incomplete and coverless as distinct descriptors. A comic without an assigned grade has no numeric value. A descriptor may coexist with an explicitly assigned grade where applicable.
- Offer Any grade, Exact grade, Minimum grade or better, Maximum grade or lower, and an inclusive minimum–maximum range. Validate grade values against the supported scale, require the bounds appropriate to the selected mode and reject ranges where the minimum exceeds the maximum. Equal bounds are valid.
- Allow grade-only searches without a title or issue. Any condition and Any grade leave the respective criteria unrestricted. Clearly identify native filters, keyword approximations and unsupported grading criteria.

Phase 1 translates criteria and launches searches. Phase 2 may normalize individual listing grades and apply application-side filtering.

## Foreign editions

- Provide one **Include foreign editions** checkbox, selected by default, for broad discovery. Phase 1 has no country, language, market, or edition-specific selection.
- Include foreign editions where supported when selected and exclude them where supported when cleared. If exclusion cannot be enforced, state that foreign editions may still appear. Explain dealer-specific coverage and approximations without implying comprehensive coverage.

## Price criteria

- Support unrestricted, minimum-only, maximum-only, and bounded price searches. Both bounds are optional and inclusive, and blank fields leave the corresponding boundary unrestricted. Equal bounds are valid.
- Accept only valid, numeric, finite, nonnegative values. If input is invalid or the minimum exceeds the maximum, display a validation message and prevent search generation.
- Use USD as the sole Phase 1 search currency. Pass amounts directly to compatible price filters according to configured dealer currency. For selectable currency, request USD only through a documented mechanism. If currency is incompatible or unknown, disclose the unenforced price constraint and proceed when another meaningful criterion can be applied. Conversion is deferred.

## Offline behavior

Limit offline caching to application resources and the bundled dealer directory. Keep user settings in browser local storage. Identify searches requiring internet access when offline and avoid presenting any dealer inventory as current.

## Settings import and export

Export versioned JSON as `comic-finder-settings.json`. Exclude credentials, API keys and authentication tokens. Treat exported settings as personal data, keep them out of Git and preferably save them outside the repository.

Validate the JSON schema, URLs and search templates before previewing the proposed changes. Require explicit confirmation before replacing existing settings. Preserve all existing settings if validation fails or the user cancels.

## Security and privacy

Treat application source, static assets and shared configuration as public. Keep credentials, personal want lists, collection data and private exports out of the repository. Store Phase 1 preferences and saved searches locally and keep user exports under user control. Review files and staged diffs before committing, even when ignore rules are in place.

Respect dealer terms of service and access restrictions. Investigate search mechanisms individually for all dealers in the [active Phase 1 scope](DECISIONS.md#active-dealer-scope) before release. Document verified, unavailable and unsupported methods, including limits. Never bypass security or anti-bot protections.
