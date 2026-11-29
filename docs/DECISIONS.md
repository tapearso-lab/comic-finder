# Decisions

## Approved at initialization

- Use a mobile-first PWA with HTML, CSS and vanilla JavaScript, responsive layouts, and light and dark modes.
- Use GitHub for source control and GitHub Pages for initial static hosting. Support the project subdirectory.
- Use JSON dealer configuration and modular adapters. Seed 17 candidate homepages and defer verification of search mechanisms.
- Use browser local storage for initial preferences and saved searches. Provide settings import and export.
- Keep Phase 1 within a $0 budget with no backend, database, authentication or paid services. Phase 1 launches searches, with consolidated retrieval deferred to Phase 2.
- Treat repository content and client-side configuration as public. The project currently has no explicit open-source license.

## Approved foundation refinements

- Use Google by default through a lightweight, configurable external search provider interface. Launch searches through browser navigation. Phase 1 requires no paid APIs, external backend services or authentication.
- Investigate search methods individually for all 17 seeded dealers before release. Record unsupported or unavailable mechanisms as valid outcomes.
- Allow title-free searches when at least one meaningful criterion is supplied. Phase 1 launches searches, with comprehensive market research reserved for Phase 4.
- Distinguish native dealer searches from external search engine searches. Classify criteria as native filters, keywords or unsupported. A failed or unavailable search leaves inventory unknown.
- Require validation, preview and explicit confirmation before replacing settings. Invalid or canceled imports preserve existing settings. Use versioned JSON and the standard filename `comic-finder-settings.json`.
- Limit offline caching to application resources and the bundled dealer directory. Keep user settings in browser local storage and identify searches that require internet access when offline.

## Approved grading amendment

- Support raw and certified grading criteria, including company-specific labels, standard numeric grades and traditional aliases, inclusive grade bounds and title-free grading searches.
- Use verified dealer filter mappings for search launch. Identify keyword approximations and unsupported criteria. Phase 2 may normalize and filter retrieved listing grades.

## Open decisions

- Query conventions and any additional providers.
- Each dealer's canonical homepage, classification, specialization, supported search methods, and native filters.
- Exact settings schema and version compatibility policy.
- Cache versioning and update strategy.
- Later-phase infrastructure. Python, FastAPI, PostgreSQL and Supabase remain provisional.
- Reference for the complete canonical grade table and alias spellings, including ambiguous aliases, and the initial company-specific label mappings. Dealer grading capabilities remain pending verification.
