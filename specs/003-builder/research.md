# Research: Builder (Phase 002)

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Date**: 2026-12-06

The stack is fixed (D-10 – D-12, D-18) and no new dependency is needed. This file records the choices
needed to build the spec inside that stack and the facts checked to make them. Environment facts were
probed on 2026-12-06 with the installed `vitest` 5.1, `jsdom` 31, `@testing-library/user-event` 14.6,
`react` 19.3.

## R-01 · Component tree

- **Decision**: Follow `docs/structure.md`:
  - `src/components/builder/` owns the open step and composes everything.
  - `builder/components/step/` = label, heading + header button, collapsible region with `children` and the
    Next button.
  - `builder/components/product-card/` with private `components/variant-chips/`.
  - Shared top-level `quantity-stepper/` and `price/` (Phase 003 reuses both).
  - Minimal `review-panel/` (label + heading only) as the focus target of step 4's Next (D-07).
- **Rationale**: Builder passes the cards into `Step` as children, so `product-card` stays a child of
  `builder` (as `docs/structure.md` draws it) instead of moving under `step/`. Starting `review-panel/` now
  gives step 4's Next a real target and the page its desktop width.
- **Alternatives**: `Step` renders cards itself (card would have to live in `step/components/`, against
  the structure doc); a bare `<aside>` in `App` (Phase 003 would move it again).

## R-02 · Open step state and Next

- **Decision**: `useBuilder()` holds `openStepId: string | null` in `useState`, initial = first catalog
  step (R4). `toggle(stepId)` opens it or, if already open, closes it (D-06). `next(stepId)` opens the
  following step, or on the last step closes it and focuses the review heading (D-07). Not in the bundle
  state, never saved (D-09).
- **Rationale**: UI-only state, local to its one owner (D-12).
- **Alternatives**: a `Set` of open steps (D-06 is single-open); storing it in the reducer (would be saved
  and re-rendered everywhere).

## R-03 · Accordion animation and hidden content

- **Decision**:
  - The region sits in a wrapper with `display: grid; grid-template-rows: 0fr → 1fr`, `transition` on
    `grid-template-rows`, inner element `min-height: 0; overflow: hidden` (D-06).
  - A collapsed region gets the `inert` attribute (React 19 boolean prop): no Tab stop, hidden from
    assistive technology, while it can still animate closed.
  - `@media (prefers-reduced-motion: reduce)` sets `transition: none`.
  - The duration lives in the step's CSS module and once in `builder.constants.ts`
    (`ACCORDION_DURATION_MS`) for the scroll fallback (R-04); a comment in both points to the other.
- **Rationale**: CSS-only, as D-06 requires, and the animation needs no measuring. `inert` is supported in
  all evergreen browsers; `hidden` / unmount would cut the closing animation.
- **Fact (probed)**: jsdom does **not** implement `inert`: `user.tab()` still focuses inside an inert
  subtree and role queries still return its buttons. React renders the attribute.
- **Testing consequence**: tests assert `toHaveAttribute("inert")` on collapsed regions; the automated Tab
  test stays inside open content; a by-hand Tab check in a real browser is in [quickstart.md](./quickstart.md).
- **Alternatives**: unmount after `transitionend` (adds timing state to every step); `visibility: hidden`
  with a delayed transition (works, but `inert` states intent and also blocks AT during the animation).

## R-04 · Focus and scroll after Next or a header click

- **Decision**:
  - **Focus first, synchronously**: Next on steps 1–3 calls `header.focus({ preventScroll: true })` on the
    opened step's header (D-06 amended). Step 4's Next focuses the review heading (`tabIndex={-1}`) the
    same way (D-07). A header click keeps focus where the click put it.
  - **Scroll after the collapse**: the builder stores a pending scroll `{ target, mode }`. It runs on the
    `transitionend` (property `grid-template-rows`) of the region that is closing, or after a fallback timer
    of `ACCORDION_DURATION_MS + 50`, whichever comes first. With reduced motion, or when no step was open
    before, it runs at once.
  - **Mode**: Next → always `scrollIntoView({ block: "start" })`. Header click → only when the header's
    `getBoundingClientRect()` is outside `0 … window.innerHeight`, then `block: "nearest"`. Headers get
    `scroll-margin-top` so they do not touch the viewport edge.
  - **Behavior**: `"smooth"`, or `"auto"` (instant) with reduced motion (FR-008).
