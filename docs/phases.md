# Phases

Each phase = one SpecKit feature: `/speckit.specify` → `/speckit.clarify` → `/speckit.plan` →
`/speckit.tasks` → `/speckit.implement`, on its own branch, merged to `main` when the checklist passes.
Target: everything merged by **2026-12-10**, submit on **2026-12-11**.

| Phase | Spec / branch           | Scope                                                        | Requirements              | Decisions                                          | Day    |
| ----- | ----------------------- | ------------------------------------------------------------ | ------------------------- | -------------------------------------------------- | ------ |
| 000   | `001-setup`             | Tooling, tokens, fonts, assets, CI                           | D3                        | D-10, D-11, D-14, D-15                             | Sat 5  |
| 001   | `002-data-state`        | Catalog JSON + schema, reducer, selectors, persistence logic | R3, R10–R12, R18, R23–R24 | D-01–D-05, D-08, D-09, D-12, D-13, D-16, D-19–D-22 | Sun 6  |
| 002   | `003-builder`           | Accordion, step header, product card, chips, stepper, Next   | R1–R14, R26               | D-03–D-07, D-23–D-26                               | Mon 7  |
| 003   | `004-review-panel`      | Review groups and lines, synced steppers, summary            | R15–R20, R26              | D-02, D-08, D-16, D-27, D-28                       | Tue 8  |
| 004   | `005-persistence`       | Save link, restore on load, Checkout placeholder             | R20–R22                   | D-09                                               | Tue 8  |
| 005   | `006-responsive-polish` | Tablet + phone layouts, fidelity pass, README                | R26, R27, D1–D4           | D-04, D-31–D-36                                    | Wed 9  |
| 006   | `007-api-deploy`        | Hono API, Vercel deploy (bonus)                              | R25                       | D-13, D-15                                         | Thu 10 |

---

## 000 · Setup (`001-setup`)

**Build:** Vite + React + TS (strict), ESLint, Vitest + RTL (jsdom), `clsx`, `zod`. npm scripts:
`dev`, `build`, `preview`, `lint`, `typecheck`, `test`, `test:watch`, `format`, `format:check` (Prettier, D-18). `.nvmrc` (24), `engines` (`>=22.12.0`).
`src/styles/tokens.css` + `fonts.css` + `global.css` from `docs/reference/*.html`. Fonts in
`public/fonts/`, Figma assets in `public/assets/`. GitHub Actions: lint, typecheck, test, build.
Empty folder skeleton from `docs/structure.md`.

**Done when:**

- [x] Clean clone → `npm install && npm run dev` shows a page using Gilroy and a token color.
- [x] `npm run lint && npm run typecheck && npm test && npm run build` pass locally and in CI.
- [x] Every token in the reference `:root` exists in `tokens.css`.

## 001 · Data & state (`002-data-state`)

**Build:** `shared/catalog-schema.ts`, `data/catalog.json` (all 9 products, steps, seed, settings),
`src/api/fetch-catalog.ts` (returns local JSON as a Promise), `src/domain/*` (line-key, money, reducer,
selectors, persistence), `src/state/*` (provider, two contexts, hooks), app shell with loading/error states.
No styled UI yet.

**Done when:**

- [x] Seed state gives: Cameras "2 selected", total $209.87, pre-discount $260.79, savings $50.92,
      financing $16.66 (tests).
- [x] R11/R12 scenario passes as a reducer + selector test (2 Black, switch to White → White 0, Black 2).
- [x] Hub cannot change; plan cannot exceed 1 (tests).
- [x] Invalid / missing saved data falls back to seed (tests).

## 002 · Builder (`003-builder`)

**Build:** `builder/`, `step/`, `product-card/` (row layout; stacked moves to 005, D-26), `variant-chips/`,
`quantity-stepper/`, `price/`. Accordion with CSS animation, Next behavior, last-step button (D-07),
chevrons + counts (D-04), selected border (D-05).

**Done when:**

- [x] Desktop builder matches frame `68-9663` side by side (cards, chips, steppers, badges, step headers).
- [x] UI tests: R4/R5 accordion + Next, R8 selected border, R11 chip switch updates stepper.
- [x] Keyboard: Tab reaches every header, chip and stepper; Enter/Space work.

## 003 · Review panel (`004-review-panel`)

**Build:** `review-panel/`, `review-group/`, `review-line/` (D-08 naming + image), `summary/`
(shipping, badge, financing, totals, savings, Checkout, Save link — Save does nothing yet).

**Done when:**

- [x] Desktop review matches frame `68-9663` (except documented D-01/D-02 numbers).
- [x] UI test R19: change qty on a card → review line updates, and the reverse.
- [x] UI test R12: two variants of one product → two lines with "(Color)".

## 004 · Persistence & Checkout (`005-persistence`)

**Build:** Save link → `persistence.save()` + "Saved ✓" (`aria-live`, 2 s). Lazy init reads saved state.
Checkout → simple confirmation (dialog or inline message, no navigation).

**Done when:**

- [x] UI test R21/R22: change, save, re-mount the app → same quantities and active variants.
- [x] Changes without saving are not restored after re-mount.

## 005 · Responsive & polish (`006-responsive-polish`)

**Build:** ≤1195px review below builder, cards in a grid with the stacked card layout (`page-2.html`, D-26, D-31). ≤768px single
column, row cards (D-32), phone sizes (`page-3.html`), collapsed-step counts (D-04), page heading (D-33), touch hit areas (D-35).
README: run steps, decisions summary, tradeoffs, not done, how it was built (live link added in 006).
`docs/fidelity-checklist.md`.

**Done when:**

- [x] No horizontal scroll from 1440 down to 320px.
- [x] Manual fidelity checklist at 1440 ticked (spacing, type, colors, radii, all states).
- [x] README complete; a clean clone runs with the README steps only.

## 006 · API & deploy — bonus (`007-api-deploy`)

**Build:** `server/app.ts` (Hono, `GET /api/catalog`, validates with the shared schema), mounted in Vite's
dev and preview servers for `/api/*` (one process, D-13 amended), `api/index.ts` + a `vercel.json` rewrite.
`fetchCatalog()` switches to the API. Vercel project (Git import by the owner), live link in README.

**Done when:**

- [x] `npm run dev` from a clean clone serves the app with data from the API.
- [ ] Live Vercel URL works, including a reload after Save.
- [ ] Stop here if time runs out — the app is complete after Phase 005.
