# Research: Responsive & Polish (Phase 005)

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Date**: 2026-12-08

The stack is fixed (D-10 – D-12, D-18); no new dependency. Facts were read from the code on
`006-responsive-polish` (from `main` after Phase 004): `src/app/*`, `src/components/builder/**`,
`src/components/review-panel/**`, `src/components/quantity-stepper/*`, `src/styles/*`,
`shared/catalog-schema.ts`, `data/catalog.json`, and the three reference files' CSS, including their own
`@media` blocks (`index.html` 834–865, `page-2.html` 881–915, `page-3.html` 536–545).

## R-01 · Layout switches with CSS only; the `layout` prop goes

- **Decision**: The card, the builder grid, the page and the review panel change layout through CSS media
  queries only. `ProductCard` has one markup for row and stacked; the `layout: "row"` prop (D-26) is removed.
- **Rationale**: FR-004 / SC-005 ask for the right layout on the first frame and no reset when resizing. CSS
  gives both for free; a prop needs `matchMedia` in JS (a second source of truth for breakpoints, a re-render
  on resize, and a risk of a wrong first frame). The stacked card shows exactly the same elements as the row
  card (FR-004), so no markup differs.
- **Effect**: D-26 is amended (its "add `stacked` to the prop" plan is replaced by this). jsdom cannot show
  the stacked look, so tests check that the card markup does not depend on layout (SC-006), and the look is
  checked by hand.
- **Alternatives**: `layout` prop fed by `useSyncExternalStore(matchMedia)` (more code, same visual result);
  two cards rendered and one hidden (duplicate controls and names).

## R-02 · Media query form

- **Decision**: Three queries, written with numbers (custom properties cannot be used in media queries), each
  with a `/* D-31 */` comment:
  - `@media (width <= 1195px)` — tablet **and** phone (shared rules: one column, review below);
  - `@media (768px < width <= 1195px)` — tablet only (stacked card, 3-column grid);
  - `@media (width <= 768px)` — phone (overrides the shared rules).
- **Rationale**: `min-width: 769px` leaves a gap at fractional widths (768.5px under zoom matches neither
  query). Range syntax has no gap and is supported by every evergreen browser. Tablet-only rules keep the
  stacked card from leaking into the phone, so the phone needs no "undo" rules.
- **Alternatives**: `max-width` only with phone rules undoing the stacked card (many reset declarations).

## R-03 · 1196px with a classic scrollbar

- **Fact**: Media queries measure the viewport **including** a classic scrollbar (Windows, Chromium on
  Linux: ~15px); the layout gets the width **without** it. At a 1196–~1211px window the fixed
  `768px 399px` grid (+29px gap) overflows by up to one scrollbar width.
- **Decision**: Desktop grid becomes `minmax(0, var(--builder-width)) var(--review-width)`. At 1440px nothing
  changes; near 1196px the builder column may lose up to one scrollbar width (two 341px row cards + 15px gap
  = 697px still fit in ~753px).
- **Effect**: FR-005 and D-31 are reworded ("the builder may lose up to one scrollbar width"). SC-001 adds
  "1196px with a classic scrollbar".

## R-04 · One grid wrapper per step

- **Fact**: `Builder` renders pairs inside `.grid` (rows of 2) and the lone card as a **sibling** `.single`
  (360px, centered by the step body). A 3-column tablet grid needs every card of a step in one container.
- **Decision**: The lone card moves **inside** `.grid` as its last child, with `align-self: center` (desktop
  position unchanged: the step body's 15px gap becomes the grid's 15px gap). Tablet: `.grid` becomes
  `display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 15px`, and `.row` and `.single`
  become `display: contents`, so cards are the grid items (short rows keep the column width, D-34). Phone:
  `.row` becomes a column (`align-items: stretch`), `.single` and cards take 100% width (`index.html` ≤768px).
- **Check**: desktop positions are compared with the 1440px baseline (R-11) after this change.

## R-05 · Stacked card (tablet) — D-36

