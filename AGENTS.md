# Instructions for coding agents

- Start with these instructions, the [context index](docs/CONTEXT.md), the current milestone in [project status](docs/PROJECT_STATUS.md) and the active [handoff](docs/SESSION_HANDOFF.md). Identify initial domains in the assignment and follow the index matrix for relevant sections before editing. All applicable obligations remain binding regardless of reading scope.
- Before editing each path, read applicable AGENTS.md files from the repository root through its parent directory, even when starting elsewhere. Combine scopes across changes. [Component routes](docs/CONTEXT.md#reading-and-updating-matrix) link local guidance. Child instructions supplement all project obligations.
- Expand through dependencies, security and privacy boundaries, compatibility, migrations, conflicting guidance, ambiguity and relevant historical defects. Resolve material uncertainty before proceeding. Follow [DOC1–DOC12](docs/DECISIONS.md#documentation-governance), including consequential references and generated records. Report significant reading, expansion reasons and changed documents in the completion report.
- Consolidate documentation at meaningful milestones. Update project status for material changes and the handoff at session close when progress, blockers or next actions change. Record incomplete work and unresolved decisions explicitly.
- Preserve detailed requirements, design decisions and evidence in their authoritative documents. Keep durable project knowledge in the repository and never rely exclusively on conversation history.
- Record manual browser validation evidence before moving to another dealer. Mark tasks complete only when supporting evidence is recorded.
- Follow the approved architecture. Keep implementations simple and modular. Follow the [dependency policy](docs/ARCHITECTURE.md#approved-dependency-policy). Obtain approval before adding runtime dependencies, adopting paid services or changing architectural direction. Implement only the approved phase and scope.
- Design mobile-first and maintain accessibility, including keyboard navigation and visible focus. Keep dealer-specific logic separate from application logic.
- Treat all client-side code and configuration as public. Never expose API keys, passwords or other credentials. Never store personal want lists, collection information or private settings exports in the public repository.
- Respect dealer terms of service and access restrictions. Never bypass website security or anti-bot protections. Treat failed searches as unknown inventory coverage. Distinguish verified facts from assumptions.
- Update relevant documentation when approved functionality changes. Perform appropriate tests after changes.
- Obtain explicit user authorization before committing, pushing, publishing or deploying.
- Report changed files, tests performed, limitations and recommended next steps after every implementation task.

## Regression workflow

Apply the [risk-based policy](docs/DECISIONS.md#project-wide-engineering-and-regression-policy). Favor incremental delivery and observation using existing controls. Minimize tokens and purchased credits. Reuse valid evidence, avoid duplicate regression and independent audits, and defer nonblocking improvements and edge cases. After two unsuccessful corrective attempts, reassess the cause and approach before proceeding. Honor earlier stop conditions and retry limits.

Follow the permanent [owner-approved T1–T33 policies](docs/DECISIONS.md#project-wide-engineering-and-regression-policy) and [testing procedure](docs/TESTING.md#engineering-policy) across the entire project.

- Identify affected [targets and levels](docs/TESTING.md#execution-matrix) per assignment. Apply T12–T33, including evidence reuse limits, local full-run justification, hosted acceptance and separate live authorization.
- T24–T27. Require [hosted startup readiness](docs/TESTING.md#087c-test-1-hosted-browser-startup), retain each attempt and report recovery. Retry only one recognized pre-execution startup failure per mount. Fail on exhaustion and never replay failed application tests.
- T1–T11. Apply the [engineering policy](docs/TESTING.md#engineering-policy). Test every new behavior alongside implementation, reproduce defects with failing tests first and retain them. Cover rejection, malformed input, invalid state, numerical limits and races. Never weaken, bypass or silently skip assertions to pass. Obtain explicit owner approval for any automation exception. Report new and modified tests, defect coverage, results, regression integration and remaining gaps.

Use [local and CI orchestration](docs/TESTING.md#084e-local-and-ci-orchestration). Choose focused tests during implementation and remediation. Inspect `python3 tests/run_regression.py --plan` for inferred scope, with `--base` for branch work. Empty or unknown changes widen to full. Preserve comprehensive hosted regression at acceptance milestones. Avoid repeating unaffected comprehensive suites unless governance or a specific documented risk requires it. Never push to obtain CI without authorization.

The owner permanently reactivated [hosted Regression](docs/TESTING.md#084i-hosted-regression-closeout). Use focused local checks during development and [verify hosted results](docs/TESTING.md#084f-github-desktop-verification) for authorized changes. Reuse passing evidence for the same revision and scope. Preserve the first failure before investigation.

Use `python3 tests/run_regression.py full --verbose` for full local integration and acceptance. For an authorized release round on comparable local hardware add `--reliability` to include the standard pair once and all eight unchanged CDP cells. Never schedule pressure testing in CI. Preserve raw logs, exit codes and the [bounded protocol](docs/PERFORMANCE.md#disposition-and-bounded-release-gate). Keep all applicable privacy, security, performance, platform and owner checks. Verify changes to test tooling with [selection](tests/test_selection.py) and [offline orchestration](tests/test_automation.py) checks.

## Documentation ownership

| Source | Owns |
| --- | --- |
| [Dealer directory](data/dealers.json) | Machine-readable dealer capabilities and configuration. |
| [Individual dealer reports](docs/research/README.md) | Detailed research and behavioral evidence. |
| [Dealer capability matrix](docs/research/DEALER_CAPABILITY_MATRIX.md) | Cross-dealer comparison, eventually generated from metadata. |
| JavaScript adapters | Dealer-specific search algorithms when implemented. |
| [Requirements](docs/REQUIREMENTS.md) | Approved functional requirements. |
| [Architecture](docs/ARCHITECTURE.md) | Technical architecture. |
| [Decisions](docs/DECISIONS.md) | Decision history. |
| [Testing](docs/TESTING.md) | Testing and acceptance criteria. |
| [Performance](docs/PERFORMANCE.md) | Performance baseline, workload and checkpoint methodology. |
| [Project status](docs/PROJECT_STATUS.md) | Current progress and blockers in the current milestone. |
| [Session handoff](docs/SESSION_HANDOFF.md) | Checkout, stopping point and next action. |
| AGENTS.md | Development governance. |

Link to authoritative sources and avoid maintaining duplicate authoritative records. Keep the capability matrix consistent with the dealer directory and detailed evidence until automated generation is implemented.

## Repository privacy and portability

- Keep personal filesystem paths out of committed files. Prefer repository-relative links and paths. In scripts and tests, resolve paths from the repository or script location, and use the platform's temporary-directory API for scratch files.
- Keep personal usernames, home-directory names, hostnames, and email addresses out of repository content unless explicitly authorized. Use generic placeholders in examples. Preserve documented public dealer contacts and legitimate third-party attribution.
- Keep generated documentation and benchmark reports free of machine-specific personal information. Review new and modified files for inadvertent personal information, including encoded paths, before completing work. Run the privacy and portability checks in the [repository validation workflow](docs/TESTING.md#local-regression-workflow).

## Search disclosure boundary

Keep research narratives, test IDs, replay history, dates and evidence references in the internal evidence channel. Adapters classify requested criteria and supply operational disclosure codes. Render Dealer notes only through the reviewed shared disclosure catalog. Keep criterion and unavailable-search messages explicitly user-facing. Never render raw metadata notes, evidence findings or mixed-purpose adapter strings. Add an isolation regression using synthetic internal evidence when extending this contract. [Architecture](docs/ARCHITECTURE.md#operational-disclosures-and-research-evidence)

## Dealer implementation definition of done

Review dealer evidence before editing adapters. Add deterministic fixtures and link them to research through the [traceability workflow](docs/REGRESSION_TRACEABILITY.md). Reuse shared assertions and run the [local suite](docs/TESTING.md#local-regression-workflow) at both deployment paths. Automated tests must never open dealer destinations.

Use the [central logger](docs/ARCHITECTURE.md#runtime-diagnostics) at meaningful diagnostic boundaries. Keep diagnostic facts, operational disclosure codes, criterion assessments and historical evidence separate. Record mappings, limitations and supported scope. A generated URL alone is insufficient for implementation completion.

Justify owner checks with live, physical-device or materially changed behavior. Reuse accepted shared behavior and equivalent research. Reconcile new evidence, qualifications and exceptions, preserve prior observations, and update traceability, project status and handoff before closing acceptance.

Before implementing a native grade filter, inventory the minimum and maximum selectors or their equivalent facet controls separately. Record route, form, exact labels and submitted values, defaults, disabled options and whether the capture is complete for the observed interface. Distinguish behaviorally verified values, documented values with incomplete verification, confirmed unsupported values and unknown values. Preserve nonnumeric options as research evidence. Use scoped behavior checks and deterministic mapping tests rather than requiring a positive inventory example for every documented option. [Vocabulary backlog](docs/REGRESSION_TRACEABILITY.md#native-grade-vocabulary-backlog)

Apply the [Phase 1 native grade coverage decision](docs/DECISIONS.md#058b-phase-1-native-grade-coverage) to each new dealer implementation. Cover all 25 shared grades wherever native support permits. Document and disclose genuine limits and any unresolved vocabulary gaps. Use only documented values. Treat empty inventory independently of native support and add automated URL-generation assertions for every supported mapping in each applicable mode.

## Performance checkpoints

Measure at the current baseline, completion of Batches 2, 3 and 4, Phase 1 release readiness, and after material architecture changes. Use the [performance procedure](docs/PERFORMANCE.md#scope-and-reproduction), record comparable conditions and treat timing deviations as investigation warnings. Keep production behavior and dealer access separate from the benchmark, and run the full applicable functional suite before acceptance. Preserve physical iPhone performance verification for release.

## Versioned application assets

After changing runtime modules, CSS, the icon or generated metadata, run `node tools/version-assets.mjs` after any directory generation and before browser checks. Keep the generated import map and URL changes in `index.html` with their source changes. Verify with `node tools/version-assets.mjs --check`. For changes to caching, deployment paths or vault compatibility, use the [focused upgrade test](docs/TESTING.md#085a-cache-and-persistence) with disposable profiles. Never clear user storage to resolve HTTP cache problems.

## Generated runtime dealer directory

Update authoritative metadata, adapter behavior, evidence and limitations first. Run `node tools/generate-runtime-directory.mjs` to generate the directory and update the integrity pin in `index.html`. Never edit either generated value by hand. Run `node tools/generate-runtime-directory.mjs --check`, authoritative validation, planner parity and the full applicable suite at both paths. Report startup payload impact. After scoped owner acceptance, regenerate and revalidate again if authoritative metadata changed. Commit authoritative, generated and shell pin changes together only with owner authorization. Apply this sequence starting with Worldwide Comics. [Runtime contract and release checks](docs/RUNTIME_METADATA_PROJECTION_DESIGN.md#implemented-runtime-contract)
