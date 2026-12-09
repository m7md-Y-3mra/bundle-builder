# Bundle Builder

**Live demo: <https://bundle-builder-six-phi.vercel.app>** — the app and its catalog API (`/api/catalog`) on
Vercel, deployed from `main` on every push (D-15).

A React + TypeScript prototype of a security-system bundle builder: choose cameras, a plan, sensors and
extras in a four-step accordion, and see a live review panel with totals (EcomExperts frontend take-home).

## Requirements

- Node 24 (from `.nvmrc`; `nvm use` picks it up). The minimum is Node 22.12.0 (`engines` in `package.json`).
- npm (comes with Node). No other tools or services are needed.

## Run

```bash
npm install
npm run dev            # app + API together: open http://localhost:5173 (catalog at /api/catalog)
```

Other commands:

```bash
npm test               # Vitest: domain, UI and API tests, once
npm run test:watch     # Vitest in watch mode
npm run lint           # ESLint, zero warnings allowed
npm run typecheck      # tsc -b
npm run build          # typecheck, then a production build into dist/
npm run preview        # serve the production build and the API
npm run format         # Prettier, write
npm run format:check   # Prettier, check only
```

The catalog is served by a small Hono API (`GET /api/catalog`) and validated with the shared schema on the
server and again in the browser. No other service is needed.
CI (`.github/workflows/ci.yml`) runs `npm ci`, lint, format check, typecheck, tests and build on every push.

## Project layout

See [`docs/structure.md`](docs/structure.md). In short: `src/domain/` is pure TypeScript (reducer,
selectors, money, persistence), `src/state/` holds the contexts, `src/components/` the UI,
`shared/catalog-schema.ts` the Zod schema, and `data/catalog.json` the products, seed and settings.

- `server/app.ts`: the Hono app, also mounted in the Vite dev and preview servers for `/api/*`.
- `api/index.ts`: the Vercel function; it default-exports the same Hono app.
- `vercel.json`: sends every `/api/*` path to that function.

## Decisions

All decisions, with the problem and the rejected options, are in [`docs/decisions.md`](docs/decisions.md).
The main ones:

- [D-01](docs/decisions.md#d-01--wyze-cam-pan-v3-price-q1): Pan v3 uses its card price ($34.98) everywhere,
  so the first-load total is $209.87, not the design's $187.89.
- [D-02](docs/decisions.md#d-02--financing-line-q2): financing = one-time items (not the plan) ÷ 12
  months from the data.
- [D-05](docs/decisions.md#d-05--when-a-card-is-selected-q5): a card is selected when the total of all its
  variants is above 0, the same rule as "N selected".
- [D-06](docs/decisions.md#d-06--accordion-behavior-q6): single-open accordion; all steps can be closed; step
  1 is open on load.
- [D-08](docs/decisions.md#d-08--review-line-name-and-image-for-variants-q8): a review line adds "(Color)"
  only when the same product has more than one line.
- [D-09](docs/decisions.md#d-09--save-my-system-for-later-q9): saved to `localStorage` only when "Save my
  system for later" is clicked; no autosave.
- [D-12](docs/decisions.md#d-12--state-usereducer--context-s3): `useReducer` + Context, no state library;
  derived values come from selectors.
- [D-13](docs/decisions.md#d-13--data-source-and-bonus-api-s4): Hono API; one app runs in dev, preview and
  the Vercel function; the catalog is validated on the server and the client.
- [D-15](docs/decisions.md#d-15--deploy-and-package-manager-s6): Vercel, one project for the app and the API,
  auto-deploy on push.
- [D-16](docs/decisions.md#d-16--money-and-totals): money is integer cents; formatted only at render.
- [D-31](docs/decisions.md#d-31--tablet-breakpoint-at-1195px-amends-agentsmd-breakpoints): tablet layout
  starts at 1195px (not 1024px), where the two-column desktop layout stops fitting.
- [D-32](docs/decisions.md#d-32--row-cards-on-phones-extends-d-26): phones use row cards, one per row.

Accepted differences from the design: D-01 (Pan v3 price and totals), D-02 (financing amount), D-24
(one rule for every card), D-28 (review spacing), D-34 (which reference wins at each width) and D-36
(stacked card and phone details). Each one is listed in
[`docs/fidelity-checklist.md`](docs/fidelity-checklist.md), the side-by-side check against the reference.

## Tradeoffs

- **Responsive in CSS only.** Row and stacked cards are one markup switched by media queries; no
  `matchMedia` in JS, so there is one source of breakpoints and no wrong first frame (D-26).
- **Integer cents** in all money math, so totals have no floating-point errors (D-16).
- **Reducer + Context** instead of a state library: enough for about ten products, and Zustand's
  `persist` would autosave against D-09 (D-12).
- **One Zod schema** validates the catalog and the saved data; invalid saved data falls back to the seed
  (D-09, D-13).
- **One rule per element** instead of per-card values where the design is inconsistent, at the cost of a
  few small accepted differences (D-24, D-28, D-36).
- **Hand fidelity check** instead of screenshot tests (D-14).
- **Gilroy font files are committed** (`public/fonts/`). Gilroy is a commercial font, taken from a public
  repository and included only so this prototype matches the design for evaluation (D-17).

## Not done

- No screenshot or end-to-end browser tests; fidelity is checked by hand (D-14).
- TT Norms Pro (Checkout button) is not available; the button falls back to Gilroy Bold (D-17).
- The accepted design differences above (D-01, D-02, D-24, D-28, D-34, D-36).

## How it was built

Spec-driven with SpecKit: each phase was specified, clarified,
planned, split into tasks and implemented on its own branch, then merged when its checklist passed.

- [`docs/brief.md`](docs/brief.md): the requirements (R1–R27, D1–D4) and open questions.
- [`docs/decisions.md`](docs/decisions.md): every decision (D-01…).
- [`docs/phases.md`](docs/phases.md): the phases, their scope and their "done when" checks.
