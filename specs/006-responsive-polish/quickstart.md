# Quickstart: validate Phase 005

Prerequisites: Node 24 (`.nvmrc`), `npm install`, `npm run dev` → http://localhost:5173. Use a Chromium-based
browser with DevTools (responsive mode + touch emulation). Values to check: [contracts/responsive-ui.md](./contracts/responsive-ui.md).

## §0 Baseline at 1440px (before the first change)

1. 1440×900, seed state (clear `localStorage`), step 1 open.
2. Note from DevTools the boxes (x, y, width, height) of: `main`, each step, each card, the Battery Cam Pro
   card, the review panel, the summary. Take a full-page screenshot and keep it outside the repo.
3. After every layout commit, repeat and compare: no box may move (SC-007).

## §1 Automated

`npm run lint && npm run typecheck && npm test && npm run format:check && npm run build` — all pass (SC-008).
New/changed tests: card markup has no layout dependency, one grid per step, D-04 count in the description,
D-33 heading from the catalog, schema `pageTitle` (SC-006).

## §2 No sideways scroll (SC-001)

At 1440, 1196, 1196 with a classic scrollbar (Windows, or Chromium on Linux with overlay scrollbars off),
1195, 1100, 1024, 900, 769, 768, 390, 360, 320px: `document.documentElement.scrollWidth <=
window.innerWidth` in the console, nothing clipped, chips / long names / totals wrap. Repeat with step 1
open and with step 3 open.

## §3 Layouts

- 1195px and 900px: review below, 3-column stacked cards; step 2 shows one card in the first column (D-34).
- 320px, step 2 open: the plan card's price is under the stepper, right-aligned, nothing cut off (D-36).
- 768px and 390px: heading "Let’s get started!" visible; row cards one per row; collapsed steps show
  "N selected" + down caret; review panel and open step with square corners.
- 1196px: desktop two columns; heading hidden.

## §4 Resize without reset (SC-005, FR-013)

Change quantities, open step 3, click Save; within 2 s drag the window from 1300px to 700px and back: state,
open step, focus and "Saved ✓" stay; no jump on first load at any width.

## §5 Phone flow (SC-004)

At 390px: add a camera → switch its color → Next through every step → Checkout → Save, by touch emulation.

## §6 Touch hit areas (SC-009)

Touch emulation on: tap just outside a card "+" (within its grown area) → it increments; tap between a chip
and the stepper → exactly one control reacts. Mouse: hit areas are the visible size.

## §7 Fidelity and README

- Tick `docs/fidelity-checklist.md` at 1440px and at 1195 / 1024 / 390px (SC-002, SC-007).
- Clone the repo into a new empty folder and follow `README.md` literally (SC-003).
