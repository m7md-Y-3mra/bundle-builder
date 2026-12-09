# Decisions

Each decision links to the open question in `docs/brief.md` (§7).

## D-01 · Wyze Cam Pan v3 price (Q1)

- **Problem:** The Figma shows two prices for the same product. The card says $34.98 each.
  The review panel says $47.98 for 2. The design total ($187.89) only works with the review number.
- **Decision:** Use the card price ($39.98 → $34.98 each) as the single source of truth in the JSON.
  Every line and total is calculated from it.
- **Why:** The app is data-driven, so one price must win. The card is where the price is shown per unit;
  the review panel is a calculated summary. Keeping two prices only to match the screenshot would break
  as soon as the user changes a quantity.
- **Effect:** On first load the Pan v3 review line shows $69.96 (design: $47.98) and the total shows
  $209.87 (design: $187.89). Savings stay $50.92.

## D-02 · Financing line (Q2)

- **Problem:** The Figma shows "as low as $19.19/mo", but the number does not follow a clear formula
  from the total, and the brief asks for a live review panel.
- **Decision:** Financing = total of one-time hardware items (all lines except the monthly plan)
  ÷ `financingMonths` from the JSON (12), rounded to the nearest cent.
- **Why:** The value updates live with every quantity change. Financing only makes sense for one-time
  purchases; the plan is already a monthly subscription. The month count lives in data, not in code.
- **Effect:** With the seed data the line shows "as low as $16.66/mo" ($199.88 ÷ 12) instead of $19.19.

## D-03 · Content of steps 2–4 (Q3)

- **Problem:** The Figma only shows step 1 open. Steps 2–4 have no expanded design, but the accordion
  and the "Next" button must open them.
- **Decision:** Render each step's products from the JSON with the same `ProductCard`:
  step 2 = Cam Unlimited, step 3 = Sense Motion Sensor + Sense Hub, step 4 = MicroSD Card (256GB).
  Cards show only fields that exist in the data (image, title, stepper, price). No invented copy.
- **Rules in data, not code:** Sense Hub has `locked: true` (required, stepper disabled, quantity 1).
  Cam Unlimited has `maxQuantity: 1`.
- **Why:** One data-driven component for every step. Steppers stay in sync with the review panel for
  all products, not only cameras. Optional fields are needed anyway (doorbell has no variants,
  Battery Cam Pro has no badge).

## D-04 · Step chevrons and counts on phones (Q4)

- **Problem:** The brief says open = "N selected" + up-chevron, collapsed = down-chevron. The phone frame
  shows all steps collapsed, each with "N selected", and up-chevrons on steps 2 and 4.
- **Decision:** The chevron always follows the real state (open = up, collapsed = down) at every size.
  On phones (≤768px) collapsed steps also show their "N selected" count. Above 768px collapsed steps
  show only the chevron, as in the desktop frame.
- **Why:** The mixed chevrons look like a design mistake and break the brief. Showing the count on phones
  keeps what the phone frame intends and helps users, because the review panel is far below.
  Desktop stays an exact match.

## D-05 · When a card is "selected" (Q5)

- **Problem:** The brief says a card with quantity > 0 is selected, but a product with variants has one
  quantity per variant, and the stepper shows only the active one.
- **Decision:** A card is selected when the **total of all its variants** is above 0.
  Example: add 2 Black, switch to White → stepper shows 0, the card keeps its border.
- **Why:** Same rule as the "N selected" counter (distinct products), so the number of highlighted cards
  always equals the counter. One selector (`productTotalQty > 0`) drives both.

## D-06 · Accordion behavior (Q6)

- **Problem:** The brief says "accordion" but does not say if several steps can be open together.
- **Decision:** Single-open accordion. Opening a step closes the others. Clicking the open step's header
  closes it, so all steps can be collapsed. Step 1 is open on load.
- **Details:** "Next" closes the current step, opens the next one, scrolls to its header and moves focus
  to that header (amended 2026-12-06: the focused Next button disappears when its step closes, so focus
  needs a new home; same pattern as D-07).
  Opening a step from its header scrolls that header into view after the collapse ends, only when it is
  outside the viewport; focus stays on it (added 2026-12-06). With `prefers-reduced-motion` there is no
  animation and every scroll is instant.
  Open/close is animated with CSS only (`grid-template-rows: 0fr → 1fr`).
  Each header is a `<button>` with `aria-expanded` + `aria-controls`; the panel has `role="region"`.
- **Why:** The brief talks about "the open step" and "the expanded step" (singular), and "Next"
  "advances" to the following step. The phone frame shows all steps collapsed, so that state must exist.

## D-07 · "Next" button on the last step (Q7)

- **Problem:** Every open step ends with "Next: …", but step 4 has no next step and no expanded design.
- **Decision:** Step 4's button reads "Next: Review your system". It closes step 4, scrolls to the review
  panel and moves focus to its heading. Every step has a `nextLabel` in the JSON.
- **Why:** Same pattern on every step. On phones the review panel is below the builder, so the button
  takes the user to the summary and Checkout. Moving focus helps keyboard and screen-reader users.

## D-08 · Review line name and image for variants (Q8)

- **Problem:** Each variant with quantity > 0 gets its own review line (R12). With only the product name,
  1 White + 2 Black would show two lines both called "Wyze Cam v4".
