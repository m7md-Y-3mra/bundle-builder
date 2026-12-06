# Implementation Plan: Data & State (Phase 001)

**Branch**: `002-data-state` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-data-state/spec.md`

## Summary

Build the data and rules under the bundle builder, with no styled UI. Specifically:

- **Catalog:** write `data/catalog.json` with all 9 products, the 4 steps, the review groups, the seed and the settings. It is validated by one Zod schema with cross-reference checks (`shared/catalog-schema.ts`).
- **State:** a pure, catalog-aware reducer over a sparse quantity map keyed `productId:variantId`, plus an active variant per product that can be `null` (D-19).
- **Selectors:** every derived value — counts, selected state, review lines, totals, savings, financing — is computed in integer cents and never stored.
- **Save/load:** save writes only lines with quantity > 0 under `bundle-builder:v1`. Load validates, fills missing lines with 0, gives locked products their seed quantity and lowers over-cap quantities to the cap (D-20, D-21). Unknown ids or an invalid shape fall back to the whole seed (D-09).
- **Shell:** three React contexts (catalog, state, dispatch), and an app shell that loads the catalog asynchronously with loading and error states (D-13).

The research behind these choices is in [research.md](./research.md) (R-01 … R-12).

## Technical Context

**Language/Version**: TypeScript ~6.0.3 (strict) on Node 24 LTS (engines `>=22.12.0`, D-15)

**Primary Dependencies**: react / react-dom ^19.3, zod ^4.6 (already installed; no new dependency)

**Storage**: browser `localStorage`, key `bundle-builder:v1`. This phase adds the save/load logic only; the UI wiring comes in Phase 004.

**Testing**: Vitest ^5.1 + jsdom + @testing-library/react (+ jest-dom). Domain tests are pure. The provider and app tests use RTL with `vi.mock("../api")`.

**Target Platform**: modern evergreen browsers; dev and CI on Node 22.12+/24

**Project Type**: single-page web app (frontend). A small API comes in Phase 006, reusing `shared/`.

**Performance Goals**: N/A. There are 9 products and selectors are O(lines), so each dispatch recomputes in microseconds.

**Constraints**:
- Money is integer cents.
- `src/domain/` stays pure: storage only in `persistence.ts`, behind injectable access.
- No product names, prices or ids in code (Principle II).
- Lint must pass with zero warnings.

**Scale/Scope**: about 9 source files plus about 9 test files, 1 JSON file and 2 tsconfig edits

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Source: `.specify/memory/constitution.md` (v1.0.0). Mark each gate ✅ pass, ➖ not touched by this
feature, or ❌ violation. Every ❌ MUST name a decision (D-xx) in `docs/decisions.md` and appear in
Complexity Tracking.

| # | Gate | Check for this feature | Status |
|---|------|------------------------|--------|
| I | Desktop Fidelity (NON-NEGOTIABLE) | No styled UI in this phase. Catalog texts, alt texts, image files and chip order are copied from `docs/reference/index.html` ([contracts/catalog-json.md](./contracts/catalog-json.md)). The seed reproduces the design's first load (R24), including no pressed chip on Floodlight v2 / Battery Cam Pro (D-19). Known number differences are D-01/D-02. The loading and error lines are unstyled text required by D-13 | ✅ |
| II | Data-Driven UI | All 9 products, steps, review groups, seed and settings live in `data/catalog.json` behind `catalogSchema`. Rules are data: `locked`, `maxQuantity`, `maxQuantityPerLine`, `billing`. No product names, prices or productId checks in code (quickstart §8 grep) | ✅ |
| III | One Source of Truth for Quantities | One sparse `quantities` map keyed `productId:variantId`. Card and review use the same `changeQuantity` action with an explicit variant (R-06). Every derived value is a selector in `selectors.ts` | ✅ |
| IV | Pure, Tested Domain | `line-key`, `money`, `bundle-reducer` and `selectors` have no React, DOM or storage. `persistence.ts` is the only storage user, with injectable storage. Money is in cents (R-07). Each file has a co-located `*.test.ts`. Tests are named after R3, R10–R12, R18, R22 and R24, plus the clarification test names | ✅ |
| V | Accessible by Default | Loading uses `role="status"` and the error uses `role="alert"`. No controls yet. Selectors expose the data Phase 002 needs for a11y: the label for the variant "+" adds (D-19) and `canIncrease`/`canDecrease` for the `disabled` attribute | ✅ |
| VI | Simplicity | Only `useReducer` and Context, no new dependency. `useEffect` load instead of Suspense and an error boundary (R-10). Nothing outside the brief beyond D-07 and D-19–D-21 | ✅ |
| VII | Structure and Naming | `src/domain/` files match the `docs/structure.md` table. `src/state/` has the provider, contexts and hooks. `src/app/` gets `use-app.ts` + `app.types.ts`. Kebab-case files and camelCase hooks. One addition: `useCatalog()` (R-09). `docs/structure.md` gets updated with it | ✅ |

**Post-design re-check (after Phase 1)**: unchanged. Every gate is ✅ and there are no violations.

**Flags for the user (no violation)**:
1. **`CatalogContext` / `useCatalog()`** (R-09): D-12 names two contexts. A third, read-only context
   for the static catalog avoids prop drilling and never re-renders. AGENTS.md "Read state with
   `useBundleState()`" still holds. If you want this recorded as a decision, it would be D-22.
2. **Normalization refinement** (research R-05): when saved data has quantities for a product but no
   active variant, the first variant with quantity > 0 becomes active instead of `null`. This keeps the card and
   "+" consistent. The UI can't reach that state; only edited storage can. It refines spec FR-027 for
   that case only.
3. **App placeholder test** changes: the shell is now async, so the heading appears after loading.
   The requirement changed, so per AGENTS.md the PR must say so.

## Project Structure

### Documentation (this feature)

```text
specs/002-data-state/
├── spec.md
├── plan.md                  # this file
├── research.md              # Phase 0: R-01 … R-12
├── data-model.md            # Phase 1: catalog, snapshot, state, transitions, selectors, saved bundle
├── quickstart.md            # Phase 1: validation commands per success criterion
├── contracts/
│   ├── catalog-json.md      # every catalog string, path and id
│   └── module-api.md        # exports used by Phases 002–004
├── checklists/
│   └── requirements.md
└── tasks.md                 # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
data/catalog.json                    # NEW — steps, reviewGroups, products, seed, settings
shared/
├── catalog-schema.ts                # NEW — catalogSchema, bundleSnapshotSchema, z.infer types
└── catalog-schema.test.ts           # NEW
src/
├── api/
│   ├── fetch-catalog.ts             # NEW — Promise<Catalog>, validates local JSON
│   ├── fetch-catalog.test.ts        # NEW — resolves; every src exists in public/
│   └── index.ts                     # NEW
├── domain/
│   ├── line-key.ts (+ .test.ts)     # NEW
│   ├── money.ts (+ .test.ts)        # NEW
│   ├── bundle-reducer.ts (+ .test.ts)  # NEW — state, actions, normalizeSnapshot, createInitialState, createBundleReducer
│   ├── selectors.ts (+ .test.ts)    # NEW
│   └── persistence.ts (+ .test.ts)  # NEW
├── state/
│   ├── bundle-context.ts            # NEW — CatalogContext, BundleStateContext, BundleDispatchContext
│   ├── bundle-provider.tsx          # NEW
│   ├── bundle-provider.test.tsx     # NEW
│   ├── use-catalog.ts               # NEW
│   ├── use-bundle-state.ts          # NEW
│   ├── use-bundle-dispatch.ts       # NEW
│   └── index.ts                     # NEW
└── app/
    ├── app.tsx                      # CHANGED — loading / error / ready
    ├── use-app.ts                   # NEW — LoadState + fetchCatalog effect
    ├── app.types.ts                 # NEW — LoadState
    └── app.test.tsx                 # CHANGED — async shell (requirement changed)
