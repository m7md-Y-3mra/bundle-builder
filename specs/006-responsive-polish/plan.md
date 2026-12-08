# Implementation Plan: Responsive & Polish (Phase 005)

**Branch**: `006-responsive-polish` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/006-responsive-polish/spec.md`

## Summary

Make the finished desktop page work from 1440px down to 320px with CSS only, check the desktop by hand,
and write the README:

- **Layout by CSS media queries** (R-01, R-02): desktop ≥ 1196px unchanged; `(width <= 1195px)` one column
  with the review below; `(768px < width <= 1195px)` stacked cards in a 3-column grid (D-31, D-36);
  `(width <= 768px)` phone sizes, row cards one per row, edge to edge (D-32, D-34). The card's `layout` prop is
  removed: one markup at every width, so the first frame is always right and resizing resets nothing.
- **Desktop safety**: builder column `minmax(0, 768px)` so a classic scrollbar at 1196px does not overflow
  (R-03); 1440px baseline before the first change, compared after each layout commit (R-11).
- **Builder**: the lone card moves inside the step's grid wrapper so the tablet grid holds every card (R-04).
- **Step**: "N selected" always rendered and described; visually hidden on collapsed steps above 768px (D-04,
  R-07). Phone icons scaled 20/26.
- **Heading**: `settings.pageTitle` "Let’s get started!" → one `h1`, hidden above 768px, visible on phones
  (D-33, R-08).
- **Touch**: `pointer: coarse` grows stepper hit areas to 44×44px and chips to 37px high with `::before`,
  no overlap (D-35, R-10).
- **Docs**: `docs/fidelity-checklist.md`, `README.md` (R-12).

Research: [research.md](./research.md) (R-01 … R-12). Values: [contracts/responsive-ui.md](./contracts/responsive-ui.md).

## Technical Context

**Language/Version**: TypeScript ~6.0.3 (strict) on Node 24 LTS (engines `>=22.12.0`, D-15)

**Primary Dependencies**: react / react-dom ^19.3, clsx ^2.1, zod ^4.6 (installed; no new dependency)

**Storage**: N/A (no change to saved data)

**Testing**: Vitest + jsdom + Testing Library for markup, names and data (jsdom does not apply media queries
or compute layout); layout, sizes, scroll and hit areas checked by hand in a real browser (D-14, R-11)

**Target Platform**: evergreen browsers (media query range syntax, `pointer` media feature); widths
1440 → 320px

**Project Type**: single-page web app (frontend)

**Performance Goals**: N/A (CSS only; no resize listeners)

**Constraints**: no change at ≥ 1196px except the scrollbar guard (Constitution I); breakpoints 1195 / 768px
(D-31); tokens only; sizes never grow as the screen narrows (D-34); no new controls

**Scale/Scope**: ~10 CSS modules, `builder.tsx`, `product-card.{tsx,types.ts}`, `step.tsx` + `use-step.ts`,
`app.tsx`, schema + catalog (1 field), ~5 test files, 2 new docs (`README.md`, `docs/fidelity-checklist.md`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Source: `.specify/memory/constitution.md` (v1.0.1). Mark each gate ✅ pass, ➖ not touched by this
feature, or ❌ violation. Every ❌ MUST name a decision (D-xx) in `docs/decisions.md` and appear in
Complexity Tracking.

| # | Gate | Check for this feature | Status |
|---|------|------------------------|--------|
| I | Desktop Fidelity (NON-NEGOTIABLE) | 1440px unchanged (baseline compared, R-11); tablet/phone values from `page-2.html` / `page-3.html` with documented exceptions (D-31, D-32, D-34, D-36); hit areas invisible (D-35); heading follows all three frames (D-33) | ✅ (differences recorded as D-31 – D-36) |
| II | Data-Driven UI | Heading text from `settings.pageTitle`; no product checks — the stacked media rule is the same for every card, radius from the existing `imageLayout` preset | ✅ |
| III | One Source of Truth for Quantities | No state change; layout is CSS only | ➖ |
| IV | Pure, Tested Domain | No domain change; schema field tested; UI tests named after D-04, D-33, R27 | ✅ |
| V | Accessible by Default | Same DOM and names at every width; collapsed count in the description; one `h1`; larger touch targets | ✅ |
| VI | Simplicity | CSS only, no `matchMedia`, no new dependency; `layout` prop removed | ✅ |
| VII | Structure and Naming | Changes stay in existing component folders; no new component | ✅ |

**Post-design re-check (after Phase 1)**: unchanged; all gates ✅.

**Decided during planning, confirmed by the user (2026-12-08)**:

1. **D-36 stacked card rule** (R-05): one media box (full width × 152px, square image 152px centered), desktop
   text sizes 16/12px, padding 11 / gap 13 for all, 10px footer gap on every card (no phone-only footer
   layout), phone icons scaled 20/26.
2. **D-35 split** (R-10): steppers 44×44px; chips 37px high (9 up / 2 down); wrapped-chip row gap 11px on touch.

3. **Footer wrap** (R-06, D-36): `flex-wrap: wrap` at every width; in practice only the plan card below a
   ~338px viewport wraps, its price right-aligned under the stepper.

**Text fixes made with this plan**: FR-005 and D-31 allow the builder to lose up to one scrollbar width near
1196px (R-03); SC-001 adds "1196px with a classic scrollbar"; the "touch laptop" edge case corrected
(`pointer: coarse` follows the primary pointer, R-10); D-26 amended (no `layout` prop, R-01); D-36 added.

**Requirement changes to state in the PR** (AGENTS.md):
- `step.test.tsx` "collapsed step shows the down caret and no selected text" → the count is in the DOM and the
  description on every step (D-04); desktop screen-reader users now also hear it.
- `app.test.tsx` heading "Build your security system" → "Let’s get started!" from the catalog (D-33).
- Schema tests: `settings.pageTitle` required; every catalog fixture gains it.
- Tests passing `layout="row"` drop the prop (R-01).

## Project Structure

### Documentation (this feature)

```text
specs/006-responsive-polish/
├── spec.md
├── plan.md                    # this file
├── research.md                # R-01 … R-12
├── data-model.md              # settings.pageTitle
├── quickstart.md              # baseline, widths, layouts, touch, fidelity, README
├── contracts/
│   └── responsive-ui.md       # values per width range, hit areas, a11y
├── checklists/
│   └── requirements.md
└── tasks.md                   # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
shared/catalog-schema.ts (+ test)                    # CHANGED — settings.pageTitle
data/catalog.json                                    # CHANGED — "Let’s get started!"
src/app/app.tsx, app.module.css, app.test.tsx        # CHANGED — h1 from data; grid minmax; tablet/phone page
src/components/builder/
├── builder.tsx, builder.module.css (+ test)         # CHANGED — lone card inside .grid; 3-col / phone rules
└── components/
    ├── step/step.tsx, use-step.ts, step.module.css (+ test)   # CHANGED — count always; phone sizes
    └── product-card/
        ├── product-card.types.ts, product-card.tsx (+ test)   # CHANGED — no layout prop
        ├── product-card.module.css                            # CHANGED — stacked (tablet), phone row, footer wrap
        └── components/variant-chips/variant-chips.module.css  # CHANGED — wrap; coarse hit area
