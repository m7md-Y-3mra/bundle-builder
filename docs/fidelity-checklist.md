# Fidelity checklist

Date: 2026-12-08. Spec: `specs/006-responsive-polish/spec.md` FR-016 – FR-018, SC-001.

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

- [ ] Page background and outer padding
- [ ] Builder column width (768px) and review column width (399px)
- [ ] Gap between builder and review columns (29px)
- [ ] Vertical gap between steps
- [ ] Page heading visually hidden (D-33)

### Step headers

- [ ] Open step: "Step 1 of 4" label
- [ ] Open step: step icon size and position (D-23)
- [ ] Open step: title "Choose your cameras"
- [ ] Open step: "2 selected" count
- [ ] Open step: up caret
- [ ] Collapsed step: label ("Step 2 of 4" … "Step 4 of 4")
- [ ] Collapsed step: icon (D-23)
- [ ] Collapsed step: title
- [ ] Collapsed step: down caret

### Row cards

- [ ] Unselected card: no border, white background, radius 10px
- [ ] Selected card: 2px purple inside border, content does not move
- [ ] Badge ("Save 22%", "Save 12%"): position, color, size
- [ ] Image presets: Cam v4 / Pan v3 101×137, Floodlight v2 100×151, Doorbell / Battery Cam Pro 101×101 (D-23)
- [ ] Text column 205px on every card (D-24)
- [ ] Title type: size, weight, line-height, color
- [ ] Description type: size, weight, line-height, color
- [ ] "Learn More" link: color, underline, inline after the description (D-24)
- [ ] Cards in a row share the same height (D-24)

### Chips

- [ ] Active chip
- [ ] Inactive chip
- [ ] Chip width 63px, height 26px, gap between chips (D-24)
- [ ] Thumbnail sizes: default 22×22, Cam v4 White 28×28, Grey 28×27, Black 23×22, Floodlight v2 White 24×25 (D-23)

### Card steppers

- [ ] Muted "−" at quantity 1 (Cam v4)
- [ ] Active "−" at quantity 2 (Pan v3)
- [ ] Disabled "−" at quantity 0 (D-25)
- [ ] Quantity number: size and position
- [ ] "+" button
- [ ] Locked Sense Hub: stepper disabled, quantity 1 (D-03)
- [ ] Price: compare-at above price, right-aligned

### Next button

- [ ] "Next: Choose your plan": size, color, radius, type, position

### Review panel

- [ ] "Review" label
- [ ] Title "Your security system"
- [ ] Intro text
- [ ] Group titles (Cameras, Sensors, Accessories, Plan)
- [ ] Product lines: name, stepper, compare-at and price (D-01: Pan v3 line differs)
- [ ] Line spacing in groups: 8px, lines centered (D-28)
- [ ] Thumbnail presets: Cam v4 / MicroSD fill, Pan v3 cover, Motion Sensor inset 12%, Hub inset 8.33% in 41×40 (D-28)
- [ ] Locked Hub line: disabled stepper, "$29.92 FREE"
- [ ] Plan row: icon, "Cam Unlimited" with accent, "$12.99/mo $9.99/mo", no stepper (D-27)
- [ ] Shipping row: icon, "Fast Shipping", "$5.99 FREE", no stepper (D-27)

### Summary

- [ ] Guarantee badge
- [ ] Financing pill "as low as $16.66/mo" (D-02)
- [ ] Totals: pre-discount "$260.79", total "$209.87" (D-01)
- [ ] Savings: "Congrats! You’re saving $50.92 on your security bundle!"
- [ ] Checkout button: size, color, radius, type (Gilroy Bold fallback for TT Norms Pro)
- [ ] "Save my system for later" link

### States

- [ ] Next button hover
- [ ] Checkout button hover
- [ ] Focus-visible ring on buttons, chips, steppers and links (keyboard only)
- [ ] "Saved ✓" after Save, for 2 seconds (D-09)
- [ ] "Couldn’t save" when storage fails, for 2 seconds (D-30)
- [ ] Checkout message "Checkout isn’t available in this demo." under Checkout, for 4 seconds (D-29)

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

- [ ] Review panel below the builder, full width
- [ ] Stacked cards in 3 columns
- [ ] Step 2: the one card sits in column 1
- [ ] Step header and review sizes as desktop (D-34)
- [ ] Collapsed steps show only the caret, no count

### 390px vs `docs/reference/page-3.html`

- [ ] Visible heading "Let’s get started!" (D-33)
- [ ] Row cards, one per row (D-32)
- [ ] Collapsed steps show "N selected" with a down caret (D-04)
- [ ] Open step and review panel are square, edge to edge (D-34)
- [ ] Phone type sizes: step title 18px, step icon 20px, review intro and line names 12px, plan name 14px
- [ ] Plan card at 320px: price below the stepper, right-aligned, nothing cut off

## No sideways scroll (SC-001)

Check with step 1 open and again with step 3 open. "No sideways scroll" means
`document.documentElement.scrollWidth <= window.innerWidth`. "Wraps OK" covers chips, long names and summary totals.

| Width                    | No sideways scroll | Nothing clipped | Wraps OK |
| ------------------------ | ------------------ | --------------- | -------- |
| 1440                     | [ ]                | [ ]             | [ ]      |
| 1196                     | [ ]                | [ ]             | [ ]      |
| 1196 + classic scrollbar | [ ]                | [ ]             | [ ]      |
| 1195                     | [ ]                | [ ]             | [ ]      |
| 1100                     | [ ]                | [ ]             | [ ]      |
| 1024                     | [ ]                | [ ]             | [ ]      |
| 900                      | [ ]                | [ ]             | [ ]      |
| 769                      | [ ]                | [ ]             | [ ]      |
| 768                      | [ ]                | [ ]             | [ ]      |
| 390                      | [ ]                | [ ]             | [ ]      |
| 360                      | [ ]                | [ ]             | [ ]      |
| 320                      | [ ]                | [ ]             | [ ]      |
