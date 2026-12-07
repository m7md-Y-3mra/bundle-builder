# Feature Specification: Persistence & Checkout (Phase 004)

**Feature Branch**: `005-persistence`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "make a spec for 004 persistence for docs/phases.md" → Phase 004 · Persistence &
Checkout (`005-persistence`): Save link → save + "Saved ✓" (announced, 2 s); the saved system is read before
the first render; Checkout → simple confirmation (dialog or inline message, no navigation). Requirements:
R20–R22. Decisions: D-09 (plus D-06, D-12, D-19, D-20, D-21 from earlier phases).

> **Scope note.** This phase gives the two summary buttons from Phase 003 their behavior. Its users are the
> shopper (who builds a system, saves it, leaves and comes back) and the reviewer (who checks that a saved
> system comes back exactly and that nothing is saved without a click). The saving and reading rules
> (what is stored, how invalid data falls back to the seed, how missing or over-cap lines load) were decided
> and unit-tested in Phase 001 (D-09, D-20, D-21); this phase connects them to the page and states the
> behavior the shopper sees. R21 names the browser's local storage as the place to save, so this spec names
> it too. Decisions are referred to by ID instead of re-decided. This phase **replaces** Phase 003 FR-020
> ("Checkout and Save do nothing").

## Clarifications

### Session 2026-12-07

- Q: What form does the Checkout confirmation take? → A: An inline message under the Checkout button,
  announced as a polite status message, hidden after 4 seconds; focus stays on Checkout. A second click while
  it shows restarts the 4 seconds; the timer is cleared when the page goes away (D-29).
- Q: What does the Checkout confirmation say? → A: "Checkout isn’t available in this demo." (D-29).
- Q: What does the shopper see when a save fails (storage blocked or full)? → A: The Save link reads
  "Couldn’t save" for 2 seconds instead of "Saved ✓", announced politely. The save function catches every
  storage error and reports success or failure to the page; it never throws. Load errors keep the D-09
  fallback to the seed (D-30).
- Q: "Saved ✓" is showing and the shopper changes the bundle within the 2 seconds — what happens? → A:
  "Saved ✓" stays for the full 2 seconds; it confirms the click, not that the page still matches the save.
- Q: Does the page say anything when a saved system loads? → A: No. The saved system loads silently, like a
  normal load with different quantities; no notice, and the Save link shows its normal label.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Save my system and find it again later (Priority: P1)

The shopper changes the bundle — adds a Black Wyze Cam v4, removes the MicroSD Card — and clicks "Save my
system for later". The link reads "Saved ✓" for 2 seconds, then goes back to its label. The shopper closes
the tab. Days later they open the page again and see exactly the bundle they saved: the same quantities on
every card and review line, the same active colors on the cards, the same totals.

**Why this priority**: R21, R22 — the brief's persistence requirement, and phases.md "Done when" #1.

**Independent Test**: UI test: change quantities and active variants, click Save, unmount and mount the
whole app again, read every card, review line and total.

**Acceptance Scenarios**:

1. **Given** the seed, **When** the shopper presses "+" on Wyze Cam v4 (White → 2), selects Black on Wyze
   Cam Pan v3, lowers the MicroSD Card to 0 and clicks "Save my system for later", **Then** after the page
   is loaded again the Cam v4 card shows White active and 2, the Pan v3 card shows Black active and 0
   (its White line still 2 in the review panel), the MicroSD Card shows 0 and is not in the review panel,
   and the totals equal those shown before saving (R21, R22).
2. **Given** a saved system, **When** the page loads, **Then** the saved system is shown from the first
   frame — the seed is never shown first and then replaced (D-10, D-12).
3. **Given** a saved system with two colors of one camera (e.g. Cam v4 White × 1 and Black × 2, Black
   active), **When** the page loads again, **Then** the review panel shows "Wyze Cam v4 (White)" × 1 and
   "Wyze Cam v4 (Black)" × 2, and the card shows Black active with 2 (R11, R12, D-08).
4. **Given** a saved system where a card's active color has 0 units (e.g. Floodlight v2 with Black selected
   and no units), **When** the page loads again, **Then** that card shows Black active and 0 (D-19, D-20).
5. **Given** a saved system, **When** the page loads, **Then** step 1 is open and the other steps are
   closed, whatever step was open when the shopper saved (D-06, D-09).
6. **Given** the shopper clicks Save, **Then** the link's text becomes "Saved ✓" for 2 seconds, then returns
   to "Save my system for later", and screen-reader users hear that the system was saved (D-09).
7. **Given** "Saved ✓" is showing, **When** the shopper changes a quantity, **Then** "Saved ✓" stays until
   its 2 seconds end; the change is not saved.
