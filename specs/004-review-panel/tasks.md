---
description: "Task list for Phase 003 · Review panel"
---

# Tasks: Review Panel (Phase 003)

**Input**: Design documents from `specs/004-review-panel/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/catalog-changes.md](./contracts/catalog-changes.md),
[contracts/component-api.md](./contracts/component-api.md), [quickstart.md](./quickstart.md)

**Tests**: REQUIRED by Constitution Principle IV. UI behavior tests are named after the requirement
(`it("R19: …", …)`). Test names listed in [quickstart.md §2](./quickstart.md) MUST be used verbatim. Write
each test first and see it fail before the implementation task that follows it. No domain function is added
in this phase (plan: "no domain change").

**Organization**: Tasks are grouped by user story (spec.md US1–US4). Every CSS value is ported from
`docs/reference/index.html` (line ranges given per task) with tokens from `src/styles/tokens.css`; do not
add tokens (`tokens.test.ts` requires `tokens.css` to equal the reference `:root`). Letter-spacing values
missing from the tokens are copied as literals with a comment naming the reference rule (research R-11).
The only allowed visual differences are the D-01/D-02 numbers and D-28. No product name, price or id in
non-test code (Principle II).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 … US4 from spec.md
- **Commit** lines mark where `npm run format && npm run lint && npm run typecheck && npm test` must pass and
  one small commit is made (AGENTS.md "commit small"). Commit messages end with the session's attribution
  trailer.

## Path Conventions

- Component folders follow `docs/structure.md` and the `add-component` skill
  (`.claude/skills/add-component/SKILL.md`): `<name>.tsx` (markup only), `use-<name>.ts` (logic),
  `<name>.types.ts`, `<name>.module.css`, `index.ts`, `<name>.constants.ts` only when needed, co-located
  `<name>.test.tsx`.
- New private children live in `src/components/review-panel/components/<name>/` (research R-01).
- **Relative imports only**. Import components only through `index.ts`.
- UI tests render inside `CatalogProvider` + `BundleProvider` with the real catalog
  (`catalogSchema.parse(catalogJson)`, or a modified clone parsed the same way), call `cleanup()` in
  `afterEach` (Vitest `globals: false`), and use `userEvent.setup()`. Assert CSS-module states with
  `toHaveClass(styles.x)`.
- **Query scoping** (research R-12, R-13): card and review stepper buttons share names on purpose. Every
  stepper query goes through `within(card)` or `within(aside)` (aside =
  `screen.getByRole("complementary", { name: "Your security system" })`), never `screen` directly.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: confirm the branch starts green (no new tooling is needed in this phase).

- [ ] T001 On branch `004-review-panel`, run `npm run lint && npm run typecheck && npm test && npm run build` and confirm all pass before any change (baseline; no commit)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: catalog shape (D-28) and the review looks of the two shared components every story renders.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

### Catalog D-28

- [ ] T002 Add failing tests to `shared/catalog-schema.test.ts` per [contracts/catalog-changes.md "Tests"](./contracts/catalog-changes.md), next to the existing `imageLayout` tests (lines ~209–220 and ~328): "rejects a product without thumbLayout" (delete the field from a cloned product → issue at `["products", index, "thumbLayout"]`), 'rejects an unknown thumbLayout ("wide")', and "thumbLayout equals data-model §1" asserting `catalog.products.map(({ id, thumbLayout }) => [id, thumbLayout])` equals the 9 pairs in [data-model.md §1](./data-model.md) in catalog order (cam-v4 fill, pan-v3 cover, floodlight fill, doorbell fill, battery fill, cam-unlimited fill, motion-sensor inset-12, hub inset-8, microsd fill). If any hand-built product fixture in that file fails the schema, add `thumbLayout: "fill"` to it
- [ ] T003 In `shared/catalog-schema.ts` `productSchema`, add required `thumbLayout: z.enum(["fill", "cover", "inset-12", "inset-8"])` right after `imageLayout`, with a `// D-28` comment. Types stay `z.infer`
- [ ] T004 In `data/catalog.json`, add `"thumbLayout"` after `"imageLayout"` on all 9 products with the values of [contracts/catalog-changes.md "JSON"](./contracts/catalog-changes.md). Run T002 green; commit body notes the schema tests changed because the data shape changed (D-28). **Commit**: `feat(data): review thumbnail presets (D-28)`

