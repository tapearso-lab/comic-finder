# Comic Finder

Comic Finder is a planned personal, mobile-first comic book search and market research app. It targets iPhone first, with secondary support for Mac and Windows. Phase 1 will launch searches across selected dealers and marketplaces from one interface. Consolidated inventory is scheduled for Phase 2.

This repository currently contains project documentation and a version 1 [dealer directory](data/dealers.json) for 13 active dealers. All 13 have completed priority behavioral research (100%). Four original candidates are archived or deferred, so all 17 have a recorded research or scope disposition. Search methods remain candidates pending implementation and acceptance.

## Project documentation

- [Project status](docs/PROJECT_STATUS.md) summarizes the approved scope, research progress and implementation readiness.
- [Session handoff](docs/SESSION_HANDOFF.md) records the current stopping point and next actions.

- [Requirements](docs/REQUIREMENTS.md) defines Phase 1 functionality and security requirements.
- [Architecture](docs/ARCHITECTURE.md) describes the approved stack and proposed module boundaries.
- [Roadmap](docs/ROADMAP.md) describes all five phases.
- [Decisions](docs/DECISIONS.md) records approved choices and open questions.
- [Testing](docs/TESTING.md) lists acceptance cases and release checks.
- [Changelog](CHANGELOG.md) records project changes.
- [Agent instructions](AGENTS.md) defines ongoing development standards.

## Repository privacy and licensing

Review every file and staged diff before committing. Ignore rules help prevent accidental staging, but they do not protect previously tracked files or guarantee that sensitive data is excluded. Keep credentials, personal collection information, want lists and local settings exports outside the repository. Settings exports use `comic-finder-settings.json` and are personal data. If private files must be held in the checkout, keep them under the ignored root directory `private-data/`. Example environment files may contain placeholders only. The project has no explicit open-source license.

[Phase 1 implementation readiness assessment](docs/IMPLEMENTATION_READINESS.md) · [Proposed owner decision register](docs/IMPLEMENTATION_DECISIONS.md)

The [owner-approved implementation order](docs/DECISIONS.md#approved-dealer-implementation-sequence) starts with Reece’s Rare Comics.

The [four foundational contracts](docs/DECISIONS.md#approved-phase-1-foundational-contracts) are approved. The next separately authorized task is the Reece’s-first application slice.
