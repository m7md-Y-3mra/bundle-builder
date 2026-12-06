---
description: "Task list for Phase 001 · Data & State"
---

# Tasks: Data & State (Phase 001)

**Input**: Design documents from `specs/002-data-state/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/catalog-json.md](./contracts/catalog-json.md),
[contracts/module-api.md](./contracts/module-api.md), [quickstart.md](./quickstart.md)

**Tests**: REQUIRED by Constitution Principle IV. Every domain function gets a co-located `*.test.ts`;
behavior tests are named after the requirement, e.g. `it("R12: switching variant keeps the other line", …)`.
Test names fixed by the spec's Clarifications MUST be used verbatim. Write each test first and see it
fail before the implementation task that follows it.

**Organization**: Tasks are grouped by user story (spec.md US1–US5). Money is integer cents everywhere;
no product name, price or id may appear in non-test code (Principle II).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 … US5 from spec.md
- **Commit** lines mark where the gates (`npm run lint && npm run typecheck && npm test`, plus
  `npm run format`) must pass and a small commit is made (AGENTS.md "commit small"). Commit messages end
  with the attribution trailer from the session.

## Path Conventions

- `data/catalog.json`, `shared/catalog-schema.ts` at the repo root; app code in `src/api/`,
  `src/domain/`, `src/state/`, `src/app/` (`docs/structure.md`).
- Tests are co-located next to the file they test. File-system tests start with
  `// @vitest-environment node` (Phase 000 convention).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: make `shared/` and JSON imports type-checked and linted (research R-11).

- [x] T001 [P] In `tsconfig.app.json` set `"include": ["src", "shared"]`, add `"shared/**/*.test.ts"` to `"exclude"`, and add `"resolveJsonModule": true` to `compilerOptions`
- [x] T002 [P] In `tsconfig.test.json` add `"shared/**/*.test.ts"` to `"include"` and `"resolveJsonModule": true` to `compilerOptions`
- [x] T003 Verify with `npx tsc -p tsconfig.app.json --showConfig` (shows `resolveJsonModule: true`, `shared` included) and `npm run lint && npm run typecheck && npm test`. **Commit**: `chore: type-check shared/ and JSON imports`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: catalog schema + data, line keys, money math, state types and initial state. Every user
story needs these.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

### Catalog schema and data

- [x] T004 Write failing tests in `shared/catalog-schema.test.ts` (`// @vitest-environment node`): (a) `data/catalog.json` parses with `catalogSchema`; (b) one rejection test per cross-reference rule in data-model §1 "Cross-reference rules", each on a `structuredClone` of the real catalog with one field broken: duplicate product id, duplicate variant id in one product, unknown `stepId`, unknown `groupId`, a step with no products, a variant with id `"default"`, `titleAccent` that does not end `title`, seed line key with unknown product, seed line key with unknown variant, `default` key on a product that has variants, seed quantity above the line cap (e.g. `cam-unlimited:default: 2`), seed quantity negative or non-integer, seed active variant on a product without variants, seed active variant with an unknown variant id; (c) "data/catalog.json content": every `src`/`icon` path in steps, products, variants and `settings.shipping` exists under `public/` (strip the leading `/`); product ids, titles, step ids and review-group order equal [contracts/catalog-json.md](./contracts/catalog-json.md); seed equals data-model §2
- [x] T005 Implement `shared/catalog-schema.ts` with zod 4 per [data-model.md §1](./data-model.md) and [contracts/catalog-json.md "Exports"](./contracts/catalog-json.md): sub-schemas `imageSchema {src, alt}`, `swatchSchema {src}`, `variantSchema`, `stepSchema`, `reviewGroupSchema`, `productSchema` (prices `z.int().nonnegative()`, `billing: z.enum(["once","monthly"])`, optional `titleAccent`, `description`, `learnMoreUrl`, `compareAtPrice`, `badge`, `variants` min 2, `locked`, `maxQuantity` int ≥ 1, plus a `.refine` that `title.endsWith(titleAccent)`), `settingsSchema {financingMonths, maxQuantityPerLine, shipping {title, icon, price, compareAtPrice}}`, `bundleSnapshotSchema {quantities: record<string, int ≥ 0>, activeVariants: record<string, string | null>}`, and root `catalogSchema` with one `.superRefine` that enforces every cross-reference rule (ctx.addIssue `code: "custom"` with a `path`). Export the schemas and `z.infer` types `Catalog`, `Step`, `ReviewGroup`, `Product`, `Variant`, `Settings`, `BundleSnapshot`. The line-cap rule here is an inline `Math.min(settings.maxQuantityPerLine, product.maxQuantity ?? Infinity)` (shared must not import `src/`)
- [x] T006 Create `data/catalog.json` with exactly the content of [contracts/catalog-json.md](./contracts/catalog-json.md) and [data-model.md "Catalog content" + §2 seed](./data-model.md): 4 steps, 4 review groups (cameras, sensors, accessories, plan), 9 products in contract order with prices in cents (2798/3598, 3498/3998, 6998/8998, 6998, 8998, 999/1299, 2999, 0/2992, 2098), badges, `billing` (`monthly` only on `cam-unlimited`), `titleAccent: "Unlimited"`, `maxQuantity: 1` on the plan, `locked: true` on the hub, `learnMoreUrl: "#"` on the 5 camera products, variants with swatches in chip order, the seed (6 lines, active variants only for `wyze-cam-v4` and `wyze-cam-pan-v3` = `white`), settings (`financingMonths: 12`, `maxQuantityPerLine: 10`, shipping "Fast Shipping", `/assets/icon-delivery.svg`, 0, 599). Run T004's tests green. **Commit**: `feat(data): catalog schema and catalog JSON`

