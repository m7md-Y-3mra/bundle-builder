# Feature Specification: Responsive & Polish (Phase 005)

**Feature Branch**: `006-responsive-polish`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "make a spec for 005 Responsive & polish on /doc/phases.md" → Phase 005 · Responsive &
polish (`006-responsive-polish`): ≤1024px review below builder, cards in a grid with the stacked card layout
(`page-2.html`, D-26); ≤768px single column, phone sizes (`page-3.html`), collapsed-step counts (D-04). README:
live link, run steps, decisions summary, tradeoffs, not done. Requirements: R26, R27, D1–D4. Decisions: D-04
(plus D-06, D-07, D-14, D-24, D-25, D-26, D-28 from earlier phases); this phase adds D-31 (tablet breakpoint at
1195px), D-32 (row cards on phones), D-33 (page heading), D-34 (which reference value wins at each width) and
D-35 (touch hit areas).

> **Scope note.** Phases 001–004 built the whole bundle builder for the 1440px desktop frame. This phase makes
> the same page work from 1440px down to a 320px phone, does a last hand check of the desktop against the
> design, and writes the README a reviewer reads first. Its users are the shopper on a tablet or phone (who
> must be able to build, review, save and check out with nothing cut off) and the reviewer (who checks the
> desktop match, opens the page on a phone, and runs the project from the README alone). No behavior changes:
> every rule from earlier phases (quantities per variant, accordion, Next, save, Checkout) works the same at
> every width. Decisions are referred to by ID instead of re-decided. Three design references exist and their
> own small-screen rules disagree; FR-001 states which one wins where. This phase **changes** the tablet
breakpoint fixed in AGENTS.md from 1024px to 1195px (D-31) and **replaces** the hidden page heading "Build your
security system" from Phase 001 (D-33); the app test that checks that heading changes because the requirement
changed.

## Clarifications

### Session 2026-12-08

- Q: How should the page fit between 1025px and 1195px, where the desktop's fixed 768px builder + 29px gap +
  399px review (1196px) no longer fits? → A: Use the tablet layout below 1196px. The 1024px breakpoint in the
  reference HTML was arbitrary; the real switch point is the desktop layout's own minimum width. Breakpoints
  become tablet = width ≤ 1195px, phone = width ≤ 768px; AGENTS.md is updated (D-31).
