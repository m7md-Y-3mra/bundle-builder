# Feature Specification: Data & State (Phase 001)

**Feature Branch**: `002-data-state`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "make a spec for 001 data & state on /doc/phases.md" → Phase 001 · Data & state
(`002-data-state`): catalog data + schema, quantity state, derived values (selectors), save/load logic, app
shell with loading/error states. Requirements: R3, R10–R12, R18, R23–R24. Decisions: D-01–D-05, D-08, D-09,
D-12, D-13, D-16.

> **Scope note.** This phase builds the data and the rules behind the bundle builder, with no styled UI.
> Its "users" are the shopper (whose choices these rules model), the developer who builds the UI on top of
> them in Phases 002–004, and the reviewer who checks the numbers. The stack and the data shape were fixed
> by earlier decisions (D-12 state, D-13 data source, D-16 money rules); this spec refers to them by ID
> instead of re-deciding them. Where a value comes from the design, it is taken from
> `docs/reference/index.html`, except where a decision overrides it (D-01, D-02).

## Clarifications

### Session 2026-12-06

- Q: Floodlight v2 and Battery Cam Pro show no pressed chip in the desktop frame; which variant is active on
  first load? → A: None (D-19). The active variant per product is a variant id or none; the seed sets it only
  where the design shows a pressed chip (Cam v4 and Pan v3 = White). With none active: the card quantity is
  0, decrease is disabled, and increase makes the **first variant in catalog order** active and adds 1 (no
  hard-coded color). The increase control's accessible name says what it adds (e.g. "Add Wyze Cam
  Floodlight v2, White"). Test: "R11: + with no active chip selects the first variant and adds 1".
- Q: On load, how is a catalog line or product that the saved data does not mention treated? → A: As 0 /
  none (D-20, extends D-09). Save stores only lines with quantity > 0 and active variants that are set. On
  load a missing line = 0, a missing active variant = none, and locked products always take their seed
  quantity. Unknown ids or schema-invalid data still fall back to the whole seed. Tests: "R22: a seed line
  reduced to 0 and saved stays 0 after reload" and "R22: a product added to the catalog after saving loads
  as 0 and the saved lines are kept".