### Shared `Price` review variant (research R-03)

- [ ] T005 [P] Update `src/components/price/price.test.tsx`: replace every `layout="stacked"` with `variant="card"` and `styles.stacked` with `styles.card` (requirement change: prop renamed, research R-03); add failing tests "review variant: compare-at struck above the price with review classes" (`variant="review"`, `price={6996} compareAtPrice={7996}` → `<s>` "$79.96" with `styles.old`, then "$69.96" with `styles.new`, root has `styles.review`), "review variant: no <s> without compare-at", "review variant: 0 reads FREE", "review variant: monthly ends in /mo"
- [ ] T006 [P] Change `src/components/price/`: in `price.types.ts` replace `layout: "stacked"` with `variant: "card" | "review"`; in `price.tsx` apply `clsx(styles.root, styles[props.variant])`; in `price.module.css` keep `.root` as the stacked layout (flex column, `align-items: flex-end`, `justify-content: center`, `text-align: right`), move today's card values (`flex: 1 1 0`, `gap: var(--space-3)`, `min-width: 0`, 16px, weight 400, line-height 1, `--ls-title`, old `--color-red`, new `--color-gray-70`, children `width: 100%`) under `.card`, and add `.review` porting reference lines 636–649 (`.review-item__price`: `flex-shrink: 0`, `--fs-14`, line-height 16px, `--ls-item`, `white-space: nowrap`; `.review .old` `--color-gray-600` weight 500; `.review .new` `--color-purple` weight 600). Update the one caller `src/components/builder/components/product-card/product-card.tsx` to `variant="card"`. Run price + product-card + builder tests green (card look unchanged). **Commit**: `feat(price): review price variant`

### Shared `QuantityStepper` review look (research R-04)

- [ ] T007 [P] Add failing tests to `src/components/quantity-stepper/quantity-stepper.test.tsx`: "review look: icons are icon-minus.svg and icon-plus.svg" (root has `styles.review`; the `<img>` inside each button has that `src`); "review look: a disabled button shows its -disabled icon" (`canDecrease={false} canIncrease={false}` → `icon-minus-disabled.svg`, `icon-plus-disabled.svg`, both `disabled`); "review look: no muted state at quantity 1" (no `styles.muted` on either button); "review look: − carries data-review-decrease" (attribute present on "−" only; absent in the card look); "onDecrease receives the click event" (`vi.fn()` called with an object whose `currentTarget` is the button)
- [ ] T008 [P] Change `src/components/quantity-stepper/`: `quantity-stepper.types.ts` → `variant: "card" | "review"` and `onDecrease: (event: MouseEvent<HTMLButtonElement>) => void`; `quantity-stepper.constants.ts` adds `REVIEW_ICON_MINUS = "/assets/icon-minus.svg"`, `REVIEW_ICON_MINUS_DISABLED = "/assets/icon-minus-disabled.svg"`, `REVIEW_ICON_PLUS = "/assets/icon-plus.svg"`, `REVIEW_ICON_PLUS_DISABLED = "/assets/icon-plus-disabled.svg"`; `use-quantity-stepper.ts` takes `variant` and returns `{ minusMuted, plusMuted }` (both `false` for `review`, D-25 card-only) plus the review icon srcs; `quantity-stepper.tsx` renders the card markup unchanged for `card`, and for `review` one `<img alt="" width={8} height={1.6}>` / `<img alt="" width={8} height={8}>` per button with the enabled or disabled src, `data-review-decrease` on "−", root `clsx(styles.root, styles[variant])`; `quantity-stepper.module.css` adds `.review` porting reference lines 652–683 (`.review-qty`: 72px, `justify-content: space-between`, padding `var(--space-4) 0`, radius 4, no gap; `.review .btn`: 20×20, `--color-white`, `border: 0`, radius 4; `.review .btn:disabled`: `--color-disabled-bg`, `1px solid var(--color-gray-400)`, `cursor: not-allowed`; `.review .value`: `min-width: 8px` (research R-04, not `width`), `--fs-14`, weight 600, line-height 16px, `--color-obsidian`), scoped so the card rules don't leak (`.card` modifier or `.review`-scoped overrides). Card callers pass the event-less handler unchanged (a `() => void` is assignable). **Commit**: `feat(stepper): review quantity stepper`

