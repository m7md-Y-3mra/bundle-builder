# Research: Data & State (Phase 001)

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Date**: 2026-12-06

The stack is fixed (D-10, D-12, D-13, D-16, D-18) and no new dependency is needed. This file records the
design choices needed to implement the spec inside that stack, and the facts checked to make them.

Checked on 2026-12-06 against the installed packages: `zod` 4.6.7, `react` 19.3.1, `typescript` 6.0.x.

## R-01 · Catalog JSON shape

- **Decision**: One `data/catalog.json` with five top-level keys: `steps` (ordered), `reviewGroups`
  (ordered), `products` (ordered; each has a `stepId` and a `groupId`), `seed`, `settings`. Product order
  in the array is the display order inside a step and inside a review group. Full shape in
  [data-model.md](./data-model.md) and [contracts/catalog-json.md](./contracts/catalog-json.md).
- **Rationale**: A flat product list with references is easy to validate (each reference checked once)
  and lets a step and a review group differ (step 4 "Add extra protection" → group "Accessories").
  Review-group order lives in data, as the spec's Assumptions require.
- **Alternatives**: products nested inside steps (review groups would then need a second ordering source
  and products cannot be looked up by id without a walk); group order hard-coded in a selector (breaks
  Principle II).

## R-02 · Prices, recurring plan, badge

- **Decision**: `price` and `compareAtPrice` are integer cents (`z.int().nonnegative()`); `compareAtPrice`
  is optional. `billing: "once" | "monthly"` marks the plan as recurring (FR-002, FR-023). `badge` is an
  optional string from the design ("Save 22%"), not computed.
- **Rationale**: D-16 (integer cents). An enum is clearer than a boolean and leaves room for "/mo"
  rendering in Phase 003. Computing the badge would give the same numbers today (22.2 %, 12.5 %, 22.2 %)
  but would need a rounding rule the design never states; the brief lists the badge as data.
- **Alternatives**: `recurring: boolean` (less descriptive); detect the plan by `groupId === "plan"`
  (couples money rules to a display group).
- **Title accent**: optional `titleAccent` (e.g. `"Unlimited"` on Cam Unlimited), validated with a refine
  that `title` ends with it. Phase 003 renders the title minus the accent, then the accent in a purple span,
  from data only (the reference shows "Cam " + purple "Unlimited").

## R-03 · Images and alt text

- **Decision**: `image: { src, alt }` per product (card alt text from the desktop reference, e.g. "Wyze Cam
  v4 indoor/outdoor security camera in white"). Variants have `swatch: { src }` (chip thumbnail, decorative
  → `alt=""` in the UI) and an optional `image: { src, alt }`. A review line uses the variant image, else
  the product image (D-08). Paths are site-root URLs (`/assets/…`) served from `public/assets/`.
- **Facts**: `public/assets/` has one product image per product and no per-color product images, so no
  variant gets an `image` today; lines fall back to the product image. The Battery Cam Pro White chip uses
  the product image as its swatch (as the reference does). The plan's image is `icon-cam-unlimited.svg`
  with `alt: ""` (decorative icon next to the name).
- **Note**: the reference review panel uses shorter alt texts ("Wyze Cam v4 in white"). One alt per image
  keeps the data simple; alt text is not visual, so Principle I is not affected. Phase 003 may add a
  separate review alt if wanted.

## R-04 · Validation of cross-references in the schema

- **Decision**: `shared/catalog-schema.ts` validates field shapes with Zod and cross-references in one
  `.superRefine()` on the root object: unique ids (steps, groups, products, variants within a product),
  `stepId` / `groupId` exist, no variant uses the reserved id `default`, every step has ≥ 1 product,
  seed line keys name a real product + variant (`default` only for products without variants), seed
  quantities are whole numbers within the line's effective cap (D-21), `titleAccent` (when present) ends
  `title`, seed active variants name a
  product with variants and one of its variants (or `null`, D-19).
- **Facts**: zod 4.6.7 keeps `.superRefine((value, ctx) => ctx.addIssue({ code: "custom", … }))`
  (verified); `z.int()` is the v4 integer schema.
- **Rationale**: One shared schema for client and (Phase 006) server (D-13). A bad catalog never reaches
  the reducer (FR-006), so domain code can trust ids.
- **Alternatives**: validate references in the domain at runtime (scattered checks, bad data reaches state).

## R-05 · State shape and normalization

