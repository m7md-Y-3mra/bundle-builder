---
description: "Task list for Phase 005 · Responsive & polish"
---

# Tasks: Responsive & Polish (Phase 005)

**Input**: Design documents from `specs/006-responsive-polish/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/responsive-ui.md](./contracts/responsive-ui.md),
[quickstart.md](./quickstart.md)

**Tests**: REQUIRED by Constitution Principle IV for markup, names and data. jsdom applies no media query
and computes no layout, so every size, layout, scroll and hit-area check is manual in a real browser
(D-14, research R-11) and listed as a quickstart task. Write each test first and see it fail before the
task that makes it pass. No domain function changes.

**Organization**: Tasks are grouped by user story (spec.md US1–US6). All values come from
[contracts/responsive-ui.md](./contracts/responsive-ui.md); decisions D-31 – D-36 in `docs/decisions.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 … US6 from spec.md
- **Commit** lines mark where `npm run format && npm run lint && npm run typecheck && npm test` must pass and
  one small commit is made (AGENTS.md "commit small"). Commit messages end with the session's attribution
  trailer.

## Rules for every task

- **Media queries** (research R-02), numbers written out with a `/* D-31 */` comment:
  - `@media (width <= 1195px)` — tablet + phone (shared);
  - `@media (768px < width <= 1195px)` — tablet only;
  - `@media (width <= 768px)` — phone;
  - `@media (width > 768px)` — desktop + tablet (only for the collapsed count, T014);
  - `@media (pointer: coarse)` — touch (D-35).
- **Nothing outside a media query changes the look at ≥ 1196px**, except T003 (lone card
  inside the grid), T006 (`minmax`), T016 (footer `flex-wrap`, price `flex-basis: auto`) and T018 (chips `flex-wrap`) — each
  is checked against the 1440px baseline (T001) before its commit.
- Tokens only for colors and font sizes; raw letter-spacing values only where the reference has no token,
  with a comment (as in the existing modules).
- Components keep their structure (`.tsx` markup only, logic in `use-*.ts`); relative imports; components
  only through `index.ts`. Tests: `cleanup()` in `afterEach`, `userEvent.setup()`, real catalog
  (`catalogSchema.parse(catalogJson)`).

---

## Phase 1: Setup

**Purpose**: a desktop baseline to compare against (SC-007).

- [x] T001 Record the 1440px baseline (quickstart §0): `npm run dev`, 1440×900, cleared `localStorage`, step 1
  open; note DevTools boxes (x, y, width, height) of `main`, each step `section`, each step-1 card
  (`article`), the Battery Cam Pro card, the review `aside` and the summary; take a full-page screenshot.
  Keep both outside the repo (e.g. the session scratchpad). No commit.

---

## Phase 2: Foundational (blocking prerequisites)

**Purpose**: one card markup at every width and one grid container per step (research R-01, R-04), and the
shared one-column page (FR-003). US1 and US2 both need these.