- Q: Which card layout on phones (≤768px)? → A: Row cards (image left) in one column. At 390px the text column
  is ~204px (design: 205px), so the card is close to desktop size and the page is about half as long as with
  stacked cards. The text column may shrink below 205px; chips wrap to a second line when they do not fit
  (e.g. Cam v4's three chips at 320px) (D-32).
- Q: Show the phone frame's heading "Let’s get started!"? → A: One page heading at every width, text
  "Let’s get started!" from the catalog data: visually hidden above 768px (the desktop and tablet frames show
  no heading), visible at 768px and below (phone frame). It replaces the hidden "Build your security system"
  heading, which was not in the design (D-33).

### Session 2026-12-08 (second round)

- Q: Step header sizes on tablet — `page-2.html`'s 28px title / 30px icon, or desktop's 22px / 26px? → A: Desktop
  sizes on tablet; sizes only shrink as the screen narrows (D-34).
- Q: Review title and intro text on tablet? → A: Same rule as the step header: desktop sizes (D-34).
- Q: "Review" label above the review panel on tablet (`page-2.html` has none)? → A: Shown at every width (D-34).
- Q: Review panel corners on phones? → A: Square at ≤768px, as in `page-3.html` (D-34).
- Q: Open step and page side padding on phones? → A: Edge to edge, as in the phone frame: no page side padding,
  cards sit 15px from the screen edge (the step's own padding), the open step's blue background has no radius
  (D-34).
- Q: Stepper and chip tap size on touch screens? → A: Only on coarse pointers (touch), the tappable area grows
  without changing the look: stepper buttons to 44×44px (12px per side, safe because neighbors are ~30px
  apart); chips grow in height only, to 44px, not in width (they are 6px apart). A grown hit area never
  overlaps a neighbor's (D-35). *Amended in planning*: chips grow 9px up / 2px down (37px), steppers keep
  44×44px — the chip row ends 14px above the card stepper, so 44px chips would overlap (D-35).
- Q: Tablet grid when a step has fewer cards than columns? → A: Cards keep the column width; the rest of the row
  stays empty (D-34).
- Q: Tablet grid columns at the narrow end (~769–850px)? → A: 3 columns across the whole tablet range; chips
  wrap when needed (D-31, D-34).
- Q: README live demo section before Phase 006? → A: No placeholder. Phase 006 adds a "Live demo" section at the
  top when it deploys; if it never does, the README has no live demo and "Not done" says so.
- Q: README extras? → A: The required sections plus a short "How it was built" note: the project was
  spec-driven with SpecKit, with links to `docs/brief.md`, `docs/decisions.md` and `docs/phases.md`.
- Q: Where does the fidelity checklist live? → A: `docs/fidelity-checklist.md`, linked from the README next to
  the accepted-differences decisions (D-24 etc.): fidelity is the brief's first criterion, so reviewers should
  see the check was done; `specs/` is internal SpecKit output.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Build and review a system on a phone (Priority: P1)

A shopper opens the page on a 390px phone. They see the heading "Let’s get started!", then one column: the
four steps, step 1 open with its products one under
another as row cards (image left), then the review panel and summary below. They change quantities, switch
colors, use Next to go through the steps, reach the summary and tap Checkout or Save — without zooming,
without scrolling sideways, and without anything cut off.

**Why this priority**: R27 — "stay usable and coherent down to a phone"; phases.md "Done when" #1 (no
horizontal scroll down to 320px). Most shoppers of a consumer product browse on phones.

**Independent Test**: Open the page in a real browser at 390px, 360px and 320px wide and complete
"add a camera → switch its color → Next through every step → Checkout → Save" with touch or mouse; check
the page never scrolls sideways.

**Acceptance Scenarios**:

1. **Given** a 390px-wide screen, **When** the page loads, **Then** the builder and review panel are one
   column, the review panel is below the builder, and the sizes (step label, step icon, step title, review
   title and text, review line name and price, plan name) follow `docs/reference/page-3.html`.
2. **Given** a phone width, **When** the page loads, **Then** the heading "Let’s get started!" is visible above
   the steps with the phone frame's look (`page-3.html` `.page__title`); above 768px the same heading is in
   the page but visually hidden (D-33).
3. **Given** a phone width, **When** the page loads, **Then** step 1 is open and the other steps are closed
   (R4, D-06), even though the phone frame shows every step closed.
4. **Given** a phone width, **When** a step is closed, **Then** its header shows its "N selected" count and a
   down-chevron; the open step shows "N selected" and an up-chevron (D-04). Chevrons always follow the real
   state, never the phone frame's mixed chevrons.
5. **Given** step 1 open at a phone width, **Then** its products show one per row as row cards (image left,
   text column beside it), as in `index.html`'s ≤768px rules; at 390px the text column is about 205px wide
   (D-32).
6. **Given** step 1 open at 320px, **Then** every row card fits the column: the text column shrinks below
   205px; title, description, "Learn More", chips, stepper and prices are visible and usable; Cam v4's three
   chips wrap to a second line.
7. **Given** a phone width, **When** the shopper presses Next on step 4 ("Next: Review your system"),
   **Then** the page scrolls to the review panel below the builder and focus moves to its heading (D-07).
8. **Given** a phone width, **Then** the summary (shipping, guarantee badge, financing, totals, savings,
   Checkout, Save link, Checkout message) fits the column; the totals wrap instead of overflowing.
9. **Given** a phone width, **Then** every button (chips, steppers, step headers, Next, Checkout, Save) can be
   reached and used by touch, and every quantity rule works as on desktop (R10–R12, R19).

---

### User Story 2 - Build and review a system on a tablet (Priority: P1)

A shopper opens the page on a tablet or a narrow laptop window (769–1195px wide). The builder uses the full width, the
open step shows its products as stacked cards (image on top) in a grid, and the review panel sits below the
builder at full width.

**Why this priority**: R27, phases.md Phase 005 build list (review below builder, stacked cards in a grid,
D-26). Below 1196px the desktop two-column layout no longer fits (D-31).

**Independent Test**: Open the page in a real browser at 1195px, 1024px, 900px and 769px; check the layout,
use the builder and summary, and check nothing scrolls sideways.

**Acceptance Scenarios**:

1. **Given** a width of 1195px or less (and more than 768px), **When** the page loads, **Then** the review
   panel is below the builder, both use the full content width, and the open step's products show as
   stacked cards (image on top, then text, chips, stepper and price) in a grid of 3 columns, as in
   `docs/reference/page-2.html`'s ≤1024px rules, which apply to the whole tablet range (D-31).
2. **Given** tablet width, **Then** the stacked card shows the same data and states as the row card:
   badge, image, title, description, "Learn More", chips, stepper, compare-at and active price, selected
   border (D-05), muted/disabled "−" (D-25), locked stepper (D-03). Only the arrangement changes.
3. **Given** tablet width, **Then** the review panel's details (title, text, groups) and the summary are one
   above the other, full width, as in `page-2.html`'s ≤1024px rules.
4. **Given** tablet width, **Then** collapsed steps show only the down-chevron, no count (D-04: counts on
   collapsed steps are for ≤768px only).
5. **Given** tablet width, **When** the shopper changes a quantity on a stacked card, **Then** the review
   panel below updates at once, and the reverse (R18, R19).

---

### User Story 3 - The page never breaks between sizes (Priority: P1)

A reviewer drags the browser window from 1440px down to 320px and back. At every width the page shows one
of the three layouts (desktop ≥ 1196px, tablet 769–1195px, phone ≤ 768px) with nothing cut off and no
sideways scroll. The layout changes as the window
crosses a breakpoint, with no reload, and the bundle, open step and messages stay as they were.

**Why this priority**: phases.md "Done when" #1 ("No horizontal scroll from 1440 down to 320px"). The
desktop frame's fixed two-column grid is 1196px wide, so the tablet layout must start right below it (D-31).

**Independent Test**: Manual check in a real browser at the named widths in SC-001; resize across each
breakpoint with quantities changed and a non-first step open.

**Acceptance Scenarios**:

1. **Given** any width from 1440px down to 320px, **Then** the page is never wider than the window: no
   sideways scroll and no content cut off at the right edge.
2. **Given** a width of exactly 1196px, **Then** the desktop two-column layout fits with no sideways scroll;
   **given** 1195px, **Then** the tablet layout applies (D-31).
3. **Given** the shopper changed quantities and has step 3 open, **When** the window crosses 1196px or 768px,
   **Then** the layout changes without a reload, and the quantities, active colors, open step, focus and any
   "Saved ✓" or Checkout message stay as they were.
4. **Given** any width, **When** the page first appears, **Then** it already uses the layout for that width;
   it never shows the desktop layout first and then jumps.

---

### User Story 4 - Desktop still matches the design exactly (Priority: P1)

The reviewer puts the page at 1440px next to the desktop frame and goes through a written fidelity
checklist: spacing, type, colors, radii and every state. Every item matches, except the differences already
accepted in the decisions.

**Why this priority**: R26 and Constitution I (non-negotiable); phases.md "Done when" #2. The responsive
work in this phase must not move a single pixel at 1440px.

**Independent Test**: Hand check at 1440px against `docs/reference/index.html`, side by side, following
the checklist file (D-14: no screenshot tests).

**Acceptance Scenarios**:

1. **Given** a width of 1440px, **Then** the page looks the same as before this phase: no layout, size,
   color or spacing change from the responsive rules.
2. **Given** the fidelity checklist, **When** the reviewer checks each item at 1440px, **Then** every item
   matches `docs/reference/index.html`, or is a difference already accepted in D-01, D-02, D-24, D-25 or
   D-28.
3. **Given** a mismatch found during the check, **Then** it is fixed to match the reference, or recorded as a
   new decision in `docs/decisions.md` if it cannot match; no redesign or new visual element is added.

---

### User Story 5 - Run the project from the README alone (Priority: P1)

A reviewer opens the GitHub repo, reads the README, and from a clean clone runs the app and the tests using
only the steps written there. The README also tells them what was decided, what was traded off, and what is
not finished.

**Why this priority**: D3 and D4 are graded deliverables; phases.md "Done when" #3. The README is the first
thing a reviewer reads.

**Independent Test**: Clone the repo into a new empty folder, follow the README literally, and check the app
starts and the tests pass.

**Acceptance Scenarios**:

1. **Given** a clean clone and a supported Node version, **When** the reviewer follows only the README's
   steps, **Then** dependencies install, the app opens in the browser and the tests pass.
2. **Given** the README, **Then** it has: requirements (Node version), run steps (install, start, test,
   build), a short summary of the main decisions with links to `docs/decisions.md`, a link to the fidelity
   checklist, tradeoffs, a "not done" list and a short "How it was built" note.
3. **Given** the app is not deployed yet, **Then** the README has no live demo section and no placeholder;
   "Not done" says there is no live demo. Phase 006 adds the "Live demo" section at the top when it deploys.

---

### User Story 6 - Keyboard and screen reader at small widths (Priority: P2)

A keyboard or screen-reader user on a tablet or phone width uses the page as on desktop: the same tab order
(builder, then review panel), the same names and announcements.

**Why this priority**: Constitution V. P2 because no new controls are added; it guards against the layout
change breaking order or hiding controls.

**Independent Test**: At 768px and 390px, Tab through the page and use every control with Enter / Space;
UI tests check that no control is removed or renamed by the layout.

**Acceptance Scenarios**:

1. **Given** a phone or tablet width, **Then** the tab order follows the visual order: step headers and the
   open step's cards, then the review panel and summary.
2. **Given** a phone width and a closed step, **Then** its header button still states whether it is
   expanded, and its visible "N selected" count is part of what is read for that header.
3. **Given** the stacked card, **Then** it has the same accessible names as the row card (image alt text,
   stepper labels such as "Increase Wyze Cam v4 White quantity", chip pressed state).
4. **Given** a touch screen, **When** the shopper taps up to 12px outside a 20px stepper button, or up to 9px
   above or 2px below a chip, **Then** that button or chip is activated, the controls look exactly as in the
   design, and a tap never activates a neighbor (D-35).

---

### Edge Cases

- **Collapsed step with no products on a phone**: shows "0 selected" and a down-chevron, the same format as
  the open step's count (D-04).
- **320px, the narrowest width**: three chips per card wrap to two lines; long titles ("Wyze Sense Hub
  (Required)", "Wyze MicroSD Card (256GB)") wrap; the review title wraps; the plan card's price ("$12.99/mo")
  goes under its stepper, right-aligned (below a ~338px screen, D-36); nothing is cut off.
- **Exactly 1195px / 768px**: the smaller layout applies at the breakpoint itself (1195px = tablet,
  768px = phone); 1196px and 769px use the larger one (D-31).
- **Tablet grid with fewer products than columns** (step 2 has 1 product, step 3 has 2, step 4 has 1): cards
  keep the column width of the 3-column grid and are not stretched to fill the row; the rest of the row stays
  empty (D-34).
- **Chips wrapped to two lines on a touch screen** (e.g. Cam v4 at 320px): the chips' taller hit areas must not
  overlap the other chip line or the stepper below; the row gap or the growth is limited so no tap lands on two
  controls (D-35).
- **Mouse on a small screen / touch on a large screen**: hit areas follow the primary pointer type, not the
  width: a tablet at 1440px (touch is its primary pointer) gets the larger hit areas; a narrow desktop window
  with a mouse, or a touchscreen laptop whose primary pointer is the trackpad, does not (D-35).
- **Tablet grid row with cards of different heights** (some have chips or a badge, some do not): cards in one
  row share the row's height, as in `page-2.html`.
- **Window resized while a step is opening or closing**: the animation finishes in the new layout; nothing
  stays half open.
- **Window resized while "Saved ✓" or the Checkout message shows**: the message keeps its timer and stays
  visible in the new layout.
- **Phone, Next on steps 1–3**: the next step's header is scrolled into view and focused (D-06), even when the
  step that just closed was much taller than the screen.
- **Phone landscape** (e.g. 844×390): wider than 768px, so the tablet layout applies, and the heading stays
  visually hidden.
- **Common laptop and tablet-landscape widths** (1024px, 1080px, 1152px, 1180px): below 1196px, so they get the
  tablet layout, not a squeezed desktop (D-31).
- **Phone card with a long title or three chips at 320px**: the text column shrinks below 205px, the title
  wraps, the chips wrap to a second line; the image keeps its size (D-32).
- **Heading for screen readers**: one page heading at every width; above 768px it is hidden visually but
  still read (D-33).
- **Browser zoom at 200% on a 1440px screen** (about 720px of layout): the phone layout applies and the page is
  usable.
- **Reduced motion at small widths**: no animation and instant scrolls, as on desktop (D-06).
- **Reference conflicts**: the three reference files' own small-screen rules disagree (see FR-001); a value
  is never mixed from two files for the same width range.

## Requirements *(mandatory)*

### Functional Requirements

**Which reference applies where (R26, R27, Constitution I)**

- **FR-001**: Each width range MUST take its values from one reference file: 1196px and above from
  `docs/reference/index.html` (desktop rules); 769–1195px from `docs/reference/page-2.html` with its ≤1024px
  rules applied to the whole range (D-31); 768px and below from `page-2.html`'s ≤768px rules for builder and
  review sizes, completed by `page-3.html` for values only it has (heading) and by `index.html`'s ≤768px rules
  for the row card (D-32). Where the files disagree, the file named for the range wins, except for the
  values D-34 fixes: on tablet the step header (title 22px, icon 26px) and the review title and intro text keep
  their desktop sizes, so sizes only shrink as the screen narrows; the "Review" label is shown at every width;
  on phones the review panel has square corners, the page has no side padding and the open step's background
  has no radius. Each value that differs from the range's reference file MUST be listed in D-34.
- **FR-002**: The breakpoints MUST be 1195px (tablet: width ≤ 1195px) and 768px (phone: width ≤ 768px), recorded
  in D-31 and in AGENTS.md, `docs/structure.md` and the constitution. Desktop is the default; small-screen rules
  MUST NOT change anything at 1196px and above (Constitution I).

**Tablet (≤1195px, D-31)**

- **FR-003**: At ≤1195px the review panel MUST sit below the builder, both full content width, with the page's
  side padding from `page-2.html`. The review panel's details and summary MUST be stacked, full width.
- **FR-004**: At ≤1195px (and above 768px) the open step's products MUST show as stacked cards in a 3-column grid
  (`page-2.html`, D-26, D-34), using the same product card with its stacked layout. When a step has fewer
  products than columns, cards keep the column width and the rest of the row stays empty. Every field, state and rule of
  the row card MUST appear in the stacked card (R6–R14, D-05, D-23, D-25). The layout choice MUST come from the
  width rules, so the first frame already shows the right card layout.

- **FR-005**: The desktop two-column layout MUST apply only where it fits (1196px and above, D-31); no
  partly-wrapped desktop layout exists. Near 1196px the builder column MAY lose up to one classic scrollbar
  width (media queries count the scrollbar, the layout does not), so the page never scrolls sideways; at
  1440px nothing changes.

**Phone (≤768px)**

- **FR-006**: At ≤768px the page MUST be a single column that fills the screen width with no side padding
  (cards sit 15px from the screen edge, the open step's and review panel's backgrounds have square corners,
  D-34), builder first, review panel below, with phone sizes for step label, icon and title, review title and text,
  review line name and price, plan name and summary totals (`page-2.html` ≤768px rules, `page-3.html`).
- **FR-007**: At ≤768px the open step's products MUST show one per row as row cards (image left, text column
  beside it), using `index.html`'s ≤768px card rules: the text column is at most 205px and may shrink below it
  when the screen is narrower; the image keeps its preset size (D-23, D-32). Stacked cards are used only in the
  tablet range.
- **FR-008**: At ≤768px collapsed steps MUST show their "N selected" count next to the chevron; the chevron
  MUST follow the real state (open = up, closed = down) (D-04). Above 768px collapsed steps show only the
  chevron.
- **FR-009**: The page MUST have exactly one top-level heading at every width, reading "Let’s get started!",
  with its text taken from the catalog data. It MUST be visually hidden above 768px and visible at 768px and
  below with the phone frame's look (`page-3.html` `.page__title`: size, weight, line-height, letter-spacing,
  centered, width) (D-33). It replaces the hidden heading "Build your security system".