### Line keys and money

- [x] T007 [P] Write failing tests in `src/domain/line-key.test.ts`: `lineKey("p", "v")` → `"p:v"`; `lineKey("p")` and `lineKey("p", null)` → `"p:default"`; `DEFAULT_VARIANT_ID === "default"`; `productVariantIds` returns variant ids in catalog order for a product with variants and `["default"]` for one without (use products from `data/catalog.json`)
- [x] T008 [P] Write failing tests in `src/domain/money.test.ts`: `formatPrice(2798)` → `"$27.98"`, `formatPrice(0)` → `"$0.00"`, `formatPrice(20987)` → `"$209.87"`, `formatPrice(123456)` → `"$1,234.56"`; `divideRoundHalfUp(19988, 12)` → 1666, `divideRoundHalfUp(18, 12)` → 2 (1.5 → 2, tie rounds up), `divideRoundHalfUp(17, 12)` → 1, `divideRoundHalfUp(0, 12)` → 0, exact division `divideRoundHalfUp(24, 12)` → 2
- [x] T009 [P] Implement `src/domain/line-key.ts` per [contracts/module-api.md](./contracts/module-api.md): `DEFAULT_VARIANT_ID`, `type LineKey = \`${string}:${string}\``, `lineKey(productId, variantId?)`, `productVariantIds(product)` (types from `shared/catalog-schema.ts`)
- [x] T010 [P] Implement `src/domain/money.ts`: `formatPrice(cents)` with `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })` on `cents / 100` (the only place cents become dollars), `divideRoundHalfUp(cents, divisor)` = `Math.floor((2 * cents + divisor) / (2 * divisor))` (research R-07). Run T007–T008 green. **Commit**: `feat(domain): line keys and cents math`

### State types, normalization, initial state