- [x] T002 Update tests for the grid structure in `src/components/builder/builder.test.tsx`: replace
  "step 1 rows: 2 + 2 + 1 with the last card in the single-width wrapper" with
  `it("R-04: step 1 has one grid holding rows 2 + 2 and the single-width wrapper last", …)` (rows `[2, 2]`,
  exactly one `.single`, `grid.contains(single)` is **true**, `single` is the grid's last child, its heading is
  the step's last product); change "step 4: the MicroSD card sits alone in the single-width wrapper" so the
  grid exists and holds the one `.single` (`region.querySelector(.grid)?.contains(single)` true). Run: both fail.
- [x] T003 In `src/components/builder/builder.tsx` render one `<div className={styles.grid}>` per step that
  contains the pair rows **and** the `.single` wrapper as its last child (render the grid whenever the step has
  any product); drop `layout="row"` from both `ProductCard` uses. In `builder.module.css` add
  `align-self: center` to `.single` and update the header comment (R-04). T002 passes.
- [x] T004 [P] Remove the `layout` prop: delete it from `ProductCardProps` in
  `src/components/builder/components/product-card/product-card.types.ts` (and its comment), and drop
  `layout="row"` from `src/components/builder/components/product-card/product-card.test.tsx`. Update the
  header comment of `product-card.module.css` ("row layout only (D-26)" → row + stacked by media query, D-26
  amended, D-36).
- [x] T005 Compare 1440px with the T001 baseline (step 1 open, then step 4 open): every box identical,
  including the Battery Cam Pro card (centered, 360px) and the MicroSD card in step 4.
  **Commit**: `refactor(builder): one grid per step, no layout prop (R-01, R-04)`.
- [x] T006 Desktop scrollbar guard (research R-03): in `src/app/app.module.css` change
  `grid-template-columns` to `minmax(0, var(--builder-width)) var(--review-width)`. Check 1440px against the
  baseline (unchanged) and 1196px with a classic scrollbar (no sideways scroll).
  **Commit**: `fix(app): no overflow at 1196px with a classic scrollbar (D-31)`.
- [x] T007 Shared small-screen page (`@media (width <= 1195px)`), values from the contract "Page" and "Review
  panel" tables: `src/app/app.module.css` `.page` → `grid-template-columns: minmax(0, 1fr)`,
  `row-gap: var(--builder-review-gap)`, `padding: var(--space-49) var(--space-20)`;
  `src/components/review-panel/review-panel.module.css` `.root` and `.body` → `width: 100%`. Check at 1100px
  and 900px: review below the builder, full width; 1440px unchanged.
  **Commit**: `feat(app): review below the builder up to 1195px (D-31)`.

**Checkpoint**: the page is one column below 1196px; cards still use the row layout everywhere.

---

## Phase 3: User Story 1 — Build and review a system on a phone (Priority: P1) 🎯 MVP

**Goal**: at ≤768px one edge-to-edge column with the heading, phone sizes, row cards, counts on collapsed
steps; nothing cut off at 320px.

**Independent Test**: quickstart §3 (768 / 390px lines, 320px plan card) and §5 at 390, 360, 320px.

### Heading (D-33)

- [x] T008 [P] [US1] Schema tests in `shared/catalog-schema.test.ts`: `it("D-33: rejects a catalog without
  settings.pageTitle", …)`, `it("D-33: rejects an empty settings.pageTitle", …)` (clone the parsed catalog,
  delete / empty the field, `safeParse` fails), and in the `data/catalog.json content` block
  `it("D-33: settings.pageTitle is Let’s get started!", …)` (U+2019). Run: they fail.
- [x] T009 [US1] Add `pageTitle: z.string().min(1)` to `settingsSchema` in `shared/catalog-schema.ts` and
  `"pageTitle": "Let’s get started!"` (U+2019) to `settings` in `data/catalog.json`. T008 passes; the
  `settings: { ...catalog.settings, … }` fixtures in domain tests keep working.
- [x] T010 [US1] App test in `src/app/app.test.tsx`: replace the "Build your security system" /
  `visually-hidden` assertions with `it("D-33: one page heading from the catalog", …)`: exactly one level-1
  heading in `main`, named "Let’s get started!"; a second render with a catalog whose `pageTitle` is
  "Hello" shows "Hello". Requirement change (D-33) — note it for the PR. Run: it fails.
- [x] T011 [US1] In `src/app/app.tsx` render `<h1 className={styles.heading}>{state.catalog.settings.pageTitle}</h1>`
  in place of the hidden "Build your security system" heading. In `src/app/app.module.css` add `.heading`
  with the `.visually-hidden` rules of `src/styles/global.css` (desktop and tablet), and under
  `@media (width <= 768px)` make it visible with `page-3.html` `.page__title`: `position: static; width:
  var(--hero-width); max-width: calc(100% - 42px); height: auto; margin: 0 auto calc(var(--space-20) -
  var(--builder-review-gap)); padding: var(--space-31) 0 0; overflow: visible; clip: auto; white-space:
  normal; justify-self: center; color: var(--color-ink); font-size: var(--fs-hero); font-weight: 700;
  line-height: 1.1; letter-spacing: -0.064px; text-align: center`. T010 passes.
  **Commit**: `feat(app): page heading from the catalog (D-33)`.

### Counts on collapsed steps (D-04)

- [x] T012 [P] [US1] Step tests in `src/components/builder/components/step/step.test.tsx`: replace "collapsed
  step shows the down caret and no selected text" with `it("D-04: a collapsed step renders its count and is
  described by it", …)` (down caret, text `1 selected` with U+00A0 in the header, description
  `Step 2 of 4 1 selected` with U+00A0). In `src/components/builder/builder.test.tsx` change "FR-010: …" so
  the collapsed header's description is `Step 2 of 4 1 selected`. Requirement change (D-04 on every
  width; desktop screen-reader users now also hear the count) — note it for the PR. Run: they fail.
