# Brief — Bundle Builder (EcomExperts Frontend Take-Home)

Test ID: **47863** · Received: 2026-12-03 · Due: 7 business days after receipt (aim for **2026-12-11**).
Submit: public GitHub repo link + Test ID through the form in the email.

## 1. Goal

Rebuild the Figma design as a working **React prototype** of a security-system bundle builder:
a multi-step builder on the left and a live review panel on the right.
Quality bar: production UI we are proud of.

## 2. Design sources

Figma file: `Frontend-Test-Figma`, page **Bundle Builder**.

| Frame                     | Node       | Size | Use                              |
| ------------------------- | ---------- | ---- | -------------------------------- |
| Two-column layout         | `68-9663`  | 1440 | **Desktop — must match exactly** |
| Wide layout, review below | `70-14135` | 1440 | Reference for tablet             |
| Phone, steps collapsed    | `74-19845` | 390  | Reference for mobile             |

Static HTML/CSS versions of the three frames live in `docs/reference/` (`index.html`, `page-2.html`, `page-3.html`).
They hold the exact sizes, colors, spacing and BEM class names to port into React.

## 3. Layout

- **Left — Builder.** A vertical accordion with 4 steps:
  1. Choose your cameras (open on load)
  2. Choose your plan
  3. Choose your sensors
  4. Add extra protection
- **Right — Review panel** "Your security system".

## 4. Requirements

### Builder

- **R1.** Each step header shows: "STEP X OF 4", an icon, the step title, and a state indicator on the right.
- **R2.** Open step: "N selected" + up-chevron. Collapsed step: down-chevron.
- **R3.** "N selected" = number of **distinct products** chosen in that step (not units).
- **R4.** Steps expand and collapse. Step 1 is open on load.
- **R5.** The open step ends with a "Next: …" button that opens the following step.

### Product card

- **R6.** A card can have: discount badge (optional), image, title, short description, "Learn More" link,
  color/variant selector (optional), quantity stepper, compare-at price (struck through) + active price.
- **R7.** Show only what the design shows for each product (some have no badge, some have no variants).
- **R8.** A card with quantity > 0 shows its **selected state** (highlighted border).

### Variant selector (most important behavior)

- **R9.** Products with variants show a row of color chips (small thumbnail + label).
- **R10.** **Each variant has its own quantity.** Black and White of one product are counted separately.
- **R11.** The card stepper is bound to the **active** variant. Selecting a chip makes it active; the stepper
  then shows and edits that variant's count. Example: add 2 Black, select White → stepper shows 0,
  the 2 Black stay.
- **R12.** The review panel shows **one line per variant** with count > 0. Switching the card to another
  variant does not remove the first one from the summary.
- **R13.** Chip highlight styling is not the focus; selection + quantity behavior is.
- **R14.** Products without variants (e.g. the doorbell) have no selector; the single stepper controls the product.

### Review panel

- **R15.** Lists selected items grouped under: Cameras, Sensors, Accessories, Plan.
- **R16.** Each line: thumbnail, name, its own quantity stepper, pricing.
- **R17.** Below the lines: shipping row, satisfaction-guarantee badge, financing line,
  total (pre-discount total struck through), savings callout, Checkout button, "Save my system for later" link.
- **R18.** Updates live as selections change; the total recalculates when quantities change.
- **R19.** Card steppers and review steppers stay **in sync** (changing one updates the other and the rest of the UI).
- **R20.** Checkout: a placeholder or a simple confirmation is enough.

### Persistence

- **R21.** "Save my system for later" saves the configuration on the client (localStorage).
- **R22.** After a reload or a later visit, the saved system is restored exactly.

### Data

- **R23.** Data-driven: render from a JSON source we define. No per-product hard-coded markup.
- **R24.** Seed state makes the first load look exactly like the design, including the pre-filled
  sensors, accessory and plan in the review panel.
- **R25.** Bonus (optional): serve the JSON from a small backend/API. A local JSON file is fine.

### Fidelity & responsiveness

- **R26.** Desktop matches Figma precisely: layout, spacing, typography, color, radii, and states
  (selected/unselected cards, active/inactive chips, disabled steppers).
- **R27.** Smaller screens are responsive and stay usable and coherent down to a phone.

## 5. Deliverable

- **D1.** Public GitHub repo with the React source.
- **D2.** The JSON data (and the backend, if the bonus is done).
- **D3.** README with clear run steps (install + start). Must build and run from a clean clone.
- **D4.** README notes on decisions, tradeoffs, and anything not finished.

## 6. Data shown in the design (seed state)

Prices in USD. Review-panel prices are line totals (quantity × unit price).

| Step / group  | Product                   | Variants           | Badge    | Compare-at | Price       | Seed qty   |
| ------------- | ------------------------- | ------------------ | -------- | ---------- | ----------- | ---------- |
| 1 Cameras     | Wyze Cam v4               | White, Grey, Black | Save 22% | 35.98      | 27.98       | White × 1  |
| 1 Cameras     | Wyze Cam Pan v3           | White, Black       | Save 12% | 39.98      | 34.98       | White × 2  |
| 1 Cameras     | Wyze Cam Floodlight v2    | White, Black       | Save 22% | 89.98      | 69.98       | 0          |
| 1 Cameras     | Wyze Duo Cam Doorbell     | —                  | —        | —          | 69.98       | 0          |
| 1 Cameras     | Wyze Battery Cam Pro      | White, Black       | —        | —          | 89.98       | 0          |
| 2 Plan        | Cam Unlimited             | —                  | —        | 12.99/mo   | 9.99/mo     | 1          |
| 3 Sensors     | Wyze Sense Motion Sensor  | —                  | —        | —          | 59.98 for 2 | 2          |
| 3 Sensors     | Wyze Sense Hub (Required) | —                  | —        | 29.92      | FREE        | 1 (locked) |
| 4 Accessories | Wyze MicroSD Card (256GB) | —                  | —        | —          | 41.96 for 2 | 2          |
| Shipping      | Fast Shipping             | —                  | —        | 5.99       | FREE        | —          |

Summary in the design: financing "as low as $19.19/mo", total **$187.89**, pre-discount **$238.81**,
savings **$50.92**.

## 7. Open questions

All resolved — see `docs/decisions.md` (Q1→D-01 … Q9→D-09).

- **Q1.** Wyze Cam Pan v3 price conflict: card = $34.98 each, review = $47.98 for 2.
  The design total ($187.89) only adds up with the review number.
- **Q2.** Financing "$19.19/mo" does not follow a clear formula from the total.
- **Q3.** Steps 2–4 have no expanded design. What shows when they open?
- **Q4.** The phone frame shows up-chevrons on some collapsed steps; the brief says collapsed = down-chevron.
- **Q5.** Card selected state: active variant qty > 0, or any variant qty > 0?
- **Q6.** Accordion: one step open at a time, or several?
- **Q7.** Last step's "Next" button: what does it do?
- **Q8.** Review line name for a variant (e.g. "Wyze Cam v4 — Black"?) and which thumbnail it uses.
- **Q9.** Does "Save my system for later" save once on click only, or also keep autosaving?
