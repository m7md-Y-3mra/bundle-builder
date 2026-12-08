# Contract: Responsive UI (Phase 005)

What the page MUST look like and expose at each width. Values come from the reference files with the
precedence of FR-001, D-31, D-32, D-34, D-36. "—" = unchanged from desktop. Every color and font size is a
token from `src/styles/tokens.css`.

## Ranges and queries (D-31, research R-02)

| Range | Query | Reference |
|---|---|---|
| Desktop ≥ 1196px | default (no query) | `index.html` |
| Tablet + phone | `@media (width <= 1195px)` | shared rules below |
| Tablet only 769–1195px | `@media (768px < width <= 1195px)` | `page-2.html` ≤1024px rules |
| Phone ≤ 768px | `@media (width <= 768px)` | `page-2.html` ≤768px + `page-3.html` + `index.html` ≤768px card |
| Touch | `@media (pointer: coarse)` | D-35 (any width) |

## Page (`src/app`)

| Item | Desktop | Tablet | Phone |
|---|---|---|---|
| Grid | `minmax(0, var(--builder-width)) var(--review-width)`, gap 29px, centered, padding 49px 0 (R-03) | one column `minmax(0, 1fr)`, max-width `--container-width`, centered, padding 49px 20px, row gap `--builder-review-gap` | one column, padding 0, row gap `--builder-review-gap` |
| `h1` (`settings.pageTitle`) | visually hidden | visually hidden | visible: `--fs-hero`, 700, line-height 1.1, letter-spacing −0.064px, centered, `--color-ink`, width `--hero-width`, max-width `calc(100% - 42px)`, centered in the column, padding-top 31px, 20px to the first step |

## Builder and step

| Item | Desktop | Tablet | Phone |
|---|---|---|---|
| Step grid (one wrapper per step, R-04) | rows of 2 (`.row`), lone card 360px centered | CSS grid, 3 × `minmax(0, 1fr)`, gap 15px; `.row`/`.single` `display: contents` | rows become columns (`align-items: stretch`), lone card 100% |
| Step label | 10px closed / 12px open | — | 10px always |
| Step icon | 26px box, image at data size (D-23) | — (D-34) | 20px box, image `scale: calc(20 / 26)` (R-07) |
| Step title | `--fs-22` | — (D-34) | `--fs-18` |
| Open step background | radius 10px | — | radius 0 (D-34) |
| Count on a collapsed step | visually hidden, still in the description | same as desktop | visible (D-04) |

## Product card

| Item | Desktop (row) | Tablet (stacked, D-36) | Phone (row, D-32) |
|---|---|---|---|
| Card | row, padding 11px, gap 13px | column, padding 11px, gap 13px, fills its grid cell | row, `width: 100%` |
| Media | preset box (D-23) | full width × 152px; image 152×152 centered, `contain`; radius from the preset | preset box |
| Body | 205px | 100% | `flex: 1 1 0; min-width: 0; max-width: 205px` |
| Title / description | 16px / 12px | — | — |
| Chips | 63px, wrap (never wraps at desktop widths) | wrap | wrap |
| Footer | stepper + price, gap 10px, `flex-wrap: wrap` (wraps only when it does not fit; the price is `flex: 1 1 auto` so it can wrap) | — | — (the plan card wraps below ~338px: price under the stepper, right-aligned) |

## Review panel

| Item | Desktop | Tablet | Phone |
|---|---|---|---|
| Root | width `--review-width`, radius 10px | width 100% | width 100%, radius 0 (D-34) |
| Body | width `--review-inner-width` | width 100% | width 100% |
| "Review" label | shown | shown (D-34) | shown |
| Title | `--fs-22`, nowrap | — | `--fs-22`, wraps |
| Intro text | `--fs-14` | — (D-34) | `--fs-12` |
| Line name | `--fs-14` | — | `--fs-12`, letter-spacing `--ls-item` |
| Line price | column (compare-at above price), right-aligned, `--fs-14` | — | `--fs-12`, gap 0 |
| Plan name | `--fs-16`, icon 20×23.7 | — | `--fs-14`, letter-spacing −0.028px, icon 14×17 |
| Summary totals | one row | — | wrap, gap 8px |

## Touch hit areas (D-35, `pointer: coarse` only)

Grown with an absolutely positioned `::before`; no visible change (research R-10):

| Control | Grows (top / bottom / sides) | Hit size |
|---|---|---|
| Card stepper button | 12 / 12 / 12px | 44 × 44px |
| Review stepper button | 12 / 12 / 12px | 44 × 44px |
| Chip | 9 / 2 / 0px | 37px high, width unchanged |
| Chip row gap when wrapped | 11px | — |

No two grown areas overlap; with `pointer: fine` nothing changes.

## Accessibility (unchanged at every width)

- Same DOM order and accessible names at every width; nothing is added or removed by a query.
- Step header: `aria-expanded`, `aria-controls`; description = "Step X of 4" + "N selected" (every width).
- Exactly one `h1`, text from `settings.pageTitle`.