- [x] T011 Write failing tests in `src/domain/bundle-reducer.test.ts` (describe "normalizeSnapshot / createInitialState"), per [data-model.md §4](./data-model.md): `createInitialState(catalog)` from the seed → `quantities` has exactly the 6 seed keys with seed values and `activeVariants` equals `{ "wyze-cam-v4": "white", "wyze-cam-pan-v3": "white", "wyze-cam-floodlight-v2": null, "wyze-battery-cam-pro": null }` (D-19; no entry for products without variants); `createInitialState(catalog, null)` equals the seed state; `normalizeSnapshot` drops zero quantities, clamps a quantity above the cap to the cap (`wyze-cam-v4:black: 15` → 10, `cam-unlimited:default: 2` → 1), sets a locked product to its seed quantity whether missing or different (`wyze-sense-hub:default: 5` → 1; missing → 1), sets a missing active variant to `null` when the product total is 0 and to the first variant in catalog order with quantity > 0 when it has units (`wyze-cam-floodlight-v2:black: 2` with no active → `"black"`), treats an active variant that is not one of the product's variants as missing
- [x] T012 Implement in `src/domain/bundle-reducer.ts`: types `BundleState` and `BundleAction` (both action shapes from [contracts/module-api.md](./contracts/module-api.md), reducer body comes in US2/US3), `normalizeSnapshot(catalog, snapshot)` and `createInitialState(catalog, saved?)` (= `normalizeSnapshot(catalog, saved ?? catalog.seed)`). Add `getLineCap(catalog, productId)` to `src/domain/selectors.ts` (= min of `settings.maxQuantityPerLine` and `product.maxQuantity`) and use it here; cover `getLineCap` in `src/domain/selectors.test.ts` (Cam v4 → 10, plan → 1). Run T011 green. **Commit**: `feat(domain): bundle state and initial state from seed`

**Checkpoint**: catalog validated, seed state builds — user stories can start.

---

## Phase 3: User Story 1 - First load reproduces the design's bundle (Priority: P1) 🎯 MVP

**Goal**: every number the review panel will show is derived correctly from the seed (R3, R18, R24,
D-01, D-02, D-05, D-08, D-16).

**Independent Test**: `npx vitest run src/domain/selectors.test.ts` — the SC-001 table passes with no UI.

### Tests for User Story 1 ⚠️

- [x] T013 [US1] Write failing tests in `src/domain/selectors.test.ts` on `createInitialState(catalog)`: `it("R3: seed gives Cameras 2 selected, Plan 1, Sensors 2, Accessories 1")` via `getStepSelectedCount`; `it("D-05: seed selects Cam v4, Pan v3, plan, Motion Sensor, Hub, MicroSD and not Floodlight, Doorbell, Battery Cam Pro")` via `isProductSelected`; `getLineQuantity` / `getProductTotalQuantity` basics; `it("R24: seed review lines are 6 lines in groups Cameras, Sensors, Accessories, Plan with no (Color) in any name")` via `getReviewGroups` — assert group ids in order, line order inside groups, each line's `priceCents` and `compareAtCents` from the SC-001 table (2798/3598, 6996/7996, 5998/5998, 0/2992, 4196/4196, 999/1299), `image` = product image, `billing`, `locked`; `it("R18: seed totals are 20987 total, 26079 pre-discount, 5092 savings, 1666 financing")` via `getTotals`; `it("R18: plan at 0 drops total and pre-discount but not financing")` (build a snapshot without the plan); `it("D-16: shipping price is added to the total and excluded from pre-discount")` (use a catalog copy with `shipping.price: 599`); empty groups are omitted (a hand-built `BundleState` with only a Cam v4 line → one group; through `createInitialState` the locked hub always adds Sensors)

### Implementation for User Story 1

- [x] T014 [US1] Implement in `src/domain/selectors.ts` per [data-model.md §5](./data-model.md): `getLineQuantity`, `getProductTotalQuantity`, `isProductSelected`, `getStepSelectedCount`, `getReviewGroups` (groups in `catalog.reviewGroups` order, products in catalog order, then variants in order; one line per line key with quantity > 0; name = title + ` (Label)` only when the product has ≥ 2 lines (D-08); image = variant `image` ?? product `image`; `priceCents` = price × qty; `compareAtCents` = (compareAtPrice ?? price) × qty; empty groups omitted) and `getTotals` (`totalCents` = Σ line price + `settings.shipping.price`; `preDiscountCents` = Σ line compare-at; `savingsCents` = pre − total; `financingMonthlyCents` = `divideRoundHalfUp(Σ line price where billing = "once", settings.financingMonths)`). Export types `ReviewLine`, `ReviewGroupView`, `Totals`. Run T013 green. **Commit**: `feat(domain): selectors for counts, review lines and totals`

**Checkpoint**: phases.md "Done when" #1 is provable by test.

---

## Phase 4: User Story 2 - Each color variant keeps its own quantity (Priority: P1)

