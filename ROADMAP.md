# The Curious Crumb — roadmap

**Status snapshot: 2026-12-31.** Current release: [v0.1.9](CHANGELOG.md). This is a local-first tasting diary, not a medical, nutrition or infant feeding recommendation system.

## Operating decisions

- Keep the existing simple **Tried / Tried again** workflow (quick logs remain tasting records; optional Companion confirmations are separate), quick mobile logging, offline access and private JSON backups.
- Local mode remains free, account-free, and independent for each browser/device. The public link can be shared without sharing records or using an app database. No analytics, paid services or personal records/backups in this repository.
- Preserve stable food/tasting IDs, versioned storage, dates, notes, tombstones, optional labels and icons across updates. No destructive migration; test legacy backups, offline operation and mobile layouts before releasing.
- Keep the project isolated from other systems. No Cloudflare setup or public accounts now. The project is parked for normal use until development time is available; **no deadline or new release scope is committed**.
- Source medical/nutrition/safety material before publication; distinguish recording a taste from ingestion, confirmed tolerance or readiness. Never treat unlocks, unlabelled foods or icons as proof of safety.
- GitHub Issues is the actionable backlog; this roadmap records direction and decision status; CHANGELOG records what actually shipped. Keep these aligned as work is completed, and avoid duplicate issues.

## Released (complete)

See [CHANGELOG.md](CHANGELOG.md) for precise release contents and verification:
- v0.1: local tasting diary, 181-food catalogue, quick add/repeat, custom foods, editable dates/notes, history/delete, offline shell, JSON backups/restore, mobile home-screen support, first-tasting confetti.
- v0.1.1: EU allergen-category reminders, filter/group selector, manual labels, ingredient-check warnings, first/last recorded tastings and counts.
- v0.1.2: reviewed catalogue emojis, offline name/alias/category suggestions, custom icon selector and backup compatibility.
- v0.1.3: outside-tap/Escape dismissal with unsaved-edit protection and custom emoji input.
- v0.1.4: expanded to 256 practical foods (75 additions), reviewed EU allergen mappings and icons; existing records and IDs retained. Nutrient filters remain a separate future release (#4).

- v0.1.5: explicit multi-ingredient meals, shared/individual notes, grouping existing tastings, edit/delete/ungroup, allergen reminders and catalogue sorting. Separate counts for unique foods, tastings and logged meals; historical adventures are not inferred.
- v0.1.6: two dashboard counters: unique foods and adventures. Each explicit meal or standalone tasting counts once; dates never imply grouping. Ingredient-level data preserved.
- v0.1.7: unified adventure history, editing and deletion; automatic ingredient-based names, optional custom names, consistent single/multi-ingredient experience while retaining quick logging. Existing storage schema and explicit groupings preserved.

- v0.1.8: Allergen Companion, verified peanut/egg introduction reference, explicit intake confirmations, optional quantities and maintenance reminders, individualized nuts and reaction safeguards. Versioned backups; source audit in [ALLERGEN-GUIDANCE.md](ALLERGEN-GUIDANCE.md).

- v0.1.9: streamlined Companion, one-time guidance, linked quick logs, optional source-backed introduction examples and quantities. Prefer simple by default, detail on demand.

## Agreed future direction (not started)

Suggested implementation order, subject to owner approval and available time. Individual tickets define scope/acceptance.

| Priority suggestion | Work |
| --- | --- |
| First local feature | [#1 Culinary passport, first-food stamps and milestones](https://github.com/cri5u/curious-crumb/issues/1) — build on existing celebration and adventure counting; detailed food statistics and Curious Crumb Wrapped as below; no fixed thresholds yet |
| Recipe foundation | [#2 Recipe catalogue and easy custom recipe editor](https://github.com/cri5u/curious-crumb/issues/2) — stable ingredient links, easy population; log an eaten recipe as an adventure using the recipe name, with all actually tasted ingredients selected (allow deselection), keeping ingredient histories and allergen reminders; bulk import is exploratory |
| After recipe foundation | [#3 Recipe discovery, unlocking and ingredient allergen reminders](https://github.com/cri5u/curious-crumb/issues/3) — unlock using recorded tastings; never a safety clearance |
| Content research gate | [#4 Evidence-based nutrient information and food tags](https://github.com/cri5u/curious-crumb/issues/4) — iron, vitamin C, other useful tags and filters; separate release after the v0.1.4 catalogue expansion; verify sources/thresholds/units |
| Content research gate | [#5 Evidence-based age, preparation and food safety guidance](https://github.com/cri5u/curious-crumb/issues/5) — verify preparation/readiness and local guidance before publication |
| Later design work | [#6 Original illustrated food collection](https://github.com/cri5u/curious-crumb/issues/6) — pilot before full catalogue; retain emoji fallback and optimize assets |

## Exploratory (decisions still needed)

- [#7 Food variety and tasting summaries](https://github.com/cri5u/curious-crumb/issues/7) — detailed statistics in the Culinary Passport, not a separate dashboard. See scope below.
- [#9 Local data resilience and upgrade ergonomics](https://github.com/cri5u/curious-crumb/issues/9) — consider backup reminder, persistent storage, update/recovery UX and concurrency.
- Bulk recipe input/import/export format and initial recipe collection (tracked in #2, not a separate duplicate).
- Exact passport milestone design, reward wording and illustration style (tracked in #1/#6).
- Nutrient dataset, licensing and age/food-preparation sources (tracked in #4/#5; no unsourced claims).

## Culinary Passport statistics and Curious Crumb Wrapped (future)

Track in [#1](https://github.com/cri5u/curious-crumb/issues/1) and [#7](https://github.com/cri5u/curious-crumb/issues/7), not as separate duplicate features. Keep the main dashboard limited to foods discovered and adventures.

- Passport: diversity across food groups, unique discoveries, total ingredient exposures, most/least frequently tried foods, longest since last tried, monthly discoveries, milestones and achievements.
- Curious Crumb Wrapped: playful monthly/yearly recaps of recorded adventures, discoveries and food variety, including most-revisited foods. Exact visual design, time ranges, thresholds, export/sharing and wording are undecided. Any future sharing must be opt-in and protect private records.
- Derive all statistics locally from existing active tasting records and explicit meal membership; never infer meals from date or imply tolerance, safety or adequacy. No gamified pressure to consume particular quantities or meet nutrition targets.

## Deferred infrastructure

- [#10 Optional push delivery for the Allergen Companion](https://github.com/cri5u/curious-crumb/issues/10): separate consent, permission, delivery reliability and privacy review; local pure reminder feed already exists. No push service or backend now.

[#8 Optional private cross-device and family synchronisation](https://github.com/cri5u/curious-crumb/issues/8).

Retain free local mode for everyone. Consider a separate invitation-only connected module for a limited private family audience later, with optional cross-device syncing. Public registration is not planned. A Cloudflare D1/backend is only a candidate, and retaining the GitHub Pages frontend/current address is preferred if feasible. No new cloud resources or account system until explicitly approved after security/privacy, resource, backup and migration review. The free quota is shared with other workloads, so capacity is a release gate rather than a promise.

## Release workflow

Before starting: select an issue, confirm scope and preserve current storage. Work on a test branch, run model/static and browser checks, verify old data/backup compatibility and no unintended network transfers; promote only passing candidates. Verify deployment and record changes in CHANGELOG, close completed issues. Real-device checks remain valuable because installed-app storage and emoji rendering vary by device.

This roadmap consolidates recorded product decisions and clearly marks suggested order and exploratory engineering ideas; it is not an exhaustive transcript or a committed schedule.
