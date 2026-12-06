---
description: "Task list for Phase 002 · Builder"
---

# Tasks: Builder (Phase 002)

**Input**: Design documents from `specs/003-builder/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/catalog-changes.md](./contracts/catalog-changes.md),
[contracts/component-api.md](./contracts/component-api.md), [quickstart.md](./quickstart.md)

**Tests**: REQUIRED by Constitution Principle IV. Domain functions get co-located `*.test.ts`; UI behavior
tests are named after the requirement (`it("R11: …", …)`). Test names listed in
[quickstart.md §2](./quickstart.md) MUST be used verbatim. Write each test first and see it fail before the
implementation task that follows it.

**Organization**: Tasks are grouped by user story (spec.md US1–US5). Every CSS value is ported from
`docs/reference/index.html` (line ranges given per task) with tokens from `src/styles/tokens.css`; the only
allowed differences are D-23/D-24/D-25. No product name, price or id in non-test code (Principle II).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 … US5 from spec.md
- **Commit** lines mark where `npm run format && npm run lint && npm run typecheck && npm test` must pass and
  one small commit is made (AGENTS.md "commit small"). Commit messages end with the session's attribution
  trailer.

## Path Conventions

- Component folders follow `docs/structure.md` and the `add-component` skill
  (`.claude/skills/add-component/SKILL.md`): `<name>.tsx` (markup only), `use-<name>.ts` (logic),
  `<name>.types.ts`, `<name>.module.css`, `index.ts`, `<name>.constants.ts` only when needed, co-located
  `<name>.test.tsx`.
- **Relative imports only** (no `@/` alias, research R-14). Import components only through `index.ts`.
- UI tests render inside `CatalogProvider` + `BundleProvider` with the real catalog
  (`catalogSchema.parse(catalogJson)`), call `cleanup()` in `afterEach` (Vitest `globals: false`), and use
  `userEvent.setup()`. Assert CSS-module states with `toHaveClass(styles.x)` (research R-12).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: test environment stubs for what jsdom lacks (research R-03, R-04).

- [X] T001 [P] In `src/setup-tests.ts`, after the jest-dom import: if `Element.prototype.scrollIntoView` is undefined, set it to `vi.fn()`; if `window.matchMedia` is undefined, set it to `vi.fn((query: string) => ({ matches: false, media: query, onchange: null, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn() }))`. Tests switch to reduced motion with `vi.mocked(window.matchMedia).mockImplementation(...)` returning `matches: true` for `(prefers-reduced-motion: reduce)`
- [X] T002 [P] ~~Add `--color-purple-6` to `src/styles/tokens.css`~~ — dropped: `tokens.test.ts` requires `tokens.css` to equal the reference `:root` exactly. The `.button-outline:hover` background (`rgba(78, 47, 210, 0.06)`, reference line 493) is written as `color-mix(in srgb, var(--color-purple) 6%, transparent)` in the step module instead: same color, derived from a token, no hard-coded color
- [X] T003 Run `npm run lint && npm run typecheck && npm test` (all existing tests still green). **Commit**: `test: stub scroll and media queries for jsdom`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: catalog shape (D-23), display price, and the shared leaf components every story renders.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

### Catalog D-23

- [X] T004 Update `shared/catalog-schema.test.ts` per [contracts/catalog-changes.md "Tests"](./contracts/catalog-changes.md): change the step fixture's `icon` to `{ src: "/assets/icon-cameras.svg", width: 26, height: 26 }`; change "every src/icon path exists under public/" to read `step.icon.src`; add failing tests: step icon without `width`/`height` fails, product without `imageLayout` fails, unknown `imageLayout` (`"wide"`) fails, swatch `width: 0` and `height: -1` fail, swatch without a size passes; "data/catalog.json content": `imageLayout` and icon sizes equal [data-model.md §1](./data-model.md) and the 4 swatch sizes are set (Cam v4 white 28×28, grey 28×27, black 23×22, Floodlight white 24×25), all other swatches have none
- [X] T005 In `shared/catalog-schema.ts`: `stepSchema.icon` → `z.object({ src: z.string().min(1), width: z.number().positive(), height: z.number().positive() })`; `productSchema` gains required `imageLayout: z.enum(["portrait", "portrait-tall", "square"])`; `swatchSchema` gains optional `width`/`height` (`z.number().positive().optional()`). Types stay `z.infer`
- [X] T006 Update `data/catalog.json` per [contracts/catalog-changes.md "JSON"](./contracts/catalog-changes.md): 4 step icons as objects (26×26, 26×27, 27.55×27.55, 19.47×21.5), `imageLayout` on all 9 products, swatch sizes on the 4 listed variants only. Run T004 green; note in the commit body that the schema tests changed because the data shape changed (D-23). **Commit**: `feat(data): icon, image and swatch sizes (D-23)`

### Display price

- [X] T007 Write failing tests in `src/domain/money.test.ts` for `formatDisplayPrice(cents, billing)`: `(0, "once")` → `"FREE"`, `(0, "monthly")` → `"FREE"`, `(999, "monthly")` → `"$9.99/mo"`, `(2798, "once")` → `"$27.98"`, `(2992, "once")` → `"$29.92"`
- [X] T008 Implement `formatDisplayPrice` in `src/domain/money.ts` (calls `formatPrice`, D-16; billing type from `Product["billing"]`). **Commit**: `feat(domain): display price with FREE and /mo`

### Shared leaf components

- [X] T009 [P] Write failing test `src/components/price/price.test.tsx`: compare-at renders inside `<s>` before the price; no `<s>` without `compareAtPrice`; monthly shows "$12.99/mo" struck and "$9.99/mo"; price 0 shows "FREE"
- [X] T010 [P] Create `src/components/price/` (`price.tsx`, `use-price.ts` returning `{ oldText?: string; newText: string }` via `formatDisplayPrice`, `price.types.ts` per [component-api `Price`](./contracts/component-api.md), `price.module.css` porting `.price`, `.price__old`, `.price__new` from reference lines 458–475 as `.root`, `.old`, `.new`, plus a `.stacked` modifier for `layout: "stacked"`, `index.ts`). Markup: `<p className><s className={old}>…</s><span className={new}>…</span></p>`. **Commit**: `feat(price): stacked price`
- [X] T011 [P] Write failing test `src/components/quantity-stepper/quantity-stepper.test.tsx`: buttons found by `aria-label`; `disabled` attribute follows `canIncrease`/`canDecrease`; clicks call `onIncrease`/`onDecrease`; value has `aria-live="polite"`; "D-25: card − is muted at 1 and disabled at 0" (quantity 0 → minus disabled + `styles.muted`; 1 → enabled + `styles.muted`; 2 → no `styles.muted`); disabled "+" has `styles.muted`
- [X] T012 [P] Create `src/components/quantity-stepper/` per [component-api `QuantityStepper`](./contracts/component-api.md) and research R-10: `use-quantity-stepper.ts` returns `{ minusMuted: quantity <= 1, plusMuted: !canIncrease }`; `quantity-stepper.constants.ts` holds the icon paths (`/assets/icon-minus-card-active.svg`, `/assets/icon-minus-card.svg`, `/assets/icon-plus-card.svg`); markup copies reference lines 910–919 (two minus `<img alt="">`, one plus `<img alt="">`, value `<span aria-live="polite">`); `quantity-stepper.module.css` ports `.qty*` from lines 415–457 (`.root`, `.btn`, `.plus`, `.muted`, `.iconActive`, `.iconMuted`, `.value`); `.plus.muted` MUST set `border: 2px solid var(--color-gray-300)` and `background: var(--color-white)`. `variant: "card"` is the only value. **Commit**: `feat(stepper): card quantity stepper (D-25)`
- [X] T013 [P] Write failing test `builder/components/product-card/components/variant-chips/variant-chips.test.tsx` (full path `src/components/builder/components/product-card/components/variant-chips/`): group named "{title} color"; one button per chip named by its label with `aria-pressed`; thumbnail `<img>` has `alt=""` and the given width/height; clicking a chip calls `onSelect(id)`; no chip pressed when none is
- [X] T014 [P] Create that `variant-chips/` folder per [component-api `VariantChips`](./contracts/component-api.md) and research R-09: CSS ports `.swatches`, `.swatch`, `.swatch--selected`, `.swatch__img` (lines 377–414) as `.root`, `.chip`, `.pressed`, `.thumb`, with chip `width: 63px` (D-24), no `overflow: hidden`, square thumbnails; thumbnail size via inline `style={{ width, height }}` from props. **Commit**: `feat(builder): variant chips`
- [X] T015 [P] Create `src/components/review-panel/` shell per [component-api `ReviewPanel`](./contracts/component-api.md): `review-panel.constants.ts` exports `REVIEW_HEADING_ID = "review-title"`; `index.ts` exports `ReviewPanel` and `REVIEW_HEADING_ID`; markup `<aside aria-labelledby={REVIEW_HEADING_ID}>` with `<p>Review</p>` and `<div><div><h2 id tabIndex={-1}>Your security system</h2></div></div>`; CSS ports `.review`, `.review__label`, `.review__body`, `.review__intro`, `.review__title` (lines 496–537). Add `review-panel.test.tsx`: heading level 2 "Your security system" exists and is focusable programmatically. **Commit**: `feat(review): review column shell with focusable heading`

**Checkpoint**: catalog has D-23 fields; Price, QuantityStepper, VariantChips, ReviewPanel exist and pass.

---

## Phase 3: User Story 1 - First load shows the design's builder (Priority: P1) 🎯 MVP

**Goal**: the page renders the 4 steps (step 1 open) and the 5 camera cards exactly as frame `68-9663`.

**Independent Test**: `npx vitest run src/components/builder src/app` + quickstart §4 side-by-side check.

### Tests for User Story 1

- [X] T016 [P] [US1] Write failing test `src/components/builder/components/product-card/product-card.test.tsx` (render one `ProductCard` per case with the seed state): Cam v4 shows badge "Save 22%", image with the catalog alt, title (`h3`), description, "Learn More" link, chips White/Grey/Black with White pressed, quantity 1, "$35.98" struck + "$27.98"; "R8: a card with quantity > 0 shows the selected border" (Cam v4 `article` has `styles.selected`; Floodlight does not); "R14: a product without variants has no chips" (Doorbell: no `group`, no `<s>`); image box has `styles.portrait` / `styles.portraitTall` / `styles.square` per `imageLayout`; Floodlight has no chip pressed and "−" disabled (D-19)
- [X] T017 [P] [US1] Write failing test `src/components/builder/components/step/step.test.tsx`: open step shows label "Step 1 of 4", the icon `<img alt="">` with the data width/height, title, "2 selected" and the up caret; collapsed step shows the down caret and no "selected" text; header is a `button` inside a level-2 heading with `aria-expanded` matching `open`; the open region renders its children and a button with the step's `nextLabel`
- [X] T018 [US1] Write failing test `src/components/builder/builder.test.tsx`: "R4: step 1 is open on load and opening a step closes the others" (first part: on load only "Choose your cameras" has `aria-expanded="true"`); 4 headers in catalog order with labels "Step 1 of 4" … "Step 4 of 4" (total from `catalog.steps.length`); step 1 shows 5 `article`s; step 1 rows: 2 + 2 + 1 with the last card in the single-width wrapper (`styles.single`)
- [X] T019 [US1] Update `src/app/app.test.tsx` (requirement changed — say so in the PR): the ready state shows the visually hidden h1 "Build your security system" inside `main`, the builder ("Choose your cameras" button) and the review heading "Your security system"; loading and error tests unchanged

### Implementation for User Story 1

- [X] T020 [US1] Create `src/components/builder/components/product-card/` per [component-api `ProductCard`](./contracts/component-api.md), [data-model §3](./data-model.md) and research R-08: `use-product-card.ts` builds the view from `useCatalog()`, `useBundleState()` and Phase 001 selectors (`isProductSelected`, `getCardVariantId`, `getCardQuantity`, `canIncrease`, `canDecrease`), chips with swatch size defaulting to 22×22; `product-card.tsx` markup in reference order (lines 887–923): `<article>` → media box (`<img>` + badge `<span>`) → body (info: `h3` title, `<p>` description + Learn More `<a href={learnMoreUrl}>Learn More{" "}<span className="visually-hidden">about {title}</span></a>`) → `VariantChips` (sibling of info) → footer (`QuantityStepper variant="card"`, `Price layout="stacked"`); `product-card.module.css` ports `.product-card*` (lines 256–376) as `.root`, `.selected` (`box-shadow: inset 0 0 0 2px var(--color-purple-70)`), `.media`, `.portrait` (101×137, radius-5, img top 13.14% / height 73.72%), `.portraitTall` (100×151, radius 0, img top 16.89% / height 66.23%), `.square` (101×101, radius 0, img top 0 / height 100% / cover), `.badge`, `.body` (205px fixed), `.info`, `.title`, `.desc`, `.link`, `.footer` (gap 10px); card gap 13px always (D-24). Props `layout: "row"` (only value, D-26). Handlers are no-ops until US2. Absent fields render nothing
- [X] T021 [US1] Create `src/components/builder/components/step/` per [component-api `Step`](./contracts/component-api.md) and research R-05/R-06: markup `<section>` → `<p id={labelId}>Step {index} of {total}</p>` → panel → `<h2><button type="button" aria-expanded aria-controls={regionId} aria-labelledby={titleId} aria-describedby={`${labelId} ${statusId}`} ref={headerRef} onClick={onToggle}>` with icon box (`<img alt="" style={{ width, height }}>` from `step.icon`), `<span id={titleId}>` title, `<span id={statusId}>` (`{selectedCount} selected` only when open) + caret `<img alt="">` (`/assets/icon-caret-up.svg` open, `/assets/icon-caret-down.svg` collapsed) → region wrapper → `<div id={regionId} role="region" aria-labelledby={titleId} inert={!open}>` children + Next `<button type="button" onClick={onNext}>{step.nextLabel}</button>`. Ids from `useId()` in `use-step.ts`. CSS ports `.step`, `.step--active`, `.step__label`, `.step__panel`, `.step__header`, `.step__heading`, `.step__icon`, `.step__title`, `.step__status`, `.step__caret` (lines 133–240) and `.button-outline` (lines 476–494, hover `color-mix(in srgb, var(--color-purple) 6%, transparent)`); header button resets (`width: 100%`, no border/background/padding, `text-align: left`, `font: inherit`). The 15px header–content spacing lives inside the animated wrapper, never as panel `gap` while collapsed (R-06). Animation itself comes in US3
- [X] T022 [US1] Create `src/components/builder/` (`builder.tsx`, `use-builder.ts`, `builder.types.ts`, `builder.module.css`, `index.ts`): `useBuilder` returns per step `{ step, index, total, open, selectedCount: getStepSelectedCount(...), rows }` with `openStepId` initial = `catalog.steps[0].id` (R4) and rows of two in catalog order, odd last → `single: true` (research R-07); markup renders `Step` per step with a grid of rows (`.grid`, `.row` with `gap: 15px; align-items: stretch`, `.single` wrapper `width: 360px; max-width: 100%`) — ports `.builder`, `.product-grid`, `.product-grid__row` (lines 126–131, 241–254); `onToggle`/`onNext` are wired in US3
- [X] T023 [US1] Update `src/app/app.tsx` + `src/app/app.module.css`: replace the placeholder with `<main className={styles.page}><h1 className="visually-hidden">Build your security system</h1><Builder /><ReviewPanel /></main>`; `.page` ports reference lines 116–123 (grid `var(--builder-width) var(--review-width)`, centered, `column-gap: var(--space-29)`, `padding: var(--space-49) 0`); remove the old `.title`. Run T016–T019 green. **Commits** (one per finished piece, in order): `feat(builder): product card` (T016, T020) → `feat(builder): step header and region` (T017, T021) → `feat(builder): builder with step rows` (T018, T022) → `feat(app): two-column page with builder` (T019, T023)

**Checkpoint**: first load renders the design; quickstart §4 can be started.

---

## Phase 4: User Story 2 - Pick a color and quantity per variant (Priority: P1)

**Goal**: chips and steppers change the bundle through Phase 001 actions (R9–R12, R14, D-19).

**Independent Test**: `npx vitest run src/components/builder/components/product-card`.

### Tests for User Story 2

- [X] T024 [US2] Add failing tests to `product-card.test.tsx` (render the card plus a probe that shows the step count via `getStepSelectedCount`, or render the whole `Builder`): "R11: switching chip shows the new variant's quantity and keeps the other" (Cam v4: press Black, "+" twice → 2; press White → stepper 1 (seed White), Black chip not pressed; press Black → 2; card keeps `styles.selected`); "R11: + with no active chip presses the first chip and adds 1" (Floodlight: "Add Wyze Cam Floodlight v2, White" → White pressed, quantity 1, `styles.selected`); "R12: pressing a chip changes no quantity" (count and other quantities unchanged); "R14: the Doorbell stepper changes its single quantity" (names "Increase Wyze Duo Cam Doorbell quantity" / "Decrease …"); "R8: the border disappears when the product total drops to 0" (Cam v4 "−" at 1 → 0); labels per research R-10 table (e.g. "Increase Wyze Cam v4 White quantity")

### Implementation for User Story 2

- [X] T025 [US2] In `use-product-card.ts` wire `useBundleDispatch()`: `selectVariant(id)` → `{ type: "selectVariant", productId, variantId: id }`; `increase()`/`decrease()` → `{ type: "changeQuantity", productId, variantId: cardVariantId, delta: ±1 }`; build `increaseLabel`/`decreaseLabel` from title + variant label per research R-10 (no active variant: "Add {title}, {first variant}" / "Decrease {title} quantity"); pass handlers to `VariantChips` and `QuantityStepper`. Run T024 green. **Commit**: `feat(builder): chips and stepper change the bundle (R10–R12, D-19)`

**Checkpoint**: US1 + US2 = a working step 1 with per-variant quantities.

---

## Phase 5: User Story 3 - Move through the steps (Priority: P1)

**Goal**: single-open accordion, Next, focus and scroll after collapse, reduced motion (D-06, D-07, FR-006a, FR-008, FR-009).

**Independent Test**: `npx vitest run src/components/builder/builder.test.tsx`.

### Tests for User Story 3

- [X] T026 [US3] Add failing tests to `src/components/builder/builder.test.tsx`: complete "R4: step 1 is open on load and opening a step closes the others" (click "Choose your sensors" → it is expanded, cameras collapsed); "R4: clicking the open step's header closes it" (all 4 `aria-expanded="false"`); collapsed regions have the `inert` attribute, the open one does not; "R5: Next opens the following step and focuses its header" (click "Next: Choose your plan" → plan expanded, cameras collapsed, `document.activeElement` is the "Choose your plan" button); "R5: Next on the last step focuses the review heading" (open step 4, click "Next: Review your system" → all collapsed, focus on "Your security system"); with reduced motion stubbed (`matchMedia` → `matches: true`): Next calls `scrollIntoView` once on the opened header with `{ block: "start", behavior: "auto" }`, and step 4's Next on the review column; "FR-006a: a header opened outside the viewport scrolls into view" (mock the target header's `getBoundingClientRect` → `top: 2000, bottom: 2030` with `window.innerHeight` 800; click it → `scrollIntoView({ block: "nearest", behavior: "auto" })`, focus stays on the header) and the inside-viewport case (rect `top: 100` → no `scrollIntoView` call); without reduced motion, use `vi.useFakeTimers()`: no scroll before `ACCORDION_DURATION_MS + 50`, one smooth scroll after

### Implementation for User Story 3

- [X] T027 [US3] Create `src/components/builder/builder.constants.ts` with `ACCORDION_DURATION_MS = 300` (comment: keep in sync with `--accordion-duration` in `step.module.css`)
- [X] T028 [US3] In `step.module.css` add the animation (research R-03): region wrapper `display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--accordion-duration) ease` (`--accordion-duration: 300ms` on `.root`, comment pointing to `builder.constants.ts`), `1fr` when open; inner `min-height: 0; overflow: hidden`; `@media (prefers-reduced-motion: reduce) { transition: none }`; headers get `scroll-margin-top: var(--space-15)`. In `step.tsx` call `onCollapseEnd` from the wrapper's `onTransitionEnd` when `event.propertyName === "grid-template-rows"` and the step is closed
- [X] T029 [US3] In `use-builder.ts` implement research R-02/R-04: `toggle(stepId)` (open ↔ null); `next(stepId)` (following step, or on the last step `null` + focus `document.getElementById(REVIEW_HEADING_ID)` imported from `../review-panel`); keep a ref map of header buttons; focus first with `focus({ preventScroll: true })` (Next only); store a pending scroll `{ target, mode }` (Next → `"start"`, header click → `"nearest-if-outside"` checked with `getBoundingClientRect()` against `0 … window.innerHeight`); run it on the closing step's `onCollapseEnd`, or after `setTimeout(ACCORDION_DURATION_MS + 50)`, whichever first (clear the timer), or at once when reduced motion (`window.matchMedia("(prefers-reduced-motion: reduce)").matches`) or when no step was open before; `behavior: "smooth"` or `"auto"` with reduced motion; clear timers on unmount. Wire `onToggle`, `onNext`, `onCollapseEnd`, `headerRef` in `builder.tsx`. Run T026 green. **Commit**: `feat(builder): accordion with Next, focus and scroll (D-06, D-07)`

**Checkpoint**: all P1 stories work; quickstart §2 tests for R4/R5/FR-006a pass.

---

## Phase 6: User Story 4 - Steps 2–4 show their products with the same card (Priority: P2)

**Goal**: plan, sensors and accessories render with the same card; locked hub, plan cap, FREE and /mo (D-03, D-21).

**Independent Test**: `npx vitest run src/components/builder` (US4 tests).

- [X] T030 [US4] Add tests to `src/components/builder/builder.test.tsx`: step 2 open → Cam Unlimited card shows quantity 1, "$12.99/mo" struck + "$9.99/mo", "D-21: + is disabled at the cap" ("Increase Cam Unlimited quantity" disabled), "−" → 0, card loses `selected`, "+" enabled, header description "0 selected"; step 3 → "D-03: the hub's stepper is disabled" (both "… Wyze Sense Hub (Required) quantity" buttons disabled, "$29.92" struck + "FREE"), Motion Sensor shows 2 and "$29.99", "2 selected"; step 4 → MicroSD card alone in `styles.single`; steps 2–4 cards have no Learn More, no badge, no chips; "R3: N selected counts products, not units" (step 1: add Cam v4 Black → still "2 selected"; add Doorbell → "3 selected")
- [X] T031 [US4] Fix any gap the tests show (expected none: data-driven card + `formatDisplayPrice`); a step with 1 product renders one single-width card. Run T030 green. **Commit**: `test(builder): steps 2–4 cards, locked hub and plan cap`

---

## Phase 7: User Story 5 - Use the builder with a keyboard and a screen reader (Priority: P2)

**Goal**: names, descriptions and keyboard reach as in spec FR-010, FR-010a, FR-012a, FR-021, FR-024.

**Independent Test**: `npx vitest run src/components` + quickstart §3 by-hand browser check.

- [X] T032 [US5] Add tests to `src/components/builder/builder.test.tsx`: header accessible name is the step title only (`getByRole("button", { name: "Choose your cameras" })`) and `toHaveAccessibleDescription("Step 1 of 4 2 selected")` when open, `"Step 2 of 4"` when collapsed; region named "Choose your cameras"; "N selected" element has no `aria-live`; Tab order from the top with step 1 open (stop at step 2's header, research R-03): cameras header → Cam v4 Learn More → White, Grey, Black chips → enabled stepper buttons → … → Next → "Choose your plan" header; Enter and Space on a focused header toggle it
- [X] T033 [US5] Add tests to `product-card.test.tsx`: Learn More accessible name "Learn More about Wyze Cam v4", visible text "Learn More"; clicking a `#` Learn More does not change `window.location.hash` (default prevented) while a link with another URL is not prevented; disabled stepper buttons are skipped by Tab
- [X] T034 [US5] In `use-product-card.ts` add `onLearnMoreClick` that calls `event.preventDefault()` only when `learnMoreUrl === "#"`; fix any a11y gap found by T032–T033. Run green. **Commit**: `feat(builder): accessible names, Learn More and keyboard (FR-010, FR-012a)`

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T035 Run [quickstart.md](./quickstart.md) §1 (all gates incl. `npm run build` and `npm run format:check`) and §6 (grep: no product names or prices in `src/components`, `src/app`)
- [X] T036 Desktop fidelity pass, quickstart §4: `npm run dev` at 1440px next to `docs/reference/index.html`; fix every difference not listed in D-24 (named checks: collapsed step height / no stray 15px, Cam v4 text column and price edge, chip thumbnails incl. Cam v4 White's 1px overlap, muted/disabled steppers, selected border, single-card width). **Commit** per fix: `fix(builder): …`
- [X] T037 By-hand checks, quickstart §3 and §5: Tab never enters collapsed steps in a real browser (`inert`); screen-reader / accessibility-tree names; steps 2–4; reduced-motion OS setting (no animation, instant scroll); header-click scroll after collapse
- [X] T038 Tick the Phase 002 "Done when" items in `docs/phases.md`. **Commit**: `docs: tick phase 002 checklist`
- [X] T039 Open the PR `003-builder` → `main`: summary, decisions D-23–D-26 and amended D-06, and the requirement changes to tests (`shared/catalog-schema.test.ts` icon shape, `src/app/app.test.tsx` h1 + builder)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none.
- **Foundational (Phase 2)**: after Setup. Catalog (T004–T006) before every component; T007–T008 before Price.
- **US1 (Phase 3)**: after Phase 2. Card (T016, T020) → Step (T017, T021) → Builder (T018, T022) → App (T019, T023).
- **US2 (Phase 4)**: after T020 (card). Independent of US3.
- **US3 (Phase 5)**: after T022 (builder) and T015 (review heading). Independent of US2.
- **US4 (Phase 6)**: after US1 + US3 (needs opening steps 2–4).
- **US5 (Phase 7)**: after US2 + US3 (labels, Tab across open content, header toggling).
- **Polish (Phase 8)**: after all stories.

### Within each story

Tests first (fail) → implementation → tests green → gates → commit.

### Parallel Opportunities

- T001 ‖ T002.
- After T008: T009/T010 ‖ T011/T012 ‖ T013/T014 ‖ T015 (four different folders).
- T016 ‖ T017 (different test files).
- US2 (T024–T025) ‖ US3 (T026–T029) once US1 is done (different files except `builder.test.tsx`, which only US3 touches; US2 tests live in `product-card.test.tsx`).

---

## Parallel Example: Foundational leaf components

```bash
Task: "Write failing test src/components/price/price.test.tsx, then create src/components/price/"
Task: "Write failing test src/components/quantity-stepper/quantity-stepper.test.tsx, then create the folder"
Task: "Write failing test .../product-card/components/variant-chips/variant-chips.test.tsx, then create the folder"
Task: "Create src/components/review-panel/ shell with its test"
```

## Parallel Example: User Story 1

```bash
Task: "Write failing test src/components/builder/components/product-card/product-card.test.tsx"
Task: "Write failing test src/components/builder/components/step/step.test.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 → Phase 2.
2. Phase 3 (US1) → **STOP and VALIDATE**: first load matches frame `68-9663` (quickstart §4 first pass).

### Incremental Delivery

1. US1 → static first load (Done when #1 started).
2. US2 → chips and steppers work (Done when #2: R8, R11).
3. US3 → accordion + Next (Done when #2: R4/R5).
4. US4 → steps 2–4.
5. US5 → keyboard and screen reader (Done when #3).
6. Polish → fidelity pass, tick `docs/phases.md`, PR.

---

## Notes

- [P] = different files and no dependency on an unfinished task.
- Never change a test to make it pass unless the requirement changed (AGENTS.md); the two planned
  requirement changes are listed in T039.
- Tests may name products and prices; components may not.
- Commit after each **Commit** marker; do not batch several finished pieces into one commit.