**Checkpoint**: catalog has `thumbLayout`; `Price` and `QuantityStepper` have their review looks; Phase 002 tests still green.

---

## Phase 3: User Story 1 - First load shows the design's review panel (Priority: P1) 🎯 MVP

**Goal**: The review column shows the seed bundle exactly as frame `68-9663` (except D-01/D-02 numbers,
D-28 spacing): intro, Cameras / Sensors / Accessories / Plan, Fast Shipping, summary.

**Independent Test**: Render the panel with the seed and assert every text, number and state of
[data-model.md §4](./data-model.md); compare side by side at 1440px (quickstart §3, §6).

### Tests for User Story 1 ⚠️ (write first, see them fail)

- [ ] T009 [P] [US1] Write failing test `src/components/review-panel/components/review-line/review-line.test.tsx`: render `<ul><ReviewLine line={…} /></ul>` in the providers, taking `line` from `getReviewGroups(catalog, createInitialState(catalog))`. Cases: name "Wyze Cam v4", thumbnail `<img>` alt equals the product image alt and its box has `styles.fill`; Pan v3 box has `styles.cover`, price "$69.96" with "$79.96" in `<s>`; Motion Sensor box `styles["inset-12"]`, price "$59.98" and no `<s>` (FR-007); Hub box `styles["inset-8"]`, "$29.92" struck and "FREE"; stepper shows the line quantity; "D-28: each line's thumbnail uses its thumbLayout preset"
- [ ] T010 [P] [US1] Write failing test `src/components/review-panel/components/plan-row/plan-row.test.tsx`: "D-27: the plan row has no stepper and shows Cam Unlimited with its accent" — with the seed plan line: no `button` inside; text "Cam Unlimited"; "Unlimited" is inside a `<span>` with `styles.accent`; the text before it ends with U+00A0; icon `<img>` has `alt=""`; "$12.99/mo" struck and "$9.99/mo"
- [ ] T011 [P] [US1] Write failing test `src/components/review-panel/components/summary/summary.test.tsx` (SC-004): seed shows "as low as $16.66/mo", "$260.79" inside `<s>`, "$209.87", "Congrats! You’re saving $50.92 on your security bundle!", badge `img` named "100% Wyze satisfaction guarantee badge", buttons "Checkout" and "Save my system for later" (clicking them changes nothing, FR-020); "FR-019: savings ≤ 0 hides the savings sentence and the struck total" — catalog clone with `compareAtPrice` deleted from every product and `settings.shipping.compareAtPrice` kept → no `<s>`, no "Congrats" text, total still shown
- [ ] T012 [US1] Update `src/components/review-panel/review-panel.test.tsx`: wrap the two existing tests in the providers (requirement change: the panel now reads state, research R-13); add failing first-load tests: "R15: groups are Cameras, Sensors, Accessories, Plan in catalog order, then Shipping" (sections by `getAllByRole("region")` or `section[aria-label]` within the aside, in DOM order); each group's rows match [data-model.md §4](./data-model.md) (names, quantities, prices); intro text "Review your personalized protection system designed to keep what matters most safe."; the shipping section "Shipping" shows "Fast Shipping", "$5.99" struck, "FREE" and no button

### Implementation for User Story 1