- [x] T013 [US1] In `src/components/builder/components/step/step.tsx` always render the count: wrap the
  existing `<span>{selectedCount}</span>{" selected"}` in `<span className={styles.count}>…</span>`
  (text unchanged), drop the `open &&` condition. In `use-step.ts` set `describedBy` to
  `${labelId} ${statusId}` always and update its comment. T012 passes.
- [x] T014 [US1] In `step.module.css` hide the count on collapsed steps above the phone:
  `@media (width > 768px) { .root:not(.open) .count { /* .visually-hidden rules */ } }`. Check 1440px
  (collapsed headers unchanged vs baseline) and 390px (collapsed steps show "N selected" + down caret).
  **Commit**: `feat(step): counts on collapsed steps on phones (D-04)`.

### Phone layout (D-32, D-34, D-36)

- [x] T015 [P] [US1] Phone page and step in `src/app/app.module.css` and
  `src/components/builder/components/step/step.module.css`, `@media (width <= 768px)`: `.page` padding 0
  (row gap stays `--builder-review-gap`); step `.label` and `.open .label` `--fs-10`; `.icon` 20×20 with
  `.icon img { scale: calc(20 / 26); }` (R-07); `.title` `--fs-18`; `.open` `border-radius: 0`.
- [x] T016 [P] [US1] Card footer and price (D-36, all widths): in
  `src/components/builder/components/product-card/product-card.module.css` add `flex-wrap: wrap` to
  `.footer`; in `src/components/price/price.module.css` change `.card` to `flex: 1 1 auto` (with `flex-basis: 0`
  the footer can never wrap; the price still takes all the remaining space, so desktop is unchanged — check
  with T001's baseline). Phone row card, `@media (width <= 768px)` in `product-card.module.css`:
  `.body { flex: 1 1 0; width: auto; min-width: 0; max-width: 205px; }`.
- [x] T017 [P] [US1] Phone builder grid in `src/components/builder/builder.module.css`,
  `@media (width <= 768px)`: `.row { flex-direction: column; align-items: stretch; }`,
  `.single { width: 100%; }` (`index.html` ≤768px).
- [x] T018 [P] [US1] Chips wrap at every width: `flex-wrap: wrap` on `.root` in
  `src/components/builder/components/product-card/components/variant-chips/variant-chips.module.css`
  (desktop: 201px of chips fit the 205px column, so nothing wraps — check with the baseline).
- [x] T019 [P] [US1] Phone review panel, `@media (width <= 768px)`:
  `src/components/review-panel/review-panel.module.css` `.root` radius 0, `.title` `white-space: normal`,
  `.text` `--fs-12`; `review-line/review-line.module.css` `.name` `--fs-12`;
  `src/components/price/price.module.css` `.review` `--fs-12`, gap 0;
  `plan-row/plan-row.module.css` `.name` `--fs-14`, letter-spacing −0.028px (comment: `page-2.html` ≤768px),
  `.icon` 14×17; `summary/summary.module.css` `.totals { flex-wrap: wrap; gap: var(--space-8); }`.
- [x] T020 [US1] Check by hand (quickstart §3, §5): at 390px heading visible, row cards one per row with a
  ~205px text column, collapsed counts, square open step and review panel, sizes as the contract; at 320px
  Cam v4 chips on two lines, the plan card's price under its stepper and right-aligned, nothing cut off,
  `scrollWidth <= innerWidth`; 1440px matches the baseline.
  **Commit**: `feat: phone layout (D-32, D-34, D-36)`.

**Checkpoint**: US1 is usable on a phone.

---

## Phase 4: User Story 2 — Build and review a system on a tablet (Priority: P1)

**Goal**: 769–1195px stacked cards in a 3-column grid, review below, desktop text sizes.

**Independent Test**: quickstart §3 (1195 / 900px line) at 1195, 1024, 900, 769px.

- [x] T021 [P] [US2] Tablet grid in `src/components/builder/builder.module.css`,
  `@media (768px < width <= 1195px)`: `.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-15); }`, `.row, .single { display: contents; }`.
- [x] T022 [P] [US2] Stacked card in `src/components/builder/components/product-card/product-card.module.css`,
  `@media (768px < width <= 1195px)` (D-36): `.root { flex-direction: column; align-items: stretch; }`;
  `.portrait, .portraitTall, .square { width: 100%; height: 152px; }` (radius stays per preset);
  `.media .image { top: 0; left: 50%; width: 152px; height: 152px; translate: -50% 0; object-fit: contain; }`;
  `.body { width: 100%; }`.
- [x] T023 [US2] Check by hand at 1195, 1024, 900, 769px: 3 columns, steps 2 and 4 one card in the first
  column, step 3 two cards, rows share height, chips fit or wrap, footers fit, review below at full width,
  step header and review sizes as desktop, collapsed steps show only the caret; 1440px matches the baseline.
  **Commit**: `feat(builder): tablet layout (D-31, D-36)`.

**Checkpoint**: US1 and US2 work on their own.

---

## Phase 5: User Story 3 — The page never breaks between sizes (Priority: P1)

**Goal**: no sideways scroll from 1440 to 320px; resizing keeps everything.

**Independent Test**: quickstart §2 and §4.

- [x] T024 [US3] Quickstart §2 at every SC-001 width (1196 also with a classic scrollbar), step 1 open and
  step 3 open: `document.documentElement.scrollWidth <= window.innerWidth`, nothing clipped. Fix any overflow
  in the module that causes it (record a decision only if the fix differs from a reference).
- [x] T025 [US3] Quickstart §4: change quantities, open step 3, click Save, resize 1300 → 700 → 1300px within
  2 s: quantities, active colors, open step, focus and "Saved ✓" stay; reload at 1440, 1000 and 390px — the
  first frame already has the right layout. Commit only if T024/T025 needed fixes:
  `fix(...): <what> (SC-001)`.

---

## Phase 6: User Story 4 — Desktop still matches the design exactly (Priority: P1)

**Goal**: written fidelity check at 1440px plus the short tablet/phone check (FR-016 – FR-018).

**Independent Test**: every line of `docs/fidelity-checklist.md` ticked or marked as accepted.

- [x] T026 [US4] Create `docs/fidelity-checklist.md`: (1) 1440px vs `docs/reference/index.html`, one checkbox
  per FR-016 item — page layout and column widths; step headers open and closed; row cards selected and
  unselected, badge, image presets (D-23), text column (D-24); chips active and inactive, thumbnails; card
  steppers muted / active / disabled "−" (D-25) and locked Hub; review groups, lines, thumbnails (D-28), plan
  and shipping rows (D-27); summary (guarantee badge, financing, totals, savings, Checkout, Save link); hover
  and focus-visible states; "Saved ✓", "Couldn’t save", Checkout message (D-09, D-29, D-30); (2) an
  "Accepted differences" list linking D-01, D-02, D-24, D-25, D-28 and D-34, D-36; (3) 1195 / 1024 / 390px vs
  `page-2.html` / `page-3.html` (FR-018), including "Plan card at 320px: price below the stepper,
  right-aligned, nothing cut off"; (4) the SC-001 width table with a column per check.
- [x] T027 [US4] Do the check side by side (reference open in a second window at the same size), tick each
  line; fix each mismatch in its module (or add a decision if it cannot match), comparing 1440px with the
  T001 baseline after each fix. **Commit**: `docs: fidelity checklist` (+ separate `fix(<scope>): …` commits
  for fixes).

---

## Phase 7: User Story 5 — Run the project from the README alone (Priority: P1)

**Goal**: README per FR-019 – FR-021 (D1–D4).

**Independent Test**: quickstart §7, clean clone.

- [x] T028 [US5] Write `README.md`, in this order: title + one-line summary; Requirements (Node 24 via
  `.nvmrc`, `>=22.12.0`, npm); Run (`npm install`, `npm run dev` → http://localhost:5173, `npm test`,
  `npm run lint`, `npm run typecheck`, `npm run build`, `npm run format:check`); Project layout (pointer to
  `docs/structure.md`); Decisions (one line each for the main ones — D-01, D-02, D-05, D-06, D-08, D-09, D-12,
  D-16, D-31, D-32 — linking `docs/decisions.md`), with the accepted design differences (D-01, D-02, D-24,
  D-28, D-34, D-36) next to a link to `docs/fidelity-checklist.md`; Tradeoffs; Not done (no live demo and no
  API yet — Phase 006 bonus; no screenshot / end-to-end browser tests, D-14; TT Norms Pro falls back to Gilroy
  Bold; the accepted differences); How it was built (spec-driven with SpecKit; links to `docs/brief.md`,
  `docs/decisions.md`, `docs/phases.md`). No live-demo section or placeholder.
- [x] T029 [US5] Clean-clone check: clone the repo into a new empty folder (scratchpad), follow `README.md`
  literally, confirm install, dev server, tests and build pass; fix the README if a step is missing.
  **Commit**: `docs: README`.

---

## Phase 8: User Story 6 — Keyboard, screen reader and touch at small widths (Priority: P2)

**Goal**: same tab order and names at every width; larger touch targets (D-35).

**Independent Test**: quickstart §6; Tab through at 768 and 390px.

- [x] T030 [P] [US6] Touch hit areas in `src/components/quantity-stepper/quantity-stepper.module.css`,
  `@media (pointer: coarse)`: `.review .btn { position: relative; }`, and
  `.card .btn::before, .review .btn::before { content: ""; position: absolute; inset: -12px; }` (44×44).
- [x] T031 [P] [US6] Chip hit areas in `.../variant-chips/variant-chips.module.css`,
  `@media (pointer: coarse)`: `.chip { position: relative; }`,
  `.chip::before { content: ""; position: absolute; top: -9px; bottom: -2px; left: 0; right: 0; }` (37px),
  `.root { row-gap: 11px; }` (D-35).
- [x] T032 [US6] Check by hand (quickstart §6): with touch emulation a tap 10px outside a card "+" and a review
  "+" activates it; a tap 1px under a chip activates the chip, a tap in the remaining gap above the stepper
  activates the stepper — never both; Cam v4 at 320px wrapped chips have an 11px row gap only on touch; with
  a mouse nothing changes; at 768 and 390px Tab order is headers → open step cards → Next → review → summary.
  **Commit**: `feat: larger touch targets (D-35)`.

---

## Phase 9: Polish & cross-cutting

- [x] T033 Run `npm run format && npm run lint && npm run typecheck && npm test && npm run format:check &&
  npm run build`; all pass (SC-008).
- [x] T034 Final 1440px comparison with the T001 baseline (SC-007) and quickstart §1 – §7 end to end.
- [x] T035 Tick Phase 005 "Done when" in `docs/phases.md`; list the requirement changes for the PR (T010
  heading, T012 collapsed count, T002 grid structure as a design change R-04, T004 `layout` prop removal).
  **Commit**: `docs: tick phase 005 checklist`.

---

## Dependencies & execution order

- **Setup (T001)** before everything: the baseline must show the page before any change.
- **Foundational (T002–T007)** blocks US1 and US2 (grid container, one-column page).
- **US1 (T008–T020)** and **US2 (T021–T023)** are independent of each other after Phase 2; within US1 the
  three sub-groups (heading, counts, phone layout) are independent.
- **US3 (T024–T025)** after US1 and US2 (it checks every width).
- **US4 (T026–T027)** after US1–US3 (the checklist covers tablet and phone too).
- **US5 (T028–T029)** any time after Phase 2; last content change is best, so the README describes the final
  state.
- **US6 (T030–T032)** after US1 (chips wrap, T018).
- **Polish (T033–T035)** last.

## Parallel opportunities

- Phase 2: T004 alongside T002/T003 (different files).
- US1: T008 and T012 (tests in different files); T015, T016, T017, T018, T019 (different modules) once T011 and
  T013 are in.
- US2: T021 and T022.
- US6: T030 and T031.

## Implementation strategy

1. **MVP**: Setup + Foundational + US1 → the page works on phones (the most common small screen).
2. Add US2 (tablet) → US3 (sweep all widths) → US4 (fidelity) → US5 (README) → US6 (touch).
3. Each commit keeps 1440px identical to the baseline; stop and fix before moving on if it does not.
