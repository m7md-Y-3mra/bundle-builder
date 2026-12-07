# Implementation Plan: Review Panel (Phase 003)

**Branch**: `004-review-panel` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/004-review-panel/spec.md`

## Summary

Fill the right column of the page — "Your security system" — on top of Phase 001's selectors and
Phase 002's shared stepper and price, matching frame `68-9663` at 1440px:

- **Panel**: `ReviewPanel` renders the intro, one `ReviewGroup` per non-empty group from
  `getReviewGroups`, a `ShippingRow` from `settings.shipping`, and the `Summary` from `getTotals`.
- **Lines**: `ReviewLine` (thumbnail preset, D-08 name, review stepper, line price) dispatches the same
  `changeQuantity` the card does, so sync (R19) comes from the single state (Constitution III). Monthly
  lines render as the stepper-less `PlanRow` (D-27). Removing a line keeps keyboard focus (FR-014).
- **Shared pieces**: `QuantityStepper` gains its `review` look, `Price` its `review` variant.
- **Catalog**: products gain a required `thumbLayout` (D-28).

Research: [research.md](./research.md) (R-01 … R-13).

## Technical Context

**Language/Version**: TypeScript ~6.0.3 (strict) on Node 24 LTS (engines `>=22.12.0`, D-15)

**Primary Dependencies**: react / react-dom ^19.3, clsx ^2.1, zod ^4.6 (installed; no new dependency)

**Storage**: N/A (Save is Phase 004; the Save button has no handler in this phase, FR-020)

**Testing**: Vitest ^5.1 + jsdom + @testing-library/react + user-event + jest-dom. Sync tests render
`Builder` + `ReviewPanel` in the real providers (R-13). jsdom supports `focus()`, `activeElement` and
`:disabled` selectors used by FR-014 (R-06).

**Target Platform**: evergreen browsers; desktop 1440px is the fidelity target; tablet/phone are Phase 005

**Project Type**: single-page web app (frontend)

**Performance Goals**: N/A (≤ 12 rows; the panel re-renders on every dispatch, microseconds)

**Constraints**: exact reference values (Constitution I); tokens for colors and font sizes; no product
names, prices or ids in components (II); zero lint warnings; relative imports

**Scale/Scope**: 5 new private component folders (≈30 files incl. tests), 2 shared components changed,
schema + catalog edit, `docs/structure.md` edit; no domain change

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Source: `.specify/memory/constitution.md` (v1.0.0). Mark each gate ✅ pass, ➖ not touched by this
feature, or ❌ violation. Every ❌ MUST name a decision (D-xx) in `docs/decisions.md` and appear in
Complexity Tracking.

| # | Gate | Check for this feature | Status |
|---|------|------------------------|--------|
| I | Desktop Fidelity (NON-NEGOTIABLE) | Every value ported from `docs/reference/index.html` (`.review*`, `.review-group*`, `.review-item*`, `.review-qty*`, `.plan*`, `.summary*`, `.button-primary`). Differences only D-01/D-02 numbers and D-28 (Cameras spacing, listed with real sizes); 2-digit stepper value widens its box (R-04, no change at 1 digit) | ✅ (differences documented, D-28) |
| II | Data-Driven UI | Lines, names, images, prices, plan title/accent and shipping all come from the catalog and selectors; thumbnail crop is data only where D-28 says (`thumbLayout`); the plan row is chosen by `billing`, not an id (R-02); quickstart §7 grep | ✅ |
| III | One Source of Truth for Quantities | Review lines dispatch the card's `changeQuantity` on the same `productId:variantId`; lines, totals, enabled states are selectors (`getReviewGroups`, `getTotals`, `canIncrease/canDecrease`); nothing stored | ✅ |
| IV | Pure, Tested Domain | No domain change. UI tests named after R11, R12, R15, R18, R19; schema tests for `thumbLayout` | ✅ |
| V | Accessible by Default | Native buttons with names (FR-011), `disabled` on locked/cap, `aria-live` value, sections with h3, descriptive thumbnail alt, decorative icons `alt=""`, focus kept on line removal (R-06) | ✅ |
| VI | Simplicity | No dependency, no new state; focus move without effects or ref registry (R-06); `variant` props only have the values used now | ✅ |
| VII | Structure and Naming | `review-panel/components/{review-group,review-line,plan-row,shipping-row,summary}`, each `.tsx` markup only, `use-*.ts`, `.module.css`, `.types.ts`, `index.ts`; `.constants.ts` only where needed; `docs/structure.md` updated for the two new rows | ✅ |

**Post-design re-check (after Phase 1)**: unchanged; all gates ✅. The visual differences are decisions
(D-27, D-28), not violations.

**Resolved during planning**:

1. **Which line is the plan** → `billing === "monthly"` (R-02), no id or group check.
2. **Price API** → `variant: "card" | "review"` replaces `layout`; summary formats totals with `formatPrice`
   so a $0.00 total never reads "FREE" (R-03, R-10).
3. **Stepper value for 10** → `min-width: 8px` instead of `width: 8px` (R-04).
4. **Focus after removal** → chosen in the click handler, before the dispatch (R-06).

**Requirement changes to state in the PR** (AGENTS.md): `shared/catalog-schema.test.ts` (new required
`thumbLayout`), `review-panel.test.tsx` (panel now needs the providers), `price` / product-card tests
(`layout="stacked"` → `variant="card"`). Existing `builder.test.tsx` / `app.test.tsx` stepper queries are
already scoped with `within(card)` (checked), so the new same-named review buttons (R-12) need no change
there; new tests scope with `within(card)` / `within(aside)` (R-13).

## Project Structure

### Documentation (this feature)

```text
specs/004-review-panel/
├── spec.md
├── plan.md                    # this file
├── research.md                # Phase 0: R-01 … R-13
├── data-model.md              # thumbLayout, derived data used, view models, seed values
├── quickstart.md              # validation per success criterion (+ by-hand checks)
├── contracts/
│   ├── catalog-changes.md     # D-28 schema + JSON
│   └── component-api.md       # props, DOM and accessible-name contracts
├── checklists/
│   └── requirements.md
└── tasks.md                   # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
shared/catalog-schema.ts (+ .test.ts)        # CHANGED — thumbLayout (D-28)
data/catalog.json                            # CHANGED — thumbLayout per product
docs/structure.md                            # CHANGED — plan-row, shipping-row; Price variant
src/components/
├── price/                                   # CHANGED — variant "card" | "review" (R-03) (+ test)
├── quantity-stepper/                        # CHANGED — review look, data-review-decrease (R-04) (+ test)
├── builder/components/product-card/         # CHANGED — Price variant="card"
└── review-panel/
    ├── review-panel.tsx, use-review-panel.ts, review-panel.types.ts, review-panel.module.css
    ├── review-panel.constants.ts            # REVIEW_HEADING_ID, intro text
    ├── review-panel.test.tsx                # CHANGED + R12, R15, R18, R19, FR-013, FR-014
    ├── index.ts
    └── components/
        ├── review-group/                    # section + h3 + ul (children)
        ├── review-line/                     # thumb preset, name, stepper, price; .constants (THUMB_LAYOUT_CLASS) (+ test)
        ├── plan-row/                        # icon, accented title, monthly price (+ test)
        ├── shipping-row/                    # settings.shipping; .constants (section name) 
        └── summary/                         # badge, pill, totals, savings, Checkout, Save; .constants (copy) (+ test)