`page-2.html` sizes each card differently (designer inconsistency, like D-24). One rule for all, recorded
as **D-36**:

| Item | `page-2.html` | Rule (D-36) |
|---|---|---|
| Card | column, `align-items: center`, padding 11px, gap 13px; selected: padding 15px 11px, gap 19px | column, padding 11px, gap 13px for all (D-24: text never moves when selected) |
| Media box | Cam v4 full width × aspect 214/124 (~117px); Pan flex-fill with a 143×176 frame; Floodlight full width × 152.1px; Doorbell 152.1×152.1; Battery 101×101 | full card width × 152px, white |
| Image | Cam v4 ~132px, Pan 143px, Floodlight ~166px, Doorbell 152px, Battery 101px (all photos square) | 152×152px, centered, `object-fit: contain` |
| Media radius | Cam v4 / Pan 5px, others 0 | from the preset: `portrait` 5px, others 0 (as the row card, D-23) |
| Title / description | 18px / 14px (Cam v4, Pan, Doorbell, Battery), 16px / 12px (Floodlight) | 16px / 12px for all — desktop sizes; extends D-34's "sizes only shrink" to cards |
| Body width | 100% (Battery 205px) | 100% |
| Footer gap | 10px selected, 46px unselected | 10px (D-24; the price is `flex: 1`, right-aligned) |
| Chips | 65px (Grey 63px) | 63px (D-24), wrap when they do not fit |

Checked fit (price text measured with Gilroy Regular 16px + 0.6px letter-spacing; the card price is a column,
compare-at above price, so its width is the widest line): product prices ~48–51px, "FREE" ~37px, the plan's
"$12.99/mo" ~80px. At 769px a column is ~223px, card content ~201px: three 63px chips + 2×6px = 201px fit;
stepper 80 + 10 + price ≤ 81px = 171px fit. At 1195px a column is ~365px.

## R-06 · Phone row card and footer

- **Decision**: `index.html` ≤768px rules: card `width: 100%; flex: 0 0 auto`; body `flex: 1 1 0; width: auto;
  min-width: 0; max-width: 205px`; chips wrap. Footer: the 10px gap of every card (D-24, D-36), no phone-only
  footer rule.
- **Fact**: at 390px the body is 205px (360px card − 22px padding − 101px image − 13px gap = 224px, capped).
  At 320px it is ~154px: product cards need 80 + 10 + ≤51 = 141px and fit (down to ~306px). Cam v4's chips wrap
  to two lines (2 + 1).
- **Decision** (user, 2026-12-08; D-36): the plan card (step 2, Cam Unlimited) needs 80 + 10 + 80 = 170px, so
  below a ~338px viewport its "/mo" would be clipped by the card's `overflow: hidden` (FR-010). The footer gets
  `flex-wrap: wrap` at every width; it wraps only when the content does not fit. On its own line the price
  block stays `flex: 1` and right-aligned. Nothing changes where the footer fits (every other card and width).

## R-07 · Collapsed-step count (D-04) and phone step icons

- **Decision**: The status span always renders "N selected" + caret. On collapsed steps above 768px the count
  is visually hidden (module class with the `.visually-hidden` rules); at ≤768px it shows. The header's
  description includes the status at every width.
- **Rationale**: One markup at every width (R-01); screen-reader users get the count on every step and
  width, which helps since the review panel is far below.
- **Requirement change**: `step.test.tsx` "collapsed step shows the down caret and no selected text" and the
  `describedBy` comment in `use-step.ts` change; desktop screen-reader users now also hear the count on
  collapsed steps (state in the PR).
- **Phone icons**: icon box 20px; the image (drawn at its data size, D-23) is scaled by 20/26
  (`scale: calc(20 / 26)`). Results vs `page-3.html`: cameras 20 (20), plan 20×20.8 (24×25), sensors 21.2
  (21.6), extra protection 15×16.5 (18×20) — ≤4px, listed in D-36.

## R-08 · Page heading (D-33)

