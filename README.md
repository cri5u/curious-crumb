# The Curious Crumb v0.1.9

Single-user, mobile-first tasting diary. The 256 generic food names and icons are a catalogue, not recommendations. No actual personal food records are included.

## Catalogue
Prioritises everyday Dutch groceries and accessible international ingredients; stock varies by shop and season. Existing custom foods are not automatically merged with new built-in foods, even if the names match. Check actual ingredients and age-appropriate preparation independently; the catalogue is not a list of foods recommended for babies. Nutrient filters are deferred.

## Use
- Dashboard shows only **Foods discovered** (unique foods with active tasting records) and **Food adventures** (one per explicitly logged meal or ungrouped tasting). Separate occasions on the same day remain separate; no automatic date grouping. Ingredient-level exposure counts remain available in individual histories and are retained for future Passport statistics.
- Search, filter or sort foods alphabetically, by frequency, or by most/least recent recorded tasting. Untried foods appear last for recency sorts. Tap **Mark as tried** or **Tried again** for a one-tap tasting dated today.
- Tap a food name to see its history, add a past tasting with optional notes, or edit the food name/category.
- **Log an adventure** records one tasting per selected ingredient and one adventure. Quick one-tap **Mark as tried** / **Tried again** create simple single-ingredient adventures without asking for a name. All adventures have automatic ingredient-based names (abbreviated after two names); optional custom names override automatic names and clearing a custom name restores automatic naming. Shared and per-ingredient notes remain separate.
- **History** shows every adventure in the same card and editing flow. Add/remove ingredients, rename, or change dates and notes. Group at least two unlinked same-date tastings of distinct foods manually; no automatic date grouping. Split a multi-ingredient adventure into separate adventures (keeps individual notes, explicitly removes shared name/notes), or delete an adventure and all linked tastings. Individual food histories link to the same adventure. Deleting a custom food also deletes its tastings and updates affected adventures, after confirmation. Built-in foods can be renamed, not removed.
- No migration on load: older standalone tastings are displayed as one-ingredient adventures. A simple single edit keeps its original tasting ID; explicitly adding ingredients, custom naming or shared notes creates an associated meal record only as needed. Backups and storage schema stay at v2.
- Settings → Export JSON saves a private backup. Restore validates the entire file before writing. It adds missing IDs only; existing IDs, including deletion tombstones, are never overwritten. Restore an exact snapshot in a fresh browser profile/storage.
- On Android use the browser's Install app/Add to Home screen menu; on iOS use Safari Share → Add to Home Screen. First load needs connectivity. After the service worker installs, the app shell and data work offline.

## Food icons
The catalogue uses exact or visually related Unicode food emoji when available, otherwise neutral food-family icons. Custom foods suggest a symbol from known names and common aliases or their chosen category. Select Food icon in the editor to choose a picker icon, enter your own emoji or reset to Automatic. Emoji are decorative only; allergen labels are independent. Rendering varies with the device's emoji font. Optional food-level `emoji` is a validated selection preserved in JSON backups; old icon records need no field conversion.

## Allergen reminders (v0.1.1)
- Catalogue labels are based on the EU list of 14 declarable allergen categories: https://eur-lex.europa.eu/eli/reg/2011/1169/oj/eng (Annex II). Prepared foods may vary; “Check ingredients” is a prompt, not a confirmed ingredient list. No label means neither allergen-free nor safe.
- Filter by Allergens, then optionally choose a group. Add ingredient-specific labels when editing or adding a food (all 14 available, including mustard and sulphites). Catalogue labels remain as reminders even if the food name changes; use a different food entry if the ingredient changes. The EU sulphite declaration threshold is above 10 mg/kg or 10 mg/L.
- Food details show first and last recorded tastings and total records, not confirmed ingestion, tolerance, or an allergy diagnosis. Labels describe the food record, not historical ingredient-level exposure.
- Existing records retain all old IDs and fields; v0.1.5 uses schema version 2 with the same storage key. Optional food-level `allergens` is a validated array of category keys, preserved in backups. Older releases do not preserve this optional field; use the current release when restoring backups.

