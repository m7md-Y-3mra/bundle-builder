# Feature Specification: Builder (Phase 002)

**Feature Branch**: `003-builder`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "make a spec for 002 builder on /doc/phases.md" → Phase 002 · Builder
(`003-builder`): accordion, step header, product card (row + stacked layouts), variant chips, quantity
stepper, price, Next button. Requirements: R1–R14, R26. Decisions: D-03–D-07, D-23–D-26 (plus D-19, D-21
from Phase 001).

> **Scope note.** This phase builds the left column of the page — the 4-step builder — on top of the data and
> state from Phase 001. Its users are the shopper (who picks cameras, plan, sensors and accessories) and the
> reviewer (who compares the page with Figma frame `68-9663`). All quantities, counts and the selected state
> already come from Phase 001's state and derived values; this phase only shows them and sends the shopper's
> actions. Exact sizes, colors and states come from `docs/reference/index.html` (Constitution I), not from
> this spec. Decisions are referred to by ID instead of re-decided.

## Clarifications

### Session 2026-12-06

- Q: Per-product presentation differences (FR-015)? → A: Data for images and step icons, general rules for
  the rest. Products get a named `imageLayout` preset (`portrait` | `portrait-tall` | `square`; steps 2–4 =
  `square`), steps get `icon: { src, width, height }` centered in the 26px box (D-23). Chip width/padding,
  rounded chip thumbnails, Cam v4's wider text column and chip row position use one general rule; the
  accepted differences are listed with their real sizes in D-24 (Cam v4's text column ~14.5px, the rest
  ≤ 2px or no visible change).
- Q: Card "−" look (FR-023)? → A: Product cards only: muted at quantity ≤ 1, disabled at 0 (D-25). The review
  panel's stepper follows its own design (all "−" look the same; only locked lines disabled).
- Q: Stacked card layout (FR-017)? → A: Moves to Phase 005 (D-26). The card takes a `layout` option now with
  `row` as its only value.
- Assumptions (review column placeholder, focus after Next, hidden collapsed steps, steps 2–4 layout, "/mo"
  and "FREE", card disabled "+") confirmed. D-06 amended: Next moves focus to the opened step's header.
- Q: Image-to-text gap on selected cards (13px vs 19px)? → A: One 13px gap for all cards, so the text never
  moves when a card becomes selected; added to D-24's accepted differences.
- Q: What does the step header button contain? → A: The heading wraps the button (accordion pattern, so
  screen-reader users can jump between steps by heading). The button covers the icon + title + status row;
  its accessible name is the step title; "Step X of Y" and "N selected" are its description.
- Q: "Learn More" links? → A: Visible text stays "Learn More", followed by visually hidden text " about
  {product title}" inside the link (not a replacement label), so the accessible name starts with the visible
  label. A link whose URL is `#` does nothing when clicked; any other URL works as a normal link.
- Q: Scroll when a step is opened from its header? → A: Yes: after the collapse animation ends, the opened
  header scrolls into view only if it is outside the viewport; focus stays on the header. With reduced
  motion, scrolling is instant and the accordion does not animate.
- Q: Announce "N selected" changes? → A: No. Only the card quantity is announced; the count is read as part
  of the header's description.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - First load shows the design's builder (Priority: P1)

The shopper opens the page and sees the 4 steps. Step 1 "Choose your cameras" is open on a light blue
background with "STEP 1 OF 4", the cameras icon, the title, "2 selected" and an up-chevron. It shows the
5 camera cards exactly as the design: Wyze Cam v4 and Wyze Cam Pan v3 selected (highlighted border, White
chip pressed, quantities 1 and 2), Floodlight v2, Duo Cam Doorbell and Battery Cam Pro not selected
(quantity 0, decrease disabled, no chip pressed), then the "Next: Choose your plan" button. Steps 2–4 are
collapsed, each with its label, icon, title and a down-chevron.

**Why this priority**: R26 / Constitution I — the desktop must match the Figma exactly, and this is the first
thing the reviewer compares. Every other story happens on this screen.

**Independent Test**: Load the app with no saved data at 1440px and compare the builder with
`docs/reference/index.html` (frame `68-9663`) side by side; check texts, counts, states and the open step
with UI tests.

**Acceptance Scenarios**:

1. **Given** no saved data, **When** the page loads, **Then** step 1 is open and steps 2–4 are collapsed (R4).
2. **Given** the open step 1, **Then** its header shows "STEP 1 OF 4", the cameras icon, "Choose your
   cameras", "2 selected" and an up-chevron (R1, R2, R3).