- **Decision**:
  `BundleState = { quantities: Record<LineKey, number>; activeVariants: Record<ProductId, VariantId | null> }`.
  `quantities` is **sparse**: only lines with quantity > 0 are present; a missing key means 0, and the
  reducer deletes a key when it reaches 0. `activeVariants` is **dense** over products that have variants
  (`null` = none, D-19). Seed and saved data share one shape, `BundleSnapshot` (same two keys, both
  sparse). Every snapshot goes through one `normalizeSnapshot(catalog, snapshot)`:
  missing line → 0 (D-20), locked product → its seed quantity (D-20), quantity above the cap → the cap
  (D-21), unknown or missing active variant → `null`, **unless** the product has quantities, then the first
  variant (catalog order) with quantity > 0. That last rule keeps the invariant "active is `null` only when
  the product total is 0", so the card never shows 0 while "+" would add to a line that already has units.
  The UI cannot produce that state (the first "+" always sets an active variant, D-19); it can only come
  from edited storage or a bad seed. Agreed with the user and recorded as the D-20 amendment (spec FR-027).
- **Rationale**: Sparse quantities make "saved data = state" (D-20 stores only lines > 0) and make test
  equality simple (`{}` has no zero noise). Dense active variants let the UI read `null` vs a variant
  without `?? null` everywhere. One normalizer means seed, saved data and future API data obey the same
  rules.
- **Alternatives**: dense quantities with zeros (save must filter; equality tests noisy); a `Map`
  (not JSON-serializable, awkward with React state).

## R-06 · Actions and the reducer's access to the catalog

- **Decision**: Two actions:
  - `{ type: "changeQuantity", productId, variantId, delta: 1 | -1 }` — names the line explicitly
    (FR-010). The card passes `getCardVariantId()` (active variant, else first variant in catalog order,
    else `default`); the review line passes its own variant.
  - `{ type: "selectVariant", productId, variantId }` — sets the active variant, never a quantity (FR-012).

  Rules inside `changeQuantity`: unknown product/variant → same state; locked → same state; clamp to
  `0 … lineCap` (FR-011); if the product has variants and its active variant is `null` and the quantity
  went **up**, that variant becomes active in the same action (FR-013a, D-19). A no-op returns the **same
  state object** so React skips the render.

  The reducer is built per catalog: `createBundleReducer(catalog)` returns `(state, action) => state`;
  the provider memoizes it with `useMemo` on the catalog.
- **Rationale**: One quantity action for card and review keeps them in sync by construction (R19). D-19's
  "+ selects the first variant and adds 1" is one dispatch, so the UI never sends two actions that could
  interleave. Rules need product data (`locked`, caps, variant list); a closure is pure and avoids putting
  the catalog in state (it is not state).
- **Alternatives**: separate `cardIncrement` / `lineIncrement` actions (two code paths, conflicts with
  FR-010); `setQuantity(n)` (not needed by any UI in the brief; steppers are ±1).

## R-07 · Rounding and formatting money

- **Decision**: `money.ts` exports `divideRoundHalfUp(cents, divisor)` = `Math.floor((2 * cents + divisor) / (2 * divisor))`
  for non-negative integers, and `formatPrice(cents)` using `Intl.NumberFormat("en-US", { style: "currency",
  currency: "USD" })` → "$27.98". "FREE" and "/mo" are presentation and belong to Phase 002/003 components.
- **Check**: financing = `divideRoundHalfUp(19988, 12)` = floor(39988 / 24) = 1666 → "$16.66" ✓.
- **Rationale**: Integer-only math, no float rounding (D-16). Half-up is the spec's assumption for D-02.
- **Alternatives**: `Math.round(cents / divisor)` (works here, but goes through a float and its tie
  behavior on negative numbers differs; avoided on principle); `toFixed` (string rounding quirks).

## R-08 · Persistence API and storage access

- **Decision**: `persistence.ts`:
  - `STORAGE_KEY = "bundle-builder:v1"`.
  - `saveBundle(state, options?) → boolean` writes `{ version: 1, savedAt, quantities, activeVariants }`
    (only lines > 0, only non-null active variants; D-20). Returns `false` if storage is missing or throws.
  - `readSavedBundle(catalog, options?) → BundleSnapshot | null` returns `null` when nothing is saved,
    storage throws, JSON is malformed, the shape/version fails the Zod schema (incl. negative or non-whole
    quantities), or any id is unknown — line keys in `quantities` and keys/values in `activeVariants`
    (D-09). Over-cap quantities, missing lines and a locked product's
    value pass through and are fixed by `normalizeSnapshot` (D-20, D-21).
  - `options.storage` (a `Pick<Storage, "getItem" | "setItem">`) and `options.now` are injectable for
    tests; the default storage is read inside `try` because touching `window.localStorage` itself can
    throw (`SecurityError` when storage is blocked).
  - Initial state = `createInitialState(catalog, readSavedBundle(catalog))`; this phase's provider does
    **not** call `readSavedBundle` yet (Phase 004 wires it into lazy init, spec Out of scope).