**Goal**: per-variant quantities, active-variant switching that never touches quantities, and the D-19
"+ with no active chip" rule (R10–R12, FR-010, FR-012, FR-013, FR-013a, FR-016).

**Independent Test**: `npx vitest run src/domain/bundle-reducer.test.ts src/domain/selectors.test.ts -t "R1[0-2]"`.

### Tests for User Story 2 ⚠️

- [x] T015 [US2] Write failing tests in `src/domain/bundle-reducer.test.ts` (describe "reducer — variants") using `createBundleReducer(catalog)`: `it("R10: each variant of a product has its own quantity")`; `it("R11/R12: 2 Black, switch to White → White 0, Black 2")` (select Black, +2, select White → `getCardQuantity` 0, Black line 2, `isProductSelected` true); `it("R11: switching the active variant never changes a quantity")` (quantities object deep-equal before/after); `it("R11: + with no active chip selects the first variant and adds 1")` (Floodlight v2: dispatch `changeQuantity` with `getCardVariantId` → `activeVariants` = `"white"`, `wyze-cam-floodlight-v2:white` = 1, no other key changed); `it("R19: changing a line by product + variant changes only that line, whatever is active")` (Cam v4 White 1 + Black 2, active White, dispatch +1 on Black → Black 3, White 1, active still White); "−" to 0 removes the key; unknown product, unknown variant and `selectVariant` on a product without variants return the **same state object** (`toBe`); `selectVariant` on the already active variant returns the same object
- [x] T016 [P] [US2] Write failing tests in `src/domain/selectors.test.ts`: `getCardVariantId` → active variant; first variant when active is `null` (Floodlight → `"white"`); `"default"` for a product without variants; `getCardQuantity` → 0 when active is `null`; `it("R3: two variants of one product count once")`; `it("R12: two variants of one product → two lines named with (Color)")` (Cam v4 White 1 + Black 2 → lines "Wyze Cam v4 (White)" and "Wyze Cam v4 (Black)" in variant order); `it("D-08: one line keeps the plain name even when another chip is active")`

### Implementation for User Story 2

- [x] T017 [US2] Implement `createBundleReducer(catalog)` in `src/domain/bundle-reducer.ts` per [research R-06](./research.md) and [data-model.md "Actions and transitions"](./data-model.md): `selectVariant` sets `activeVariants[productId]` (no-op rules as tested); `changeQuantity` ±1 on the named line, removing the key at 0, and on `+1` setting the active variant to `variantId` when it is `null` (D-19); every no-op returns the same `state`. Leave a clear place for the locked/cap rules (US3)
- [x] T018 [US2] Implement `getCardVariantId` and `getCardQuantity` in `src/domain/selectors.ts` (active ?? first variant ?? `DEFAULT_VARIANT_ID`; card quantity 0 when active is `null`). Run T015–T016 green. **Commit**: `feat(domain): per-variant quantities and active variant (R10–R12, D-19)`

**Checkpoint**: phases.md "Done when" #2 is provable by test.

---

## Phase 5: User Story 3 - Product rules hold: locked hub, single plan, no negatives (Priority: P1)

**Goal**: `locked`, per-line cap (D-21) and the 0 floor, all from data (FR-011, D-03, D-21).

**Independent Test**: `npx vitest run src/domain/bundle-reducer.test.ts src/domain/selectors.test.ts -t "rules"`.

### Tests for User Story 3 ⚠️

- [x] T019 [US3] Write failing tests in `src/domain/bundle-reducer.test.ts` (describe "reducer — rules"): `it("D-03: Sense Hub stays 1 on + and −")` (same object returned); `it("D-03: plan cannot exceed 1")` (+ at 1 → same object; − → 0; + → 1); `it("FR-011: a line at 0 stays 0 on −")`; `it("D-21: a line stops at the cap of 10")` (Cam v4 Black driven to 10, then + → same object); rules come from data: a catalog copy with `locked` removed from the hub lets it change, and one with `maxQuantityPerLine: 3` caps at 3
- [x] T020 [P] [US3] Write failing tests in `src/domain/selectors.test.ts` (describe "rules"): `it("+ is disabled at the line cap")` (`canIncrease` false at 10, true at 9); `canIncrease`/`canDecrease` false for the locked hub; `canDecrease` false at 0; `canIncrease` false for the plan at 1

