# Feature Specification: Review Panel (Phase 003)

**Feature Branch**: `004-review-panel`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "make a spec for 003 review panel for docs/phases.md" → Phase 003 · Review panel
(`004-review-panel`): review groups and lines (D-08 naming + image), synced steppers, summary (shipping,
badge, financing, totals, savings, Checkout, Save link — Save does nothing yet). Requirements: R15–R20,
R26. Decisions: D-02, D-08, D-16 (plus D-01, D-21, D-25 from earlier phases).

> **Scope note.** This phase fills the right column of the page — "Your security system" — on top of the
> data and state from Phase 001 and the builder from Phase 002. Its users are the shopper (who checks what is
> in the bundle, changes quantities and sees the price) and the reviewer (who compares the page with Figma
> frame `68-9663`). Review lines, names, images, line prices, totals, savings and financing already come from
> Phase 001's derived values; this phase only shows them and sends the shopper's actions. Exact sizes, colors
> and states come from `docs/reference/index.html` (Constitution I), not from this spec. Decisions are
> referred to by ID instead of re-decided.

## Clarifications

### Session 2026-12-07

- Q: Does the Plan line get a stepper (design shows none, R16 says every line has one)? → A: No. R16 applies
  to product lines; the plan and Fast Shipping rows are not product lines in the design (icon instead of
  thumbnail, no stepper). The plan is changed from its card in step 2; at 0 the Plan group is hidden. A
  review stepper would have a "+" that is never usable (shown only at 1, cap 1) (D-27).
- Q: Per-line thumbnail crops and Cameras group spacing? → A: Thumbnail crop is a required named preset in
  product data, `thumbLayout`: `fill` | `cover` | `inset-12` | `inset-8` (`inset-8` includes the Hub's
  41×40 box), same reasoning as D-23. Group spacing is one general rule: 8px gap, lines centered vertically;
  the Cameras 12px gap / top alignment is an accepted difference (D-28).
- Q: Where does focus go when a review line disappears under the keyboard (last unit removed with "−")? →
  A: To the "−" of the next product line in panel order (the line that takes its place); if none, the "−"
  of the previous product line; locked lines are skipped; if no enabled review stepper is left, the panel
  heading.
- Q: Does any review-panel action change a card's active variant? → A: No. Review "+" and "−" change only
  their own line's quantity; the card keeps its active chip, even when that variant's line drops to 0 (the
  card then shows 0, D-19: an active variant never returns to none).
- Q: Does the review panel stay in view (sticky) while the builder scrolls on desktop? → A: No. It scrolls
  with the page, as in the reference; the panel can be taller than the viewport, and a sticky panel would
  hide Checkout and the Save link.
- Q: Do review lines animate when they appear or disappear? → A: No. Lines and groups appear and disappear
  instantly; the design shows no transition.
- Q: Review thumbnail alt text: descriptive or decorative? → A: Descriptive, from the data (variant image
  alt, else product image alt), as in the reference; the plan and shipping icons stay decorative (`alt=""`).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - First load shows the design's review panel (Priority: P1)

The shopper opens the page and sees, on the right, the "REVIEW" label, "Your security system" and its intro
text, then the bundle grouped under Cameras, Sensors, Accessories and Plan, then the Fast Shipping row, and
below them the summary: the satisfaction-guarantee badge, the financing pill, the pre-discount total struck
through next to the total, the savings callout, the Checkout button and the "Save my system for later" link.

**Why this priority**: R15, R17, R24, R26 / Constitution I — the reviewer compares this column with the
Figma, and every other story happens in it.

**Independent Test**: Load the app with no saved data at 1440px and compare the review column with
`docs/reference/index.html` (frame `68-9663`) side by side; check texts, numbers and states with UI tests.

**Acceptance Scenarios**:

1. **Given** no saved data, **When** the page loads, **Then** the panel shows the groups Cameras, Sensors,
   Accessories, Plan in that order, then a Shipping row (R15).