- **Decision:** A line shows its color in brackets, e.g. "Wyze Cam v4 (Black)", **only when the same
  product has more than one line**. Each line uses its variant's `image`, falling back to the product image.
- **Why:** First load has one line per product, so names match the design. Two lines never share a name.
  Brackets follow the design's own style ("Wyze Sense Hub (Required)", "Wyze MicroSD Card (256GB)").

## D-09 · "Save my system for later" (Q9)

- **Problem:** The brief asks the link to really save (configure → save → leave → return), but does not
  say whether changes should also save automatically.
- **Decision:** Save to localStorage **only on click**. The link then shows "Saved ✓" for 2 seconds,
  announced with `aria-live`.
- **Stored:** quantity per `productId + variantId`, each card's active variant, under the versioned key
  `bundle-builder:v1` with `savedAt`. The open step is not stored: step 1 is always open on load (R4).
- **On load:** saved data is validated with Zod. Missing or invalid data (e.g. a product removed from
  the JSON) → fall back to the seed state.
- **Why:** Matches the brief's explicit "save" step and the meaning of "save for later". Autosave would
  make the link pointless. The feedback stops users from clicking a link that seems to do nothing.

---

# Stack

## D-10 · Framework: Vite + React + TypeScript (S1)

- **Decision:** Vite + React + TypeScript, not Next.js.
- **Why:** One page, no SEO, no routing, no server data, so SSR adds nothing. With SSR the server cannot
  read localStorage, so a saved system would first render as the seed and then jump (or cause a
  hydration mismatch). With Vite the saved state is read in the reducer's lazy init, before the first
  render. TypeScript guards the per-variant quantity keys.
- **Tradeoff:** The bonus API needs its own small server (or a Vercel function) instead of a Next.js
  Route Handler.

## D-11 · Styling: CSS Modules + global tokens (S2)

- **Decision:** One `*.module.css` per component, next to it in its folder. Design tokens (colors,
  font sizes, spacing, radii) are global CSS variables in `src/styles/tokens.css`. Conditional classes
  use `clsx`. Values are ported from `docs/reference/*.html`.
- **Why:** Real class scoping with no runtime and no setup in Vite. Fits the component-folder convention.
  Tokens copy over from the reference `:root` unchanged.
- **Rejected:** Tailwind — the design's many exact values (33.6px, 0.6px / 0.045px letter-spacing) would
  turn most classNames into arbitrary values. CSS-in-JS — extra library and runtime for no gain.

## D-12 · State: useReducer + Context (S3)

- **Decision:** `useReducer` + Context, no state library.
  State = `quantities` keyed by `productId:variantId` + `activeVariant` per product.
  Open step is local UI state in the Builder (not saved, D-09).
- **Derived, not stored:** "N selected", card selected state, review lines, totals, savings, financing —
  all pure selector functions in `domain/`, unit-tested with Vitest.
- **Details:** Separate `BundleStateContext` and `BundleDispatchContext`. Saved state is read in the
  reducer's lazy init (D-10).
- **Why:** The brief tests shared, synced state — solved with React itself. One stored quantity per line
  makes card ↔ review sync automatic. Pure reducer + selectors are easy to test and can move to another
  store later.
- **Rejected:** Zustand (its `persist` autosaves, against D-09; extra dependency for ~10 products),
  Redux Toolkit (too heavy for this size).

## D-13 · Data source and bonus API (S4)

- **Decision:** A small **Hono** API serves the catalog (`GET /api/catalog`). The UI only calls
  `fetchCatalog()` and has loading and error states.
- **Two phases:** Phase 001 — `fetchCatalog()` returns the local JSON as a Promise (UI is async from day one).
  Phase 006 — it switches to `fetch("/api/catalog")`; no UI change. If time runs out, the app is complete
  after Phase 005.
- **Run / deploy:** One Hono app (`server/app.ts`) imported in three places: Vite's dev server
  (`configureServer`) and preview server (`configurePreviewServer`) as middleware for `/api/*`, and the Vercel
  function in `api/`. `npm run dev` and `npm run preview` serve app + API from one process on :5173. On Vercel
  the same Hono app runs as a serverless function: one deploy.
- **Amended 2026-12-09 (Phase 006 clarify):** was "`npm run dev` starts API (:3001) + Vite, Vite proxies `/api`,
  `server/dev.ts` runs the local API". Now no :3001, no proxy, no `server/dev.ts`. **Why:** one process needs no
  extra package to start two (no `concurrently`), no TypeScript runtime for the server (`tsx`, or Node type
  stripping above the 22.12 `engines` floor), no port clash, and `npm run preview` gets the API for free. The
  browser still calls the same `/api/catalog` locally and live. **Rejected:** separate process + proxy with
  `concurrently` + `tsx`; a hand-written `child_process` script with a raised `engines` floor.
- **Vercel entry:** `api/index.ts` (`export default app`) plus a `vercel.json` rewrite `/api/(.*)` → `/api`, so
  every `/api/*` path reaches the one function and Hono routes on the original path. The optional catch-all
  file name (`[[...route]]`) is documented for Next.js only.
- **ESM imports:** relative imports in `server/` and `api/` end in `.js` (Vercel runs the function as native
  ESM; extensionless imports fail with `ERR_MODULE_NOT_FOUND`).
- **API failure:** the existing error alert; no fallback to local data (it would hide a broken API), no retry
  button. The server validates on every request and answers 500 with a JSON error when the check fails.
