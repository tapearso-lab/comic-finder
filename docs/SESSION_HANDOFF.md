# Session handoff

**Last updated:** December 1, 2026 (US Central)

**Current phase:** Phase 1 foundation and dealer behavioral validation

**Last completed Codex prompt:** #020 — Resolve Independent Foundation Review Findings

**Next action:** Obtain explicit authorization for the foundation milestone commit. Obtain separate authorization before pushing.

## Most recent working session

Prompts #016, #016B, #017, #017B and #018 are complete. On November 30 the product owner approved the [version 1 specification](research/DEALER_METADATA_SCHEMA.md). On December 1 the authorized migration validated and replaced the seed data with the [version 1 directory](../data/dealers.json), preserving all 17 IDs, names, homepages, flags and historical information. Three generic seed notes were replaced with scoped research summaries.

Prompt #019 performed an independent read-only review and found five items to correct. Prompt #020 narrowed ComicConnect’s positive evidence, corrected its category classification, scoped QualityComix toggle evidence and clarified lifecycle and historical documentation. Static checks passed for 17 dealer records, three schema examples, 49 candidate methods, 64 live evidence records and 364 local references. The review used existing evidence, with browser behavior and method acceptance statuses preserved except for the narrower ComicConnect capability validation.

- **R01–R02.** Independent, revision-bound method acceptance and deterministic selection by eligible coverage, native preference and configured order.
- **R03–R04.** Exact, reviewed conditional and reviewed general evidence applicability. Safe, documented native filters may run through accepted methods with explicit incomplete-validation disclosure.
- **R05.** Fixed, selectable and unknown currency modes. The three examples are designated USD. Withhold USD amounts for unknown or incompatible filters and disclose the limitation. Conversion is deferred to a future shared component.
- **R06.** Classify fixed parameters by purpose, disclose unavoidable restrictions and unresolved effects, and prevent silent optional restrictions or partial OR substitution. QualityComix pending behavior on omission remains an acceptance check.
- **R07–R08.** Strict version and shape checks, validated migrations, and one consolidated Phase 1 file without build or generation infrastructure.

## Git and uncommitted work

The checkout is on `main` at `ff39ed8` (Complete dealer technical research and validation plan), tracking the local `origin/main` reference with no reported ahead/behind divergence. Earlier commits are `0fe9ffc` (Initialize Comic Finder project foundation) and `1cf428f` (Initial commit). No changes are staged.