- [ ] T013 [P] [US1] Create `src/components/review-panel/components/review-line/` per [component-api `ReviewLine`](./contracts/component-api.md) and research R-07–R-09: `review-line.types.ts` (`ReviewLineProps = { line: ReviewLine }` with `ReviewLine` imported from `src/domain/selectors.ts`); `review-line.constants.ts` (`THUMB_LAYOUT_CLASS: Record<Product["thumbLayout"], string>` mapping to `styles.fill`, `styles.cover`, `styles["inset-12"]`, `styles["inset-8"]`); `use-review-line.ts` (finds the product in `useCatalog()`, returns name, image, thumb class, quantity, `compareAtPrice` = `line.compareAtCents` only when `product.compareAtPrice !== undefined`, labels per FR-011 — `Increase {title} {variant label} quantity` when the product has variants, else `Increase {title} quantity`; `canIncrease`/`canDecrease` via the selectors with `line.variantId`; `increase`/`decrease` as no-ops for now — US2 wires them); `review-line.tsx` = `<li className={styles.root}><div className={styles.main}><span className={clsx(styles.thumb, thumbClass)}><img src alt /></span><p className={styles.name}>{name}</p><QuantityStepper variant="review" …/></div><Price variant="review" …/></li>`; `review-line.module.css` ports reference lines 576–635: `.review-item` (flex, `align-items: center`, gap 16, width 100%), `__main` (flex 1, centered, gap 12, `min-width: 0`), `__thumb` (41×41, `position: relative`, `overflow: hidden`, white, radius 5), `__name` (flex 1, `min-width: 0`, `--color-obsidian`, 14px 500, line-height 16px, `--ls-item`), presets per [data-model.md §1](./data-model.md) (`inset-8` sets box `height: 40px`); `index.ts`
- [ ] T014 [P] [US1] Create `src/components/review-panel/components/plan-row/` per [component-api `PlanRow`](./contracts/component-api.md) and research R-11: hook splits `product.title` at `titleAccent` (start part with its trailing space replaced by U+00A0; no accent → whole title, no span); markup `<li><div className={styles.root}><p className={styles.name}><img src={product.image.src} alt="" className={styles.icon} />{titleStart}{accent && <span className={styles.accent}>{accent}</span>}</p><Price variant="review" price={line.priceCents} compareAtPrice={…only when product has compareAtPrice…} billing={line.billing} /></div></li>`; CSS ports reference lines 685–707 (`.plan`: flex, `align-items: flex-start`, `justify-content: space-between`, width 100%; `.plan__name`: flex, `flex-shrink: 0`, centered, gap `--space-3`, `--color-black`, `--fs-16` 700, line-height 1, letter-spacing `-0.032px` literal with comment, nowrap; icon 20×23.704; `.accent` `--color-purple`); `index.ts`
- [ ] T015 [P] [US1] Create `src/components/review-panel/components/shipping-row/` per [component-api `ShippingRow`](./contracts/component-api.md): `shipping-row.constants.ts` (`SHIPPING_SECTION_LABEL = "Shipping"`); hook reads `useCatalog().settings.shipping`; markup reference lines 1201–1209: `<section aria-label className={styles.root}><div className={styles.item}><div className={styles.main}><span className={styles.thumb}><img src={icon} alt="" width={29} height={29} /></span><p className={styles.name}>{title}</p></div><Price variant="review" price compareAtPrice billing="once" /></div></section>`; CSS: section = the group box (gap 8, `padding-top: var(--space-15)`, `border-top: 1px solid var(--color-gray-400)`, width 100%), item/main/name as `.review-item*`, thumb 41×41 white radius 5 with the icon absolute at `top: 5.9px; left: 6px` 29×29 (`.review-item__thumb--icon`, line 620); `index.ts`
- [ ] T016 [P] [US1] Create `src/components/review-panel/components/review-group/` per [component-api `ReviewGroup`](./contracts/component-api.md): props `{ title: string; children: ReactNode }`; markup `<section aria-label={title} className={styles.root}><h3 className={styles.title}>{title}</h3><ul className={styles.list}>{children}</ul></section>`; CSS ports reference lines 551–573 (`.review-group`: flex column, gap 8, width 100%, `padding-top: var(--space-15)`, `border-top: 1px solid var(--color-gray-400)`; `__title`: `--color-gray-500`, `--fs-12` 400, line-height 16px, `--ls-group`, uppercase, nowrap; `__list`: flex column, gap 8, width 100%, no list style/padding) — one rule for all groups, no `--loose` (D-28); `use-review-group.ts` returning `{ title }` (the `add-component` skill lists a hook file for every component; this one has no logic); `index.ts`
- [ ] T017 [P] [US1] Create `src/components/review-panel/components/summary/` per [component-api `Summary`](./contracts/component-api.md) and research R-10: `summary.constants.ts` (badge src `/assets/satisfaction-badge.png`, badge alt, `CHECKOUT_LABEL`, `SAVE_LABEL`, `financingText(amount: string)` → `as low as ${amount}/mo`, `savingsText(amount)` → `Congrats! You’re saving ${amount} on your security bundle!`); `use-summary.ts` uses `getTotals(useCatalog(), useBundleState())` and `formatPrice` only (never `formatDisplayPrice`), returns `preDiscountText`/`savingsText` only when `savingsCents > 0`; markup reference lines 1213–1228 (`.summary` > `.summary__card` > `.summary__totals` [badge 78×78 + `.summary__pricing` [pill, prices]] + `.summary__checkout` [savings, Checkout]) then the Save `<button type="button">`; buttons have no `onClick` (FR-020); CSS ports lines 709–832 (`.summary*`, `.button-primary` with `--font-button` and hover `--color-purple-hover`, `.summary__save`), letter-spacing literals (−0.6px, 0.045px, −0.03px, −0.056px, −0.016px) with comments; `index.ts`
- [ ] T018 [US1] Fill `src/components/review-panel/`: `review-panel.constants.ts` adds `REVIEW_INTRO_TEXT`; `use-review-panel.ts` returns `headingId` and `groups` from `getReviewGroups(useCatalog(), useBundleState())`, each row tagged `kind: line.billing === "monthly" ? "plan" : "product"` (research R-02); `review-panel.types.ts` updated per [data-model.md §3](./data-model.md); `review-panel.tsx` renders, inside the existing `.body`: intro (`h2` + `<p className={styles.text}>`), `<div className={styles.groups}>` with one `<ReviewGroup key={group.id} title={group.title}>` per group whose rows are `<PlanRow key line />` or `<ReviewLine key line />` (key = `line.key`), then `<ShippingRow />`, then `<Summary />` after the groups div; CSS adds `.text` (reference lines 538–543: `--color-ink-75`, `--fs-14` 500, line-height 1.3) and `.groups` (lines 544–549: flex column, gap 10, width 100%). Nothing sticky (FR-001a), no transitions (FR-003a). Run T009–T012 green. **Commit**: `feat(review): review panel lines, plan, shipping and summary`