### Implementation for User Story 3

- [x] T021 [US3] Add the rules to `changeQuantity` in `src/domain/bundle-reducer.ts`: locked → same state; +1 at `getLineCap` → same state; −1 at 0 → same state
- [x] T022 [US3] Implement `canIncrease(catalog, state, productId, variantId)` and `canDecrease(…)` in `src/domain/selectors.ts` (not locked and quantity < cap / > 0). Run T019–T020 green. **Commit**: `feat(domain): locked items, line cap and zero floor (D-03, D-21)`

**Checkpoint**: phases.md "Done when" #3 is provable by test.

---

## Phase 6: User Story 4 - Saved bundle is restored, broken data falls back to the seed (Priority: P2)

**Goal**: `saveBundle` / `readSavedBundle` per D-09, D-20 (amended), D-21 — logic only; the Save link and
reading on app start are Phase 004.

**Independent Test**: `npx vitest run src/domain/persistence.test.ts`.

### Tests for User Story 4 ⚠️

- [ ] T023 [US4] Write failing tests in `src/domain/persistence.test.ts` with an in-memory `StorageLike` fake (a `Map` behind `getItem`/`setItem`) and a fixed `now`; helper `restore = (storage) => createInitialState(catalog, readSavedBundle(catalog, { storage }))`:
  - `saveBundle` writes JSON under `STORAGE_KEY` (`"bundle-builder:v1"`) with `version: 1`, `savedAt` = `now().toISOString()`, only lines > 0 and only non-null active variants (D-20); returns `true`
  - `it("R22: save then reload restores quantities and active variants exactly")` (Cam v4 Black × 2, White active)
  - fallbacks to the seed state (`toEqual(createInitialState(catalog))`): nothing saved; malformed JSON; `version: 2`; missing `quantities`; negative quantity; non-integer quantity; unknown product in a line key; unknown variant in a line key; `default` key on a product with variants; unknown product key in `activeVariants`; unknown variant value in `activeVariants`; storage whose `getItem` throws
  - `it("R22: a seed line reduced to 0 and saved stays 0 after reload")` (Motion Sensor → 0)
  - `it("R22: a product added to the catalog after saving loads as 0 and the saved lines are kept")` (save, then read against a catalog copy with an extra product)
  - `it("R22: a saved qty above the cap loads clamped to the cap")` (stored `wyze-cam-v4:black: 15` → 10; other lines kept)
  - `it("R22: saved units without an active variant load with the first line that has units as active")` (stored `wyze-cam-floodlight-v2:black: 2`, no active → `"black"`)
  - a locked hub stored as 5 loads as 1
  - `saveBundle` with a storage whose `setItem` throws returns `false` and does not throw
  - `it("D-09: nothing is written without an explicit save")`: build state, dispatch several actions through `createBundleReducer`, assert the fake storage is still empty

### Implementation for User Story 4