3. **Given** a collapsed step, **Then** its header shows "STEP N OF 4", its icon, its title and a
   down-chevron, and no count at desktop width (R2, D-04).
4. **Given** step 1, **Then** each card shows only the fields the data gives it: badge (Cam v4, Pan v3,
   Floodlight v2), image, title, description with "Learn More", color chips (all but the Doorbell),
   stepper, compare-at price struck through (when there is one) and price (R6, R7, R14).
5. **Given** the seed, **Then** Cam v4 and Pan v3 have the highlighted border and their White chip pressed;
   Floodlight v2 and Battery Cam Pro have no chip pressed (D-19); Floodlight v2, Doorbell and Battery Cam
   Pro have no border and their decrease button is disabled (R8, D-05).
6. **Given** the page at 1440px, **When** compared with frame `68-9663`, **Then** layout, spacing,
   typography, colors, radii and all states match (R26).

---

### User Story 2 - Pick a color and quantity per variant (Priority: P1)

The shopper presses "+" twice on Wyze Cam v4 with Black active, then presses the White chip. White becomes
pressed, the stepper shows White's quantity, the 2 Black stay in the bundle, and the card keeps its border.
Products without colors (the Doorbell) have no chips; their stepper controls the product directly.

**Why this priority**: The brief calls the variant selector "the most important behavior" (R9–R12). The
state rules exist since Phase 001; this story proves the UI uses them correctly.

**Independent Test**: UI test on one card: change quantity, switch chip, read the stepper and the card state.

**Acceptance Scenarios**:

1. **Given** Cam v4 with Black active at 2 and White at 0, **When** the shopper presses the White chip,
   **Then** White's chip is pressed, Black's is not, the stepper shows 0, and the card is still selected
   (R11, D-05).
2. **Given** that state, **When** the shopper presses the Black chip again, **Then** the stepper shows 2
   (R10, R11).
3. **Given** any card, **When** a chip is pressed, **Then** no quantity changes and the step's "N selected"
   does not change (R11, R12).
4. **Given** Floodlight v2 with no chip pressed (seed), **When** the shopper presses "+", **Then** the first
   chip (White) becomes pressed, the stepper shows 1, the card gets its border and step 1 shows
   "3 selected" (D-19).
5. **Given** the Duo Cam Doorbell, **Then** it has no chips; "+" and "−" change its single quantity (R14).
6. **Given** a card whose total across variants drops to 0, **Then** its border disappears and the step
   count goes down by one (R3, R8).

---

### User Story 3 - Move through the steps (Priority: P1)

The shopper opens and closes steps by clicking their headers, and uses each step's "Next" button to move
on. Only one step is open at a time. Step 4's button takes the shopper to the review panel.

**Why this priority**: R4/R5 — the accordion is the page's structure; without it steps 2–4 are unreachable.

**Independent Test**: UI test that clicks headers and Next buttons and checks which step is open and where
focus is.

**Acceptance Scenarios**:

1. **Given** step 1 open, **When** the shopper clicks step 3's header, **Then** step 3 opens and step 1
   closes (D-06). If step 3's header ends up outside the viewport after step 1 collapses, the page scrolls
   it into view; focus stays on it.
2. **Given** step 3 open, **When** the shopper clicks step 3's header, **Then** it closes and all steps are
   collapsed (D-06).
3. **Given** step 1 open, **When** the shopper clicks "Next: Choose your plan", **Then** step 1 closes,
   step 2 opens, the page scrolls to step 2's header and keyboard focus moves to that header (R5, D-06).
4. **Given** step 4 open, **When** the shopper clicks "Next: Review your system", **Then** step 4 closes,
   the page scrolls to the review panel and focus moves to its heading (D-07).
5. **Given** any step, **When** it opens or closes, **Then** the change is animated, and the animation is
   skipped and every scroll is instant when the shopper's system asks for reduced motion.
6. **Given** a collapsed step, **Then** none of its cards, chips, steppers or Next button can be reached
   with Tab or by assistive technology.

---

### User Story 4 - Steps 2–4 show their products with the same card (Priority: P2)

Opening step 2 shows the Cam Unlimited plan; step 3 shows the Motion Sensor and the Sense Hub; step 4 shows
the MicroSD Card. They use the same card as step 1, showing only the fields their data has (D-03). The hub
is required and cannot be changed; the plan can be 0 or 1.

**Why this priority**: D-03 — these steps have no Figma design but must work, and their quantities feed the
review panel in Phase 003. Lower than P1 because their look has no design to match.

**Independent Test**: Open each step and check its cards, prices and stepper states.