src/components/quantity-stepper/quantity-stepper.module.css    # CHANGED — coarse hit areas; review btn relative
src/components/review-panel/
├── review-panel.module.css                          # CHANGED — width 100%; phone radius, sizes
└── components/{review-line,plan-row,summary}/*.module.css, src/components/price/price.module.css
                                                     # CHANGED — phone sizes, price column, totals wrap
docs/fidelity-checklist.md                           # NEW
README.md                                            # NEW
docs/decisions.md, docs/phases.md                    # CHANGED — D-26/D-31 text, D-36; tick at the end
```

**Structure Decision**: single Vite project, layout from `docs/structure.md`; no new component or folder.

## Implementation Order (for `/speckit-tasks`)

Each step is one small commit once the gates pass; tests first where markup changes.

1. **Plan docs** → `docs: plan phase 005 responsive & polish`.
2. **Baseline**: record the 1440px boxes and screenshot (quickstart §0); no commit.
3. **Heading**: schema + catalog `pageTitle`, App `h1`, tests → `feat(app): page heading from the catalog (D-33)`.
4. **Card markup**: drop `layout`; lone card inside `.grid`; tests → `refactor(builder): one grid per step, no
   layout prop (R-01, R-04)`; compare with the baseline.
5. **Desktop guard**: `minmax(0, …)` builder column → `fix(app): no overflow at 1196px with a scrollbar`.
6. **Tablet**: page one column, review full width, 3-column grid, stacked card → `feat(builder): tablet layout
   (D-31, D-36)`.
7. **Phone**: page edge to edge, heading visible, step sizes, row cards, footer wrap, review sizes, totals wrap
   → `feat: phone layout (D-32, D-34)`.
8. **Collapsed counts**: tests, step markup and CSS → `feat(step): counts on collapsed steps on phones (D-04)`.
9. **Touch hit areas** → `feat: larger touch targets (D-35)`.
10. **Fidelity pass**: `docs/fidelity-checklist.md`, fixes found → `docs: fidelity checklist` (+ `fix(...)`).
11. **README** → `docs: README`; clean-clone check (quickstart §7).
12. **Validate**: quickstart §1–§7, tick `docs/phases.md` Phase 005 → `docs: tick phase 005 checklist`.

## Risks

| Risk | Mitigation |
|---|---|
| A layout change moves something at 1440px | Baseline before step 4; compare after steps 4–9; desktop rules untouched outside media queries |
| Moving the lone card into `.grid` shifts it | `align-self: center` and the same 15px gap; checked against the baseline |
| Classic scrollbar overflow at 1196–1211px | `minmax(0, 768px)` builder column (R-03); checked with a classic scrollbar |
| 768.5px under zoom matches no query | Range syntax `(768px < width <= 1195px)` (R-02) |
| Plan card price clipped below ~338px | Footer wraps at every width (R-06, D-36); checked at 320 / 360px and in the fidelity checklist |
| Hit areas overlap or get clipped | Per-control insets from R-10; card clips 1px only; checked with touch emulation |
| Tests can't see CSS | Markup/name tests only; layout checks are manual and listed in quickstart |

## Complexity Tracking

There are no constitution violations, so this table is empty on purpose.

| Violation (gate) | Decision | Why Needed | Simpler Alternative Rejected Because |
|------------------|----------|------------|-------------------------------------|