tsconfig.app.json                    # CHANGED — include "shared", exclude its tests, resolveJsonModule
tsconfig.test.json                   # CHANGED — include "shared/**/*.test.ts", resolveJsonModule
docs/structure.md                    # CHANGED — useCatalog in src/state/
```

**Structure Decision**: single Vite project at the repository root, following `docs/structure.md`. `shared/` stays outside `src/` so the Phase 006 server can import it, and both tsconfigs cover it (R-11). The domain test files sit next to their sources (Principle IV).

## Implementation Order (for `/speckit-tasks`)

Each step is one small commit once the gates pass (AGENTS.md "commit small"). Write the tests first in each step.

1. **Plan docs commit**: plan, research, data-model, contracts and quickstart → `docs: plan phase 001 data & state`.
2. **tsconfig coverage** (R-11) → `chore: type-check shared/ and JSON imports`.
3. **Schema + catalog**: `catalog-schema.test.ts` (real catalog plus broken copies) → `catalog-schema.ts` → `data/catalog.json` from [contracts/catalog-json.md](./contracts/catalog-json.md) → `feat(data): catalog schema and catalog JSON`.
4. **fetchCatalog** + test (including "every src exists") → `feat(api): fetchCatalog returns validated local catalog`.
5. **line-key + money** with tests → `feat(domain): line keys and cents math`.
6. **Reducer**: `normalizeSnapshot`, `createInitialState`, `createBundleReducer`. Tests: R10–R12, D-19, locked, caps, unknown ids, no-op identity → `feat(domain): bundle reducer`.
7. **Selectors**: the SC-001 table, R3, D-05, D-08, group order, `canIncrease`/`canDecrease` → `feat(domain): selectors for counts, review lines and totals`.
8. **Persistence**: save shape, round-trip, every fallback, D-20/D-21 tests → `feat(domain): save and read saved bundle`.
9. **State**: contexts, provider, hooks + test → `feat(state): bundle provider and hooks`; update `docs/structure.md`.
10. **App shell**: `use-app.ts`, `app.types.ts`, `app.tsx`, updated test → `feat(app): load catalog with loading and error states`.
11. **Validate**: run [quickstart.md](./quickstart.md) §1–8, then tick the `docs/phases.md` Phase 001 checklist → `docs: tick phase 001 checklist`.

## Risks

| Risk | Mitigation |
|---|---|
| A typo in catalog strings or paths breaks fidelity in Phase 002 | Strings come from [contracts/catalog-json.md](./contracts/catalog-json.md), which is copied from the reference. A test checks every `src` exists in `public/` |
| Float math in totals | Cents only. `divideRoundHalfUp` is integer math (R-07). The SC-001 test asserts exact integers |
| The schema is too loose and bad data reaches the reducer | Cross-reference `superRefine` (R-04), with one negative test per rule |
| `localStorage` throws on access (blocked storage, Safari private mode) | Access happens inside `try`, storage is injectable, and tests cover a throwing storage (R-08) |
| The StrictMode double effect fires two loads or sets state after unmount | The effect uses an "ignore" flag (R-10) |
| Type-checked lint fails on `shared/*.ts` | `shared` is in the tsconfig `include` lists (R-11) |
| Reducer re-renders on no-op actions | A no-op returns the same object, and a test asserts identity (`toBe`) |

## Complexity Tracking

There are no constitution violations, so this table is empty on purpose.

| Violation (gate) | Decision | Why Needed | Simpler Alternative Rejected Because |
|------------------|----------|------------|-------------------------------------|