8. **Given** a saved system, **When** the page loads, **Then** no notice about the restore is shown and the
   Save link shows "Save my system for later".

---

### User Story 2 - Nothing is kept without a click (Priority: P1)

The shopper plays with the bundle but never clicks Save. When they come back, they see the bundle they last
saved — or the design's starting bundle if they never saved. Changes made after the last save are not kept.

**Why this priority**: D-09 — save happens only on click; autosave would make the link pointless. This is
phases.md "Done when" #2.

**Independent Test**: UI test: change quantities without saving, re-mount the app, read the page; then
save, change again, re-mount, read the page.

**Acceptance Scenarios**:

1. **Given** no saved system, **When** the shopper changes quantities and active variants without clicking
   Save and the page is loaded again, **Then** the page shows the seed: total $209.87 and the design's
   quantities (D-01, D-09).
2. **Given** the shopper saved a system, **When** they change more quantities without saving and the page is
   loaded again, **Then** the page shows the saved system, not the later changes.
3. **Given** the shopper saved a system, **When** they change the bundle and click Save again, **Then** the
   newer system replaces the older one; the next load shows the newer one.
4. **Given** any quantity change, chip change, step open/close or Checkout click, **Then** nothing is saved
   (only the Save link saves).

---

### User Story 3 - A saved system that no longer fits the catalog (Priority: P2)

The catalog changes between visits — a product is added, a line cap is lowered, a product is removed — or
the saved data is damaged. The shopper still gets a working page: their saved system when it can still be
read, the design's starting bundle when it cannot.

**Why this priority**: R22 asks for a restore "on a later visit"; a later visit may meet a different catalog.
The rules exist in the domain (D-09, D-20, D-21); this story checks them through the page. P2 because the
current catalog never triggers them on its own.

**Independent Test**: UI test: put prepared saved data in storage, mount the app, read the page.

**Acceptance Scenarios**:

1. **Given** saved data that is not valid (broken text, wrong shape, wrong version), **When** the page loads,
   **Then** it shows the seed, with no error message (D-09).
2. **Given** saved data that names a product or variant the catalog does not have, **When** the page loads,
   **Then** it shows the seed (D-09).
3. **Given** a system saved before a product was added to the catalog, **When** the page loads, **Then** the
   new product shows 0 and every saved line is kept (D-20).
4. **Given** a saved quantity above the line's cap (e.g. 12 when the cap is 10, or 2 of the plan), **When**
   the page loads, **Then** the line shows the cap (D-21).
5. **Given** a saved system with every unlocked line at 0, **When** the page loads, **Then** every unlocked
   line shows 0 (not the seed), the Hub shows 1 and only the Sensors group (Hub) and Shipping row are in the
   review panel (D-03, D-20).
6. **Given** browser storage that cannot be read (blocked by the browser), **When** the page loads, **Then**
   it shows the seed, with no error message (D-09).

---

### User Story 4 - Checkout gives a simple confirmation (Priority: P2)

The shopper clicks Checkout and gets a short confirmation that the prototype has no real checkout. They stay
on the page, and their bundle is unchanged.

**Why this priority**: R20 — "a placeholder or a simple confirmation is enough". P2 because it is a
placeholder.

**Independent Test**: UI test: click Checkout, read the confirmation, check the page and the bundle are
unchanged and nothing was saved.

**Acceptance Scenarios**:

1. **Given** any bundle, **When** the shopper clicks Checkout, **Then** the message "Checkout isn’t
   available in this demo." appears under the Checkout button, is announced politely, and focus stays on
   Checkout (R20, D-29).
2. **Given** the message is showing, **When** 4 seconds pass, **Then** it disappears.
3. **Given** the message is showing, **When** the shopper clicks Checkout again, **Then** one message stays
   and its 4 seconds start over.
4. **Given** the shopper clicked Checkout, **Then** the page does not navigate, no quantity or active variant
   changes, and nothing is saved (D-09).
5. **Given** the message is showing, **When** the shopper changes a quantity, **Then** the builder and
   review panel keep working normally and the message ends on its own timer.

---

### User Story 5 - Save and Checkout with a keyboard and a screen reader (Priority: P2)

A keyboard user reaches Checkout and "Save my system for later" with Tab and uses them with Enter or Space.
A screen-reader user hears the confirmation for each.

**Why this priority**: Constitution V. Lower than P1 because the save and restore stories must exist first.

**Independent Test**: Tab to each button and press Enter / Space; check announcements and focus with UI
tests.

**Acceptance Scenarios**:

1. **Given** focus on the Save link, **When** the shopper presses Enter or Space, **Then** the system is
   saved, "Saved ✓" shows, the save is announced politely and focus stays on the Save link.