- **Rationale**: Scrolling before the collapse ends aims at a position that is still moving (the step above
  shrinks by ~800px). Focus has nothing to wait for, so it moves at once and tests can assert it directly.
- **Facts (probed)**: jsdom has no `Element.prototype.scrollIntoView`, no `window.matchMedia`, never fires
  `transitionend`, and `getBoundingClientRect()` returns zeros.
- **Testing consequence**: `src/setup-tests.ts` stubs `scrollIntoView` (spy) and `matchMedia`
  (`matches: false` by default; a test can switch it to reduce). Scroll tests use the reduced-motion stub
  (instant path) or fake timers (fallback path). The FR-006a test mocks the header rect to be outside the
  viewport, and a second one inside it (no scroll).
- **Alternatives**: scroll immediately (lands in the wrong place); compute the final position by measuring
  (fragile, duplicates layout).

## R-05 · Step header semantics

- **Decision**: `<h2><button type="button" aria-expanded aria-controls={regionId}
  aria-labelledby={titleId} aria-describedby={`${labelId} ${statusId}`}>` with icon, title and status
  inside. The label "Step 1 of 4" (text-transform uppercase in CSS, as the reference) sits above, outside
  the button. The status holds "N selected" only when open, so a collapsed header's description is just the
  step label. The region: `role="region" aria-labelledby={titleId}`. Ids come from `useId()` + step id.
- **Rationale**: The WAI-ARIA accordion pattern (clarify Q2). `aria-labelledby` keeps the name to the title
  even though the button also contains the count.
- **Alternatives**: `aria-label` with the title (duplicates the visible text).

## R-06 · One step structure for both looks (fidelity risk)

- **Decision**: One `Step` markup, styled by an `open` modifier, ported from `.step`, `.step--active`,
  `.step__panel`, `.step__header`:
  - collapsed: panel is a row, `padding: 20px 15px`, borders top **and** bottom, label 10px;
  - open: blue surface, `padding-top: 15px`, panel is a column with `gap: 15px`, no bottom border,
    label 12px.
  - The 15px gap between header and content MUST NOT exist while collapsed: the region wrapper carries it as
    its own top spacing inside the animated part, not the panel `gap`.
- **Hand check**: a collapsed step's height equals the reference (no stray 15px under the header). Listed in
  [quickstart.md](./quickstart.md).

## R-07 · Card grid

- **Decision**: `useBuilder` splits each step's products (catalog order) into rows of two. A row has
  `display: flex; gap: 15px; align-items: stretch` (D-24). An odd last product is rendered alone at the
  `.product-card--single` width (360px, `max-width: 100%`).
- **Rationale**: Reproduces step 1 (2 + 2 + 1) and gives steps 2–4 the same rule (plan alone, sensors as a
  row, MicroSD alone).

## R-08 · Product card rules (D-23, D-24, D-25)

- **Decision**:
  - Image box: modifier per `imageLayout` (`portrait` 101×137 radius 5, image top 13.14% height 73.72%;
    `portrait-tall` 100×151 radius 0, top 16.89% height 66.23%; `square` 101×101 radius 0, cover).
  - Body 205px fixed for every card; image–text gap 13px on every card (D-24); footer gap 10px.
  - Chip row is a sibling of the info block (10px body gap) on every card.
  - Selected: `box-shadow: inset 0 0 0 2px var(--color-purple-70)` (AGENTS.md pitfall), so nothing moves.
  - Learn More: `<a href={url}>Learn More{" "}<span className="visually-hidden">about {title}</span></a>` (the space sits before the span so the computed name is "Learn More about {title}"; it collapses at the end of the line),
    `preventDefault` only when `url === "#"` (clarify Q3). Uses the global `.visually-hidden`.
