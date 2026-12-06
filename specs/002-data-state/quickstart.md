# Quickstart & Validation: Data & State (Phase 001)

Run these in order to prove the phase is done. Each step names the spec item it checks.
Interfaces: [contracts/module-api.md](./contracts/module-api.md) · data: [data-model.md](./data-model.md).

## Prerequisites

- Phase 000 merged (tooling, tokens, `public/assets/`). Node ≥ 22.12 (`nvm use` → 24).
- `npm install` (no new packages in this phase).

## 1. Gates (SC-007)

```bash
npm run lint && npm run typecheck && npm test && npm run build && npm run format:check
```

Expected: all pass, zero lint warnings.

## 2. Seed numbers (SC-001, User Story 1)

```bash
npx vitest run src/domain/selectors.test.ts
```

Expected: the tests named after R3/R18/R24 pass, asserting the SC-001 table: Cameras "2 selected",
Plan 1, Sensors 2, Accessories 1; total 20987, pre-discount 26079, savings 5092, financing 1666; 6 review
lines in groups Cameras → Sensors → Accessories → Plan, no "(Color)" in any name.

## 3. Variant behavior (SC-002, User Story 2)

```bash
npx vitest run src/domain/bundle-reducer.test.ts src/domain/selectors.test.ts -t "R1[0-2]"
```

Expected passing tests include:

- "R11/R12: 2 Black, switch to White → White 0, Black 2" (card still selected, Black line kept).
- "R11: + with no active chip selects the first variant and adds 1" (D-19).
- "R12: two variants of one product → two lines named with (Color)" (D-08).

## 4. Product rules (SC-003, User Story 3)

```bash
npx vitest run src/domain/bundle-reducer.test.ts
```

Expected: Sense Hub stays 1 on ±; plan stops at 1; a line at 0 stays 0 on −; "+ is disabled at the line
cap" (Cam v4 at 10, `canIncrease` false, D-21); unknown product/variant returns the same state object.

## 5. Save / load fallbacks (SC-004, User Story 4)

```bash
npx vitest run src/domain/persistence.test.ts
```

Expected: round-trip restores quantities and active variants; seed for nothing saved, bad JSON, wrong
version, negative or non-integer quantity, unknown product, unknown variant (in a line key and in
`activeVariants`), storage that throws;
"R22: a seed line reduced to 0 and saved stays 0 after reload"; "R22: a product added to the catalog after
saving loads as 0 and the saved lines are kept"; "R22: a saved qty above the cap loads clamped to the cap";
"R22: saved units without an active variant load with the first line that has units as active".
No test writes storage without calling `saveBundle` (D-09).

## 6. Catalog validity (FR-001 … FR-006)

```bash
npx vitest run shared/catalog-schema.test.ts src/api/fetch-catalog.test.ts
```

Expected: the real catalog parses; each broken copy (duplicate id, unknown step, `default` variant id,
a `titleAccent` that does not end the title,
unknown seed key, seed above cap, unknown active variant) is rejected; every image/icon `src` exists
under `public/`.

## 7. App shell (User Story 5)

```bash
npx vitest run src/app/app.test.tsx
npm run dev   # → http://localhost:5173
```

Expected tests: loading status shown first; error alert when the source rejects or returns invalid data;
heading "Bundle Builder" after the catalog resolves. In the browser: "Loading your security system…"
flashes (or not, the local JSON is instant), then the placeholder heading; no console errors.

**Manual error check** (optional): temporarily break a price in `data/catalog.json` (e.g. `"price": -1`),
reload → the error alert appears; revert.

## 8. Data-driven check (SC-006)

```bash
git grep -n -i -E "wyze|cam unlimited|2798|27\.98" -- src ':!src/**/*.test.*'
```

Expected: no matches in non-test source (product names and prices live only in `data/catalog.json`).
