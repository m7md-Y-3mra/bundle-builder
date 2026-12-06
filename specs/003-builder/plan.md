# Implementation Plan: Builder (Phase 002)

**Branch**: `003-builder` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-builder/spec.md`

## Summary

Build the left column of the page — the 4-step accordion builder — on top of Phase 001's catalog, state
and selectors, matching frame `68-9663` at 1440px:

- **Page shell**: `App` renders the reference's two-column `.page` grid with the visually hidden h1, the
  `Builder` and a minimal `ReviewPanel` (label + focusable heading; content in Phase 003).
- **Accordion**: `Builder` owns `openStepId` (step 1 on load, single-open, all-closed allowed, D-06).
  `Step` = label + `<h2><button>` header + CSS grid-rows animated region, `inert` when collapsed. Next moves
  focus at once and scrolls after the collapse ends (D-06 amended, D-07).
- **Cards**: one data-driven `ProductCard` (row layout only, D-26) with image presets (D-23), general
  per-card rules (D-24), variant chips, the shared `QuantityStepper` (card look, D-25) and the shared
  `Price` (`formatDisplayPrice`: "FREE", "/mo").
- **Catalog**: `step.icon` becomes `{ src, width, height }`, products gain `imageLayout` (D-23).

Research: [research.md](./research.md) (R-01 … R-14).

## Technical Context

**Language/Version**: TypeScript ~6.0.3 (strict) on Node 24 LTS (engines `>=22.12.0`, D-15)

**Primary Dependencies**: react / react-dom ^19.3, clsx ^2.1, zod ^4.6 (installed; no new dependency)

**Storage**: N/A in this phase (save/restore is Phase 004; the open step is never saved, D-09)

**Testing**: Vitest ^5.1 + jsdom + @testing-library/react + user-event + jest-dom. CSS-module class names
are real in tests (R-12). jsdom lacks `inert`, `scrollIntoView`, `matchMedia`, `transitionend` and layout
(R-03, R-04): `setup-tests.ts` stubs `scrollIntoView` and `matchMedia`; `inert` is checked by attribute
plus a by-hand browser check.

**Target Platform**: evergreen browsers (`inert`, CSS grid-row transitions); desktop 1440px is the fidelity
target; tablet/phone are Phase 005

**Project Type**: single-page web app (frontend)

**Performance Goals**: N/A (9 cards; every card re-renders on a dispatch, microseconds)

**Constraints**: exact reference values (Constitution I); tokens only for colors and font sizes; no product
names, prices or ids in components (II); zero lint warnings; relative imports (R-14)

**Scale/Scope**: ~6 component folders (≈35 files incl. tests), 1 domain function, schema + catalog edit,
app shell edit

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Source: `.specify/memory/constitution.md` (v1.0.0). Mark each gate ✅ pass, ➖ not touched by this
feature, or ❌ violation. Every ❌ MUST name a decision (D-xx) in `docs/decisions.md` and appear in
Complexity Tracking.

| # | Gate | Check for this feature | Status |
|---|------|------------------------|--------|
| I | Desktop Fidelity (NON-NEGOTIABLE) | Every value ported from `docs/reference/index.html` (`.page`, `.builder`, `.step*`, `.product-grid*`, `.product-card*`, `.swatch*`, `.qty*`, `.price*`, `.button-outline`, `.review__label/__title`). Differences only through D-23/D-24 (listed with real sizes) and D-25's rule; collapsed-step spacing is a named hand check (R-06) | ✅ (differences documented, D-24) |
| II | Data-Driven UI | Cards, chips, prices, icons, image presets, labels and "Next" texts all come from the catalog; presentation that varies per product is data only where D-23 says (`imageLayout`, icon size); no product checks; quickstart §6 grep | ✅ |
| III | One Source of Truth for Quantities | Card reads `getCardQuantity`/`getCardVariantId`/`canIncrease`/`canDecrease`/`isProductSelected`/`getStepSelectedCount`; dispatches `changeQuantity` with an explicit variant and `selectVariant`; nothing derived is stored; `openStepId` is UI state | ✅ |
| IV | Pure, Tested Domain | Only `formatDisplayPrice` is added to `src/domain/`, pure, with tests in `money.test.ts`. UI tests named after R3, R4, R5, R8, R11, R14 | ✅ |
| V | Accessible by Default | `<h2><button aria-expanded aria-controls>`, region `role="region"`, `inert` when collapsed, chips `aria-pressed` in a named group, steppers native buttons with names (R-10) and `disabled`, `aria-live` value, focus moved on Next, Learn More name includes the product, reduced motion respected | ✅ |
| VI | Simplicity | `useState` for the open step, CSS-only animation, no dependency; `variant`/`layout` props only have the values used now | ✅ |
| VII | Structure and Naming | Folders as `docs/structure.md` (`builder/components/{step,product-card/components/variant-chips}`, top-level `quantity-stepper`, `price`, `review-panel`); each with `.tsx` markup only, `use-*.ts`, `.module.css`, `.types.ts`, `index.ts`; `.constants.ts` only in `builder` and `review-panel` | ✅ |

**Post-design re-check (after Phase 1)**: unchanged; all gates ✅. Visual differences are decisions
(D-23, D-24), not violations.

**Resolved during planning**:

1. **Footer gap** (46px on unselected cards vs 10px): no visible change (price is `flex: 1`, right-aligned)
   → 10px for all; D-24 gets a "no visible change" row (R-08).
2. **Collapsed content unreachable** → `inert` (R-03), checked by attribute in tests and by hand in a browser.
3. **Name of a disabled "−" with no active variant** → `Decrease {title} quantity` (R-10).

**Open — needs your answer before tasks** (Constitution I vs the D-23/D-24 split):

- **Chip thumbnail size.** The reference sets thumbnail sizes in the HTML: Cam v4 White 28×28, Grey
  28×27, Black 23×22; Floodlight White 24×25; all others 22×22. D-23 and D-24 do not cover it.
  - **A (recommended)**: optional `swatch: { src, width?, height? }` in the catalog, default 22×22. Same
    reasoning as the step icon sizes (an image's rendered size is image data). Exact match.
  - **B**: 22×22 for all, added to D-24. Cam v4 thumbnails up to 6px smaller.

**Requirement changes to state in the PR** (AGENTS.md): `shared/catalog-schema.test.ts` (icon shape) and
`src/app/app.test.tsx` (h1 "Bundle Builder" → "Build your security system"; builder rendered).

## Project Structure

### Documentation (this feature)

```text
specs/003-builder/
├── spec.md
├── plan.md                    # this file
├── research.md                # Phase 0: R-01 … R-14
├── data-model.md              # catalog changes, UI state, view models
├── quickstart.md              # validation per success criterion (+ by-hand checks)
├── contracts/
│   ├── catalog-changes.md     # D-23 schema + JSON
│   └── component-api.md       # props, DOM and accessible-name contracts
├── checklists/
│   └── requirements.md
└── tasks.md                   # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
shared/catalog-schema.ts (+ .test.ts)       # CHANGED — step.icon object, imageLayout (D-23)
data/catalog.json                           # CHANGED — icon sizes, imageLayout
src/
├── setup-tests.ts                          # CHANGED — stub scrollIntoView + matchMedia (R-04)
├── domain/money.ts (+ .test.ts)            # CHANGED — formatDisplayPrice (R-11)
├── app/
│   ├── app.tsx, app.module.css             # CHANGED — .page grid, hidden h1, Builder + ReviewPanel
│   └── app.test.tsx                        # CHANGED — requirement changed (h1, builder)
└── components/
    ├── builder/
    │   ├── builder.tsx, use-builder.ts, builder.types.ts, builder.module.css
    │   ├── builder.constants.ts            # ACCORDION_DURATION_MS
    │   ├── builder.test.tsx                # R3, R4, R5, FR-006a, keyboard
    │   ├── index.ts
    │   └── components/
    │       ├── step/                       # step.tsx, use-step.ts, .types, .module.css, index (+ test)
    │       └── product-card/               # product-card.tsx, use-product-card.ts, …, product-card.test.tsx
    │           └── components/variant-chips/   # variant-chips.tsx, use-variant-chips.ts, … (+ test)
    ├── quantity-stepper/                   # quantity-stepper.tsx, use-quantity-stepper.ts, … (+ test)
    ├── price/                              # price.tsx, use-price.ts, … (+ test)
    └── review-panel/                       # review-panel.tsx, use-review-panel.ts, .constants (REVIEW_HEADING_ID), …
