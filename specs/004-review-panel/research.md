# Research: Review Panel (Phase 003)

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Date**: 2026-12-07

The stack is fixed (D-10 – D-12, D-18) and no new dependency is needed. This file records the choices
needed to build the spec inside that stack and the facts checked to make them. Facts were read from the
code on `main` after Phase 002 (`src/domain/selectors.ts`, `bundle-reducer.ts`, `quantity-stepper/`,
`price/`, `review-panel/`) and from `docs/reference/index.html` (lines 496–825, 1101–1230).

## R-01 · Component tree

- **Decision**: Follow `docs/structure.md`, with two extra private children for the rows D-27 says are
  not product lines. All children sit flat under `review-panel/components/`, because `ReviewPanel` renders
  every one of them (same pattern as Phase 002 R-01: `Builder` passes cards into `Step` as children):
  - `review-panel/` (root): label, intro, one `ReviewGroup` per group with its rows as children, the
    shipping row, the summary. Owns no state.
  - `components/review-group/`: `<section aria-label>` + `<h3>` title + `<ul>` around its children.
  - `components/review-line/`: one product line (thumbnail, name, stepper, price) as an `<li>`.
  - `components/plan-row/`: the plan row (icon, accented title, monthly price) as an `<li>` — new.
  - `components/shipping-row/`: Fast Shipping (icon, title, price) in its own `<section>` — new.
  - `components/summary/`: badge, pill, totals, savings, Checkout, Save.
  - Shared top-level `quantity-stepper/` and `price/` gain their review look (R-03, R-04).
- **Rationale**: The plan and shipping rows have different markup in the reference (`.plan`, an
  icon-thumb `.review-item` without a stepper) and different data (no stepper, `titleAccent`, settings).
  One `ReviewLine` with three modes would carry flags for each; small components stay markup-only. The plan
  row inside a one-item list has no visual effect (single item, no gap) and keeps `ReviewGroup` simple.
  `docs/structure.md` gains `plan-row/` and `shipping-row/`.
- **Alternatives**: one `ReviewLine` with `kind: "product" | "plan" | "shipping"` (flags and conditional
  markup in one `.tsx`); `ReviewGroup` rendering its own lines (children would move to
  `review-group/components/`, against the structure doc); shipping inside `summary` (the reference puts it
  in the groups list, with a top border like a group).

## R-02 · How the panel knows a line is the plan

- **Decision**: A review line whose product has `billing: "monthly"` renders as `PlanRow`; every other line
  renders as `ReviewLine`.
- **Rationale**: Constitution II forbids product or group id checks in components. `billing` is real
  product meaning: a subscription is not a hardware item you buy in units (D-02 already treats monthly
  lines apart for financing). The plan is the catalog's only monthly product.
- **Alternatives**: `group.id === "plan"` (id check in a component); a new `reviewRow: "plan"` field on the
  product (a second field saying what `billing` already says).

## R-03 · Price look

- **Decision**: `Price` replaces `layout: "stacked"` with `variant: "card" | "review"`. Both are stacked
  (compare-at above price, right-aligned). `card` keeps today's styles (16px, red / gray-70); `review` ports
  `.review-item__price/__old/__new` (14px, line-height 16px, `--ls-item`, gray-600 500 / purple 600,
  `white-space: nowrap`, `flex-shrink: 0`). The product card passes `variant="card"`.
- The **summary totals** do not use `Price`: they format with `formatPrice` directly (R-10).
- **Rationale**: Only one layout exists for lines (stacked); what differs is type and color. The summary
  must never read "FREE" for a $0.00 total, which `formatDisplayPrice` would do. `docs/structure.md` said
  `layout: "stacked" | "inline"`; the inline layout is not needed and is dropped from the doc.
- **Alternatives**: `layout` + a second `tone` prop (two props for one choice); `inline` layout for the
  summary (would need a third look and a "never FREE" exception).

## R-04 · Quantity stepper review look

- **Decision**: `QuantityStepper` `variant: "card" | "review"`. The review look ports `.review-qty*`:
  72px wide, `justify-content: space-between`, 4px vertical padding; buttons 20×20, white, no border;
  disabled = `--color-disabled-bg` + 1px `--color-gray-400` border + `cursor: not-allowed`; value 14px 600,
  line-height 16px. Icons: `icon-minus.svg` / `icon-plus.svg`, and `icon-minus-disabled.svg` /
  `icon-plus-disabled.svg` when that button is disabled. The card's muted rule (D-25) applies only to the
  card look: `useQuantityStepper` returns `minusMuted`/`plusMuted` = false for `review`.
- **Value width**: the reference sets `width: 8px`; a 2-digit quantity (10, the cap) is ~15px wide and
  would spill to the right. Use `min-width: 8px` (no `text-align`): 1-digit values render exactly as the
  reference (8px box, text at its left), 2-digit values widen the box and `space-between` keeps them
  between the buttons.