- **Shared schema:** one Zod schema in `shared/catalog-schema.ts`, used by the server (before sending)
  and the client (after receiving).
- **JSON contents:** `steps` (title, icon, `nextLabel`), `products` (category, step, price, compare-at,
  badge, description, variants with `image`, `locked`, `maxQuantity`), `seed` (initial quantities and
  active variants, R24), `settings` (`financingMonths`, shipping).
- **Why:** Earns the bonus with low risk. One schema for both sides. Seed and settings are data, not code.

## D-14 · Testing and CI (S5)

- **Decision:** Vitest + React Testing Library, plus a GitHub Actions workflow.
- **Domain tests:** reducer, selectors (totals, savings, financing, "N selected", selected state,
  review lines), saved-data parsing and fallback to seed.
- **UI tests, named after requirements:** variant switching keeps the other variant's line (R11/R12),
  card ↔ review sync (R19), save → reload → restore (R21/R22), accordion + Next (R4/R5).
- **CI:** lint, format check (D-18), typecheck, test and build on every push — proves "builds from a clean clone" (D3).
- **Not done:** Playwright / screenshot tests. Visual fidelity is checked by hand against the Figma
  (checklist in Phase 005).

## D-15 · Deploy and package manager (S6)

- **Decision:** Deploy on **Vercel** (Vite app + Hono API as a serverless function, one project,
  auto-deploy on push). Live demo link is the first line of the README.
- **Package manager:** npm, with `.nvmrc` (`24`) and `"engines": { "node": ">=22.12.0" }`.
- **Runtime:** Pinned to Node 24 LTS (widely installed, supported). Node 20 is EOL.
  engines >=22.12.0 — the real floor of Vite 8, @vitejs/plugin-react and Vitest 5, so npm warns on older
  Node 22 instead of the toolchain failing with unclear errors. Node 22.12+, 24 and 26 all work.
- **Why:** Reviewers see the app in one click. npm needs no extra tools on a clean clone (D3).
- **Rejected:** own VPS (server skills are not what a frontend role is judged on; hours of setup),
  GitHub Pages (no API).

---

# Calculation rules

## D-16 · Money and totals

- **Money is integer cents** in data and in all domain math; formatted to "$27.98" only at render.
  Avoids floating-point errors in totals (e.g. 0.1 + 0.2).
- **Line price** = unit price × quantity. Line compare-at = unit compare-at × quantity (or the line price
  when the product has no compare-at).