2. **Given** the seed, **Then** Cameras lists "Wyze Cam v4" (1, $35.98 struck, $27.98) and "Wyze Cam Pan v3"
   (2, $79.96 struck, $69.96 — D-01); Sensors lists "Wyze Sense Motion Sensor" (2, $59.98, nothing struck)
   and "Wyze Sense Hub (Required)" (1, $29.92 struck, "FREE", both stepper buttons disabled); Accessories
   lists "Wyze MicroSD Card (256GB)" (2, $41.96); Plan shows the plan icon and "Cam Unlimited" with
   "Unlimited" in the accent color, "$12.99/mo" struck, "$9.99/mo", and no stepper (R16, D-08, D-27).
3. **Given** the seed, **Then** the Shipping row shows the delivery icon, "Fast Shipping", "$5.99" struck
   and "FREE".
4. **Given** the seed, **Then** the summary shows "as low as $16.66/mo" (D-02), "$260.79" struck through,
   "$209.87" (D-01, D-16), "Congrats! You’re saving $50.92 on your security bundle!", the badge, the
   Checkout button and the "Save my system for later" link (R17).
5. **Given** the page at 1440px, **When** compared with frame `68-9663`, **Then** layout, spacing,
   typography, colors, radii and states match, except the numbers documented in D-01 and D-02 and the
   Cameras group spacing accepted in D-28 (R26).
6. **Given** the seed, **Then** each line's thumbnail uses its product's crop preset: Cam v4 and MicroSD
   fill the box, Pan v3 covers it, Motion Sensor is inset 12%, the Hub sits in a 40px-tall box inset 8.33%
   (D-28).

---

### User Story 2 - Change quantities from either side and stay in sync (Priority: P1)

The shopper presses "+" on a review line and sees the line's quantity, its price, the matching product card
in the builder, the step's "N selected" and every total change at once. Changing a quantity on a card does
the same in the review panel.

**Why this priority**: R18, R19 — the brief asks for a live panel whose steppers stay in sync with the
cards. This is phases.md "Done when" #2.

**Independent Test**: UI test with the whole page: change a quantity on a card, read the review line and
totals; change it on the review line, read the card.

**Acceptance Scenarios**:

1. **Given** the seed, **When** the shopper presses "+" on the Wyze Cam v4 card, **Then** the "Wyze Cam v4"
   review line shows 2 and $55.96 (struck $71.96), and the total becomes $237.85 (R18, R19).
2. **Given** the seed, **When** the shopper presses "+" on the "Wyze Cam v4" review line, **Then** the Cam
   v4 card stepper shows 2 (with White active) and the totals change the same way (R19).
3. **Given** a review line at quantity 1, **When** the shopper presses its "−", **Then** the line disappears,
   the matching card shows 0 (or loses its selected border when no other variant has units) and the step's
   "N selected" and totals update (R3, R8, R12, R18).
4. **Given** a camera that has 0 units (e.g. Floodlight v2), **When** the shopper adds it on its card,
   **Then** a new line appears in Cameras in catalog order and the totals update.
5. **Given** a review line at the line cap (10, D-21), **Then** its "+" is disabled; "−" still works.
6. **Given** the Hub line, **Then** both its buttons are disabled and its quantity stays 1 (D-03).
7. **Given** any change, **Then** the financing pill always equals the one-time items total ÷ 12, rounded to
   the cent (D-02), and savings always equal pre-discount total − total (D-16).

---

### User Story 3 - Two colors of one camera show as two lines (Priority: P1)

The shopper has 1 White Wyze Cam v4, selects Black on the card and presses "+". The review panel now shows
two lines, "Wyze Cam v4 (White)" and "Wyze Cam v4 (Black)", each with its own quantity, price and stepper.
When one of them drops to 0, the other goes back to the plain name "Wyze Cam v4".

**Why this priority**: R10–R12 — the brief's most important behavior must be visible in the summary. This
is phases.md "Done when" #3.

**Independent Test**: UI test: add a second variant on a card, read the review lines and their names;
change one line's stepper and read the card.

**Acceptance Scenarios**:

1. **Given** Cam v4 White × 1, **When** the shopper selects Black and presses "+", **Then** the panel shows
   "Wyze Cam v4 (White)" × 1 and "Wyze Cam v4 (Black)" × 1, in catalog variant order (R12, D-08).
2. **Given** those two lines, **When** the shopper selects White on the card, **Then** both lines stay
   (R12).
3. **Given** those two lines, **When** the shopper presses "+" on the "(Black)" review line, **Then** the
   Black line shows 2; the card stepper shows 2 only when Black is the card's active variant, otherwise it
   keeps showing White's 1 (R11, R19).