- **Rationale**: One component with two looks, as `docs/structure.md` and Phase 002 FR-025 planned.
- **Alternatives**: a separate review stepper (duplicates the button/label/`aria-live` contract).

## R-05 · Sync with the cards (R19) and the active variant (FR-013)

- **Decision**: A review line dispatches `{ type: "changeQuantity", productId, variantId: line.variantId,
  delta }` — the same action and the same `productId:variantId` entry the card uses. Enabled states come
  from the existing `canIncrease` / `canDecrease` selectors with the line's own variant.
- **Fact checked**: `changeQuantity` changes `activeVariants` only when `delta > 0` and the active variant
  is `null` (D-19). A review line exists only at quantity > 0, and a product with units never has a `null`
  active variant (D-20 normalize + reducer), so no review action can change the active variant. A test
  asserts it anyway (FR-013): "R11: review + on the inactive variant's line keeps the card's active chip".
- **Rationale**: Constitution III — one entry, two views; React re-renders both from one state change, so
  sync needs no code of its own.

## R-06 · Focus when a line disappears (FR-014)

- **Decision**: In the review line's decrease handler, when the line's quantity is 1 and the clicked button
  is `document.activeElement`, pick the new focus target **before** dispatching:
  1. Collect the panel's enabled review "−" buttons in DOM order
     (`panel.querySelectorAll("[data-review-decrease]:not(:disabled)")`, panel = the `<aside>`).
  2. Target = the next one after the current button, else the previous one, else the panel heading
     (`REVIEW_HEADING_ID`, already `tabIndex={-1}`).
  3. Focus the target, then dispatch.
- **Rationale**: Lines are keyed by `productId:variantId`, so the target button survives the re-render;
  focusing it first means focus never falls to `<body>` and no effect or ref registry is needed. Locked lines
  have disabled buttons and the plan row has none, so the selector skips them by itself. The check on
  `document.activeElement` limits the move to keyboard (and browsers that focus on click), as FR-014 says
  "while one of its buttons has focus".
