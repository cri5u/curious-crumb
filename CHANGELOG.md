# Changelog

User-facing releases of The Curious Crumb. Dates are Europe/Amsterdam. Versions describe app releases, not necessarily Git tags. Only shipped functionality belongs here; future work is tracked in [ROADMAP.md](ROADMAP.md) and [Issues](https://github.com/cri5u/curious-crumb/issues).

## v0.1.9 — 2026-12-31

- Compact allergen overview (Today, Coming up, Paused, Not started), one-time guidance, a single sources page, simple introduction/resume/maintenance setup and optional quantities. Ordinary new direct ingredient logs update active plans; no historical inference. A companion log creates one actual tasting, or links to an existing one.
- Retained Dutch peanut/egg example; optional Canadian three-day examples for covered common allergens, ASCIA weekly guidance and labelled FAMP-IT serving suggestions. No universal dose claims, no pressure or automatic catch-up. See [source audit](ALLERGEN-GUIDANCE.md).
- Schema v4 retains existing v1–v3 IDs, notes, explicit confirmations, reaction safeguards and backups. New logged exposure days do not certify tolerance or full reference quantities. No new infrastructure.

## v0.1.8 — 2026-12-30 — The Allergen Companion

- Optional in-app allergen check-ins, explicit actual-intake confirmations linked to individual ingredient records, optional quantities, and individually tracked tree nuts. Quick logging and the two adventure counters are unchanged.
- Source-linked Voedingscentrum three-day peanut butter and cooked hen's egg example, weekly maintenance reference, optional spaced check-ins, and reaction pause safeguards. No dosing extrapolation to other foods, automatic tolerance, catch-up dosing or claim that a weekly target was met. See [evidence audit](ALLERGEN-GUIDANCE.md).
- Schema v3 accepts v1/v2 data with unchanged key and IDs. Confirmation invalidates on ingredient date change or deletion; a conflicting imported reaction pause takes priority for safety. Backup and offline shell include the companion.
- Push delivery deferred; pure local reminder feed prepared. No new services or external data transfers.

## v0.1.7 — 2026-12-29

- Unified adventure history, details, editing and deletion for standalone tastings and multi-ingredient meals, including links from individual food histories. One-tap Mark as tried and Tried again remain unchanged. Log an adventure accepts one or more ingredients.
- Added live automatic ingredient names, abbreviated after two ingredients, with optional custom adventure names. Existing custom names stay intact; clearing a name restores automatic naming.
- Edit an existing adventure to add/remove ingredients, update dates and shared/per-food notes. Split multi-ingredient adventures or manually group unlinked tastings only when explicitly selected; no date-inferred grouping.
- Existing standalone records are rendered as one-ingredient adventures without migration. Explicit edits promoting a standalone to an associated meal retain the original tasting ID and notes if the ingredient remains selected. Storage key and version 2 format, backup/restore, allergen histories and dashboard counting remain unchanged.

## v0.1.6 — 2026-12-29

- Simplified dashboard to Foods discovered and Food adventures. Each active grouped meal or standalone tasting counts as one adventure; separate occasions on the same day are never automatically merged. Deleted records do not count.
- Ingredient exposure totals are no longer a main-dashboard counter, but all tasting data, per-food histories, allergen reminders, sorting and backup/restore remain intact. No schema or storage-key change.
- Updated the future Culinary Passport roadmap to cover detailed statistics and Curious Crumb Wrapped recaps. No new infrastructure or external services.

## v0.1.5 — 2026-12-29

- Added meal logging with searchable multi-ingredient selection, optional meal name, date, shared and individual notes, allergen-category reminders, and separate totals for unique foods, food tastings and explicitly logged meals.
- History displays meals as single grouped entries; each ingredient still appears in its individual food history. Edit dates, ingredients and notes, or ungroup a meal while retaining its tasting records. Deleting a meal deletes its linked tastings after confirmation.
- Manually group previously recorded same-date tastings of distinct foods without duplicating them or changing their original IDs. No inferred historical meal membership.
- Added five catalogue sorting options that work with existing filters: alphabetical, least/most tried, most recent and longest since last tried. Recency sorts place never-tried foods last.
- Storage schema v2 accepts v1 records and backups without changing the existing storage key, food IDs, tasting IDs or prior notes. Schema v2 backups require v0.1.5 or later. Meal relations and deletion tombstones are validated atomically, including on restore. Offline shell updated.
- Recipe implementation, nutrient filters and infrastructure remain separate future work.

## v0.1.4 — 2026-12-29

- Added 75 foods (256 total), independently curated for everyday Dutch supermarkets and accessible international aisles/shops. Expanded legumes, vegetables, grains, seafood, dairy, seeds, nut butters and pantry ingredients. Availability varies by shop and season; the catalogue is not a feeding recommendation.
- Reviewed EU allergen categories against [Regulation (EU) 1169/2011, Annex II](https://eur-lex.europa.eu/eli/reg/2011/1169/oj/eng). Explicit mappings include celeriac, mustard, nut butters, sesame oil and new seafood; variable products have targeted ingredient-check reminders, including sulphites in selected dried fruits.
- Assigned appropriate emoji or neutral food-family symbols. All 181 earlier built-in IDs, storage key, schema, user overrides and tasting/deletion records remain intact. Existing custom foods with the same name as a new entry stay separate and editable.
- Bumped the offline shell cache; no new infrastructure, personal-data transfers or nutritional filters. Nutrient tags/filters remain tracked in [#4](https://github.com/cri5u/curious-crumb/issues/4).

## v0.1.3 — 2026-12-29

- Tap outside a popup or use Escape or Close to dismiss; unsaved form edits prompt before discarding. Existing save navigation retained.
- Custom emoji input alongside automatic suggestions and picker, including common compound emoji. Preserved in local records and JSON backups; no storage version change.

## v0.1.2 — 2026-12-29

- Reviewed emoji mapping for all 181 catalogue foods, prioritizing exact Unicode symbols and conservative visual/food-family fallbacks.
- Added offline automatic icon suggestions for known names, selected category and common aliases (including some Dutch/Romanian names).
- Food icon picker for built-in/custom foods; override or reset to Automatic. Optional validated `emoji` property round-trips through JSON backups. Icons remain decorative, never determine allergen labels.
- Existing storage key and version unchanged; older records require no migration. Service worker cache updated.
- Verification: [17 model/static tests and browser suite passed](https://github.com/cri5u/curious-crumb/actions/runs/52451478804); [Pages deployment succeeded](https://github.com/cri5u/curious-crumb/actions/runs/52451586535). Browser checks cover old data, icon suggestion/override/reset, backup restore, allergen labels, offline use and narrow layouts. Rendering of newer emoji varies by device.
- Release commit: [5a8ff3c](https://github.com/cri5u/curious-crumb/commit/5a8ff3c0bf96e93f40adad8e791939d84a23791d).

## v0.1.1 — 2026-12-28

- Added local food-level allergen reminders based on the EU list of 14 declarable categories; known ingredients vs variable prepared-food “Check ingredients” prompts, individual group filter, and manually editable labels (including custom foods).
- First and last recorded tasting dates and count in food details. Labels describe records, not confirmed tolerance or exhaustive ingredient/safety checks.
- Added optional validated `allergens` field, compatible with prior v1 records and JSON exports; older app releases do not preserve new optional metadata. Existing IDs and storage key unchanged.
- Verification: [14 model/static tests and browser suite passed](https://github.com/cri5u/curious-crumb/actions/runs/52368780386); [Pages deployment succeeded](https://github.com/cri5u/curious-crumb/actions/runs/52368911432).
- Release commit: [096ebb1](https://github.com/cri5u/curious-crumb/commit/096ebb1651f09b78f22c278f808db02d45fbb123).

## v0.1 — 2026-12-28

- Initial single-user, mobile-first local tasting diary on free GitHub Pages: 181 generic food entries, search and filters, one-tap Tried/Tried again, celebration for first tasting, and custom foods.
- Food name/category edits, editable food/date/optional notes on tasting records, history and confirmed deletion; stable food and tasting IDs plus deletion tombstones.
- Private browser localStorage, versioned JSON export and validated merge/restore (existing IDs and tombstones win), storage error handling, offline app shell, manifest/home-screen install support. No authentication, sync, analytics, backend or private records in GitHub.
- CI runner pinned to Ubuntu 24.04 to support Playwright. [10 model/static tests and full browser suite passed](https://github.com/cri5u/curious-crumb/actions/runs/52278580983). Initial site was verified live. Real-device install and backup behavior should still be checked.
- Release commit: [d4dfb0f](https://github.com/cri5u/curious-crumb/commit/d4dfb0ff5bf6c0ed09d3fc5afbdbc4933c698afa); [CI compatibility fix](https://github.com/cri5u/curious-crumb/commit/7933225a0950d0db83b3004e148a671ca4e1c9dd).

## Documentation-only — 2026-12-29

Created a persistent roadmap, changelog and issue backlog. No app/runtime or storage-schema change; current app version remains v0.1.2.
