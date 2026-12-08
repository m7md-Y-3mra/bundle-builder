# Fidelity checklist

Date: 2026-12-08. Spec: `specs/006-responsive-polish/spec.md` FR-016 – FR-018, SC-001.

## Result (2026-12-08)

Checked at 1440px side by side with `index.html` (screenshots, computed styles for hover and focus, and
the Saved, Couldn’t save and Checkout states), at 1195 / 1024 / 390 / 320px against `page-2.html` and
`page-3.html`, and at every width in the SC-001 table (1196px with a classic scrollbar simulated at
1181px). One mismatch found and fixed: the keyboard focus ring was missing (`button:focus-visible,
a:focus-visible` from the reference added as `src/styles/focus.css`). Everything else matches or is an
accepted difference.

## How to use it

- **What is checked:** the app against the design files in `docs/reference/`: `index.html` at 1440px,
  `page-2.html` at 1195px and 1024px, `page-3.html` at 390px. Also the SC-001 widths, where the page must
  not scroll sideways.
- **How:** run `npm run dev` with `localStorage` cleared and step 1 open. Open the app and the reference HTML
  in two browser windows of the same size and compare them side by side. This is a manual check (D-14).
- **Boxes:**
  - `[x]` matches the reference.
  - `[~]` accepted difference: see the linked decision in [Accepted differences](#accepted-differences).
  - `[ ]` not checked yet, or still open.

## 1440px vs `docs/reference/index.html`

### Page layout and column widths

- [x] Page background and outer padding
- [x] Builder column width (768px) and review column width (399px)
- [x] Gap between builder and review columns (29px)
- [x] Vertical gap between steps
- [x] Page heading visually hidden (D-33)

### Step headers

- [x] Open step: "Step 1 of 4" label
- [x] Open step: step icon size and position (D-23)
- [x] Open step: title "Choose your cameras"
- [x] Open step: "2 selected" count
- [x] Open step: up caret
- [x] Collapsed step: label ("Step 2 of 4" … "Step 4 of 4")
- [x] Collapsed step: icon (D-23)
- [x] Collapsed step: title
- [x] Collapsed step: down caret

### Row cards

- [x] Unselected card: no border, white background, radius 10px
- [x] Selected card: 2px purple inside border, content does not move
- [x] Badge ("Save 22%", "Save 12%"): position, color, size
- [x] Image presets: Cam v4 / Pan v3 101×137, Floodlight v2 100×151, Doorbell / Battery Cam Pro 101×101 (D-23)
- [~] Text column 205px on every card (D-24)
- [x] Title type: size, weight, line-height, color
- [x] Description type: size, weight, line-height, color
- [~] "Learn More" link: color, underline, inline after the description (D-24)
- [~] Cards in a row share the same height (D-24)

### Chips

- [x] Active chip
- [x] Inactive chip
- [~] Chip width 63px, height 26px, gap between chips (D-24)
- [x] Thumbnail sizes: default 22×22, Cam v4 White 28×28, Grey 28×27, Black 23×22, Floodlight v2 White 24×25 (D-23)

### Card steppers

- [x] Muted "−" at quantity 1 (Cam v4)
- [x] Active "−" at quantity 2 (Pan v3)
- [~] Disabled "−" at quantity 0 (D-25)
- [x] Quantity number: size and position
- [x] "+" button
- [x] Locked Sense Hub: stepper disabled, quantity 1 (D-03)
- [x] Price: compare-at above price, right-aligned

### Next button

- [x] "Next: Choose your plan": size, color, radius, type, position

### Review panel

- [x] "Review" label
- [x] Title "Your security system"
- [x] Intro text
- [x] Group titles (Cameras, Sensors, Accessories, Plan)
- [~] Product lines: name, stepper, compare-at and price (D-01: Pan v3 line differs)
- [~] Line spacing in groups: 8px, lines centered (D-28)
- [~] Thumbnail presets: Cam v4 / MicroSD fill, Pan v3 cover, Motion Sensor inset 12%, Hub inset 8.33% in 41×40 (D-28)
- [x] Locked Hub line: disabled stepper, "$29.92 FREE"
- [x] Plan row: icon, "Cam Unlimited" with accent, "$12.99/mo $9.99/mo", no stepper (D-27)
- [x] Shipping row: icon, "Fast Shipping", "$5.99 FREE", no stepper (D-27)

### Summary

- [x] Guarantee badge
- [~] Financing pill "as low as $16.66/mo" (D-02)
- [~] Totals: pre-discount "$260.79", total "$209.87" (D-01)
- [x] Savings: "Congrats! You’re saving $50.92 on your security bundle!"
- [x] Checkout button: size, color, radius, type (Gilroy Bold fallback for TT Norms Pro)
- [x] "Save my system for later" link

### States

- [x] Next button hover
- [x] Checkout button hover
- [x] Focus-visible ring on buttons, chips, steppers and links (keyboard only)
- [x] "Saved ✓" after Save, for 2 seconds (D-09)
- [x] "Couldn’t save" when storage fails, for 2 seconds (D-30)
- [x] Checkout message "Checkout isn’t available in this demo." under Checkout, for 4 seconds (D-29)

## Accepted differences

These are not failures. Mark the matching items `[~]`.

| Decision                                                                            | What differs from the reference                                                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [D-01](decisions.md#d-01--wyze-cam-pan-v3-price-q1)                                 | Pan v3 uses the card price ($34.98 each). The Pan v3 review line shows $79.96 / $69.96 (design $57.98 / $47.98). Pre-discount total is $260.79 (design $238.81). Total is $209.87 (design $187.89). Savings stay $50.92.                                           |
| [D-02](decisions.md#d-02--financing-line-q2)                                        | Financing = one-time items ÷ 12: "as low as $16.66/mo" (design $19.19).                                                                                                                                                                                            |
| [D-24](decisions.md#d-24--accepted-per-card-differences-from-the-desktop-frame)     | One rule for every card: 205px text column (Cam v4 ~14.5px narrower), 63px chips, default chip style, square chip thumbnails, chips outside the text block, rows stretch, 13px image–text gap, 10px footer gap, "Learn More" inline (Doorbell content ~8px lower). |
| [D-25](decisions.md#d-25--card--button-look)                                        | Card "−" is muted at ≤ 1 and disabled at 0. A disabled card "+" (cap, locked) uses the same muted look; the design has no such state. The review stepper does not follow this rule.                                                                                |
| [D-28](decisions.md#d-28--review-thumbnail-presets-and-accepted-review-differences) | 8px between lines in every group (Cameras 12px in the design; the panel below Cameras moves up 4px). Lines centered in every group (camera line prices sit 4.5px lower).                                                                                           |
| [D-34](decisions.md#d-34--which-reference-value-wins-at-each-width-extends-d-31)    | Tablet: desktop step and review sizes (`page-2.html` 28px titles), "Review" label shown, 3 columns from 769 to 1195px, short rows stay partly empty. Phone: square review panel and open step, no page side padding.                                               |
| [D-36](decisions.md#d-36--stacked-card-and-phone-details-extends-d-24-d-26-d-34)    | Stacked card: padding 11px and gap 13px for all, media box full width × 152px, image 152×152 centered `contain`, desktop text sizes 16 / 12px, body 100%, footer gap 10px with wrap. Phone step icons scaled by 20/26.                                             |

## Tablet and phone

### 1195px and 1024px vs `docs/reference/page-2.html`

- [x] Review panel below the builder, full width
- [x] Stacked cards in 3 columns
- [x] Step 2: the one card sits in column 1
- [~] Step header and review sizes as desktop (D-34)
- [x] Collapsed steps show only the caret, no count

### 390px vs `docs/reference/page-3.html`

- [x] Visible heading "Let’s get started!" (D-33)
- [x] Row cards, one per row (D-32)
- [x] Collapsed steps show "N selected" with a down caret (D-04)
- [~] Open step and review panel are square, edge to edge (D-34)
- [x] Phone type sizes: step title 18px, step icon 20px, review intro and line names 12px, plan name 14px
- [x] Plan card at 320px: price below the stepper, right-aligned, nothing cut off

## No sideways scroll (SC-001)

Check with step 1 open and again with step 3 open. "No sideways scroll" means
`document.documentElement.scrollWidth <= window.innerWidth`. "Wraps OK" covers chips, long names and summary totals.

| Width                    | No sideways scroll | Nothing clipped | Wraps OK |
| ------------------------ | ------------------ | --------------- | -------- |
| 1440                     | [x]                | [x]             | [x]      |
| 1196                     | [x]                | [x]             | [x]      |
| 1196 + classic scrollbar | [x]                | [x]             | [x]      |
| 1195                     | [x]                | [x]             | [x]      |
| 1100                     | [x]                | [x]             | [x]      |
| 1024                     | [x]                | [x]             | [x]      |
| 900                      | [x]                | [x]             | [x]      |
| 769                      | [x]                | [x]             | [x]      |
| 768                      | [x]                | [x]             | [x]      |
| 390                      | [x]                | [x]             | [x]      |
| 360                      | [x]                | [x]             | [x]      |
| 320                      | [x]                | [x]             | [x]      |