## Deploy (free GitHub Pages)
1. Create a **new public** repository called `curious-crumb`. Public source is required for free Pages on GitHub Free. Do not upload personal backups. Never use the Schoolbag repository.
2. Upload the contents of this package, including the `docs` directory and hidden files, to `main`.
3. In repository Settings → Pages, select **Deploy from a branch**, `main` and `/docs`, then Save.
4. Open the published HTTPS address provided by GitHub. Verify the app loads (including after a reload), then install if desired. Delete any synthetic test entries before using real data. GitHub Actions runs tests on push.

## Data and privacy
There is no authentication, server, sync, analytics, third-party runtime dependency, or Cloudflare configuration. The public website serves code and generic catalogue only; actual logs are stored in the user's browser localStorage under `curious-crumb:local:v1`. No app API or upload exists. The service worker caches only the static shell within its own path. Bump the service worker cache version on every update.
Local storage is not encrypted by the app. Anyone with access to the browser profile can access the record, and same-origin sites can technically access localStorage; GitHub Pages projects under the same username share an origin. Only use trusted code on that origin. The application is independent of Schoolbag (separate repository, namespaced key, scoped service worker); no Schoolbag resources are used. Clearing site data, private browsing, reinstalling or changing the site origin can lose access to records. Keep private backups outside GitHub. Use a single active tab; concurrent writes across tabs are not supported. The app displays storage failures instead of silently resetting the record.

## Allergen Companion

Open the Companion from the dashboard or an individual adventure ingredient. Opt in to tracking, log an exposure, optionally record amounts, and pause on a suspected reaction. New directly mapped quick logs update an active reminder, but never establish ingestion, dose or tolerance; no historical backfill. See [official sources, limitations, and safety audit](ALLERGEN-GUIDANCE.md). In-app check-ins only; no push or medical diagnosis. A paused plan suppresses reminders and takes priority over an active conflicting imported plan.

## Versioned migration contract
The version-4 JSON envelope has `format: "curious-crumb"`, `version: 4`, `records: []`, plus `exportedAt` on exports. Version-1, version-2 and version-3 backups and browser records are accepted and upgraded without guessing meal membership; the storage key stays unchanged. Older app versions cannot read v4, so use v0.1.9 or later for restoring new backups. The upgrade writes v4 on the next save; exporting also produces v4.
- Food records: stable catalogue `food:...` ID overrides or `custom:<UUID>`, kind `food`, name, category, deleted, createdAt, updatedAt.
- Taste records: UUID, kind `taste`, foodId, date (local YYYY-MM-DD), notes (optional text), deleted, createdAt, updatedAt.
- Meal records: UUID, kind `meal`, name, shared notes, date, linked `tasteIds`, deleted, timestamps. One active tasting can belong to at most one meal, with one tasting per food and matching dates. Meal membership does not duplicate records. A meal must retain at least one active ingredient; removal of the final ingredient tombstones the meal. Conflicting merges that would violate these relationships are rejected without modifying existing data.
- Allergen plans: stable `allergen-plan:<target>` ID, target, phase, start date, optional check-in interval. Allergen intake confirmations: stable `allergen-intake:<target>:<tasteId>` ID, linked ingredient, recorded date, actual amount text (may be blank), legacy explicit introduction step or new logged exposure flag; optional plan resume day. Changing the ingredient date or deleting it tombstones the confirmation. No counts are affected.
- Timestamp values are ISO UTC; historical date stays a local calendar date. Existing prototype JSON exports without notes or timestamp fields can be imported. The old prototype's raw Cloudflare sync queue is not an export and is not read automatically.
- Deletion is a tombstone; do not recycle IDs. Deleted tastings retain their ID, date and food reference for anti-resurrection protection, but the app clears their notes. Earlier exported backup files are not changed. Preserve timestamps, IDs, notes, deleted records, and catalogue IDs in future migrations. A future D1 importer should load food records before tastings using stable IDs and transactional validation, compare records and tombstones with the original export, and only then switch to an explicitly authorised remote service. No Cloudflare setup is present or needed now.

## Tests
`npm test`: model tests for stable IDs, edits, deletion, dates, backup round-trip, conflicts, malformed backups and references. No dependencies.
`npm install --no-save --package-lock=false playwright@1.58.2 && npx playwright install chromium && npm run test:browser`: Chromium integration tests with a simulated GitHub Pages subpath, mobile viewports, offline reload, persisted logging, backup restoration and no external network requests. Optional CHROMIUM_PATH points to an existing executable.
After deployment, verify real Android install, offline open and JSON backup/restore on your phone before relying on it.