4. **Given** those two lines, **When** the shopper lowers "(White)" to 0 from the panel, **Then** only one
   line is left and it is named "Wyze Cam v4" (D-08); the card keeps its selected border.
5. **Given** any line, **Then** its thumbnail is its variant's image, or the product image when the variant
   has none (D-08).

---

### User Story 4 - Use the review panel with a keyboard and a screen reader (Priority: P2)

A keyboard user can Tab through every enabled review stepper button, then Checkout and the Save link, and
operate each with Enter or Space. A screen-reader user hears the groups, each line's name and quantity, and
what each button changes.

**Why this priority**: Constitution V. Lower than P1 because the content and sync stories must exist first.

**Independent Test**: Tab through the panel; check accessible names, disabled states and announcements with
UI tests.

**Acceptance Scenarios**:

1. **Given** the panel, **When** the shopper presses Tab repeatedly, **Then** focus reaches every enabled
   review stepper button, Checkout and "Save my system for later", in visual order, with a visible focus
   indicator; disabled buttons (Hub, "+" at the cap) are skipped.
2. **Given** a review stepper button, **Then** it is named like the card's (FR-011): e.g. "Increase Wyze Cam
   v4 White quantity", "Decrease Wyze Sense Motion Sensor quantity".
3. **Given** a group, **Then** it is announced as a section with its title as a heading; its lines are a
   list.
4. **Given** a quantity change on a review line, **Then** the new quantity is announced politely.
5. **Given** a review line removed by its "−", **Then** keyboard focus is not lost: it moves to the "−" of
   the next product line, else of the previous one, else to the panel heading (FR-014).

---

### Edge Cases

- **Group with no lines** (e.g. Accessories after lowering the MicroSD Card to 0, or Plan after removing the
  plan on its card): the whole group, title included, is hidden (R15).
- **Sensors group** never empties with the current catalog: the Hub is locked at 1 (D-03).
- **Plan at 0**: the Plan group is hidden; the plan can be added again only from its card in step 2
  (FR-006, D-27).
- **Product without compare-at** (Motion Sensor, MicroSD Card): the line shows only its price, nothing
  struck (R16).
- **Price 0**: reads "FREE" (Hub, shipping); monthly prices end in "/mo" (plan).
- **Variant without its own image** (every variant in the current catalog): the line uses the product image
  and the product's alt text (D-08).
- **Two lines of one product**: names get "(Color)"; one line again → plain name (D-08).
- **Savings ≤ 0** (only possible with a different catalog): the savings callout and the struck pre-discount
  total are hidden; the total is still shown (Assumption).
- **Financing with no one-time items** (only possible with a different catalog): the pill shows "as low as
  $0.00/mo" (D-02 formula, no special case).
- **Long product names**: wrap inside the name column; stepper and price keep their size.
- **Line removed while focused** (last unit via "−"): focus moves to the next product line's "−", else the
  previous one's, skipping locked lines; else the panel heading (FR-014).
- **Active variant's line removed from the panel**: the card keeps that chip pressed and shows 0; the card
  stays selected only if another variant has units (FR-013, D-05, D-19).
- **Panel taller than the viewport**: the panel scrolls with the page; nothing is sticky (FR-001a).
- **Fast clicking** on a review "+" or "−": every click counts; the line, card and totals always show the
  latest quantity.
- **Checkout or Save clicked** in this phase: nothing happens; no error, no navigation (Phase 004 adds the
  behavior).

## Requirements *(mandatory)*

### Functional Requirements

**Panel and groups**