- **Decision**: `settings.pageTitle: string` (min 1) in the schema and catalog ("Let’s get started!"). `App`
  renders one `<h1>` with a module class: visually hidden by default; at ≤768px visible with `page-3.html`
  `.page__title` (`--fs-hero`, 700, line-height 1.1, letter-spacing −0.064px, centered, `--color-ink`,
  width `--hero-width`, max-width `calc(100% - 42px)`, `justify-self: center`, padding-top 31px, 20px to the
  first step).
- **Requirement change**: `app.test.tsx` heading test ("Build your security system", `visually-hidden`
  class) changes; schema tests gain `pageTitle`.

## R-09 · Values per width range

All values are in [contracts/responsive-ui.md](./contracts/responsive-ui.md). Precedence: FR-001 + D-34 +
D-36. Every token needed exists in `tokens.css` (`--fs-hero`, `--hero-width`, `--builder-review-gap`,
`--container-width`, `--space-*`), except the letter-spacings already copied as raw values with comments.

## R-10 · Touch hit areas (D-35) — numbers, proposed change

- **Mechanism**: under `@media (pointer: coarse)`, an absolutely positioned `::before` on each stepper button
  and chip with negative insets; the look does not change. `.review .btn` needs `position: relative` (the card
  button already has it). Chips already are buttons; they need `position: relative`.
- **Fact (from the CSS)**: in every card with chips, chip bottom → stepper button top = 10px body gap + 4px
  stepper padding = **14px**. Chips growing 9px down + stepper buttons 12px up = 21px → **7px overlap**, on
  Cam v4, Pan v3, Floodlight and Battery at every width. D-35's 44×44 steppers and 44px chips cannot both
  hold there.
- **Decision** (user, 2026-12-08; D-35 amended): steppers keep the full size, chips give way.

  | Control | Grows | Hit size |
  |---|---|---|
  | Card stepper button | 12px every side (buttons 40px apart) | 44 × 44px |
  | Review stepper button | 12px every side (lines 41px tall, 8px apart; buttons 32px apart) | 44 × 44px |
  | Chip | 9px up (10px gap to the text above; the link is not grown), 2px down (2 + 12 = 14px gap) | 26 → 37px high |
  | Wrapped chips | row gap 11px under `pointer: coarse` (2 + 9) | visible only when chips wrap on touch |
- **Clipping**: the card root (`overflow: hidden`, 11px padding) clips 1px of the "−" button's 12px left
  growth; the step `.region` and the review `.body` clip nothing (4px gutter + 11px, 20px padding).
- **Pointer type**: `pointer: coarse` follows the **primary** pointer: phones and tablets get it; a
  touchscreen laptop (primary pointer: trackpad) does not. The spec's edge case is corrected.

## R-11 · Testing and checks

- **Automated (jsdom)**: markup and names only — card markup has no layout prop and the same names everywhere
  (SC-006); every card of a step is inside the step's grid (R-04); collapsed step describes "N selected"
  (D-04); one `h1` with the catalog text (D-33); schema requires `pageTitle`.
- **Manual (real browser, D-14)**: a **1440px baseline before the first change** (element boxes of step 1
  open + review panel, noted from DevTools, plus a screenshot kept outside the repo), compared after each
  layout commit (SC-007); widths of SC-001; touch emulation for D-35; fidelity checklist.

## R-12 · README and fidelity checklist

- **README** sections per FR-019 / Q9 / Q10; run steps match today's scripts (`npm install`, `npm run dev` →
  http://localhost:5173, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`), Node 24 (`.nvmrc`),
  `>=22.12.0`. Clean-clone check: clone into a new temp folder, follow the README literally (the
  `final-check` skill does this at the end).
- **`docs/fidelity-checklist.md`**: 1440px section (FR-016 items, accepted decisions marked), short 1195 /
  1024 / 390px section (FR-018), the SC-001 width table, and the line "Plan card at 320px: price below the
  stepper, right-aligned, nothing cut off".