- **Rationale**: Never throws (FR-027). Validation and id checks in one place. Injection keeps tests off
  the global `localStorage` without mocking modules.
- **Alternatives**: `loadState()` returning a full `BundleState` (mixes storage with normalization; harder
  to test the "unknown id → seed" path separately).

## R-09 · State provider and a catalog context

- **Decision** (D-22): `src/state/` provides **three** contexts: `CatalogContext` (the validated catalog,
  never changes), `BundleStateContext` and `BundleDispatchContext` (D-12). `CatalogProvider({ catalog })`
  is rendered by the app shell only after `fetchCatalog()` succeeds, so `useCatalog()` never returns
  `null`. `BundleProvider({ children })` sits inside it, reads the catalog with `useCatalog()` and runs
  `useReducer(reducer, catalog, createInitialState)`. Hooks: `useCatalog()`, `useBundleState()`,
  `useBundleDispatch()`; each throws a clear error outside its provider.
- **Rationale**: Every selector needs the catalog (prices, caps, names). It is static data, not state, so it
  is not in the reducer; a separate context avoids prop drilling (AGENTS.md) and never triggers
  re-renders. State and dispatch stay split as D-12 says.
- **Alternatives**: catalog inside the state context value (`{ catalog, state }` — a new object every
  dispatch for data that never changes); catalog passed as props from `App` (prop drilling).
- **Done with D-22**: `useCatalog()` added to AGENTS.md and `docs/structure.md`.

## R-10 · App shell loading flow and testing it

- **Decision**: `src/app/use-app.ts` holds a `LoadState` union — `{ status: "loading" }`,
  `{ status: "error" }`, `{ status: "ready", catalog }` — and calls `fetchCatalog()` in a `useEffect`
  with an "ignore" flag (safe under StrictMode's double effect). `app.tsx` renders
  `<p role="status">` while loading, `<p role="alert">` on error, and `<CatalogProvider>` +
  `<BundleProvider>` around the existing
  placeholder `<main><h1>Bundle Builder</h1></main>` when ready. `fetchCatalog()` imports the JSON
  statically and returns `catalogSchema.parseAsync(raw)`, so a schema failure is a rejected promise →
  error state (one failure path).
  Tests replace the source with `vi.mock("../api", …)` to cover resolve, never-resolve, reject and
  invalid data.
- **Copy** (no design exists for these states, D-13 requires them): loading "Loading your security
  system…", error "We couldn't load the products. Please reload the page." Unstyled text, no new visual
  element beyond D-13.
- **Rationale**: React built-ins only (Principle VI). `use()` + Suspense would need an error-boundary class
  component for the error state — more code than a 15-line effect for one request.
- **Alternatives**: React 19 `use(promise)` + Suspense + error boundary; a data library (new dependency).

## R-11 · TypeScript and lint coverage for `shared/` and `data/`

- **Decision**: add `"shared"` to `tsconfig.app.json` `include` (excluding `shared/**/*.test.ts`) and
  `"shared/**/*.test.ts"` to `tsconfig.test.json`. Set `"resolveJsonModule": true` explicitly in both.
- **Facts**: a scratch project with TS 6.0 + `moduleResolution: "bundler"` compiled a JSON import with no
  flag (checked 2026-12-06), but the Phase 000 rule is "every option explicit" (001 research R-02).
  Type-checked ESLint (`projectService`) needs every linted `.ts` file inside a tsconfig `include`.
- **Phase 006 note**: the server tsconfig will include `shared/` too.

## R-12 · Where the tests live and what they prove

| File | Proves |
|---|---|
| `shared/catalog-schema.test.ts` | the real catalog parses; each cross-reference rule rejects a broken copy |
| `src/api/fetch-catalog.test.ts` | resolves a valid catalog; every `src` in the catalog exists in `public/` |
| `src/domain/line-key.test.ts` | key format, `default`, round-trip |
| `src/domain/money.test.ts` | `formatPrice`, half-up division incl. ties |
| `src/domain/bundle-reducer.test.ts` | R10–R12, D-19, locked, caps (D-21), no negatives, unknown ids, no-op identity, `normalizeSnapshot` |
| `src/domain/selectors.test.ts` | SC-001 table (R18, R24), R3 counts, D-05 selected, D-08 names/images, group order, can increase/decrease |
| `src/domain/persistence.test.ts` | save shape (D-20), round-trip (R22), every fallback in SC-004, clamp (D-21), storage that throws |
| `src/state/bundle-provider.test.tsx` | hooks return seed state; dispatch updates; hooks throw outside provider |
| `src/app/app.test.tsx` | loading, error (reject and invalid), ready (requirement changed: async shell) |

Test names follow AGENTS.md: `it("R11: …")`, plus the exact names fixed in the spec's clarifications.