- **FR-001**: The review column MUST show the "REVIEW" label, the "Your security system" heading (kept as
  the focus target of step 4's Next, D-07) and the intro text "Review your personalized protection system
  designed to keep what matters most safe.", as in frame `68-9663`.
- **FR-001a**: On desktop the review column MUST scroll with the page (not sticky), as in the reference.
- **FR-002**: The panel MUST show one group per catalog review group, in catalog order (Cameras, Sensors,
  Accessories, Plan), each with its title. A group with no lines MUST be hidden entirely (R15).
- **FR-003**: A group MUST list one line per product variant with quantity > 0 — products in catalog order,
  then variants in catalog order — as given by the Phase 001 review lines (R12, Constitution III).
- **FR-003a**: Lines and groups MUST appear and disappear instantly, with no transition (the design shows
  none).
- **FR-004**: Every group MUST be built only from the catalog and state: no product names, prices or ids in
  components (R23, Constitution II).

**Review line**

- **FR-005**: Each product line MUST show its thumbnail (variant image, else product image, D-08), its name
  (product title, plus " (Color)" only when the product has 2+ lines, D-08), its own quantity stepper and
  its price (R16). The thumbnail's alt text MUST be the descriptive alt of the image shown (variant image
  alt, else product image alt); the plan and shipping icons MUST be decorative (`alt=""`).
- **FR-006**: The plan MUST be shown as the design's plan row, not as a product line: plan icon, the title
  with its `titleAccent` part in the accent color, and its monthly price (compare-at struck through), with
  **no stepper**. The plan is changed only from its card in step 2; at 0 the Plan group is hidden (FR-002).
  R16's stepper applies to product lines only (D-27).
- **FR-007**: A line's price MUST be the line total: unit price × quantity, with unit compare-at × quantity
  struck through above it **only when the product has a compare-at price** (D-16). A price of 0 MUST read
  "FREE"; monthly prices MUST end in "/mo".
- **FR-008**: A line's thumbnail crop MUST follow its product's `thumbLayout` preset (`fill`, `cover`,
  `inset-12`, `inset-8`), each reproducing the reference's exact box and crop (`inset-8` = the Hub's 41×40
  box). Every product MUST have one; products with no review line in the design use `fill` (D-28).
- **FR-008a**: Lines in every group MUST use one general rule: 8px between lines, lines centered
  vertically. The Cameras group's 12px gap and top alignment in the reference are accepted differences
  (D-28).

**Review stepper (synced)**

- **FR-009**: The review stepper MUST be the shared quantity stepper in its review look (Phase 002 FR-025),
  following the review design: every "−" looks the same; a disabled button uses the review disabled look
  (grey fill, border, grey icon) (D-25).
- **FR-010**: A review stepper MUST read and change the **same** quantity as the card for that product and
  variant — never a copy. A change on either side MUST update the line, the card, the step's "N selected",
  the card's selected state and every total in the same render (R18, R19, Constitution III).
- **FR-011**: Review stepper buttons MUST be native buttons named after the line they change:
  "Increase {title} {variant} quantity" / "Decrease {title} {variant} quantity" for a variant line,
  "Increase {title} quantity" / "Decrease {title} quantity" for a product without variants (same pattern as
  Phase 002 FR-021).
- **FR-012**: A review stepper button MUST be disabled (the `disabled` attribute, not only a style) when its
  action is not possible: both when the product is locked (Hub), "+" at the line cap (D-03, D-21). "−" is
  never disabled on an unlocked line (a shown line always has quantity ≥ 1).
- **FR-013**: Pressing "−" on a line at 1 MUST set that variant's quantity to 0, which removes the line
  (FR-003). No review-panel action (either button, on any line) MUST change a card's active variant; when
  the active variant's line drops to 0, the card keeps that chip pressed and shows 0 (R11, D-19).
- **FR-014**: When a line disappears while one of its buttons has focus, focus MUST move to the "−" of the
  next product line in panel order; if there is none, to the "−" of the previous product line; locked lines
  are skipped. If no enabled review stepper is left, focus MUST move to the panel heading.
- **FR-015**: The shown quantity MUST be announced politely when it changes (same as the card).

**Shipping row**

- **FR-016**: A shipping row MUST follow the last group, built from the catalog's shipping settings: icon,
  title "Fast Shipping", compare-at "$5.99" struck through and price "FREE". It is not a product line: no
  stepper, always shown (D-27).

**Summary**

- **FR-017**: The summary MUST show, in the design's order and layout: the satisfaction-guarantee badge
  (with its descriptive alt text), the financing pill "as low as {financing}/mo", the pre-discount total
  struck through next to the total, the savings callout "Congrats! You’re saving {savings} on your security
  bundle!", the Checkout button and the "Save my system for later" link (R17).
- **FR-018**: Total, pre-discount total, savings and financing MUST be the Phase 001 derived values (D-01,
  D-02, D-16), formatted by the single money formatter. No component computes money.