- **Footer gap (46px vs 10px in the reference)**: the price is `flex: 1` and right-aligned, so the gap does
  not change what is drawn; 10px for all. Added to D-24 as a no-visible-change row.

## R-09 · Variant chips

- **Decision**: `<div role="group" aria-label="{title} color">` of `<button type="button" aria-pressed>`
  with `<img alt="">` + label. Chip 63×26 (D-24), default padding `1px 5px`, pressed = green tint + green
  border + `1px 3px` padding (reference `.swatch--selected`). Thumbnails square.
- **Thumbnail size** (answered in planning, D-23): `swatch.width/height` from data, default 22×22. The chip
  keeps `height: 26px`, `align-items: center`, and no `overflow: hidden`, so Cam v4 White's 28px thumbnail
  extends 1px past the chip's edges as in the reference.

## R-10 · Quantity stepper

- **Decision**: Top-level `QuantityStepper` with props `{ variant: "card"; quantity; canIncrease;
  canDecrease; increaseLabel; decreaseLabel; onIncrease; onDecrease }`. Only `"card"` exists now; Phase 003
  adds `"review"` (same approach as D-26). `useQuantityStepper` derives `minusMuted = quantity <= 1` and
  `plusMuted = !canIncrease` for the card look (D-25). `disabled={!canX}`. The value span has
  `aria-live="polite"` (reference).
- **Labels** (FR-021), built in `useProductCard` from product title + variant label:

  | Case | "+" | "−" |
  | --- | --- | --- |
  | active variant | `Increase {title} {variant} quantity` | `Decrease {title} {variant} quantity` |
  | product with variants, none active | `Add {title}, {first variant}` | `Decrease {title} quantity` (disabled) |
  | no variants | `Increase {title} quantity` | `Decrease {title} quantity` |

- **Muted "+"**: reference `.qty__btn--plus` has `border: 0`; the muted modifier must set the full
  `2px solid var(--color-gray-300)` border so a disabled "+" matches the disabled "−".

## R-11 · Price

- **Decision**: Top-level `Price` with `{ price; compareAtPrice?; billing; layout: "stacked" }` ("inline"
  comes with Phase 003). Text from a new domain function `formatDisplayPrice(cents, billing)` in `money.ts`:
  `0` → `"FREE"`, monthly → `formatPrice(cents) + "/mo"`, else `formatPrice(cents)`. It calls
  `formatPrice`, so cents still become dollars in one place (D-16).
- **Rationale**: Pure, unit-tested, reused by Phase 003's review lines and shipping row.

## R-12 · Testing CSS-module states

- **Fact (probed)**: Vitest processes CSS modules in tests and returns hashed class names
  (`styles.selected === "_selected_0fc0e7"`).
- **Decision**: UI tests import the component's module and assert `toHaveClass(styles.selected)`,
  `toHaveClass(styles.muted)`. No test-only attributes.

## R-13 · Catalog schema changes (D-23)

- **Decision**: `stepSchema.icon` → `{ src, width, height }` (positive numbers, decimals allowed:
  27.55, 19.47, 21.5). `productSchema.imageLayout` → required `z.enum(["portrait", "portrait-tall",
  "square"])`. Types stay `z.infer`.
- **Tests that change** (data shape changed, say so in the PR): `shared/catalog-schema.test.ts`
  (`step.icon` fixture and the "every src/icon path exists" test reads `step.icon.src`).
- **Also changes**: `src/app/app.test.tsx` — the placeholder h1 "Bundle Builder" becomes the reference's
  visually hidden h1 "Build your security system", and the page now renders the builder (requirement
  changed).

## R-14 · Imports

- **Decision**: Relative imports, as Phase 001. No `@/` path alias (the add-component skill's template
  shows one, but none is configured, and adding it is not needed).