- **FR-010**: Chips MUST wrap to a new line when they do not fit the card; the summary totals MUST wrap when
  they do not fit the row; long names and the review title MUST wrap. No text or control is cut off.

**All widths**

- **FR-011**: Every behavior from earlier phases MUST work the same at every width: quantities per variant
  (R10–R12), card and review sync (R19), accordion with step 1 open on load (R4, D-06), Next and its scroll and
  focus (R5, D-06, D-07), save and restore (R21, R22), Checkout message (R20, D-29).
- **FR-012**: The page MUST have no sideways scroll and no cut-off content at any width from 1440px down to
  320px.
- **FR-013**: Crossing a breakpoint MUST NOT reload the page or reset anything: quantities, active variants,
  open step, save status and Checkout message stay.
- **FR-014**: The tab order MUST follow the visual order at every width; no control is hidden, removed or
  renamed by a layout; accessible names and states stay as on desktop (Constitution V).
- **FR-014a**: On touch screens (coarse pointer), at any width, the tappable area of each stepper button MUST
  grow to 44×44px and of each chip to 37px high (9px up, 2px down; width unchanged), without changing how they look. A grown hit
  area MUST NOT overlap another control's hit area; with a fine pointer (mouse) hit areas stay the design size
  (D-35).
- **FR-015**: All small-screen styles MUST use existing design tokens or tokens added from the reference
  files; no hard-coded color or font size (AGENTS.md).