- [ ] T024 [US4] Implement `src/domain/persistence.ts` per [contracts/module-api.md](./contracts/module-api.md) and [research R-08](./research.md): `STORAGE_KEY`, `StorageLike`, a saved-bundle Zod schema (`version: z.literal(1)`, `savedAt: z.string()`, plus `bundleSnapshotSchema`'s fields), `saveBundle(state, { storage, now })` → `boolean`, `readSavedBundle(catalog, { storage })` → `BundleSnapshot | null` (null for missing/throwing storage, bad JSON, schema failure, any unknown id in `quantities` keys or `activeVariants` keys/values); over-cap, missing and locked values pass through to `normalizeSnapshot`. Default storage: read `globalThis.localStorage` inside `try`. This is the only file in `src/domain/` that touches storage. Run T023 green. **Commit**: `feat(domain): save and read saved bundle (D-09, D-20, D-21)`

**Checkpoint**: phases.md "Done when" #4 is provable by test.

---

## Phase 7: User Story 5 - App shows loading and error states while the catalog loads (Priority: P3)

**Goal**: async catalog source, three contexts (D-12, D-22) and an app shell with loading/error/ready
states (D-13).

**Independent Test**: `npx vitest run src/api src/state src/app`.

### Tests for User Story 5 ⚠️

- [ ] T025 [P] [US5] Write failing test `src/api/fetch-catalog.test.ts`: `fetchCatalog()` resolves to an object whose `products` has 9 entries and equals `catalogSchema.parse(rawJson)`
- [ ] T026 [P] [US5] Write failing tests `src/state/bundle-provider.test.tsx` (RTL `renderHook` with a wrapper `<CatalogProvider catalog={catalog}><BundleProvider>…`): `useCatalog()` returns the catalog; `useBundleState()` equals `createInitialState(catalog)`; after `act(() => dispatch({ type: "changeQuantity", productId: "wyze-cam-v4", variantId: "black", delta: 1 }))` the state shows Black 1; `useCatalog`, `useBundleState` and `useBundleDispatch` each throw an error naming the provider when rendered without it
- [ ] T027 [P] [US5] Rewrite `src/app/app.test.tsx` (requirement changed: the shell is now async — say so in the PR) with `vi.mock("../api", …)` controlling `fetchCatalog`: pending promise → `getByRole("status")` has "Loading your security system…"; rejected promise → `findByRole("alert")` has "We couldn't load the products. Please reload the page."; resolved with the real catalog → `findByRole("heading", { level: 1, name: "Bundle Builder" })` inside `getByRole("main")` and no status/alert left

### Implementation for User Story 5

- [ ] T028 [P] [US5] Implement `src/api/fetch-catalog.ts` (`import rawCatalog from "../../data/catalog.json"`; `export function fetchCatalog(): Promise<Catalog> { return catalogSchema.parseAsync(rawCatalog); }`) and `src/api/index.ts` (`export { fetchCatalog } from "./fetch-catalog";`). Run T025 green. **Commit**: `feat(api): fetchCatalog returns validated local catalog`
- [ ] T029 [US5] Implement `src/state/bundle-context.ts` (three `createContext` calls: `CatalogContext<Catalog | null>`, `BundleStateContext<BundleState | null>`, `BundleDispatchContext<Dispatch<BundleAction> | null>`, all default `null`), `src/state/catalog-provider.tsx` (`CatalogProvider({ catalog, children })`), `src/state/bundle-provider.tsx` (`BundleProvider({ children })`: `const catalog = useCatalog()`, `const reducer = useMemo(() => createBundleReducer(catalog), [catalog])`, `useReducer(reducer, catalog, createInitialState)`, two nested providers — dispatch outer, state inner), `src/state/use-catalog.ts`, `src/state/use-bundle-state.ts`, `src/state/use-bundle-dispatch.ts` (each throws `Error("useX must be used inside <CatalogProvider>/<BundleProvider>")` when the context is `null`) and `src/state/index.ts` (exports providers and hooks only). Keep components and hooks in separate files for `react-refresh`. Run T026 green. **Commit**: `feat(state): catalog and bundle providers with hooks (D-12, D-22)`
- [ ] T030 [US5] Implement `src/app/app.types.ts` (`LoadState` union from [data-model.md §7](./data-model.md)), `src/app/use-app.ts` (`useApp()`: `useState<LoadState>({ status: "loading" })`; `useEffect` calls `fetchCatalog()` from `../api`, sets `ready`/`error`, ignores results after cleanup; returns the load state) and rewrite `src/app/app.tsx` as markup only: loading → `<p role="status">Loading your security system…</p>`; error → `<p role="alert">We couldn't load the products. Please reload the page.</p>`; ready → `<CatalogProvider catalog={…}><BundleProvider><main><h1 className={styles.title}>Bundle Builder</h1></main></BundleProvider></CatalogProvider>`. Keep `src/app/app.module.css` and `src/app/index.ts` unchanged. Run T027 green. **Commit**: `feat(app): load catalog with loading and error states`

**Checkpoint**: all five stories done; `npm run dev` shows the placeholder after loading.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T031 Run [quickstart.md](./quickstart.md) §1–§8 in order and fix anything that fails (incl. `npm run build`, `npm run format:check`, and the §8 `git grep` for product names/prices in non-test `src/` code — expect no matches)
- [ ] T032 [P] Check every function exported from `src/domain/` has tests in its co-located `*.test.ts` and every test name required by the spec (SC-002, SC-003, SC-004, Clarifications) exists verbatim: `git grep -n "R11: + with no active chip selects the first variant and adds 1\|+ is disabled at the line cap\|R22: a saved qty above the cap loads clamped to the cap\|R22: a seed line reduced to 0 and saved stays 0 after reload\|R22: a product added to the catalog after saving loads as 0 and the saved lines are kept\|R22: saved units without an active variant load with the first line that has units as active" -- src`
- [ ] T033 [P] Accessibility check (Principle V): loading uses `role="status"`, error uses `role="alert"`; `npm run lint` (jsx-a11y) passes with zero warnings
- [ ] T034 Manual: `npm run dev`, open http://localhost:5173 → placeholder heading, no console errors; temporarily set a price to `-1` in `data/catalog.json` → error alert; revert
- [ ] T035 Tick the four Phase 001 "Done when" items in `docs/phases.md`. **Commit**: `docs: tick phase 001 checklist`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **Foundational (Phase 2)** → user stories → **Polish (Phase 8)**.
- Foundational blocks every story: all need the catalog (T005–T006), line keys (T009), `BundleState` and
  `createInitialState` (T012).

### User Story Dependencies

- **US1 (P1)**: after Phase 2. Selectors only.
- **US2 (P1)**: after Phase 2. Shares `selectors.ts` / `selectors.test.ts` with US1 → do after US1
  (same files, not parallel).
- **US3 (P1)**: after US2 (adds rules to the reducer written in T017).
- **US4 (P2)**: after Phase 2 (uses `createInitialState`); its D-09 test uses the reducer → after US2.
- **US5 (P3)**: T025/T028 need only Phase 2; T026/T029 need the reducer (US2); T027/T030 need T028 and T029.

### Within Each User Story

- Tests first, see them fail, then implement, then the commit at the end of the story's last task.
- Same-file tasks are sequential (`bundle-reducer.ts`, `selectors.ts` and their tests).

### Parallel Opportunities

- T001 ‖ T002.
- T007 ‖ T008, then T009 ‖ T010 (different files).
- T016 ‖ T015 (different test files); T020 ‖ T019.
- US4 (T023–T024, `persistence.*`) can run in parallel with US3 once US2 is done.
- T025 ‖ T026 ‖ T027 (three test files); T028 in parallel with US1–US4 work after Phase 2.
- T032 ‖ T033.

---

## Parallel Example: User Story 5

```bash
# Tests for US5 together (three different files):
Task: "Write failing test src/api/fetch-catalog.test.ts"
Task: "Write failing tests src/state/bundle-provider.test.tsx"
Task: "Rewrite src/app/app.test.tsx with vi.mock('../api')"

# fetchCatalog can be built while state work continues:
Task: "Implement src/api/fetch-catalog.ts and src/api/index.ts"
```

## Parallel Example: Foundational

```bash
Task: "Write failing tests in src/domain/line-key.test.ts"
Task: "Write failing tests in src/domain/money.test.ts"
# then
Task: "Implement src/domain/line-key.ts"
Task: "Implement src/domain/money.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 Setup → Phase 2 Foundational.
2. Phase 3 (US1): the seed numbers match SC-001 → **STOP and VALIDATE** with
   `npx vitest run src/domain/selectors.test.ts`.

### Incremental Delivery

1. US1 → seed numbers (Done when #1).
2. US2 → variant behavior (Done when #2).
3. US3 → product rules (Done when #3).
4. US4 → save/load fallbacks (Done when #4).
5. US5 → async app shell and state providers, ready for Phase 002's UI.
6. Polish → quickstart, tick `docs/phases.md`, open the PR (state that `app.test.tsx` changed because the
   requirement changed).

---

## Notes

- [P] = different files and no dependency on an unfinished task.
- Never change a test to make it pass unless the requirement changed (AGENTS.md).
- Data from `data/catalog.json` is the only source of product facts; tests may name products and prices,
  code may not.
- Commit after each **Commit** marker; do not batch several finished pieces into one commit.