```

**Structure Decision**: single Vite project, layout from `docs/structure.md`. `ReviewPanel` renders every
child (groups get their rows as children), so all children are flat under `review-panel/components/`
(R-01).

## Implementation Order (for `/speckit-tasks`)

Each step is one small commit once the gates pass; tests first in each step.

1. **Plan docs** + `docs/structure.md` → `docs: plan phase 003 review panel`.
2. **Catalog D-28**: schema tests → schema → JSON → `feat(data): review thumbnail presets (D-28)`.
3. **`Price` review variant** (+ card switched to `variant="card"`) → `feat(price): review price variant`.
4. **`QuantityStepper` review look** + test → `feat(stepper): review quantity stepper`.
5. **`ReviewLine`** + test (names, labels, thumb presets, struck price, disabled, FR-014 helper) →
   `feat(review): review line`.
6. **`PlanRow`** + test → `feat(review): plan row (D-27)`.
7. **`ShippingRow`** → `feat(review): shipping row`.
8. **`ReviewGroup`** → `feat(review): review group`.
9. **`Summary`** + test (seed numbers, savings ≤ 0) → `feat(review): summary`.
10. **`ReviewPanel`** composes all + changed shell tests + R12/R15/R18/R19/FR-013/FR-014 tests →
    `feat(review): live review panel synced with the builder`.
11. **Validate**: quickstart §1–7, fix fidelity, tick `docs/phases.md` Phase 003 →
    `docs: tick phase 003 checklist`.

## Risks

| Risk | Mitigation |
|---|---|
| Focus target is computed from the DOM and breaks if the markup changes | One selector (`[data-review-decrease]:not(:disabled)`) set by the stepper itself; FR-014 tests cover next / previous / heading |
| Removing the plan or a whole group moves the panel content under the pointer | Expected (FR-003a, no animation); the focus rule only covers keyboard |
| Hub `inset-8` 41×40 box vs 41×41 shifts the row by 1px | Part of the preset, checked in the fidelity pass |
| Price prop rename breaks the card | Same commit updates `ProductCard` and the price test |
| 2-digit value (10) overflows the 72px review stepper | `min-width: 8px` (R-04); checked by hand at the cap |
| Card and review buttons share names (R-12), and jsdom ignores `inert`, so `screen.getByRole` finds several | Every stepper query scoped with `within(card)` / `within(aside)`; existing queries already are (checked) |
| Letter-spacing literals drift from the reference | Each literal carries a comment naming its reference rule |

## Complexity Tracking

There are no constitution violations, so this table is empty on purpose.

| Violation (gate) | Decision | Why Needed | Simpler Alternative Rejected Because |
|------------------|----------|------------|-------------------------------------|
