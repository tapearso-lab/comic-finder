# Architecture

## Approved Phase 1 architecture

Comic Finder will be a mobile-first Progressive Web App using HTML, CSS and vanilla JavaScript, with light and dark modes. GitHub will host the source and GitHub Pages will provide initial static hosting under `/comic-finder/`. The initial budget is $0. Phase 1 uses browser local storage for preferences and saved searches and has no backend, database, authentication or paid services. Keep dependencies to a minimum and obtain approval before introducing any.

The app will launch searches using verified native dealer links or external search queries and will keep dealer-specific behavior in modular adapters. Use project-relative resource and navigation paths so the app can run from the GitHub Pages project subdirectory.

## Proposed module boundaries

- The interface gathers criteria, selects dealers and explains how each search uses the criteria.
- A search coordinator delegates URL generation to adapters and assembles combined external queries for selected dealers. A lightweight provider interface converts a query and optional site restrictions into a navigation URL. Google is the default. Providers are configurable, and searches use browser navigation without paid APIs, external backend services or authentication.
- Dealer adapters interpret verified capabilities and construct search links. Shared configuration lives in [dealers.json](../data/dealers.json).
- A storage module manages saved searches, preferences and local dealer edits, with versioned JSON export and a validate, preview and confirm flow before replacing settings.
- An app manifest and any service worker should use project-relative URLs and project-scoped paths for installation and launch. Offline caching is limited to application resources and the bundled dealer directory. Settings stay in local storage. Identify searches requiring internet access when offline.

## Proposed grading representation

Normalize search criteria before passing them to adapters. Keep condition, certification company and company-specific label separate from the grade mode and its numeric value or bounds. Use a shared table of standard numeric grade points and traditional aliases so equivalent inputs produce the same canonical number. Combined adjectival aliases that identify one grade resolve to one number. An explicit range retains both bounds. Keep ungraded, incomplete and coverless as separate descriptors, with a missing numeric grade represented as absent. Keep dealer-assigned raw and third-party certified grades distinct even when their numeric values match.

## Dealer directory

Each entry has a stable `id`, `displayName`, `homepageUrl`, `category`, `enabled`, `nativeSearchUrlTemplate`, `externalSearchFallback`, `searchMethod`, `supportedSearchCapabilities`, `integrationStatus`, `lastVerifiedDate`, `specialization` and `notes`. Unknown values are null or explicitly marked unknown. Use an ISO calendar date for `lastVerifiedDate` once a verification has occurred. The enabled flag expresses directory inclusion, independently of verification status.

## Proposed dealer adapter contract

Use a shared URL-template adapter for ordinary native searches. Add a custom adapter through a registry only when a verified dealer mechanism requires behavior the shared adapter cannot express. The coordinator uses the same contract for each adapter.

| Method | Inputs and behavior |
| --- | --- |
| Native URL template | Substitute documented, allowlisted placeholders. Declare supported criteria and whether each is a native filter or a keyword. |
| External site-restricted search | Pass keywords and the configured dealer site restriction to the selected provider. Report unsupported criteria and explain indexing limits. |
| Homepage-only navigation | Offer the approved homepage with a label that identifies it as navigation when search is unavailable. |
| Custom adapter | Use the same inputs and output as the shared adapter for any future verified mechanism that requires custom logic. |

Return a destination URL, method label and per-criterion classification, or a reason the action is unavailable. Encode substituted values for their URL component, preserve the configured origin and validate the final destination. Allow only approved HTTP or HTTPS destinations and prefer HTTPS. Document the fallback order per dealer. Use the external site-restricted search when configured and available, then offer homepage navigation if approved. Surface unavailable methods and unsupported criteria.

Track verification status, date, notes and known limitations for each method as the configuration evolves. A method is verified once its destination and expected behavior are manually checked in a browser with representative criteria, including whether each claimed native filter or keyword is applied. Record the observations and date. An external query check establishes query behavior and its site restriction, while index coverage and inventory remain unknown. Record unsupported or unavailable methods as completed investigation outcomes. The seed directory remains unverified.

### Grading capabilities

Record capabilities per dealer and search method for raw versus certified condition, grading company, company-specific certification labels, numeric grades, traditional descriptions, exact grades, minimum grades, maximum grades, inclusive ranges and grade-related keyword searches. Record the supported values, verified parameter or keyword mappings, and any restrictions by condition, company or label. Keep unknown capabilities distinct from those confirmed unsupported.

Translate canonical criteria using verified dealer-specific mappings. A native filter must preserve the requested meaning, including exactness or inclusive bounds. Report any partial support explicitly. For example, applying a supported minimum with no supported maximum leaves the maximum unsupported. Label grade terms in a free-text query as keyword approximations, including when submitted to a dealer's native search page. Never label keyword matching as a verified grade filter. If no suitable filter or keyword translation exists, report the criterion as unsupported. These capabilities govern search launch in Phase 1. Listing-level normalization and filtering may be added in Phase 2.

## Future architecture

Python, FastAPI, PostgreSQL and Supabase are provisional options for later phases. Integration methods and hosting choices require separate decisions.