**Checkpoint**: first load shows the full panel; quickstart §3 numbers match.

---

## Phase 4: User Story 2 - Change quantities from either side and stay in sync (Priority: P1)

**Goal**: Review steppers change the same entry as the cards; lines, cards, counts and totals update together.

**Independent Test**: Render `Builder` + `ReviewPanel`; change a quantity on each side and read the other.

### Tests for User Story 2 ⚠️

- [ ] T019 [US2] Add failing tests to `src/components/review-panel/review-panel.test.tsx` with a `renderPage()` helper rendering `<Builder /><ReviewPanel />` in the providers (as `builder.test.tsx` does), cards found in step 1 by their `h3` title, review lines by `within(aside)`: "R19: card + updates the review line and totals" (Cam v4 card "+" → line 2, "$55.96", struck "$71.96", total "$237.85"); "R19: review + updates the card" (review Cam v4 "+" → card stepper 2, White still pressed); "R19: review − to 0 removes the line and the card's selected border" (open step 4, review MicroSD "−" twice → no MicroSD line, card quantity 0 and no `cardStyles.selected`); "R18: total recalculates when a quantity changes" (review Motion Sensor "+" → total "$239.86", financing "as low as $19.16/mo"); "R15: an empty group is hidden" (MicroSD to 0 → no "Accessories" section); plan card "−" in step 2 → no "Plan" section, total "$199.88" (D-27); "D-03: the hub line's buttons are disabled"; "D-21: review + is disabled at the cap" (catalog clone with `settings.maxQuantityPerLine = 2` → MicroSD line "+" disabled, "−" enabled)

### Implementation for User Story 2

- [ ] T020 [US2] In `src/components/review-panel/components/review-line/use-review-line.ts`, wire `increase`/`decrease` to `useBundleDispatch()` with `{ type: "changeQuantity", productId: line.productId, variantId: line.variantId, delta: ±1 }` (research R-05; never `selectVariant`). Run T019 green (fix only real bugs; do not loosen tests). **Commit**: `feat(review): review steppers synced with the builder (R19)`

