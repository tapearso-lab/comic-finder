# Dealer technical research

Discovery completed November 29, 2026 (US Central) for all 17 directory records. Start with the [capability matrix](DEALER_CAPABILITY_MATRIX.md). Each linked report identifies source URLs, observations and gaps. The six TSV files snapshot literal public form mappings, including 413 preserved QualityComix rows. They are evidence for adapter design and carry no release verification status.

## Method and evidence

1. Start with official public documentation and the directory homepage. Use ordinary unauthenticated GET requests, limited to the homepage and selected search interfaces. Stop on a 403 or challenge. No result-page pagination, API calls, authenticated searches or search submissions were performed. Some public search interfaces include results by default. The investigation extracted form metadata only.
2. Parse public HTML locally. Record declared actions, methods, named controls, selected/default values, and relevant inline submission logic. Preserve dropdown order, duplicate labels, blank values and dealer-specific grade values. HTML entities are decoded and labels use browser-style whitespace normalization.
3. Separate visible controls and published links from endpoint behavior. Cookie presence is recorded without values. No raw HTML, account data, session values or challenge material is included. Public taxonomy labels in dropdowns are recorded as shown, including publisher and creator credits.
4. For release verification, check the dealer's access terms and use a small number of ordinary manual browser searches where permitted. Record the exact request, applied filters and any limitations by method and criterion. Report blocked access without trying to bypass it.

| Status | Meaning |
| --- | --- |
| Publicly documented | The cited dealer or platform describes the feature. Platform documentation alone establishes neither dealer access nor authorization. |
| HTML confirmed | The returned form declares the control, value or action. A cookie-free request loaded the form, with search execution still untested. |
| Observed URL | A public page or source supplies the link. The meaning and stability of its query parameters remain untested. |
| Behaviorally verified | Browser testing confirmed how the search handles representative inputs. No dealer reached this status in this pass. |
| Unverified | The evidence is insufficient. A missing control in the inspected form leaves other interfaces open. |
| Unsupported | The cited interface or official documentation explicitly rules out the capability. |
| Blocked | Direct HTTP returned an access denial or a challenge. Documentation findings can still be reported separately. |

The form tables use `""` for empty values. Checkbox values describe what would be submitted if selected. Unchecked values are omitted, and named submit-button values depend on the submitter. The `default` TSV flag denotes selection in the server-rendered markup or the first single-select option when none is explicitly selected. The exact field values in these files are snapshots and may drift.

## Adapter priorities

1. **Validate the existing GET forms first.** QualityComix, ComicConnect, Reece's, Superworld and Dale Roberts are the strongest candidates for shared, parameterized forms. Worldwide Comics also exposes GET search, pending a separate decision on the domain correction and a check of its explicit grade sets. Keep grade IDs, numeric strings, condition descriptors and selector sentinels dealer-specific.
2. **Use a shared keyword pattern for simpler forms.** WTC Comics, Gray Skull Hobbies, High Grade Comics and Harley Yee expose basic keyword GET forms. Keep fixed parameters where the form supplies them. Title and issue terms are keywords until verified separately.
3. **Keep safe navigation options for unresolved access.** For blocked or app-first dealers, prefer an official homepage or a user-initiated external site-restricted search only after confirming the right domain. External search is index-dependent and provides no verified inventory filtering. An inaccessible search leaves inventory unknown.
4. **Treat programmatic access separately.** eBay documents an OAuth-based Browse API with production approval. HipComic advertises a seller API with buyer-search access unresolved. Reece's terms discuss access to user data. Shopify and WooCommerce platform documentation establishes no dealer-specific integration. Use permitted browser navigation for Phase 1.

## Manual validation still required

- Run narrow title-and-issue and grade-only searches, then repeat in a fresh session and, where appropriate, with JavaScript disabled. Verify whether visible controls survive submission and whether the destination applies them.
- Check exact grades, either bound alone, equal bounds, inclusive endpoints, raw/certified and grader combinations, and special condition values. Confirm label semantics independently for each company. Check price, publisher and pedigree controls where observed.
- Distinguish auction, fixed price, offers and sold history. Confirm pending and preorder behavior where the interface exposes it, and record unsupported or unavailable controls as explicit outcomes.
- Confirm terms and authorized access before integrating programmatic methods. Record the Worldwide Comics correction separately before updating the directory.