**Desktop fidelity pass (R26)**

- **FR-016**: A written fidelity checklist for 1440px MUST be added as `docs/fidelity-checklist.md` and ticked by hand
  against `docs/reference/index.html`, side by side. It MUST cover: page layout and column widths; step
  headers (open and closed); row cards (selected and unselected, badge, image presets D-23, text column
  D-24); chips (active and inactive, thumbnails); card steppers (muted, active and disabled "−", D-25; locked
  Hub); review groups, lines, thumbnails (D-28), plan and shipping rows (D-27); summary (guarantee badge,
  financing, totals, savings, Checkout, Save link); hover and keyboard focus states; "Saved ✓",
  "Couldn’t save" and the Checkout message (D-09, D-29, D-30).
- **FR-017**: Differences already accepted (D-01, D-02, D-24, D-25, D-28) MUST be listed in the checklist as
  accepted, not as failures. A new mismatch MUST be fixed to match the reference, or recorded as a new
  decision; "polish" MUST NOT add, restyle or redesign anything beyond the references.
- **FR-018**: A shorter checklist for 1195px, 1024px and 390px MUST be ticked against `page-2.html` and `page-3.html`,
  checking the values of FR-001 and D-34; it lives in the same file.

**README (D1–D4)**

- **FR-019**: The repository MUST have a `README.md` with, in order: project name and a one-line summary;
  requirements (Node 24 from `.nvmrc`, at least 22.12, npm); run steps (install, start the app, open the URL,
  run tests, lint, typecheck, build); a short project layout pointer to `docs/structure.md`; a decisions summary
  (the main ones in one line each, linking to `docs/decisions.md`), with the accepted design differences (D-01,
  D-02, D-24, D-28, D-34) next to a link to `docs/fidelity-checklist.md`; tradeoffs; a "not done" list; and a
  short "How it was built" note (spec-driven with SpecKit, linking to `docs/brief.md`, `docs/decisions.md` and
  `docs/phases.md`). It MUST NOT have a live demo section or placeholder; Phase 006 adds "Live demo" at the
  top when it deploys (D-15).