- Q: Should products without `maxQuantity` have a general cap per line? → A: Yes, 10 (D-21). The catalog
  setting `maxQuantityPerLine` = 10; a product's `maxQuantity` lowers it (effective cap = the smaller of the
  two; plan = 1). Increase is not possible at the cap (the UI uses the design's disabled stepper state).
  Saved quantities above the cap are **clamped** to the cap on load, not a seed fallback; the whole-seed
  fallback stays only for unknown ids or schema-invalid data (D-09). Tests: "+ is disabled at the line cap"
  and "R22: a saved qty above the cap loads clamped to the cap".
- Q (planning): Saved units for a product but no active variant (only hand-edited storage) — none or a
  variant? → A: The first variant in catalog order with quantity > 0 becomes active; none only when the
  product total is 0 (D-20 amended). Test: "R22: saved units without an active variant load with the first line that has units as active".
- Q (planning): Third context for the static catalog? → A: Yes, `CatalogContext` + `useCatalog()` (D-22).
- Q (planning): Carry the review panel's purple "Unlimited" in data? → A: Yes, optional `titleAccent`, which
  must end the title (validated); Cam Unlimited has `titleAccent: "Unlimited"`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - First load reproduces the design's bundle (Priority: P1)

On first load (nothing saved), the bundle already contains what the design shows: Wyze Cam v4 White × 1,
Wyze Cam Pan v3 White × 2, Cam Unlimited × 1, Wyze Sense Motion Sensor × 2, Wyze Sense Hub × 1 (required) and
Wyze MicroSD Card (256GB) × 2, plus free Fast Shipping. Every number the review panel will show is derived
from this seed: per-step counts, review lines, total, pre-discount total, savings and financing.

**Why this priority**: R24 says the first load must look like the design, and every later UI phase renders
these values. If the seed or a calculation is wrong, every screen is wrong.

**Independent Test**: Build the initial state from the catalog with no saved data and compute the derived
values; compare them with the table in SC-001. No UI is needed.

**Acceptance Scenarios**:

1. **Given** the catalog and no saved data, **When** the initial state is built, **Then** step 1 (Cameras)
   reports "2 selected", step 2 (Plan) 1, step 3 (Sensors) 2 and step 4 (Accessories) 1.
2. **Given** the same state, **When** totals are computed, **Then** total = $209.87, pre-discount total =
   $260.79, savings = $50.92 and financing = $16.66 per month (D-01, D-02, D-16).
3. **Given** the same state, **When** review lines are computed, **Then** there is exactly one line per
   product in the seed (6 lines), grouped as Cameras (Cam v4, Pan v3), Sensors (Motion Sensor, Sense Hub),
   Accessories (MicroSD Card) and Plan (Cam Unlimited), and no line name carries a color in brackets.
4. **Given** the same state, **When** each card's selected state is computed, **Then** Wyze Cam v4,
   Wyze Cam Pan v3, Cam Unlimited, Motion Sensor, Sense Hub and MicroSD Card are selected, and Floodlight v2,
   Duo Cam Doorbell and Battery Cam Pro are not.

---

### User Story 2 - Each color variant keeps its own quantity (Priority: P1)

A shopper adds 2 Black Wyze Cam v4, then picks White. The stepper now shows White's quantity (0), the
2 Black stay in the bundle, the card stays selected, and the review panel keeps a "Wyze Cam v4 (Black)" line.
Adding 1 White then gives two lines for the product, each named with its color.

**Why this priority**: The brief calls the variant selector "the most important behavior" (R10–R12). It must
be right in the state model before any UI is built on it.

**Independent Test**: Apply the actions to the state and check the selectors (phases.md "Done when" #2).

**Acceptance Scenarios**:

1. **Given** Wyze Cam v4 with Black active at quantity 0, **When** the shopper increases twice and then
   selects White, **Then** the active variant's quantity is 0 (White), Black's quantity is still 2, and the
   card is still selected (D-05).
2. **Given** that state, **When** review lines are computed, **Then** a Wyze Cam v4 Black line with
   quantity 2 exists. If White is also > 0, the product has two lines, named "Wyze Cam v4 (Black)" and
   "Wyze Cam v4 (White)" (D-08).
3. **Given** any state, **When** the active variant of a product changes, **Then** no quantity of any line
   changes (R11, R12).
4. **Given** a product with two variant lines, **When** one line's quantity is changed by naming its product
   and variant directly (as the review panel will do, R19), **Then** only that line changes, whatever variant
   is active on the card.
5. **Given** the step "N selected" count, **When** two variants of one product are > 0, **Then** the product
   is counted once (R3).
6. **Given** Floodlight v2 with no active variant (seed, D-19), **When** the card quantity is read, **Then**
   it is 0. **When** the card's increase is applied, **Then** the first variant in catalog order (White)
   becomes active and its quantity becomes 1; no other line changes.

---

### User Story 3 - Product rules hold: locked hub, single plan, no negatives (Priority: P1)

The Sense Hub is required: its quantity stays 1 and cannot be changed. The Cam Unlimited plan can be 0 or 1,
never more. No quantity can drop below 0.

**Why this priority**: phases.md "Done when" #3. Without these rules a shopper could remove a required item
or buy a subscription twice.

**Independent Test**: Apply increase/decrease actions to the hub, the plan and a product at 0, and check the
resulting quantities.

**Acceptance Scenarios**:

1. **Given** the Sense Hub at 1, **When** an increase or decrease is applied to it, **Then** it stays 1.
2. **Given** the plan at 1, **When** an increase is applied, **Then** it stays 1. **When** a decrease is
   applied, **Then** it becomes 0; a further increase brings it back to 1.
3. **Given** any line at 0, **When** a decrease is applied, **Then** it stays 0.
4. **Given** a Wyze Cam v4 line at 10 (the line cap, D-21), **When** an increase is applied, **Then** it
   stays 10, and the selectors report that increase is not possible for that line.
5. **Given** the rules above, **Then** they come from data (`locked`, `maxQuantity`, `maxQuantityPerLine`;
   D-03, D-21), not from checks on a specific product id (Constitution II).

---

### User Story 4 - Saved bundle is restored, broken data falls back to the seed (Priority: P2)

When the shopper saves, the per-variant quantities and each card's active variant are written to the
browser's storage under a versioned key. On a later load, a valid saved bundle replaces the seed exactly;
anything missing or invalid falls back to the seed without an error.

**Why this priority**: The save/load logic is needed by Phase 004 (R21, R22). This phase delivers and tests
the logic only; the "Save my system for later" link and reading storage on app start belong to Phase 004.

**Independent Test**: Save a modified state, load it, and compare; then load each kind of broken data and
check the result equals the seed (phases.md "Done when" #4).

**Acceptance Scenarios**:

1. **Given** a modified state (e.g. Cam v4 Black × 2, White active), **When** it is saved and then loaded
   against the same catalog, **Then** the restored quantities and active variants equal the saved ones.
2. **Given** no saved data, **When** loading, **Then** the result is the seed state.
3. **Given** saved data that is not valid JSON, has the wrong shape or version (e.g. a negative or
   non-whole quantity), or names a product or variant that is not in the catalog, **When** loading,
   **Then** the whole result is the seed state (no partial repair).
3a. **Given** saved data with a quantity above its line's effective cap (e.g. Cam v4 Black × 15, or plan ×
   2), **When** loading, **Then** that line loads at the cap (10, or 1 for the plan) and every other saved
   line is kept (D-21).
4. **Given** storage that cannot be read or written (e.g. blocked by the browser), **When** loading or
   saving, **Then** nothing crashes; loading returns the seed state and saving reports failure.
5. **Given** any change to the state, **When** no explicit save happens, **Then** nothing is written to
   storage (D-09, no autosave).
6. **Given** the seed with Motion Sensor reduced to 0, **When** it is saved and loaded, **Then** Motion
   Sensor is 0, not its seed value of 2 (D-20).
7. **Given** a saved bundle, **When** it is loaded against a catalog that has gained a product since the
   save, **Then** the new product loads as 0 (no active variant) and every saved line is kept (D-20).

---

### User Story 5 - App shows loading and error states while the catalog loads (Priority: P3)

When the app starts, it asks for the catalog asynchronously (D-13). While waiting it shows a loading message;
if the catalog cannot be loaded or fails validation, it shows an error message instead of a broken page.
When the catalog arrives, the app provides the bundle state to the (still unstyled) page.

**Why this priority**: The UI must be async from day one so Phase 006 can switch the data source to an API
with no UI change (D-13). It is lower priority because the local catalog always loads.

**Independent Test**: Render the app with a catalog source that resolves, one that never resolves, one that
rejects, and one that returns invalid data; check the message shown in each case.

**Acceptance Scenarios**:

1. **Given** the catalog has not arrived yet, **When** the app renders, **Then** a loading message is shown
   and announced to assistive technology.
2. **Given** the catalog source fails or returns data that does not pass validation, **When** the app
   renders, **Then** an error message is shown and announced, and no bundle state is created.
3. **Given** a valid catalog, **When** it arrives, **Then** the loading message disappears and the bundle
   state built from the seed is available to every component below the app shell.

---

### Edge Cases

- **Products without variants** (Doorbell, plan, sensors, hub, MicroSD) use the single line key with
  variant `default`; they have no active-variant choice (R14).
- **Selecting a variant the product does not have** or acting on an unknown product: the state does not
  change.
- **Products whose design shows no active chip** (Floodlight v2, Battery Cam Pro): no variant is active on
  first load (D-19). Card quantity reads 0; decrease does nothing; increase activates the first variant in
  catalog order and adds 1. Once a variant is active, the product never returns to "none" (selecting a chip
  always sets a variant).
- **A line that drops to 0** disappears from the review lines; a review group with no lines produces no
  group (Assumption).
- **Same product, one line only**: the name has no color in brackets, even if the active chip is a
  different variant (D-08).
- **Line image**: a review line uses its variant's image, falling back to the product image (D-08).
- **Rounding**: financing is rounded to the nearest cent, halves rounded up (D-02); all other math is in
  whole cents and needs no rounding.
- **Plan at 0**: total, savings and pre-discount drop by the plan's amounts; financing is unchanged because
  it never includes the plan (D-02).
- **Shipping** is never a line with a quantity: it always adds its price to the total and is excluded from
  the pre-discount total (D-16).
- **Saved data from an older catalog**: a product or variant removed since the save is an unknown id → the
  whole seed (D-09); a product or variant added since the save is simply missing → 0 / none, and the saved
  lines are kept (D-20).
- **Locked product** always loads at its seed quantity, whether the saved data omits it or holds another
  value (D-20).
- **Saved quantity above the cap** (e.g. after the cap or a `maxQuantity` is lowered in the catalog) loads
  clamped to the effective cap (D-21).

## Requirements *(mandatory)*

### Functional Requirements

**Catalog data**

- **FR-001**: The catalog MUST contain the 4 steps (title, icon, "Next" label; step 4's label is "Next: Review
  your system", D-07), the 9 products of brief §6, the seed, and settings (financing months = 12, line cap
  `maxQuantityPerLine` = 10 (D-21), shipping name "Fast Shipping", compare-at $5.99, price $0.00).
- **FR-002**: Each product MUST carry its step, review group (Cameras, Sensors, Accessories, Plan), title,
  optional title accent (a suffix of the title shown in the accent color), description, image and image
  alt text, unit price and optional compare-at price in whole cents, optional
  badge, optional variants (id, label, chip thumbnail, optional line image), and optional rules `locked`
  and `maxQuantity`. A product priced per month MUST be marked as recurring in the data.
- **FR-003**: Product texts, badges, images, alt texts and variant order MUST match the desktop reference
  (`docs/reference/index.html`). Products of steps 2–4 carry only the fields the data has; no invented copy
  (D-03).
- **FR-004**: Prices MUST follow the decisions: Pan v3 unit price $34.98, compare-at $39.98 (D-01);
  Motion Sensor unit price $29.99 and MicroSD unit price $20.98 (the design's "$59.98 for 2" and
  "$41.96 for 2" are line totals at quantity 2); Sense Hub price $0.00, compare-at $29.92, `locked`;
  Cam Unlimited $9.99 per month, compare-at $12.99, `maxQuantity` 1, recurring.
- **FR-005**: The seed MUST hold the initial quantity of each line and the initial active variant of each
  product with variants: Cam v4 White × 1 (White active), Pan v3 White × 2 (White active), plan × 1,
  Motion Sensor × 2, Sense Hub × 1, MicroSD × 2, every other line 0. The seed sets an active variant only
  where the design shows a pressed chip; Floodlight v2 and Battery Cam Pro start with none (D-19).
- **FR-006**: The catalog MUST be checked against one shared schema when it is loaded; data that fails the
  check MUST NOT reach the state. The schema MUST also reject a seed that breaks its own rules (unknown
  product/variant, quantity above the line's effective cap, D-21).
- **FR-007**: The catalog MUST be obtained through one asynchronous source function, the only code that knows
  where the data lives (D-13). In this phase it returns the local catalog.

**State and actions**

- **FR-008**: State MUST hold only (a) a quantity per line, keyed by product id + variant id (`default` for
  products without variants), and (b) the active variant per product with variants — a variant id or none
  (D-12, D-19). Nothing derivable is stored.
- **FR-009**: The initial state MUST be built from the catalog seed, or from a valid saved bundle when one is
  given.
- **FR-010**: Changing a quantity MUST name the product and the variant explicitly, so the card (its active
  variant) and the review panel (its own line) both use the same action (R19).
- **FR-011**: Quantities MUST stay whole numbers from 0 to the line's effective cap = the smaller of
  `settings.maxQuantityPerLine` (10) and the product's `maxQuantity`, when it has one (D-21). A `locked`
  product MUST NOT change by any action.
- **FR-012**: Selecting a variant MUST change only that product's active variant, never any quantity
  (R11, R12).
- **FR-013**: An action on an unknown product or variant MUST leave the state unchanged.
- **FR-013a**: Increasing a product with variants that has no active variant MUST make its first variant in
  catalog order active and add 1 to that line, in one action; decreasing it MUST change nothing (D-19). The
  first variant MUST come from the data, never from a hard-coded label or id.

**Derived values (selectors)**

- **FR-014**: "N selected" for a step MUST equal the number of distinct products in that step whose total
  quantity across variants is > 0 (R3, D-05).
- **FR-015**: A product MUST be "selected" when its total quantity across variants is > 0 — the same rule as
  FR-014 (D-05).
- **FR-016**: The card quantity MUST be the quantity of the product's active variant, or 0 when no variant is
  active (R11, D-19). Selectors MUST also expose which variant an increase would add to (the active one, or
  the first in catalog order), so the UI can name it (e.g. "Add Wyze Cam Floodlight v2, White"), and whether
  increase and decrease are possible for a line (false at the cap, at 0, or when locked; D-21), so the UI
  can disable the stepper buttons.
- **FR-017**: Review lines MUST list one line per product + variant with quantity > 0 (R12), grouped by review
  group in the order Cameras, Sensors, Accessories, Plan, and within a group in catalog order (products,
  then variants). Each line MUST give name, image, quantity, line price and line compare-at.
- **FR-018**: A line name MUST add the variant label in brackets, e.g. "Wyze Cam v4 (Black)", only when the
  same product has 2 or more lines (D-08).
- **FR-019**: Line price = unit price × quantity; line compare-at = unit compare-at × quantity, or the line
  price when the product has no compare-at (D-16).
- **FR-020**: Total = sum of line prices (including the plan's monthly price) + shipping price (D-16).
- **FR-021**: Pre-discount total = sum of line compare-at values, excluding shipping (D-16).
- **FR-022**: Savings = pre-discount total − total (D-16).
- **FR-023**: Financing per month = sum of line prices of non-recurring products ÷ financing months, rounded
  to the nearest cent (D-02).
- **FR-024**: All money MUST be held and computed in whole cents and turned into text ("$27.98") by one
  formatting function only (D-16).
- **FR-025**: Derived values MUST update from the current state on every change (R18); none is cached in
  state.

**Persistence logic**

- **FR-026**: Save MUST write only the lines with quantity > 0, only the active variants that are set
  (D-19, D-20) and a saved-at time under the key `bundle-builder:v1`, and report success or failure. It MUST
  run only when called explicitly (D-09).
- **FR-027**: Load MUST return the seed state when nothing is saved, or when the saved data is unreadable,
  malformed, the wrong version (schema-invalid), or names an unknown product or variant (D-09). Otherwise it
  MUST rebuild the full state from the saved data: a catalog line the saved data does not mention = 0, a
  product with variants it does not mention = no active variant when its total is 0, else the first
  variant in catalog order with quantity > 0 (D-20, amended), a locked product = its seed quantity (D-20),
  and a quantity above the line's effective cap = the cap (D-21). It MUST never throw.
- **FR-028**: The open accordion step MUST NOT be part of the state or the saved data (D-06, D-09).

**App shell**

- **FR-029**: The app shell MUST show an announced loading message while the catalog loads and an announced
  error message when loading or validation fails (D-13).
- **FR-030**: After the catalog loads, the app shell MUST provide the state and a dispatch function to all
  components below it through two separate channels, so components that only dispatch do not re-render on
  state changes (D-12). No styled builder or review UI is built in this phase.

### Key Entities

- **Catalog**: the whole data source — steps, products, seed, settings. Validated as one unit.
- **Step**: number, title, icon, "Next" label; owns an ordered list of products.
- **Product**: id, step, review group, title, description, image + alt, unit price, optional compare-at,
  optional badge, optional variants, optional `locked` / `maxQuantity`, recurring flag.
- **Variant**: id, label, chip thumbnail, optional line image. Belongs to one product.
- **Line**: one product + variant pair (variant `default` when the product has none). The unit of quantity.
- **Seed**: initial quantity per line and initial active variant per product (only where the design shows a
  pressed chip; D-19).
- **Settings**: financing months, line cap `maxQuantityPerLine` (D-21), shipping (name, compare-at, price).
- **Bundle state**: quantity per line + active variant (variant id or none) per product with variants. The
  only stored state.
- **Saved bundle**: version key, saved-at time, quantities of lines > 0, active variants that are set
  (D-20).
- **Review line** *(derived)*: name (D-08), image, quantity, line price, line compare-at, review group.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Seed state gives: Cameras "2 selected", total $209.87, pre-discount $260.79, savings $50.92,
  financing $16.66 (tests). *(phases.md "Done when" #1.)* Expected seed lines, in cents:

  | Line (product · variant)    | Qty | Line price | Line compare-at  |
  | --------------------------- | --- | ---------- | ---------------- |
  | Wyze Cam v4 · White         | 1   | 2798       | 3598             |
  | Wyze Cam Pan v3 · White     | 2   | 6996       | 7996             |
  | Wyze Sense Motion Sensor    | 2   | 5998       | 5998             |
  | Wyze Sense Hub (Required)   | 1   | 0          | 2992             |
  | Wyze MicroSD Card (256GB)   | 2   | 4196       | 4196             |
  | Cam Unlimited (monthly)     | 1   | 999        | 1299             |
  | Fast Shipping (not a line)  | —   | 0          | *(excluded)* 599 |

  Total 20987 · pre-discount 26079 · savings 5092 · financing (20987 − 999) ÷ 12 = 1665.67 → 1666.
- **SC-002**: R11/R12 scenario passes as a reducer + selector test (2 Black, switch to White → White 0,
  Black 2). *(phases.md "Done when" #2.)* Plus "R11: + with no active chip selects the first variant and
  adds 1" (D-19).
- **SC-003**: Hub cannot change; plan cannot exceed 1 (tests). *(phases.md "Done when" #3.)* Plus "+ is
  disabled at the line cap" (D-21).
- **SC-004**: Invalid / missing saved data falls back to seed (tests). *(phases.md "Done when" #4.)* Covers at
  least: nothing saved, malformed text, wrong version, negative or non-whole quantity, unknown product,
  unknown variant, storage that throws. Plus "R22: a saved qty above the cap loads clamped to the cap"
  (D-21) and the D-20 tests: "R22: a seed line reduced to 0 and saved stays 0 after
  reload", "R22: a product added to the catalog after saving loads as 0 and the saved lines are kept" and
  "R22: saved units without an active variant load with the first line that has units as active".
- **SC-005**: Every domain function has unit tests next to it, and the behavior tests are named after the
  requirement they prove (R3, R10, R11, R12, R18).
- **SC-006**: No product name, price or product id appears in UI or logic code; changing a price, badge or
  seed quantity in the catalog changes the derived values with no code change (R23).
- **SC-007**: `npm run lint && npm run typecheck && npm test && npm run build` pass.

## Assumptions

- **Variants share the product's price**; the catalog has no per-variant pricing.
- **Empty review groups are not shown**: a group with no lines yields nothing (the Plan group disappears when
  the plan is 0).
- **Review group order** is Cameras, Sensors, Accessories, Plan (brief R15, desktop reference order), kept
  in data.
- **Financing excludes shipping** as well as the plan: D-02 counts "one-time hardware items", and shipping
  is not an item. With free shipping this changes nothing on first load.
- **Rounding** for financing is half-up to the cent; D-02 says "nearest cent" without a tie rule.
- **Whole fallback**: one bad entry in saved data (unknown id or schema-invalid shape) discards the whole
  saved bundle (D-09); no partial repair. Missing entries (D-20), a locked product's saved value (D-20) and
  quantities above the cap (D-21) are not bad entries: they are filled, reset or clamped.
- **Saving reports failure** but this phase shows no message for it; the "Saved ✓" feedback and any failure
  message belong to Phase 004.
- **App shell placeholder**: after the catalog loads, the page shows a plain placeholder until Phase 002
  builds the builder. The current placeholder test (heading "Bundle Builder") changes with this phase
  because the requirement changed (loading/error states); the PR must say so (AGENTS.md).
- **Out of scope** (later phases): styled UI, accordion, cards, chips, steppers (002); review panel and
  summary UI (003); Save link, "Saved ✓" and reading saved data on app start (004); API (006).
- **Dependencies**: Phase 000 (tooling, tokens, assets in `public/assets/`) is merged. No new dependency is
  needed (zod, react and the test tools are already allowed).