**Acceptance Scenarios**:

1. **Given** step 2 open, **Then** the Cam Unlimited card shows its image, title, a stepper at 1 and
   "$12.99/mo" struck through with "$9.99/mo"; its "+" is disabled (cap 1, D-03, D-21).
2. **Given** step 3 open, **Then** the Sense Hub card shows quantity 1, "$29.92" struck through with "FREE",
   and both stepper buttons disabled (locked, D-03).
3. **Given** step 3 open, **Then** the Motion Sensor card shows quantity 2 and its unit price $29.99; the
   step shows "2 selected".
4. **Given** the plan at 1, **When** the shopper presses "−", **Then** it shows 0, the card loses its border,
   "+" becomes enabled, and step 2 shows "0 selected".
5. **Given** any card at the line cap (10, D-21), **Then** its "+" is disabled.

---

### User Story 5 - Use the builder with a keyboard and a screen reader (Priority: P2)

A keyboard user can reach every step header, chip, stepper button, "Learn More" link and Next button with
Tab, and operate each with Enter or Space. A screen-reader user hears what each control does and its state.

**Why this priority**: phases.md "Done when" #3 and Constitution V.

**Independent Test**: Tab through the page with step 1 open; check accessible names, pressed / expanded /
disabled states with UI tests.

**Acceptance Scenarios**:

1. **Given** step 1 open, **When** the shopper presses Tab repeatedly, **Then** focus reaches every step
   header, every chip, every enabled stepper button and the Next button, in visual order, with a visible
   focus indicator.
2. **Given** a focused header, chip or stepper button, **When** Enter or Space is pressed, **Then** it does
   the same as a click.
3. **Given** a step header, **Then** it is announced as a button named by the step title, inside a heading,
   with its expanded state and the description "Step X of 4" (plus "N selected" when open); its panel is a
   region named by the step title. Changes of "N selected" are not announced on their own.
4. **Given** a chip, **Then** it is announced with its label and pressed state, inside a group named
   "{product} color".
5. **Given** a stepper, **Then** its buttons are named after what they change (see FR-021), a disabled
   button is really disabled, and a change of the shown quantity is announced.
6. **Given** a "Learn More" link, **Then** its accessible name is "Learn More about {product title}" while
   its visible text is "Learn More"; with the URL `#`, activating it does not move the page.

---

### Edge Cases

- **All steps collapsed**: allowed (D-06); the page shows 4 collapsed headers.
- **"0 selected"** on an open step whose products are all at 0 (e.g. step 2 after removing the plan) — the
  count is still shown (R2).
- **Chip pressed twice**: pressing the already active chip changes nothing.
- **Card with no active chip and "−"**: disabled, because the shown quantity is 0 (D-19).
- **Locked card** (Sense Hub): both buttons disabled; quantity always 1 (D-03).
- **Plan at 1 / any line at the cap**: "+" disabled (D-21); "−" still works.
- **Two variants > 0**: one card, one border, counted once in "N selected" (R3, D-05).
- **Odd number of cards in a step**: the last card sits alone at the design's single-card width (step 1's
  Battery Cam Pro); steps with 1 or 3 cards follow the same rule (Assumption).
- **Product without description or "Learn More" URL** (steps 2–4): those parts are simply absent (D-03).
- **Monthly product**: prices read "$X.XX/mo"; a $0 price reads "FREE" (as in the review panel design).
- **Fast clicking** on "+" or "Next" while a step animates: every click counts; the open step is always the
  last one asked for.
- **Next on step 4 before the review panel exists** (this phase): the review column holds its heading, so
  scroll and focus still have a target (Assumption).

## Requirements *(mandatory)*

### Functional Requirements

**Page and accordion**

- **FR-001**: The page MUST render the two-column desktop layout of frame `68-9663`: the builder on the left
  and the review column on the right with its "Your security system" heading. The review panel's content is
  Phase 003; this phase only reserves the column so widths match the design.
- **FR-002**: The builder MUST render one step per catalog step, in catalog order. "STEP X OF Y" MUST take Y
  from the number of steps in the catalog, not a fixed number.
- **FR-003**: Exactly zero or one step MUST be open at a time. Step 1 MUST be open on load. Opening a step
  MUST close the others; clicking the open step's header MUST close it (D-06). The open step MUST NOT be
  saved (D-09).
- **FR-004**: Each step header MUST show the step label, icon, title and, on the right: when open, "N
  selected" + up-chevron; when collapsed, a down-chevron only (R1, R2, D-04). N MUST come from the
  Phase 001 step count (distinct products with total > 0, R3).