**Checkpoint**: R18/R19 pass; quickstart §4 steps 1, 2, 4, 5 work by hand.

---

## Phase 5: User Story 3 - Two colors of one camera show as two lines (Priority: P1)

**Goal**: Two variants with units show as two named lines; one line left returns to the plain name; review
actions never move the card's active chip.

**Independent Test**: Add a second color on a card and read the panel; change one line from the panel and read the card.

### Tests for User Story 3 ⚠️

- [ ] T021 [US3] Add tests to `src/components/review-panel/review-panel.test.tsx` (using `renderPage()`): "R12: two variants of one product show two lines with (Color)" (Cam v4 card: press "Black", "+" → lines "Wyze Cam v4 (White)" then "Wyze Cam v4 (Black)", each 1; pressing "White" on the card keeps both); "R12: one line left goes back to the plain name" (review "Decrease Wyze Cam v4 White quantity" → one line "Wyze Cam v4", card still selected, "Black" chip pressed); "R11: review + on the inactive variant's line keeps the card's active chip" (with White active, review "Increase Wyze Cam v4 Black quantity" → Black line 2, card stepper still shows White's 1, "White" still `aria-pressed="true"`, FR-013); each line's thumbnail uses the product image alt (no variant images, D-08)

### Implementation for User Story 3

- [ ] T022 [US3] Run T021; they are expected to pass on the US1–US2 code (selectors and reducer already implement D-08 / R11, research R-05). If one fails, fix the component, not the test. **Commit**: `test(review): two variants show two named lines (R12)`

**Checkpoint**: phases.md "Done when" #2 and #3 tests exist and pass.

---

## Phase 6: User Story 4 - Use the review panel with a keyboard and a screen reader (Priority: P2)

**Goal**: Every review control is reachable and named; removing a line never loses focus.

**Independent Test**: Tab through the panel and remove a line with the keyboard; check names, disabled states, focus target.

### Tests for User Story 4 ⚠️

- [ ] T023 [US4] Add failing tests to `src/components/review-panel/review-panel.test.tsx`: "FR-011: review stepper names" (within aside: "Increase Wyze Cam v4 White quantity", "Decrease Wyze Sense Motion Sensor quantity", "Increase Wyze Sense Hub (Required) quantity" exist); "FR-014: removing a line moves focus to the next line's −" (focus review "Decrease Wyze Cam v4 White quantity" — Cam v4 at 1 — and `user.keyboard("{Enter}")` → focus on "Decrease Wyze Cam Pan v3 White quantity"); "FR-014: … else the previous line's −" (lower MicroSD to 1 via its review "−", then focus its "−" and press Enter → focus on "Decrease Wyze Sense Motion Sensor quantity"; the Hub is skipped because its buttons are disabled); "FR-014: … else the panel heading" (with the seed, lower Cam v4, Pan v3 and Motion Sensor to 0 and MicroSD to 1 through their review "−" buttons; then focus MicroSD's "−" and press Enter → focus on the `h2` "Your security system", because the only line left, the Hub, has disabled buttons and the plan row has none); "FR-014: a mouse click without focus does not move focus" (`fireEvent.click` on an unfocused "−" at 1 → `document.activeElement` unchanged); "SC-003: Tab walks the review panel" (focus the h2, then `user.tab()` repeatedly: Cam v4 −, +, Pan v3 −, +, Motion Sensor −, +, MicroSD −, +, Checkout, Save — Hub buttons skipped); "FR-021: totals have no live region" (no `[aria-live]` inside the summary)

### Implementation for User Story 4

- [ ] T024 [US4] In `src/components/review-panel/components/review-line/use-review-line.ts`, implement the focus move of research R-06 inside `decrease(event)`: if `line.quantity === 1 && event.currentTarget === document.activeElement`, find `panel = event.currentTarget.closest("aside")`, collect `panel.querySelectorAll<HTMLButtonElement>("[data-review-decrease]:not(:disabled)")`, pick the next after the current button, else the previous, else `document.getElementById(REVIEW_HEADING_ID)` (import the constant from `../../review-panel.constants`), call `.focus()` on it, then dispatch. Keep the DOM lookup in the hook (not the `.tsx`). Run T023 green. **Commit**: `feat(review): keep focus when a review line is removed (FR-014)`

**Checkpoint**: quickstart §5 passes by hand.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T025 Desktop fidelity pass (SC-001, quickstart §6): `npm run dev`, 1440px, compare the review column with `docs/reference/index.html` side by side; fix any value that differs from the reference CSS (lines 496–832). Allowed differences only: D-01/D-02 numbers and D-28 (Cameras 8px / centered). Check the Hub's 41×40 box, the plan row's black bold title and purple accent, the summary pill and totals baseline, and the review stepper at 10 (raise a line to the cap by hand). **Commit** any fixes: `fix(review): fidelity pass`
- [ ] T026 [P] Run the data-driven grep of quickstart §7; only the badge alt may match. Fix any product name, id or price found in `src/components` (non-test)
- [ ] T027 [P] Run quickstart §4 and §5 by hand (sync and keyboard) in the browser, including a screen-reader spot check of a quantity announcement
- [ ] T028 Run the full gates `npm run lint && npm run typecheck && npm test && npm run build && npm run format:check` (SC-007)
- [ ] T029 Tick the three Phase 003 "Done when" boxes in `docs/phases.md`; in the PR description list the requirement changes (AGENTS.md): `shared/catalog-schema.test.ts` (required `thumbLayout`, D-28), `review-panel.test.tsx` (panel needs providers), `price.test.tsx` / product card (`layout="stacked"` → `variant="card"`). **Commit**: `docs: tick phase 003 checklist`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none.
- **Foundational (Phase 2)**: after Setup. Catalog (T002–T004) before `ReviewLine` (needs `thumbLayout`); T005–T006 and T007–T008 are independent of the catalog and of each other.
- **US1 (Phase 3)**: after Phase 2. T009–T011 ‖; T012 after them (same story, different file). T013–T017 ‖ (different folders) → T018 composes them.
- **US2 (Phase 4)**: after US1 (T018). 
- **US3 (Phase 5)**: after US2 (needs working review steppers).
- **US4 (Phase 6)**: after US2 (focus move lives in the decrease handler).
- **Polish (Phase 7)**: after all stories.

### Within each story

Tests first (fail) → implementation → tests green → gates → commit.

### Parallel Opportunities

- T005/T006 ‖ T007/T008 ‖ T002–T004 (three different areas).
- T009 ‖ T010 ‖ T011 (three new test files).
- T013 ‖ T014 ‖ T015 ‖ T016 ‖ T017 (five new folders).
- US3 (T021–T022) ‖ US4 (T023–T024) after US2 — both add tests to `review-panel.test.tsx`, so run them
  one after the other if one agent edits that file; T024 edits only `use-review-line.ts`.
- T026 ‖ T027.

---

## Parallel Example: Foundational

```bash
Task: "T002–T004 thumbLayout schema tests, schema, catalog JSON"
Task: "T005–T006 Price review variant (+ card switched to variant=card)"
Task: "T007–T008 QuantityStepper review look"
```

## Parallel Example: User Story 1

```bash
Task: "T013 Create review-panel/components/review-line/"
Task: "T014 Create review-panel/components/plan-row/"
Task: "T015 Create review-panel/components/shipping-row/"
Task: "T016 Create review-panel/components/review-group/"
Task: "T017 Create review-panel/components/summary/"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 → Phase 2.
2. Phase 3 (US1) → **STOP and VALIDATE**: first load matches frame `68-9663` (quickstart §3, first pass of §6).

### Incremental Delivery

1. US1 → static first load (Done when #1 started).
2. US2 → synced steppers (Done when #2: R19).
3. US3 → two variants as two lines (Done when #3: R12).
4. US4 → keyboard and focus.
5. Polish → fidelity pass, tick `docs/phases.md`, PR.

---

## Notes

- [P] = different files and no dependency on an unfinished task.
- Never change a test to make it pass unless the requirement changed (AGENTS.md); the planned requirement
  changes are listed in T029.
- Tests may name products and prices; components may not.
- Commit after each **Commit** marker; do not batch several finished pieces into one commit.