- Pre-existing unstaged changes covered `CHANGELOG.md`, `data/dealers.json`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/REQUIREMENTS.md`, `docs/TESTING.md`, the research README, matrix and behavioral plan, and the ComicConnect, QualityComix and Reece’s reports. They include the grading and foreign-edition research amendments and Reece’s closeout as it stood before #014.
- Prompt #013 added unstaged edits to `AGENTS.md`, `README.md` and the already modified `CHANGELOG.md`, plus two untracked continuity documents. Prompt #014 revised the previously modified research records and both untracked continuity documents. Prompt #015 updated the closeout records and added the audit. Prompts #016 and #016B updated the existing decision, requirements, architecture, testing and continuity documentation. Prompt #017 added the proposal and updated the changelog and continuity records. Prompt #017B renamed and finalized the specification and reconciled the documentation. Prompt #018 migrated the directory and reconciled documentation, including the roadmap. Prompt #019 made no changes. Prompt #020 corrected the review findings, including the roadmap’s milestone status. At handoff there are 15 modified tracked files and four untracked files, with nothing staged.
- Preserve all existing edits. Recheck Git at session start and obtain explicit authorization before committing, pushing, publishing or deploying.

## Stopping point and outstanding validation

- ComicConnect priority browser validation is complete. Grade translation remains provisional.
- QualityComix priority browser validation is complete and documented. Deferred capability checks remain in its report.
- Reece’s priority behavioral validation is complete. Fresh private replay and both inventory matches are confirmed for Action Comics #520 with company unrestricted. Grader-specific fresh replay remains unconfirmed. The grader checkbox discrepancy, inconclusive Hulk inventory result and unenforced raw-only constraint remain documented.
- The next dealer has yet to be selected.
- The **Include foreign editions** checkbox is approved and selected by default.
- No dealer adapter is implemented or fully verified by the current repository evidence.

## Immediate next actions

1. Obtain explicit authorization for the foundation milestone commit. The reviewed set contains 19 files.
2. Obtain explicit approval before pushing, then ask the product owner to select the next dealer. ComicConnect category and QualityComix pending omission remain future acceptance checks.
3. Carry forward Reece’s grader-specific fresh private-session replay check and deferred capabilities. Keep stand-alone minimum price, PSA, Other, all-certified, foreign-edition and Signature Series filtering unverified pending evidence.
4. Update the status and handoff after the next authorized working session.

## Resume in ChatGPT

Provide this file and the project status, or open the repository through an available connector. Provide the approved specification and live directory as context for the next authorized task. Preserve open decisions and pass an explicit, scoped task to Codex.

## Resume in Codex

Open the Comic Finder repository. Read the required documents, inspect current branch and diffs, and preserve existing edits. Use the approved specification and archived research for the next authorized task. The #019 review and #020 corrections are complete. Recheck the proposed milestone files before any authorized commit.

## Required reading

1. [Agent instructions](../AGENTS.md), [project status](PROJECT_STATUS.md), this handoff and the [project README](../README.md).
2. [Requirements](REQUIREMENTS.md), [architecture](ARCHITECTURE.md), [roadmap](ROADMAP.md), [decisions](DECISIONS.md), [testing](TESTING.md) and [changelog](../CHANGELOG.md).
3. [Research methodology](research/README.md), [capability matrix](research/DEALER_CAPABILITY_MATRIX.md), [behavioral test plan](research/BEHAVIORAL_TEST_PLAN.md), [Reece’s report](research/dealers/reeces-rare-comics.md) and [dealer directory](../data/dealers.json). Consult the dealer reports and saved mappings for the scope of the new task.

## Division of responsibilities

| Role | Responsibility |
| --- | --- |
| Product owner | Supplies or confirms manual evidence, selects priorities, approves requirements, architecture changes and dependencies, and authorizes repository or release actions. |
| ChatGPT | Helps review evidence and scope, surfaces open decisions and drafts the next prompt. Preserve conclusions in the repository through the approved workflow. |
| Codex | Reviews and updates the repository within approved scope, validates changes, reports limitations and keeps durable project records current. |

## Documentation gap audit

- **Reece’s evidence:** Fresh private-session replay passed for the unrestricted-grader Action Comics #520 query. Grader-specific replay and deferred filters remain unverified.
- **Research versus configuration:** The directory now records candidate methods and scoped evidence. All seed verification dates were null. Implementation remains not started, acceptance not run and readiness not ready. The three approved USD designations are recorded. Fourteen currencies remain unknown.
- **Dealer coverage:** ComicConnect translations remain provisional, and QualityComix deferred filters still need evidence. Other dealer records document discovery or access restrictions without enough behavior evidence to enable native filters. The Worldwide Comics candidate domain differs from the seeded domain.
- **Requirements and design:** Dealer-specific foreign-edition mappings, complete canonical grade and alias reference, initial company-label mappings, provider query conventions, settings schema, cache versioning, Worldwide Comics’ canonical domain, the next dealer and future backend, database, monitoring and ComicBase infrastructure remain open. Consult the [decision log](DECISIONS.md) for the approved scope and open decisions.
- **Implementation and testing:** The planned adapter, settings and offline interfaces have no application implementation, so acceptance cases provide expectations rather than pass results. Claims of a working portal, tested PWA installation or deployable dealer adapters lack supporting evidence.