- **FR-005**: An open step MUST show its products' cards in catalog order, then its Next button with the
  step's `nextLabel` (R5, D-07).
- **FR-006**: "Next" on a step that is not the last MUST close it, open the following step, scroll to that
  step's header and move focus to it (R5, D-06 amended).
- **FR-006a**: Opening a step by clicking its header MUST, once the other step has finished collapsing,
  scroll that header into view only if it is outside the viewport; focus MUST stay on the header.
- **FR-007**: "Next" on the last step MUST close it, scroll to the review column and move focus to its
  heading (D-07).
- **FR-008**: Opening and closing MUST be animated with CSS only (D-06). When the user prefers reduced motion,
  the accordion MUST NOT animate and every scroll (FR-006, FR-006a, FR-007) MUST be instant.
- **FR-009**: Content of a collapsed step MUST NOT be reachable by keyboard or exposed to assistive
  technology.
- **FR-010**: Each step header MUST be a native button wrapped in the step's heading (accordion pattern),
  covering the icon, title and status row, with `aria-expanded` and `aria-controls` pointing to its panel.
  Its accessible name MUST be the step title; "Step X of Y" and, when open, "N selected" MUST be its
  description. The panel MUST have `role="region"` and be named by the step title (Constitution V).
- **FR-010a**: Changes of "N selected" MUST NOT be announced on their own; only the card quantity is
  announced (FR-024).

**Product card**

- **FR-011**: Every product in every step MUST use the same card, built only from the product's data. No
  product-specific markup, names, prices or id checks in components (R23, Constitution II).
- **FR-012**: A card MUST show, when present in the data: badge, image (with its alt text), title,
  description, "Learn More" link to the product's URL, color chips, stepper, compare-at price struck through,
  and price. Absent fields MUST leave no empty space or placeholder (R6, R7, D-03).
- **FR-012a**: The "Learn More" link's visible text MUST be "Learn More", followed inside the link by
  visually hidden text "about {product title}" (the separating space sits before the hidden text, inside the
  link), so its accessible name is "Learn More about {product title}" and starts with the visible label. When
  the URL is `#` the link MUST do nothing on click; any other URL MUST work as a normal link, with no code
  change.
- **FR-013**: The card price MUST be the unit price (the review panel shows line totals). A monthly product
  MUST add "/mo" to both prices; a price of 0 MUST read "FREE".
- **FR-014**: A card MUST show its selected state (highlighted border that does not move content) when its
  product's total quantity across variants is > 0 (R8, D-05).
- **FR-015**: The card image box MUST follow the product's `imageLayout` preset (`portrait`,
  `portrait-tall`, `square`), each reproducing the reference's exact box and crop; step icons MUST use the
  size given in the step's data, centered in the icon box (D-23). Every other per-card difference in the
  frame (text column width, chip width / padding / background, chip thumbnail corners, chip row position,
  row alignment, gap between image and text) MUST use one general rule for all cards, as listed in D-24. The
  image-to-text gap MUST be 13px on every card, selected or not, so content never moves on selection.
- **FR-016**: Step cards MUST be laid out in rows of two; an odd last card MUST sit alone at the design's
  single-card width (frame `68-9663`, Battery Cam Pro).
- **FR-017**: The card MUST render the row layout (image beside text, desktop) and take a layout option whose
  only value in this phase is `row`, so Phase 005 can add the stacked layout (tablet frame `page-2.html`)
  without changing how the card is used (D-26).

**Variant chips**

- **FR-018**: A product with variants MUST show one chip per variant, in catalog order, each with its
  thumbnail and label; a product without variants MUST show none (R9, R14).
- **FR-019**: Pressing a chip MUST make that variant active and change nothing else (R11, R12). The active
  chip MUST show the pressed style and `aria-pressed="true"`; with no active variant (D-19) no chip is
  pressed.

**Quantity stepper**

- **FR-020**: The card stepper MUST show and change the active variant's quantity (or the single line's, for
  products without variants); with no active variant it shows 0 and "+" adds the first variant (R11, D-19).
- **FR-021**: Stepper buttons MUST be native buttons with these accessible names:
  "Increase {title} {variant} quantity" / "Decrease {title} {variant} quantity" when a variant is active;
  "Add {title}, {first variant}" for "+" when none is active (D-19); "Increase {title} quantity" /
  "Decrease {title} quantity" for products without variants.
- **FR-022**: A stepper button MUST be disabled (the `disabled` attribute, not only a style) when its action
  is not possible: "−" at 0, "+" at the line cap, both when locked (D-03, D-21).