- **FR-020**: The run steps MUST describe the project as it is when this phase merges (the app runs on its own,
  with local catalog data), and MUST work from a clean clone with no other step.
- **FR-021**: The "not done" list MUST be honest and include at least: the bonus API and the live demo (until
  Phase 006 is done); no screenshot or end-to-end browser tests (D-14); the Checkout button's TT Norms Pro font
  falling back to Gilroy Bold; and the accepted differences from the design (D-01, D-02, D-24, D-28).

### Key Entities

- **Layout range**: desktop (≥ 1196px), tablet (769–1195px), phone (≤ 768px); each has one reference file and
  one set of values (FR-001). Not part of the bundle; never saved.
- **Card layout**: row (image left) on desktop and phone, stacked (image on top) on tablet; chosen by the
  layout range, not by the product data (D-26, D-32).
- **Page heading text**: "Let’s get started!", part of the catalog data (D-33).
- **Fidelity checklist**: the hand-check list for 1440px (and the shorter one for 1195px, 1024px and 390px), each item
  ticked, accepted by a decision, or fixed.
- **README**: the reviewer's entry point — run steps, decisions summary, fidelity checklist link, tradeoffs,
  not done, how it was built.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a real browser, at each of 1440, 1196 (also with a classic scrollbar), 1195, 1100, 1024,
  900, 769, 768, 390, 360 and 320px wide, the page has no sideways scroll, nothing is cut off, and chips, long names and summary totals
  wrap where needed. *(phases.md "Done when" #1; manual, D-14.)*
- **SC-002**: The 1440px fidelity checklist has every item ticked or marked as an accepted decision; zero
  open mismatches. *(phases.md "Done when" #2.)*
- **SC-003**: A clean clone in a new empty folder, following only the README, installs, starts the app and
  passes the tests on the first try. *(phases.md "Done when" #3.)*
- **SC-004**: At 390px a shopper completes "add a camera → switch its color → Next through all steps →
  Checkout → Save" without zooming or scrolling sideways.
- **SC-005**: At every width the first frame shows the right layout (no jump), and crossing a breakpoint keeps
  100% of the bundle state, the open step and any showing message.
- **SC-006**: UI tests show that the stacked card has the same fields, states, rules and accessible names as
  the row card, that collapsed steps show "N selected" only in the phone layout, and that the page has one
  heading "Let’s get started!" from the catalog (tests named after the requirement, e.g. "R27: stacked card
  keeps the variant stepper rules", "D-04: collapsed steps show counts on phones", "D-33: one page heading
  from the catalog").
- **SC-007**: At 1440px nothing changes from before this phase (checked with the fidelity checklist).
- **SC-009**: On a real touch device (or touch emulation), a tap up to 12px outside a stepper button, or 9px
  above or 2px below a chip, activates it, and no tap activates two controls; with a mouse, hit areas are the design
  size (manual, D-35).
- **SC-008**: `npm run lint && npm run typecheck && npm test && npm run build` and `npm run format:check` pass.

## Assumptions

- **Breakpoints** are 1195px and 768px, each including its boundary width (`max-width`) (D-31).
- **Tablet columns**: 3 columns from `page-2.html`'s ≤1024px rule across the whole tablet range. `page-2.html`'s
  wider rules (5-column grid, review details and summary side by side) are not used: at 1025–1195px five
  stacked cards would be too narrow for three chips (D-31).
- **Row card on phones** uses `index.html`'s ≤768px rules (D-32); `page-2.html`'s ≤768px one-column stacked
  grid is not used.
- **Card layout is decided by width only**: the stacked card is the same component and data as the row card
  (D-26); no product data changes.
- **Step 1 open on load at every width**: the phone frame shows every step closed, but R4 and D-06 win; the
  shopper can close step 1 to get the phone frame's look.
- **Chevrons and counts** follow D-04 at every width; the phone frame's up-chevrons on closed steps are not
  copied.
- **No new behavior**: no swipe, sticky summary, bottom bar or other phone-only control; none is in the brief or
  the references.
- **Heading text in data**: the catalog gains one text field for the page heading; existing products, steps
  and settings do not change (D-33).
- **Touch targets** keep the design's look; only the invisible hit area grows, and only for coarse pointers
  (D-35). Only steppers and chips change; every other control keeps its design hit area.
- **Fidelity checks are manual** (D-14): jsdom cannot measure layout, so sideways scroll and visual match are
  checked in a real browser; automated tests check structure, states and names.
- **README** has no live demo until Phase 006 deploys the app; the run steps describe the app without the API
  (Phase 006 updates them when `npm run dev` also starts the API).
- **Dependencies**: Phases 001–004 are merged. No new dependency is needed.
- **Out of scope**: the API and deploy (Phase 006); new design for screens the references do not show beyond
  the choices listed above.
