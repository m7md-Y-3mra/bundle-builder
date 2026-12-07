# Implementation Plan: Persistence & Checkout (Phase 004)

**Branch**: `005-persistence` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/005-persistence/spec.md`

## Summary

Give the two summary buttons from Phase 003 their behavior and load the saved system on start, using the
Phase 001 persistence functions unchanged (R-01):

- **Restore (R22)**: `BundleProvider`'s lazy init becomes
  `(c) => createInitialState(c, readSavedBundle(c))`, so the first render is the saved system (no seed flash,
  D-10/D-12). Invalid, unknown or unreadable data → seed; missing → 0; over cap → cap (D-09, D-20, D-21).
- **Save (R21)**: `use-summary.ts` calls `saveBundle(state)` on click only and shows "Saved ✓" or
  "Couldn’t save" for 2 s in the link (D-09, D-30), announced through an always-present hidden status region.
- **Checkout (R20)**: an always-present `role="status"` message under the button shows "Checkout isn’t
  available in this demo." for 4 s (D-29). Empty regions take no space, so the 1440px layout is unchanged
  (R-05).
- **Timers**: one small local `useFlash` hook — restart on repeat click, cleared on unmount (R-04).

Research: [research.md](./research.md) (R-01 … R-11).

## Technical Context

**Language/Version**: TypeScript ~6.0.3 (strict) on Node 24 LTS (engines `>=22.12.0`, D-15)

**Primary Dependencies**: react / react-dom ^19.3, clsx ^2.1, zod ^4.6 (installed; no new dependency)

**Storage**: browser `localStorage`, key `bundle-builder:v1` (D-09), accessed only by
`src/domain/persistence.ts` ([contracts/saved-data.md](./contracts/saved-data.md))

**Testing**: Vitest ^5.1 + jsdom + @testing-library/react + user-event + jest-dom. `localStorage` cleared
before every test (R-07); fake timers only in synchronous `Summary` renders (R-08); re-mount tests through
`App` with mocked `fetchCatalog` and real timers; failing storage via `Storage.prototype` spies.

**Target Platform**: evergreen browsers; desktop 1440px is the fidelity target; tablet/phone are Phase 005

**Project Type**: single-page web app (frontend)

**Performance Goals**: N/A (one synchronous read of a < 1 KB JSON at start; one write per click)

**Constraints**: save only on click (D-09); no layout change at 1440px while no message shows
(Constitution I); exact copy with U+2019 apostrophes; live regions are `role="status"` (implicit
`aria-live="polite"`) and never wrap the totals (Phase 003 FR-021); zero lint warnings (`react-hooks` compiler rules)

**Scale/Scope**: 1 provider line, 1 summary component (hook, markup, types, constants, CSS) changed,
`setup-tests.ts` + 3 test files changed; no domain, catalog or schema change

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Source: `.specify/memory/constitution.md` (v1.0.0). Mark each gate ✅ pass, ➖ not touched by this
feature, or ❌ violation. Every ❌ MUST name a decision (D-xx) in `docs/decisions.md` and appear in
Complexity Tracking.

| # | Gate | Check for this feature | Status |
|---|------|------------------------|--------|
| I | Desktop Fidelity (NON-NEGOTIABLE) | Button and link looks unchanged; empty status regions take no space (wrapper + `:not(:empty)` margin, hidden region out of flow, R-05); new texts are decisions D-29 (message, savings text style in label color, tokens only) and D-30 (text swap only) | ✅ (new UI recorded as D-29, D-30) |
| II | Data-Driven UI | No product data touched; UI copy and durations are constants in `summary.constants.ts` | ✅ |
| III | One Source of Truth for Quantities | Save serialises the one `BundleState`; restore builds the one initial state; save/checkout status is UI state, not bundle state, and is never derived from or stored in it | ✅ |
| IV | Pure, Tested Domain | No domain change; `persistence.ts` stays the only storage access. UI tests named after R20, R21, R22 (+ FR ids) | ✅ |
| V | Accessible by Default | Native buttons; results announced via `role="status"` regions (implicit `aria-live="polite"` under ARIA) present from the first render; repeat announcements via keyed span; focus never moves | ✅ |
| VI | Simplicity | React built-ins only (`useState`, `useEffect`); no new file or component beyond what exists; no new dependency | ✅ |
| VII | Structure and Naming | Changes stay in `summary/` (`.tsx` markup only, logic in `use-summary.ts`, copy in `.constants.ts`) and `state/bundle-provider.tsx`; no new folder; `docs/structure.md` unchanged | ✅ |

**Post-design re-check (after Phase 1)**: unchanged; all gates ✅.

**Resolved during planning**:

1. **Where to read** → reducer lazy init in `BundleProvider` (R-02), not an effect.
2. **Live regions vs. fidelity** → always-present regions that take no space while empty (R-05).
3. **Repeat announcements** → keyed `<span>` inside the region (R-05).
4. **Timer tests** → fake timers only with synchronous renders (R-08).

**Requirement changes to state in the PR** (AGENTS.md, R-10): `summary.test.tsx` "FR-020: clicking Checkout
and Save my system for later changes nothing" is replaced (Phase 004 replaces Phase 003 FR-020);
`app.test.tsx` "renders the builder and review panel inside main …" checks the loading text is gone instead
of "no status role" (the summary now always has status regions).

## Project Structure

### Documentation (this feature)

```text
specs/005-persistence/
├── spec.md
├── plan.md                    # this file
├── research.md                # Phase 0: R-01 … R-11
├── data-model.md              # saved system, save status, checkout message, SummaryView changes
├── quickstart.md              # validation per success criterion (+ by-hand checks)
├── contracts/
│   ├── saved-data.md          # bundle-builder:v1 format, write and read rules
│   └── summary-ui.md          # Save / Checkout DOM, a11y and timing contract
├── checklists/
│   └── requirements.md
└── tasks.md                   # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/setup-tests.ts                                   # CHANGED — clear localStorage before each test (R-07)
src/state/
├── bundle-provider.tsx                              # CHANGED — lazy init reads the saved system (R-02)
└── bundle-provider.test.tsx                         # CHANGED + FR-009 no-flash, invalid/unreadable → seed
src/components/review-panel/components/summary/
├── summary.tsx                                      # CHANGED — onClick, wrapper, two status regions
├── use-summary.ts                                   # CHANGED — onSave, onCheckout, useFlash (R-03, R-04)
├── summary.types.ts                                 # CHANGED — saveStatus, checkoutMessage, handlers
├── summary.constants.ts                             # CHANGED — texts and durations
├── summary.module.css                               # CHANGED — .message (R-06)
└── summary.test.tsx                                 # CHANGED — FR-020 test replaced; Save/Checkout tests
src/app/app.test.tsx                                 # CHANGED — R21/R22 re-mount tests; status assertion (R-10)
docs/phases.md                                       # CHANGED — tick Phase 004 at the end
```

**Structure Decision**: single Vite project, layout from `docs/structure.md`. Save and Checkout stay in the
existing private `summary/` component (R-03); no new folders.

## Implementation Order (for `/speckit-tasks`)

Each step is one small commit once the gates pass; tests first in each step.

1. **Plan docs** → `docs: plan phase 004 persistence`.
2. **Test isolation**: `setup-tests.ts` clears `localStorage` before each test →
   `test: clear localStorage before each test`.
3. **Restore on load**: provider tests (FR-009 synchronous first state, invalid JSON / unknown id /
   `getItem` throws → seed) → provider lazy init → `feat(state): restore the saved system on load (R22)`.
4. **Save feedback**: summary tests (first real round trip, "Saved ✓" 2 s, restart, bundle change does not
   end it, `setItem` throws → "Couldn’t save", focus stays, hidden status text, unmount clears timers) →
   constants, types, `useFlash`, `onSave`, markup → replace the FR-020 test and fix the App status assertion
   in the same commit → `feat(review): save my system for later (R21, D-09, D-30)`.
5. **Checkout message**: summary tests (R20 message + nothing changes + nothing saved, 4 s, restart / one
   message, empty region on first render, focus stays) → `onCheckout`, wrapper, `.message` CSS →
   `feat(review): checkout confirmation (R20, D-29)`.
6. **Re-mount tests**: App tests for US1 (restore exact incl. active variant at 0, two colors, step 1 open,
   no notice), US2 (no save → seed; save then change → saved; newer save replaces), US3 (invalid, unknown id,
   over cap, all-zero, product added after save) → `test(app): save, re-mount and restore (R21, R22)`.
7. **Validate**: quickstart §1–§7 by hand, fidelity check at 1440px, tick `docs/phases.md` Phase 004 →
   `docs: tick phase 004 checklist`.

## Risks

| Risk | Mitigation |
|---|---|
| Saved data leaks between tests once the provider reads `localStorage` | Global `beforeEach` clear in `setup-tests.ts`, guarded for node-env files (R-07) |
| Always-present status regions add a flex gap and move the Save link | Message inside a plain wrapper with 0 height when empty; hidden region is `position: absolute`; checked by hand at 1440px (quickstart §6.3) |
| Live region inserted with its text is not announced | Regions rendered empty from the first render; text changes inside them (R-05) |
| Same result twice is not re-announced | New keyed `<span>` per click (R-05) |
| Testing Library async helpers hang under Vitest fake timers (`globals: false`) | Fake timers only in synchronous `Summary` renders; `act` around every advance; real timers restored in `afterEach` (R-08) |
| A restore in an effect would still pass App-level tests | Provider test asserts the first synchronous `result.current` (R-09) |
| New `status` regions break `getByRole("status")` assumptions | Only `app.test.tsx` asserts on it; changed (R-10); new tests scope with `within(summary)` |
| `react-hooks` compiler lint flags setState in effects or ref reads in render | setState only in the click handler and the timeout callback; lint the hook as soon as it exists |
| `Storage.prototype` spies leak into other tests | `vi.restoreAllMocks()` in `afterEach` of the files that spy |

## Complexity Tracking

There are no constitution violations, so this table is empty on purpose.

| Violation (gate) | Decision | Why Needed | Simpler Alternative Rejected Because |
|------------------|----------|------------|-------------------------------------|