- **FR-023**: On a product card, "−" MUST look muted when the shown quantity is ≤ 1 (still enabled at 1)
  and be disabled at 0, as in the desktop frame (D-25). A disabled "+" on a card (no card design) MUST use
  the same muted look. This rule MUST NOT apply to the review look of the stepper.
- **FR-024**: The shown quantity MUST be announced politely when it changes.
- **FR-025**: The stepper MUST be one shared component with a card look and a review look, so Phase 003 can
  reuse it (docs/structure.md). This phase builds and tests the card look; the review look follows the review
  panel's own design (all "−" alike, only locked lines disabled; D-25) and is finished in Phase 003.

**Price**

- **FR-026**: The price MUST be one shared component that shows the compare-at price struck through (when
  there is one) above the price, formatted by the single money formatter (D-16), with a layout that Phase 003
  can reuse.

**Data and state**

- **FR-027**: All quantities, counts, selected states and enabled/disabled states MUST be read from the
  Phase 001 derived values; the builder MUST NOT store or compute its own copy (Constitution III).
- **FR-028**: Components MUST read the catalog, the state and the dispatch function through their hooks
  (D-22); no passing the whole state down as props.

### Key Entities

- **Step**: label ("STEP X OF Y"), icon, title, "Next" label, its products; open or collapsed (UI only,
  never saved).
- **Product card**: one product's view: badge, image, title, description, Learn More, chips, stepper, price,
  selected state.
- **Variant chip**: one variant's thumbnail + label, pressed or not.
- **Quantity stepper**: shown quantity, decrease / increase buttons with their enabled state and names.
- **Price**: compare-at (optional) and price, with "/mo" for monthly products and "FREE" for 0.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Desktop builder matches frame `68-9663` side by side (cards, chips, steppers, badges, step
  headers). *(phases.md "Done when" #1.)* Checked by hand at 1440px against `docs/reference/index.html`;
  the only differences are those listed in D-24 (Cam v4's text column is a named item of the check).
- **SC-002**: UI tests: R4/R5 accordion + Next, R8 selected border, R11 chip switch updates stepper.
  *(phases.md "Done when" #2.)* At least: "R4: step 1 is open on load and opening a step closes the
  others", "R5: Next opens the following step and focuses its header", "R5: Next on the last step focuses
  the review heading", "R8: a card with quantity > 0 shows the selected border", "R11: switching chip shows
  the new variant's quantity and keeps the other", "R3: N selected counts products, not units".
- **SC-003**: Keyboard: Tab reaches every header, chip and stepper; Enter/Space work. *(phases.md "Done
  when" #3.)* Plus: no control inside a collapsed step is reachable by Tab.
- **SC-004**: A shopper can add a second color of a camera (pick chip, press "+") in 2 actions, and both
  colors stay in the bundle.
- **SC-005**: No product name, price, badge or id appears in component code; changing them in the catalog
  changes the builder with no code change (R23).
- **SC-006**: `npm run lint && npm run typecheck && npm test && npm run build` pass.

## Assumptions

- **Review column placeholder**: this phase renders the review column with only its heading, so the
  desktop widths match and step 4's Next has a focus target. Phase 003 fills it.
- **Focus after Next** moves to the opened step's header (same pattern as D-07). D-06 gets a one-line
  amendment.
- **Steps 2–4 layout** follows step 1's rules (rows of two, odd last card alone); there is no design for them
  (D-03).
- **Title accent** (purple "Unlimited") appears only in the review panel (Phase 003); the card shows the
  plain title.
- **Collapsed-step counts on phones** (D-04), the stacked card layout (D-26) and all tablet/phone layouts
  are Phase 005.
- **Card disabled "+"**: no card design exists for it; it reuses the card's disabled "−" look.
- **"Learn More"** links to the product's URL from the data (`#` in the current catalog); it is shown only
  when the product has one (behavior: FR-012a).
- **Reduced motion**: no accordion animation and instant scrolling (FR-008); it does not change any design
  state.
- **Out of scope**: review panel content and summary (Phase 003); Save, restore on load, Checkout
  (Phase 004); tablet/phone fidelity (Phase 005); API (Phase 006).
- **Dependencies**: Phase 001 (catalog, state, derived values, providers) is merged. No new dependency is
  needed (react, clsx and the test tools are already allowed).
- **Catalog shape change** (D-23): products gain a required `imageLayout`, and `step.icon` becomes
  `{ src, width, height }`. The Phase 001 schema tests that read `step.icon` change because the data shape
  changed (requirement change, to be stated in the PR per AGENTS.md).