- **Total** = sum of all line prices (including the plan's monthly price, as in the Figma) + shipping price.
- **Pre-discount total** = sum of all line compare-at values, **excluding shipping**. This is the rule
  that reproduces the Figma's $238.81 from its own line values.
- **Savings** = pre-discount total − total.
- **Financing** = see D-02.

---

# Assets

## D-17 · Gilroy font files are committed

- **Decision:** The Gilroy font files are committed to the repo (`public/fonts/` for the app,
  `docs/reference/fonts/` for the design reference). Only the weights the design uses are kept:
  Regular, Regular Italic, Medium, SemiBold, Bold.
- **Why:** Without them, a clean clone and the live demo render a fallback font, and the reviewer would
  see a different design than the Figma (R26).
- **Note for the README:** Gilroy is a commercial font, taken from a public repository and included only
  so this prototype matches the design for evaluation. TT Norms Pro (Checkout button) is not available;
  the button uses Gilroy Bold.

---

# Tooling

## D-18 · Development tooling packages

- **Problem:** AGENTS.md allows only a short list of dependencies. Setup (Phase 000) needs build, type,
  lint and test tooling that is not on that list.
- **Decision:** Dev-only tooling packages are recorded here before they are installed.
  - `@testing-library/jest-dom` (devDependency). Registered once in the Vitest setup file with
    `import "@testing-library/jest-dom/vitest";` so its matchers and their types work with Vitest's `expect`.
  - `prettier` + `eslint-config-prettier` (devDependencies). Config stays close to Prettier defaults;
    `eslint-config-prettier` turns off ESLint rules that conflict with Prettier. Scripts:
    `"format": "prettier --write ."`, `"format:check": "prettier --check ."`; CI runs `format:check`.
    `.prettierignore`: `docs/reference/`, `.specify/`, `specs/`, `package-lock.json`, `dist/`, `coverage/`.
    The first full format is its own commit: `style: format codebase with Prettier`.
  - ESLint (flat config): `typescript-eslint` **recommendedTypeChecked** (not strict),
    `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-plugin-jsx-a11y` (recommended
    config), with `eslint-config-prettier` **last**. Lint runs with `--max-warnings 0`. Ignored:
    `docs/reference/`, `.specify/`, `specs/`, `dist/`, `coverage/`.
  - Build, types and test runtime (D-10, D-14): `vite`, `@vitejs/plugin-react`, `typescript`,
    `@types/react`, `@types/react-dom`, `@types/node` (Node 24 line, for config files and file-reading
    tests), `@testing-library/dom` (required peer of `@testing-library/react` 16 and jest-dom 8),
    `@eslint/js` and `globals` (base ESLint config).
  - **Version pins** (checked against peer dependencies on 2026-12-05; see `specs/001-setup/research.md`):
    - `typescript` **~6.0.3**, not 7.x — `typescript-eslint` 8.74 supports `typescript <6.1.0`.
    - `eslint` / `@eslint/js` **^9.39**, not 10.x — `eslint-plugin-jsx-a11y` 6.10.2 supports eslint up to ^9.
    - `vite` ^8.4, `@vitejs/plugin-react` ^6.3, `vitest` ^5.1, `@testing-library/jest-dom` ^8.0 (needs
      vitest >=5 <6), `jsdom` ^31, `@types/node` ^24.
  - Install with plain `npm install`; never `--legacy-peer-deps`. An `ERESOLVE` error means a pin is wrong.
- **Why (Prettier):** Consistent formatting across phases and agents, enforced by CI instead of
  depending on each editor.
- **Why (ESLint set):** Type-checked rules catch real bugs (e.g. floating promises in `fetchCatalog()`
  and save handlers). `strict` adds style rules that are noisy with the catalog's optional fields.
  `jsx-a11y` enforces the accessibility rules in AGENTS.md automatically (constitution
  Principle V). Zero warnings keeps the gate binary.
- **Why (jest-dom):** Dev-only, no runtime cost. Clearer accessibility assertions and failure messages
  (`toBeDisabled`, `toHaveAttribute("aria-expanded", "true")`, `toBeInTheDocument`) for the many
  `aria-*` / disabled-stepper checks in later phases. Standard companion to Testing Library.

---

# State details

## D-19 · Products with no active chip on first load

- **Problem:** The desktop frame shows Wyze Cam Floodlight v2 and Wyze Battery Cam Pro with White and Black
  chips and **neither one pressed**. The card stepper edits the active variant (R11), so the state needs a
  rule for a product with no active variant.
- **Decision:** `activeVariant` is `Record<productId, variantId | null>`. The seed sets it only where the
  design shows a pressed chip (Cam v4 and Pan v3 = White). Floodlight v2 and Battery Cam Pro start with
  `null`: no chip pressed, stepper shows 0, minus disabled. `+` makes the **first variant in JSON order**
  active and adds 1 in one action (no hard-coded color). The `+` aria-label names what it adds, e.g.
  "Add Wyze Cam Floodlight v2, White". Once a variant is active it never returns to `null`.
- **Saved data:** `null` is a valid active variant in `bundle-builder:v1`.
- **Why:** The first load matches the design exactly (Principle I, chip states). The shopper can still add the
  product in one click without picking a color first. The first variant comes from data (Principle II).
- **Test:** "R11: + with no active chip selects the first variant and adds 1".
- **Rejected:** first variant active from the start (a chip would be pressed where the design shows none);
  `+` disabled until a chip is picked (blocks adding, easy to miss).

## D-20 · Lines missing from saved data (extends D-09)

- **Problem:** D-09 falls back to the seed for "missing or invalid" saved data, but does not say what a line
  that the saved data simply does not mention means. The catalog may gain a product or variant after a save.
- **Decision:** Save stores only lines with qty > 0 and active variants that are not `null`. On load:
  - a catalog line missing from the saved data = **0** (not its seed value);
  - a product with variants missing from the saved active variants = `null` (D-19) when its total is 0;
    when it has units, the **first variant in catalog order with qty > 0** becomes active (amended
    2026-12-06, so the card stepper stays consistent with the review panel even for hand-edited storage);
  - a locked product always takes its seed quantity, whatever the saved data holds for it.
  - Unknown ids or schema-invalid data still fall back to the **whole** seed (D-09). Quantities above the
    cap are clamped (D-21).
- **Why:** A shopper who removed a seed item gets it back as 0, not re-added. Adding a product to the JSON
  does not wipe every saved system. Saved data stays small.
- **Tests:** "R22: a seed line reduced to 0 and saved stays 0 after reload", "R22: a product added to the
  catalog after saving loads as 0 and the saved lines are kept" and "R22: saved units without an active variant load with the first line that has units as active".
- **Rejected:** whole fallback when any line is missing (any catalog change wipes saved systems); missing =
  seed value (a new product with a non-zero seed would appear in bundles the shopper never chose).

## D-21 · Quantity cap per line

- **Problem:** Products without `maxQuantity` had no upper limit, but the design's stepper number boxes are
  fixed-width and fit at most 2 digits.
- **Decision:** `settings.maxQuantityPerLine` = 10 in the JSON. A product's `maxQuantity` lowers it:
  effective cap = min of both (plan = 1). `+` is disabled at the cap, using the design's disabled stepper
  state. Saved quantities above the cap are **clamped** to the cap on load, not a full seed fallback — same
  idea as D-20: a catalog change must not wipe a saved system. Full fallback stays only for unknown ids or
  schema-invalid data (D-09).
- **Why:** A shop-like limit that keeps numbers inside the stepper box. The cap is data, not code.
- **Tests:** "+ is disabled at the line cap" and "R22: a saved qty above the cap loads clamped to the cap".
- **Rejected:** cap 99 (looser than a shop would allow); no cap (3-digit counts overflow the stepper box).

## D-22 · Catalog context (extends D-12)

- **Problem:** Every selector needs the catalog (prices, caps, names, variants). The catalog is static data,
  not state, and D-12 names only two contexts (state, dispatch).
- **Decision:** A third, read-only `CatalogContext` with `useCatalog()`. Contexts are split by how often
  their value changes: catalog never, state on every action, dispatch never. `CatalogProvider` renders only
  after `fetchCatalog()` succeeds, so `useCatalog()` always returns a loaded catalog (never `null`); the
  loading and error states stay in the app shell. `useCatalog()` throws a clear error outside its provider,
  like `useBundleState()`.
- **Why:** No prop drilling (AGENTS.md); components that only read the catalog never re-render on state
  changes.
- **Rejected:** catalog inside the state context value (`{ catalog, state }`: a new object on every
  dispatch for data that never changes); catalog passed as props from `App` (prop drilling).

---

# Builder presentation

## D-23 · Card image presets, step icon and chip thumbnail sizes

- **Problem:** The desktop frame gives cards different image boxes (Cam v4 / Pan v3 101×137, Floodlight
  v2 100×151, Doorbell / Battery Cam Pro 101×101) and step icons different sizes. Constitution II forbids
  product checks in components, and raw CSS numbers in the JSON would mix styling into data.
- **Decision:**
  - Each product has a required `imageLayout`: `"portrait"` | `"portrait-tall"` | `"square"`.
    Cam v4 and Pan v3 = `portrait`, Floodlight v2 = `portrait-tall`, Doorbell and Battery Cam Pro =
    `square`. The 4 products of steps 2–4 (no design, D-03) = `square`. The card's CSS module defines one
    modifier per preset with the exact reference values (box size, radius, image top/height).
  - Each step's `icon` becomes `{ src, width, height }`, centered in the 26px icon box. Values are the
    rendered sizes in the reference: cameras 26×26, plan 26×27, sensors 27.55×27.55, extra protection
    19.47×21.5. (The reference's percentage offsets only center a scaled image.)
  - Each variant's `swatch` gains optional `width` and `height` (drawn size of the chip thumbnail),
    default 22×22. Set only where the reference differs: Cam v4 White 28×28, Grey 28×27, Black 23×22;
    Floodlight v2 White 24×25 (added 2026-12-06, planning). The chip keeps its fixed 26px height, centers
    its content and has **no** `overflow: hidden`: Cam v4 White's 28px thumbnail extends 1px past the
    chip's top and bottom edges, as in the reference.
- **Why:** The image box is the one difference that changes the card's size and look a lot, and it
  depends on the product photo's shape — real product data. Icon and thumbnail sizes are the same kind of
  data: how large an image file is drawn. A named preset keeps pixels in CSS and the
  choice in data. Required, so a new product cannot silently get the wrong box.
- **Effect:** Schema change to Phase 001 code: `step.icon` changes shape, products gain `imageLayout`
  and swatches gain optional `width` / `height`. The Phase 001 schema tests that read `step.icon` change because the data shape changed.
- **Rejected:** CSS numbers in the JSON (styling in data); one box for all (Floodlight and the square
  photos would be cropped or padded visibly); one 22×22 thumbnail for all (Cam v4 thumbnails up to 6px
  smaller).

## D-24 · Accepted per-card differences from the desktop frame

- **Problem:** Apart from the image box (D-23), the frame has per-card differences that carry no product
  meaning (designer inconsistencies between card instances).
- **Decision:** One general rule for every card. Accepted differences at 1440px:

  | Item                      | Reference                                                                               | General rule                                        | Difference                                                                                                                                                                                                                    |
  | ------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Text column width         | Cam v4 fluid (~219.5px), others 205px                                                   | 205px for all                                       | **~14.5px** narrower on Cam v4; with the 13px gap below, its price's right edge sits ~20.5px left of the reference; the description wrap width changes and "The clearest Wyze Cam ever made. Learn More" may wrap differently |
  | Chip width                | 65px, Cam v4 "Grey" 63px                                                                | 63px for all                                        | 2px narrower on every other chip                                                                                                                                                                                              |
  | Chip padding / background | `swatch--tight` (3px, `--color-white-tint`) on Floodlight / Battery White               | default chip style                                  | ≤2px; the tint is 4% white on a white card — no visible change                                                                                                                                                                |
  | Chip thumbnail corners    | Cam v4 rounded (5px), others square                                                     | square for all                                      | shape only, on 3 Cam v4 thumbnails                                                                                                                                                                                            |
  | Chip row position         | inside the text block on Floodlight / Battery (8px gap), outside on Cam v4 / Pan (10px) | outside for all                                     | 2px vertical on 2 cards                                                                                                                                                                                                       |
  | Row alignment             | row 1 `flex-start`, row 2 `stretch`                                                     | `stretch` (cards in a row share height)             | none while both cards are the same height                                                                                                                                                                                     |
  | Step 2 icon box           | 26×27                                                                                   | 26px box, icon 26×27 centered                       | ≤1px header height                                                                                                                                                                                                            |
  | Image-to-text gap         | 13px, 19px on selected cards in a row                                                   | 13px for all                                        | 6px on Cam v4 / Pan v3 at first load; the text never moves when a card becomes selected                                                                                                                                       |
  | Footer gap                | 46px on unselected cards, 10px on selected                                              | 10px for all                                        | none: the price is `flex: 1` and right-aligned                                                                                                                                                                                |
  | Learn More line break     | `<br>` before the link on Doorbell only, inline on the other cards                      | inline for all (the description has no line breaks) | Doorbell's "Learn More" follows "protection." on the same line; its text block is one line shorter, so the vertically centered content sits ~8px lower                                                                        |

- **Why the 205px rule and 63px chips:** 4 of 5 cards use 205px; a fluid column for all would move every
  other card's price by 14.5–21.5px. With 205px, three 65px chips + 2×6px gaps = 207px overflow; three
  63px chips = 201px fit. So the chip width follows from the column rule.
- **Check:** the Cam v4 text column is a named item in the Phase 002 hand fidelity pass.
- **Rejected:** presentation fields for these items (data with no product meaning); fluid column for all.

## D-25 · Card "−" button look

- **Problem:** In the frame the card "−" is muted (white, grey border) at quantity 0 (disabled) and at 1
  (Cam v4, enabled), and active (grey fill) at 2 (Pan v3).
- **Decision:** **Product cards only:** "−" is muted when the shown quantity is ≤ 1 and disabled at 0.
  A disabled card "+" (cap, locked; no card design) uses the same muted look. The review panel's stepper
  does **not** use this rule: it follows its own design — every "−" looks the same and only locked lines
  are disabled (grey with border).
- **Why:** Reproduces the frame exactly (Constitution I). The muted look at 1 hints that the next press
  removes the product. The review panel has its own design that shows no such state.

## D-26 · Stacked card layout moves to Phase 005

- **Problem:** `docs/phases.md` listed "row + stacked layouts" in Phase 002, but the stacked (image on top)
  card only exists in the tablet frame (`page-2.html`), and breakpoints are Phase 005.
- **Decision:** Phase 002 builds the row layout only. `ProductCard` takes a `layout` prop now, with
  `"row"` as the only value, so Phase 005 adds `"stacked"` without changing the component's API.
- **Why:** Keeps Phase 002 on its "Done when" (desktop fidelity). The tablet look can only be checked
  with the tablet breakpoint, which Phase 005 builds.
- **Amended 2026-12-08 (Phase 005 planning):** the layout switches with CSS media queries only; the card has
  one markup for row and stacked, and the `layout` prop is removed. A prop would need `matchMedia` in JS (a
  second source of breakpoints and a risk of a wrong first frame); the stacked card shows the same elements.

---

# Review presentation

## D-27 · Plan and shipping rows have no stepper

- **Problem:** R16 says each review line has its own quantity stepper, but the desktop frame's Plan row
  ("Cam **Unlimited**" + monthly price) and Fast Shipping row have none.
- **Decision:** R16 applies to **product lines**. The plan and shipping rows are not product lines in the
  design: they show an icon instead of a thumbnail and no stepper. The Plan row reproduces the design (plan
  icon, title with its `titleAccent` part in the accent color, monthly price); the plan is changed only from
  its card in step 2. When the plan is at 0, the Plan group is hidden like any empty group. The shipping row
  comes from `settings.shipping` and is always shown.
- **Why:** Matches the frame (Constitution I). A review stepper on the plan would have a "+" that is never
  usable: the line is shown only at quantity 1 and the plan's cap is 1 (D-21).
- **Rejected:** a 0–1 stepper on the Plan row (an element the design does not have, with a dead "+");
  a "Remove" button (invented UI).

## D-28 · Review thumbnail presets and accepted review differences

- **Problem:** The frame crops each review thumbnail differently (Cam v4 stretched to fill, Pan v3 `cover`,
  Motion Sensor inset 12%, Hub a 40px-tall box with an 8.33% inset, MicroSD fill), and gives the Cameras
  group 12px gaps with top-aligned lines while Sensors and Accessories use 8px gaps and centered lines.
  Constitution II forbids product checks in components.
- **Decision:**
  - Each product has a required `thumbLayout`: `"fill"` | `"cover"` | `"inset-12"` | `"inset-8"`.
    Cam v4 and MicroSD = `fill`, Pan v3 = `cover`, Motion Sensor = `inset-12`, Hub = `inset-8`. The
    `inset-8` preset includes the Hub's 41×40 box (the only product using it). Products with no review line
    in the design (Floodlight v2, Doorbell, Battery Cam Pro) = `fill`; the plan = `fill` (unused: its row has
    an icon, D-27). The review line's CSS module defines one modifier per preset with the reference values.
  - Group spacing is **one general rule** for all groups: 8px between lines, lines centered vertically (as in
    3 of the 4 groups in the reference).
- **Accepted differences at 1440px:**

  | Item                   | Reference          | General rule       | Difference                                                                                                              |
  | ---------------------- | ------------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
  | Cameras line gap       | 12px               | 8px for all groups | 4px tighter between the two seed camera lines; the panel below Cameras moves up 4px                                     |
  | Cameras line alignment | top (`flex-start`) | centered for all   | each camera line's 32px price sits 4.5px lower, centered on the 41px row (thumbnail, name and stepper already centered) |

- **Why:** The crop depends on the product photo, which is real product data — same reasoning as D-23. A
  named preset keeps pixels in CSS and the choice in data. Required, so a new product cannot silently get the
  wrong crop. The group spacing difference carries no product meaning (designer inconsistency), so one rule
  wins, as in D-24. All current photos are square, so `fill` and `cover` look the same today; `cover` is kept
  for Pan v3 to follow the reference.
- **Effect:** Schema change to Phase 001 code: products gain a required `thumbLayout`.
- **Rejected:** spacing per group in data (styling with no product meaning in the JSON); one crop for all
  (Motion Sensor and Hub would fill the box edge to edge, visibly larger than the design).

## D-29 · Checkout confirmation (R20)

- **Problem:** R20 asks for "a placeholder or a simple confirmation" for Checkout; the design has no
  confirmation state.
- **Decision:** Clicking Checkout shows the inline message **"Checkout isn’t available in this demo."** under
  the Checkout button for **4 seconds**, as a polite status message (`role="status"`). Focus stays on
  Checkout. A second click while it shows restarts the 4 seconds (one message at a time). The timer is
  cleared on unmount. Checkout never navigates, never changes the bundle and never saves (D-09).
- **Look:** Uses the savings callout's text style (size, weight, line-height, centered) in the label color,
  existing tokens only. It sits in the Checkout column, below the button.
- **Why:** The smallest element that confirms the click and is honest that this is a prototype. No focus
  move, no new component type.
- **Rejected:** a modal dialog (new styling, focus management, more markup for a placeholder); a message that
  never hides (stays stale); swapping the Checkout label (the primary button would read as broken).

## D-30 · Save failure feedback (extends D-09)

- **Problem:** Saving can fail (storage blocked or full). D-09 defines only the success feedback.
- **Decision:** `saveBundle()` catches every storage error and returns `true`/`false`; it never throws. On
  `false` the Save link reads **"Couldn’t save"** for 2 seconds instead of "Saved ✓", announced politely,
  then returns to its label. Same look and rules as "Saved ✓" (stays enabled, focus stays, a click while it
  shows retries and restarts the 2 seconds). Previously saved data is untouched. Load errors keep the D-09
  fallback to the seed, with no message.
- **Why:** A shopper must not believe a failed save worked. Reusing the text swap adds no new element.
- **Rejected:** no feedback (silent data loss); a separate error banner (new UI for a rare case).

---

# Responsive layout

## D-31 · Tablet breakpoint at 1195px (amends AGENTS.md breakpoints)

- **Problem:** The desktop layout is a fixed 768px builder + 29px gap + 399px review = 1196px. With the
  reference's 1024px tablet breakpoint, every width from 1025px to 1195px scrolls sideways (the reference
  `index.html` has the same bug), which fails Phase 005's "no horizontal scroll from 1440 down to 320px".
- **Decision:** The tablet layout starts where the desktop layout stops fitting. Breakpoints:
  **tablet = `max-width: 1195px`**, **phone = `max-width: 768px`**; desktop (≥ 1196px) is the default.
  The tablet range (769–1195px) uses `page-2.html`'s ≤1024px rules throughout: review panel below the
  builder, review details and summary stacked, stacked cards in a 3-column grid, page padding 49px 20px.
  `page-2.html`'s wider rules (5-column grid, details and summary side by side) are not used.
- **Scrollbar:** media queries count a classic scrollbar (~15px), the layout does not. The desktop builder
  column is `minmax(0, 768px)`, so near 1196px it may lose up to one scrollbar width instead of overflowing;
  at 1440px nothing changes.
- **Why:** 1024px in the reference HTML is a conventional number, not a property of this design; the real
  switch point is the two-column layout's own minimum width. One tablet rule set for the whole range is
  simpler than a shrinking desktop, and five stacked cards at 1025–1195px would be too narrow for three chips.
- **Effect:** AGENTS.md, `docs/structure.md`, `docs/phases.md`, the add-component skill and constitution
  Principle I name 1195px instead of 1024px.
- **Rejected:** keep 1024px and shrink the desktop builder column (cards one per row, a fourth look that no
  frame shows); keep 1024px as is (sideways scroll on common laptop and tablet-landscape widths).

## D-32 · Row cards on phones (extends D-26)

- **Problem:** The references disagree at ≤768px: `page-2.html` keeps stacked cards (image on top) in one
  column; `index.html` uses row cards (image left) in one column. The phone frame shows no open step.
- **Decision:** At ≤768px cards use the **row** layout, one per row, with `index.html`'s ≤768px card rules:
  the text column is at most 205px and may shrink below it on narrower screens; the image keeps its preset
  size (D-23); chips wrap to a second line when they do not fit (e.g. Cam v4's three chips at 320px). Stacked
  cards are used only in the tablet range (D-31).
- **Why:** At 390px the text column is ~204px (design: 205px), so the card is close to its desktop size, and
  the page is about half as long as with stacked cards.
- **Rejected:** stacked cards on phones (`page-2.html` ≤768px): full-width images make every card tall.

## D-33 · Page heading "Let’s get started!"

- **Problem:** The phone frame shows a visible heading "Let’s get started!"; the desktop and tablet frames
  show none. Phase 001 added a visually hidden h1 "Build your security system", which is in no frame.
- **Decision:** One h1 at every width, text **"Let’s get started!"** from the catalog data. Visually hidden
  above 768px; visible at ≤768px with the phone frame's `.page__title` look (`page-3.html`). It replaces
  "Build your security system"; the app test that checks the heading changes because the requirement changed.
- **Why:** Matches all three frames (Constitution I) with one heading for the page outline at every width.
  Copy is data, not markup (Constitution II).
- **Rejected:** a phone-only heading with a second hidden one (two h1s, two texts); no visible heading on
  phones (differs from the phone frame).

## D-34 · Which reference value wins at each width (extends D-31)

- **Problem:** Besides the layout, the three reference files disagree on sizes and details at small widths.
  Following the range's file blindly makes some headings grow when the screen shrinks.
- **Decision:** The range's reference file wins (D-31, D-32), except:

  | Item                           | Reference for the range                     | Rule                                                |
  | ------------------------------ | ------------------------------------------- | --------------------------------------------------- |
  | Step title / icon on tablet    | `page-2.html`: 28px / 30px                  | desktop 22px / 26px; phone 18px / 20px              |
  | Review title / intro on tablet | `page-2.html`: 28px / 16px                  | desktop sizes                                       |
  | "Review" label on tablet       | `page-2.html`: none                         | shown at every width (as desktop and phone)         |
  | Review panel corners on phone  | `page-2.html` ≤768px: 10px radius           | square, as `page-3.html`                            |
  | Page side padding on phone     | —                                           | none; cards sit 15px from the screen edge           |
  | Open step background on phone  | 10px radius                                 | square (edge to edge, as the phone frame)           |
  | Tablet row with fewer cards    | —                                           | cards keep the column width; row stays partly empty |
  | Tablet columns at 769–1195px   | `page-2.html`: 5 above 1024px, 3 at ≤1024px | 3 across the whole range; chips wrap if needed      |

- **Why:** Sizes only ever shrink as the screen narrows, and the panels look the same in every layout. Edge to
  edge on phones gives the row card its ~205px text column at 390px (D-32).
- **Rejected:** `page-2.html` sizes on tablet (the header jumps up at 1195px); stretched cards in short rows
  (a single card ~700px wide).

## D-35 · Touch hit areas

- **Problem:** Steppers are 20×20px in every reference, well under the common 44px tap guideline; R27 asks for
  "usable" down to a phone.
- **Decision:** Only under `@media (pointer: coarse)`, at any width, the tappable area grows without changing
  the look: stepper buttons to **44×44px** (12px per side; the card buttons are 40px apart, the review buttons
  32px); chips grow in **height only**, **9px up and 2px down (37px)**, not in width (they are 6px apart). A
  grown hit area never overlaps another control's: on cards with chips the chip row ends 14px above the card
  stepper buttons, so 2px + 12px fit exactly; where chips wrap to two lines on touch, the row gap becomes 11px
  (2 + 9), a visible change only in that case. The card's `overflow: hidden` clips 3px of the "−" button's left
  growth. `::before` is placed from the padding box, so its inset adds each control's border width (2px on the
  card "−" and muted "+", 0.5px on chips) to reach these distances past the visible edge. With a fine pointer (mouse) nothing changes.
- **Amended 2026-12-08 (planning):** the first version gave chips 44px; with 44×44 card steppers that overlaps by
  7px. Steppers keep the full size (pressed repeatedly); 37px chips are far above WCAG 2.5.8's 24px minimum.
- **Why:** Easier taps with zero visual difference from the design (Constitution I).
- **Rejected:** design sizes only (hard to tap on small phones); visibly larger steppers on phones (changes the
  design).

## D-36 · Stacked card and phone details (extends D-24, D-26, D-34)

- **Problem:** `page-2.html` sizes every stacked card differently (designer inconsistency, as D-24 found for
  the row card), and a few phone details have no reference value.
- **Decision (one rule for every card):**

  | Item                      | `page-2.html`                                                                                                 | Rule                                                                                                                                                                |
  | ------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Card                      | padding 11px, gap 13px; selected 15px 11px / 19px                                                             | padding 11px, gap 13px for all (D-24: text never moves)                                                                                                             |
  | Media box                 | Cam v4 full width × ~117px; Pan 143×176 frame; Floodlight full width × 152.1px; Doorbell 152.1²; Battery 101² | full card width × 152px                                                                                                                                             |
  | Image (all photos square) | 132 / 143 / 166 / 152 / 101px                                                                                 | 152×152px, centered, `object-fit: contain`                                                                                                                          |
  | Media radius              | Cam v4 / Pan 5px, others 0                                                                                    | from `imageLayout`: `portrait` 5px, others 0 (as D-23)                                                                                                              |
  | Title / description       | 18 / 14px (4 cards), 16 / 12px (Floodlight)                                                                   | 16 / 12px — desktop sizes; D-34's "sizes only shrink" covers cards                                                                                                  |
  | Body                      | 100% (Battery 205px)                                                                                          | 100%                                                                                                                                                                |
  | Footer gap                | 10px selected, 46px unselected                                                                                | 10px on every card at every width (already D-24); the price block is `flex: 1`, right-aligned                                                                       |
  | Footer wrap               | — (no reference value)                                                                                        | `flex-wrap: wrap` at every width: wraps only when the content does not fit (in practice the plan card below ~338px); the price block stays `flex: 1`, right-aligned |
  | Phone step icon           | `page-3.html`: 20, 24×25, 21.6, 18×20px                                                                       | image scaled by 20/26 in a 20px box: 20, 20×20.8, 21.2, 15×16.5px                                                                                                   |

- **Why:** One data-free rule, like D-24. 152px is the value two of the five cards share; square photos fill
  a square image box exactly. With the 10px footer gap the price sits where the 46px gap put it on desktop
  (80 + 10 + 115px vs 80 + 46 + 79px in a 205px footer), and product prices (~50px) fit the 154px text
  column at 320px (80 + 10 + 50px): one footer rule, no phone-only footer layout. The plan card's
  "$12.99/mo" (~80px) needs 170px, so below a ~338px viewport its price wraps under the stepper instead of being
  clipped (FR-010).
- **Rejected:** per-card values (styling with no product meaning in data); `page-2.html` text sizes (text
  grows when the screen narrows); breaking the price after "/" (the price splits); accepting the clipped
  "/mo" below 338px (breaks FR-010).
