# Testing and release acceptance

## Foundation checks available now

- Parse the dealer JSON and confirm all 17 seed names and homepages match the source list, IDs are unique and search methods remain unverified.
- Resolve local documentation links and check representative ignored and visible paths with Git.
- Review files intended for staging for credentials, personal collection information and private exports.

## Search acceptance after implementation

| Case | Expected behavior |
| --- | --- |
| Amazing Heroes #192 | Launch an individual and a group search, with and without a variant criterion. Preserve title and issue across supported methods. |
| Incredible Hulk #340 CGC 9.8 | Compare native and external searches. Show whether each criterion is a native filter, keyword or unsupported. |
| CGC 9.9 | Accept a grade-only search and launch a supported native or external keyword search without a title or issue. |
| Adam Hughes variant and Golden Age Batman | Accept meaningful keyword searches. Reject empty or whitespace-only criteria. |

- Test titles and criteria containing spaces, apostrophes, ampersands, number signs and non-ASCII characters. Confirm the destination receives each literal value correctly and input cannot change the destination origin or add query parameters.
- Check Google as the default and exercise a configured alternative. Confirm that outbound actions are clearly labeled and combined external queries target the selected dealers.
- Test a missing native method with an available external fallback, homepage-only navigation and a dealer with no usable method. Surface unsupported criteria and distinguish homepage links from searches.
- Simulate an observable launch failure, such as a blocked new window. Report the failure and leave inventory unknown. Explain that external search coverage depends on the provider's index, including when the destination shows no matches.
- Before release, investigate the search mechanisms of all 17 seeded dealers individually. Record the date, behavior, supported criteria, verification notes and known limitations. Unsupported or unavailable mechanisms are valid documented outcomes.

## Grading acceptance after implementation

| Case | Expected behavior |
| --- | --- |
| Raw Amazing Heroes #192, VF or better | Preserve Raw only and an inclusive minimum of VF (8.0), with no maximum. |
| Incredible Hulk #340, CGC 9.8 exactly | Preserve Certified only, CGC and an exact grade of 9.8. |
| Fantastic Four #48, any certified grading company, 4.0–6.0 | Preserve Certified only and Any company. Include both endpoints of the range. |
| Amazing Spider-Man #129, raw FN through VF | Preserve Raw only and normalize FN and VF to inclusive bounds of 6.0 and 8.0. |
| Broad CGC 9.9–10.0 | Accept the inclusive range and CGC without a title or issue. |
| Invalid grade ranges | Reject reversed bounds, a missing range bound and values outside the standard scale before launching. Accept equal bounds. |
| Numeric and adjectival equivalence | Confirm that VF and 8.0 normalize identically. Exercise intermediate points, plus/minus forms and combined aliases using the canonical table. Confirm equal numeric values preserve raw versus certified provenance. |
| Ungraded, incomplete and coverless | Preserve each descriptor and leave numeric grade absent for ungraded entries. Confirm incomplete and coverless entries receive a numeric grade only when explicitly assigned. |
| Dealer without native grade filters | Label a supported grade keyword approximation as such and disclose unsupported criteria. Confirm the same handling for keyword input to a dealer's native search page. |

- Check Any condition and Any grade leave their respective dimensions unrestricted. Test Maximum grade or lower as an inclusive upper bound with no minimum.
- Test CGC, CBCS, PGX, Other and Any company. Confirm that labels follow company-specific mappings and unsupported company–label combinations do not become native filters.
- Verify the generated search action and criterion classifications using representative capability fixtures. For partially supported ranges, verify that the link carries only the supported bound and the other bound is disclosed as unsupported. Listing-level filtering belongs to later-phase testing.

## Settings and offline acceptance after implementation

- Add, edit, disable and remove dealers. Confirm the search selector reflects local changes. Save a search and verify persistence across reloads and reopening the same browser profile.
- Export settings and verify the standard filename, JSON version and absence of credentials, API keys and authentication tokens. Import into a fresh profile, inspect the proposed changes and confirm. Verify that settings and saved searches are restored.
- Try malformed JSON, unsupported schema versions, unsafe URL destinations and invalid search templates. Verify validation rejects them and existing settings remain intact. Cancel a valid preview and verify the same. Confirm that a valid preview leaves settings intact until explicit confirmation.
- After an online visit, reopen offline and verify that the interface, static assets, bundled dealer directory and locally stored settings are available. Check that network-dependent searches are identified and no dealer inventory is shown as current. Inspect the cache to confirm it contains only application resources and the bundled directory.

## Browser and deployment acceptance after implementation

- Test search and settings flows in Safari and Firefox. Check mobile and desktop layouts, keyboard navigation, visible focus and light and dark modes.
- Install from Safari on a physical iPhone and launch from the home screen.
- Serve under `/comic-finder/` and verify that assets and dealer configuration load from that prefix. Check that the manifest start URL launches the project and stays within its scope, and that the service worker controls project pages only. Repeat search launch and settings checks at the subdirectory path.
