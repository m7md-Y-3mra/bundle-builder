# Bundle Builder — agent guide

React prototype of a security-system bundle builder (EcomExperts take-home, Test ID 47863).
Full requirements: `docs/brief.md` (R1–R27, D1–D4). Every decision: `docs/decisions.md` (D-01…).

## 1. Context you cannot get from the code

### Sources of truth

- **IMPORTANT: the UI must look exactly like the design files in `docs/reference/`.** Do not redesign,
  restyle, "improve" or add visual elements. Any difference needs a decision in `docs/decisions.md`.
- `docs/reference/` is self-contained (HTML + `assets/` + `fonts/`); open the pages in a browser to compare.
  `index.html` = desktop frame (must match exactly), `page-2.html` = tablet reference,
  `page-3.html` = phone reference.
- Take every value (sizes, colors, spacing, radii, line-heights, states) from these files' CSS.
  Do not guess from screenshots.
- **Product data**: `data/catalog.json`, validated by `shared/catalog-schema.ts`. Product names, prices,
  badges, variants, seed quantities and settings live there — never in components.
- **Layout and naming**: `docs/structure.md`.

### Business rules that are easy to get wrong

- A quantity belongs to a **variant**, not a product: key `productId:variantId` (`"default"` when the
  product has no variants). The card stepper edits the **active** variant only (R11).
- Switching the active variant never changes any quantity (R11/R12).
- The review panel shows **one line per variant with qty > 0**. Add "(Color)" to the name only when the
  same product has 2+ lines (D-08).
- "N selected" = distinct products in the step with total qty > 0. A card is "selected" by the same rule (D-05).
- Pan v3 uses the card price ($34.98). The first-load total is $209.87, **not** the Figma's $187.89 (D-01).
- Financing = one-time items total (excluding the plan) ÷ `settings.financingMonths` (D-02).
- Pre-discount total = sum of compare-at (or price when none) for all lines **excluding shipping**.
- Sense Hub is `locked` (stepper disabled, qty 1). Cam Unlimited has `maxQuantity: 1` (D-03).
- Save happens **only** when "Save my system for later" is clicked. Never autosave (D-09).
- Accordion is single-open; all steps may be closed; step 1 is open on load and the open step is not saved (D-06).

### Pitfalls

- Money is integer **cents** everywhere in `domain/`. Convert to dollars only in `formatPrice()`.
  `0.1 + 0.2` bugs will show up in the totals otherwise.
- Selected-card border is `box-shadow: inset 0 0 0 2px …`, not `border`. Figma strokes are inside
  and do not move content.
- Figma text frames use `leading-none` / fixed line-heights. Copy `line-height` from the reference;
  browser defaults break vertical alignment.
- Gilroy font files live in `public/fonts/` (from a font pack, not from Figma). TT Norms Pro is not
  available; the Checkout button falls back to Gilroy Bold.

### Commands

- `npm run dev` — Vite on :5173. From Phase 006 the Hono app (`server/app.ts`) is mounted in the same server
  as middleware for `/api/*` (also in `npm run preview`); no second process, no proxy (D-13).
- `npm test` — Vitest (domain + UI). `npm run test:watch` while working.
- `npm run lint` · `npm run typecheck` · `npm run build` · `npm run format` (Prettier write) ·
  `npm run format:check`.
- Before every commit: `npm run lint && npm run typecheck && npm test`. CI runs the same plus
  `format:check` and `build`.

## 2. Rules

### Code

- `src/domain/` is pure TypeScript: no React, no DOM, no `fetch`, no `localStorage` outside `persistence.ts`.
- Derived values are **never stored** in state. Compute them with selectors in `domain/selectors.ts`.
- Components get logic from their own hook (`use-<component>.ts`); the `.tsx` file is markup only.
- Read the catalog with `useCatalog()`, state with `useBundleState()`, change it with
  `useBundleDispatch()` (D-22). No prop drilling of the
  whole state.
- Types for catalog data come from `z.infer` in `shared/catalog-schema.ts`. Do not redeclare them.
- No new dependency without a decision in `docs/decisions.md`. Allowed now: react, react-dom, zod, clsx,
  hono, @hono/node-server, vitest, @testing-library/react, @testing-library/user-event,
  @testing-library/jest-dom, jsdom. Dev tooling packages: see D-18.

### Styling

- CSS Modules only, one file per component. Use tokens from `src/styles/tokens.css`; never hard-code a
  color or font size.
- Conditional classes with `clsx`.
- Breakpoints: `max-width: 1195px` (tablet), `max-width: 768px` (phone). Desktop (≥ 1196px) is the default (D-31).

### Accessibility

- Step headers are `<button>` with `aria-expanded` and `aria-controls`; panels have `role="region"`.
- Steppers are real `<button>`s with `aria-label` ("Increase Wyze Cam v4 Black quantity").
  Disabled = the `disabled` attribute, not only a style.
- Chips are buttons with `aria-pressed`. Images have descriptive `alt`; decorative icons use `alt=""`.

### Tests

- Every domain function has unit tests next to it.
- UI behavior tests are named after the requirement: `it("R12: switching variant keeps the other line", …)`.
- Never change a test to make it pass unless the requirement changed. Say so in the PR if it did.

### Git

- Conventional commits: `feat(builder): …`, `fix(review): …`, `test(domain): …`, `docs: …`.
- One SpecKit phase per branch (`001-setup`, `002-data-state`, …), merged to `main` when its checklist passes.
- Commit small: as soon as a small piece of work is done and the gates pass, commit it. Group only
  changes that belong together (a test and the code it checks, one config with its install). Do not
  pile up several finished pieces into one big commit.