- **FR-019**: When savings are ≤ 0, the savings callout and the struck pre-discount total MUST be hidden.
- **FR-020**: Checkout and "Save my system for later" MUST be native buttons with their design labels. In
  this phase neither does anything when activated (no navigation, no save, no error); Phase 004 adds Save
  (D-09) and the Checkout confirmation (R20).
- **FR-021**: The totals MUST NOT be announced on every change (only line and card quantities are, FR-015).

**Data and state**

- **FR-022**: All lines, names, images, quantities, prices, totals and enabled/disabled states MUST be read
  from the Phase 001 derived values; the panel MUST NOT store or compute its own copy (Constitution III).
- **FR-023**: Components MUST read the catalog, the state and the dispatch function through their hooks
  (D-22); no passing the whole state down as props.

### Key Entities

- **Review group**: title (Cameras, Sensors, Accessories, Plan) and its lines; hidden when empty.
- **Review line**: one product variant with quantity > 0: thumbnail (with its crop preset, D-28), name
  (D-08), quantity, line price, line compare-at (when the product has one), locked flag.
- **Plan row**: the plan's icon, title with accent, monthly price and compare-at; no stepper (D-27).
- **Shipping row**: title, icon, price, compare-at, from catalog settings.
- **Summary**: total, pre-discount total, savings, monthly financing; badge, Checkout, Save link.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Desktop review matches frame `68-9663` side by side (groups, lines, thumbnails, steppers,
  plan row, shipping, summary). *(phases.md "Done when" #1.)* Checked by hand at 1440px against
  `docs/reference/index.html`; the only differences are the D-01/D-02 numbers and the Cameras group
  spacing accepted in D-28.
- **SC-002**: UI test R19: change qty on a card → review line updates, and the reverse. *(phases.md "Done
  when" #2.)* At least: "R19: card + updates the review line and totals", "R19: review + updates the card",
  "R18: total recalculates when a quantity changes".
- **SC-003**: UI test R12: two variants of one product → two lines with "(Color)". *(phases.md "Done when"
  #3.)* Plus: "R12: one line left goes back to the plain name".
- **SC-004**: On first load every number in the panel equals the values above (Cam v4 $27.98, Pan v3
  $69.96, total $209.87, pre-discount $260.79, savings $50.92, financing $16.66/mo).
- **SC-005**: A shopper can remove the last unit of a line from the panel in 1 action, and the card, count
  and totals agree with the panel afterwards.
- **SC-006**: No product name, price or id appears in component code; changing them in the catalog changes
  the panel with no code change (R23).
- **SC-007**: `npm run lint && npm run typecheck && npm test && npm run build` pass.

## Assumptions

- **Intro text, savings sentence, financing prefix, button labels** are fixed UI copy taken from the design,
  not product data.
- **Badge image** is a static asset already in `public/assets/` (Phase 000); its alt text is "100% Wyze
  satisfaction guarantee badge" as in the reference.
- **Savings ≤ 0 hides the callout and the struck total** (FR-019): the design shows no "saving $0" state;
  with the current catalog savings are always > 0 because the Hub is locked with a compare-at price.
- **Focus after a removed line** (FR-014) follows the same "never lose focus" pattern as D-06/D-07; the
  next line's "−" is chosen because it sits where the removed line's "−" was.
- **Totals are not announced** (FR-021) to avoid a burst of announcements on every click; the quantity
  announcement already confirms the action.
- **Review stepper labels** include the variant label, unlike the reference HTML ("Decrease Wyze Cam v4
  quantity"), because two lines of one product would otherwise share a name (D-08). Visible text is
  unchanged.
- **Variant images**: no variant has its own image yet; the D-08 fallback to the product image applies to
  every line.
- **Out of scope**: Save behavior and restore on load, Checkout confirmation (Phase 004); tablet/phone
  layouts of the panel (Phase 005); API (Phase 006).
- **Catalog shape change** (D-28): products gain a required `thumbLayout`. Phase 001 schema tests and
  fixtures that build products change because the data shape changed (requirement change, to be stated in
  the PR per AGENTS.md).
- **Dependencies**: Phase 001 (review lines, totals, providers) and Phase 002 (shared stepper and price,
  review column with its heading) are merged. No new dependency is needed.