2. **Given** focus on Checkout, **When** the shopper presses Enter or Space, **Then** the confirmation
   appears and is announced politely, and focus stays on Checkout.
3. **Given** saving fails, **When** the shopper activates Save, **Then** "Couldn’t save" shows for 2 seconds,
   is announced politely, and focus stays on the Save link (D-30).

---

### Edge Cases

- **Save clicked again while "Saved ✓" shows**: the system is saved again (the newest state) and the
  2-second display starts over; it is never shown twice or stuck.
- **Save clicked when nothing changed** (e.g. on the seed): it saves anyway; the next load shows the same
  bundle, now from saved data.
- **Saving fails** (storage blocked or full): the Save link reads "Couldn’t save" for 2 seconds, announced
  politely, then returns to its label. The page keeps working; nothing already saved is damaged; a later
  successful Save shows "Saved ✓" as usual (D-30).
- **Save clicked again while "Couldn’t save" shows**: it tries again; the result ("Saved ✓" or "Couldn’t
  save") replaces the text and its 2 seconds start over.
- **Bundle changed while "Saved ✓" shows**: "Saved ✓" stays for the full 2 seconds; only the click was
  saved.
- **Leaving the page within the 2 seconds** after Save (or the 4 seconds after Checkout): the system is
  already saved; no timer outlives the page.
- **Saved all-zero bundle**: restores as zeros (plus the locked Hub), never as the seed (US3 #5).
- **Locked product in saved data** with another quantity: the Hub always loads at 1 (D-20).
- **Saved active variant that is no longer in the catalog**: the whole save is ignored and the seed loads
  (US3 #2, D-09).
- **Saved units with no active variant recorded**: the card's active variant is the first variant that has
  units (D-20).
- **Two tabs open**: each tab has its own bundle; the last Save in any tab wins on the next load. Tabs do not
  update each other.
- **Checkout clicked repeatedly**: one message at a time; each click restarts its 4 seconds.
- **Checkout with only the Hub in the bundle**: same message; Checkout is never disabled.
- **Price or total changes after a save** (catalog prices edited): the saved quantities load and the totals
  use today's catalog prices; prices are never saved.

## Requirements *(mandatory)*

### Functional Requirements

**Save (R21, D-09)**

- **FR-001**: Clicking "Save my system for later" MUST save the current bundle in the browser's local
  storage: every product variant's quantity and every card's active variant, under the versioned saved-data
  format of D-09 (only lines with quantity > 0 and set active variants, D-20). The open step MUST NOT be
  saved.
- **FR-002**: The bundle MUST be saved **only** when the Save link is activated. No quantity change, chip
  change, step change, Checkout click, timer or page exit MUST save (D-09).
- **FR-003**: Each Save MUST replace the previously saved system entirely.
- **FR-004**: After a successful save, the Save link's visible text MUST read "Saved ✓" for 2 seconds, then
  return to "Save my system for later". The link MUST keep its design look (only the text changes) and stay
  usable during the 2 seconds (D-09). Changes to the bundle during the 2 seconds MUST NOT end it early.
- **FR-005**: The result of every save ("Saved ✓" or "Couldn’t save") MUST be announced politely to
  assistive technology (D-09, Constitution V).
- **FR-006**: Activating Save again while "Saved ✓" or "Couldn’t save" shows MUST save again, show the new
  result and restart the 2 seconds.
- **FR-007**: Keyboard focus MUST stay on the Save link after activating it.
- **FR-008**: Saving MUST never throw: every storage error is caught and reported to the page as a failed
  save. On failure the Save link MUST read "Couldn’t save" for 2 seconds (same look, same rules as
  "Saved ✓"), the page MUST keep working and previously saved data MUST NOT be damaged (D-30).
- **FR-008a**: When the page goes away, any running Save or Checkout message timer MUST be cleared.

**Restore (R22, D-09, D-20, D-21)**

- **FR-009**: When the page loads, it MUST read the saved system before showing the bundle, so the first
  render already shows the saved system (no flash of the seed) (D-10, D-12).
- **FR-010**: A valid saved system MUST be restored exactly: every quantity per product variant and every
  card's active variant, including an active variant with 0 units. Review lines, counts, selected states and
  totals follow from the restored bundle (R22, Constitution III).
- **FR-011**: When no system is saved, or the saved data is invalid (unreadable, wrong shape or version,
  unknown product or variant), or storage cannot be read, the page MUST show the seed, with no error shown
  to the shopper (D-09).
- **FR-012**: A catalog line the saved data does not mention MUST load at 0; a saved quantity above its cap
  MUST load at the cap; a locked product MUST load at its seed quantity (D-20, D-21).
- **FR-013**: Step 1 MUST be open on every load, saved system or not (D-06, D-09).
- **FR-014**: Totals MUST always be computed from the current catalog prices; the saved data holds no prices.
- **FR-014a**: Restoring a saved system MUST NOT show any notice; the Save link shows its normal label on
  load.

**Checkout (R20, D-29)**

- **FR-015**: Clicking Checkout MUST show the inline message "Checkout isn’t available in this demo." under
  the Checkout button for 4 seconds. It MUST NOT navigate, MUST NOT change the bundle and MUST NOT save.
- **FR-016**: The message MUST be a polite status message (announced without moving focus); focus MUST stay
  on Checkout (Constitution V).
- **FR-017**: Only one message MUST show at a time; clicking Checkout while it shows MUST restart its
  4 seconds.

**General**

- **FR-018**: Checkout and Save MUST stay native buttons with their design labels and looks from Phase 003;
  the text and element this phase adds that are not in `docs/reference/index.html` (the Checkout message,
  D-29; "Couldn’t save", D-30) MUST follow their decisions and use only existing tokens (Constitution I).
- **FR-019**: Components MUST read and change the bundle only through the existing state hooks (D-22); saving
  and reading saved data MUST use the Phase 001 persistence functions, not a second copy of their rules.

### Key Entities

- **Saved system**: the shopper's last saved bundle — quantity per product variant (> 0 only), active variant
  per product (set ones only), format version, time saved. One per browser; replaced on every Save. Holds
  no prices and no open step (D-09, D-20).
- **Save status**: idle ("Save my system for later"), saved ("Saved ✓", 2 s) or failed ("Couldn’t save",
  2 s); not part of the bundle and never saved.
- **Checkout message**: hidden or shown ("Checkout isn’t available in this demo.", 4 s); not part of the
  bundle and never saved.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: UI test R21/R22: change, save, re-mount the app → same quantities and active variants.
  *(phases.md "Done when" #1.)* At least: "R22: saved quantities and active variants are restored after
  re-mount", "R22: an active variant with 0 units is restored".
- **SC-002**: Changes without saving are not restored after re-mount. *(phases.md "Done when" #2.)* At least:
  "R21: changes without Save are not restored" and "R21: changes after a Save are not restored; the saved
  system is".
- **SC-003**: After Save, "Saved ✓" is visible for 2 seconds (± one frame) and then the label returns;
  a repeated click restarts the 2 seconds; a failed save shows "Couldn’t save" for 2 seconds (tests with a
  controlled clock and a failing storage).
- **SC-004**: Every invalid-data case in US3 loads a working page with the seed or the clamped/zeroed values
  stated there, with no error shown (UI tests with prepared saved data).
- **SC-005**: In 100% of loads with a saved system, the first render shows the saved system (no seed flash).
- **SC-006**: Checkout shows its message in 1 action for 4 seconds (a repeated click restarts them); the
  URL, the bundle and the saved data are the same before and after. Test: "R20: Checkout shows a
  confirmation and changes nothing".
- **SC-007**: A reviewer can complete "configure → save → close tab → open again" and see the same system
  with no other step.
- **SC-008**: `npm run lint && npm run typecheck && npm test && npm run build` pass.

## Assumptions

- **Save format and rules** are the Phase 001 ones (D-09, D-20, D-21): one versioned saved system per
  browser; this phase adds no new stored field.
- **"Saved ✓"** is the exact visible text (with the U+2713 check mark), shown in place of the link label with
  the link's existing type and color; no icon, color change or layout change.
- **Save link stays enabled** during "Saved ✓": disabling it would drop keyboard focus and block a quick
  re-save.
- **No "unsaved changes" indicator**: the design shows none, and the brief does not ask for one.
- **No "clear saved system" control**: not in the brief or design; out of scope.
- **Two tabs** are not kept in sync: the brief asks only for restore on reload or a later visit.
- **Checkout message** (D-29) and **"Couldn’t save"** (D-30) are new UI not in the reference, recorded as
  decisions (Constitution I, FR-018). Both use the typographic apostrophe (U+2019), as the design's copy does.
- **Saving already reports failure**: the Phase 001 save function catches storage errors and returns
  success or failure; this phase shows that result instead of ignoring it.
- **Testing setup**: tests that save must not leak saved data into other tests (to be handled in the plan).
- **Out of scope**: tablet/phone layouts (Phase 005); the API (Phase 006) — saving stays on the client even
  then (R21).
- **Dependencies**: Phase 001 (saved-data format, save and read functions with fallbacks, state providers)
  and Phase 003 (summary with Checkout and Save buttons) are merged. No new dependency is needed.