```

**Structure Decision**: single Vite project, layout from `docs/structure.md`. `Builder` renders cards into
`Step` as children, so `product-card` stays a child of `builder` as the structure doc draws it (R-01).

## Implementation Order (for `/speckit-tasks`)

Each step is one small commit once the gates pass; tests first in each step.

1. **Plan docs** + D-24 footer-gap row → `docs: plan phase 002 builder`.
2. **Catalog D-23**: schema tests (new + changed) → schema → JSON → `feat(data): step icon sizes and card image presets (D-23)`.
3. **`formatDisplayPrice`** + tests → `feat(domain): display price with FREE and /mo`.
4. **Test stubs** (`scrollIntoView`, `matchMedia`) → `test: stub scroll and media queries for jsdom`.
5. **`Price`** + test → `feat(price): stacked price`.
6. **`QuantityStepper`** (card look, D-25) + test → `feat(stepper): card quantity stepper`.
7. **`VariantChips`** + test → `feat(builder): variant chips`.
8. **`ProductCard`** (row, presets, selected, Learn More, labels) + tests R8, R11, R14, D-03, D-19, D-21 →
   `feat(builder): product card`.
9. **`ReviewPanel` shell** → `feat(review): review column shell with focusable heading`.
10. **`Step`** (header semantics, region, `inert`, animation) + test → `feat(builder): accordion step`.
11. **`Builder`** (open step, rows, Next focus/scroll, header scroll) + tests R3, R4, R5, FR-006a, keyboard →
    `feat(builder): accordion with Next`.
12. **App shell** (`.page` grid, h1, Builder + ReviewPanel) + changed test → `feat(app): two-column page with builder`.
13. **Validate**: quickstart §1–6, fix fidelity, tick `docs/phases.md` Phase 002 → `docs: tick phase 002 checklist`.

## Risks

| Risk | Mitigation |
|---|---|
| jsdom ignores `inert`, so a Tab test passes while real browsers differ (or the reverse) | Attribute assertion + automated Tab only within open content + by-hand browser Tab (quickstart §3) |
| Scroll fires before the collapse ends and lands in the wrong place | Scroll on `transitionend` with a timer fallback; instant path with reduced motion (R-04) |
| One step markup adds 15px under collapsed headers | Spacing inside the animated wrapper, named hand check (R-06) |
| Duration duplicated in CSS and TS drifts | One constant in `builder.constants.ts`, comment in both places; the fallback only adds 50ms of safety |
| Cam v4 card differs more than expected (D-24) | Named item in the fidelity pass; numbers already in D-24 |
| Phase 001 tests break on the icon shape | Planned as a requirement change, stated in the PR |

## Complexity Tracking

There are no constitution violations, so this table is empty on purpose.

| Violation (gate) | Decision | Why Needed | Simpler Alternative Rejected Because |
|------------------|----------|------------|-------------------------------------|