- **Alternatives**: a ref map in `ReviewPanel` plus a "pending focus" effect after render (more code, same
  result); always focusing the heading (loses the user's place).
- **Test**: jsdom supports `focus()`, `document.activeElement` and `:disabled` in `querySelectorAll`.

## R-07 · Struck line price only when the product has a compare-at (FR-007)

- **Decision**: The review line hook passes `compareAtPrice = line.compareAtCents` to `Price` only when the
  product has `compareAtPrice`; otherwise `undefined`. `ReviewLine.compareAtCents` (selector) keeps falling
  back to the price, because the pre-discount total needs that value (D-16).
- **Rationale**: Whether to strike is a catalog fact, not a derived amount; the amount itself comes from the
  selector. No domain change.
- **Alternatives**: a `hasCompareAt` field on `ReviewLine` (a copy of a catalog field in a view model).

## R-08 · Thumbnail presets (D-28)

- **Decision**: Schema: `thumbLayout: z.enum(["fill", "cover", "inset-12", "inset-8"])`, required. Review
  line CSS ports `.review-item__thumb` (41×41, white, radius 5, `overflow: hidden`) with one modifier per
  preset:
  - `fill`: `img` 100% × 100%, radius 5 (the reference's default, no `object-fit`).
  - `cover`: as `fill` + `object-fit: cover`.
  - `inset-12`: `img` absolute, top/left 12%, 76% × 76%.
  - `inset-8`: box height 40px; `img` absolute, top/left 8.33%, 83.33% × 83.33%.
  The hook maps the preset to the class with a `THUMB_LAYOUT_CLASS` record in `review-line.constants.ts`
  (same pattern as `IMAGE_LAYOUT_CLASS`).
- **Fact checked**: every product photo is square (713², 1100², 280², 493×494), so `fill` never distorts
  them today.

## R-09 · Group markup and spacing (D-28)

- **Decision**: `<section aria-label={title}>` (as the reference) with `<h3>` title (12px, gray-500,
  `--ls-group`, uppercase, line-height 16px) and a `<ul>` of `<li>` rows; in the plan group the only
  `<li>` is the `PlanRow` (R-01). Group: 8px gap, 15px top padding, 1px gray-400 top border. Lines: 8px gap,
  `align-items: center` for every group (D-28 general rule; no `--loose`, no `--top`).
- Line: `.review-item` (gap 16) → `.review-item__main` (flex 1, gap 12, centered) holding thumb, name
  (14px 500 obsidian, line-height 16px, `--ls-item`, `flex: 1`, `min-width: 0` so long names wrap) and the
  stepper; price after `main`.
- **Rationale**: Matches the reference's semantics and the D-28 rule.

## R-10 · Summary

- **Decision**:
  - Values: `getTotals(catalog, state)` → `totalCents`, `preDiscountCents`, `savingsCents`,
    `financingMonthlyCents`. Texts: `as low as ${formatPrice(financing)}/mo`, `formatPrice(pre)` struck,
    `formatPrice(total)`, `Congrats! You’re saving ${formatPrice(savings)} on your security bundle!`
    (U+2019 apostrophe, as the reference).
  - `savingsCents <= 0` → no struck total and no savings sentence (FR-019).
  - Badge: `/assets/satisfaction-badge.png`, 78×78, alt "100% Wyze satisfaction guarantee badge".
  - Checkout: `<button type="button">` with the reference `.button-primary` styles (purple, 13px/16px
    padding, radius 4, `--font-button` 17px 700, line-height 22px, hover `--color-purple-hover`).
    Save: `<button type="button">` with `.summary__save` styles (14px italic underline, `--color-label`).
    Neither has a click handler in this phase (FR-020).
  - Fixed copy lives in `summary.constants.ts`; no amounts in constants.
- **Rationale**: The summary shows totals, never per-item prices, so `formatPrice` is right and avoids
  "FREE" for a $0.00 total. All copy is UI text from the design, not product data.

## R-11 · Shipping and plan rows

- **Shipping**: from `catalog.settings.shipping` (`title`, `icon`, `price`, `compareAtPrice`). Markup: the
  reference's shipping `<section aria-label="Shipping">` with an icon thumb (41×41 white box, icon 29×29 at
  6px / 5.9px, `alt=""`), title and `Price variant="review" billing="once"` → "$5.99" struck, "FREE".
  The section name "Shipping" is fixed UI copy in `shipping-row.constants.ts`.
- **Plan**: `.plan` (flex, space-between, align start) → `.plan__name` (16px 700, `--color-black`,
  letter-spacing −0.032px, gap 3, nowrap) with the product image as a decorative 20×23.704 icon, then the
  title split at `titleAccent` (accent in a `<span>` with `--color-purple`; the regular part keeps its
  trailing space as a non-breaking space, as the reference's `Cam&nbsp;`), then `Price variant="review"
  billing="monthly"`.
- **Letter-spacing values** (−0.032px, −0.6px, 0.045px, −0.03px, −0.056px, −0.016px) are not in
  `tokens.css`; AGENTS.md forbids hard-coded colors and font sizes only, so they are copied as literals with
  a comment naming the reference rule, as Phase 002 did.

## R-12 · Accessibility

- Stepper names (FR-011): `Increase {title} {variant label} quantity` / `Decrease …` for products with
  variants; without the variant part otherwise. Built in `use-review-line.ts` from the catalog variant
  label (the card's builder of names covers the "no active variant" case the review never has).
- **Same names on card and review buttons (intended)**: a review button and the card button for the same
  `productId:variantId` have the same name (e.g. "Increase Wyze Cam v4 White quantity", "Increase Wyze
  Sense Motion Sensor quantity"). Both change the same entry, so the same name is correct; the landmark
  (step region vs. the "Your security system" aside) gives the context. Not renamed.
- `data-review-decrease` attribute on the review "−" button (R-06 hook). `aria-live="polite"` on the value
  (already in the shared stepper, FR-015). Totals have no live region (FR-021).
- Thumbnails: `alt` = the image's own alt (variant image, else product image, D-08). Plan and shipping
  icons `alt=""`. Badge descriptive.
- Focus ring: the global `button:focus-visible` rule already exists (Phase 000).

## R-13 · Tests

- `ReviewPanel` now needs the providers; its two Phase 002 tests render with `CatalogProvider` +
  `BundleProvider` (requirement change: the panel reads state; stated in the PR).
- Behavior tests for R12, R18, R19 and FR-014 render `Builder` + `ReviewPanel` inside the providers
  (same helper shape as `builder.test.tsx`), so card ↔ review sync is tested on the real tree.
- **Query scoping**: card and review buttons share names (R-12), and jsdom ignores `inert`, so collapsed
  steps' card buttons are still found by `getByRole`. Every stepper query goes through `within(card)` or
  `within(aside)` (the review complementary landmark), never `screen`. Checked: the existing
  `builder.test.tsx` and `app.test.tsx` stepper queries already use `within(card)`, so they need no
  change.
- Child tests: `review-line` (names, struck price, thumb class, disabled, labels), `summary` (seed numbers,
  savings ≤ 0 with a modified catalog), `quantity-stepper` (review look icons/disabled), `price` (review
  variant). CSS-module class names are real in tests (Phase 002 R-12).
- Schema: "rejects a product without thumbLayout", "rejects an unknown thumbLayout", "thumbLayout equals
  data-model §1".
