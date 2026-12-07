# Quickstart & Validation: Review Panel (Phase 003)

Run these in order to prove the phase is done. Each step names the spec item it checks.
Interfaces: [contracts/component-api.md](./contracts/component-api.md) · data:
[data-model.md](./data-model.md).

## Prerequisites

- Phase 002 merged (builder, shared stepper and price, review column shell). Node ≥ 22.12 (`nvm use` →
  24). `npm install` (no new packages).

## 1. Gates (SC-007)

```bash
npm run lint && npm run typecheck && npm test && npm run build && npm run format:check
```

Expected: all pass, zero lint warnings.

## 2. Behavior tests (SC-002, SC-003, User Stories 1–4)

```bash
npx vitest run src/components shared
```

Expected, at least these tests pass:

- "R19: card + updates the review line and totals"
- "R19: review + updates the card"
- "R19: review − to 0 removes the line and the card's selected border"
- "R18: total recalculates when a quantity changes"
- "R12: two variants of one product show two lines with (Color)"
- "R12: one line left goes back to the plain name"
- "R11: review + on the inactive variant's line keeps the card's active chip" (FR-013)
- "R15: an empty group is hidden" (MicroSD to 0 → no Accessories section)
- "D-27: the plan row has no stepper and shows Cam Unlimited with its accent"
- "D-03: the hub line's buttons are disabled", "D-21: review + is disabled at the cap"
- "FR-014: removing a line moves focus to the next line's −" (+ previous / heading fallbacks)
- "FR-019: savings ≤ 0 hides the savings sentence and the struck total" (modified catalog)
- "D-28: each line's thumbnail uses its thumbLayout preset"
- Schema: "rejects a product without thumbLayout", "thumbLayout equals data-model §1"

Stepper buttons on a card and on its review line share a name on purpose (research R-12): tests query
them through `within(card)` or `within(aside)`, never `screen`.

## 3. First-load numbers (SC-004)

`npm run dev` → http://localhost:5173 with empty localStorage. The panel shows exactly the table in
[data-model.md §4](./data-model.md#4-seed-values-the-panel-must-show-sc-004): total $209.87, struck
$260.79, "as low as $16.66/mo", "Congrats! You’re saving $50.92 on your security bundle!".

## 4. Sync by hand (SC-005, User Stories 2–3)

1. Card Cam v4 "+" → review line 2 · $55.96 (struck $71.96), total $237.85.
2. Review Cam v4 "−" → card shows 1, total $209.87.
3. Cam v4: select Black, "+" → two lines "Wyze Cam v4 (White)" / "(Black)"; review "−" on White → one line
   "Wyze Cam v4", card stays selected with Black pressed.
4. Step 2 plan "−" → Plan group disappears; financing unchanged (one-time items only, D-02), total −$9.99.
5. Step 4 MicroSD "−" twice → Accessories group disappears.

## 5. Keyboard and screen reader (User Story 4)

- Tab from the last builder control: every enabled review "−"/"+" in order, then Checkout, then Save. Hub
  buttons and a "+" at the cap are skipped. Focus ring visible.
- On a line at 1, focus "−" and press Enter: focus lands on the next line's "−" (or previous, or the panel
  heading); never on `<body>`.
- Screen reader: groups announced as sections with an h3; quantity changes announced politely; totals not
  announced.

## 6. Desktop fidelity (SC-001, Constitution I)

At 1440px, compare the review column with `docs/reference/index.html` side by side (two browser windows,
same zoom). Check: label, title and intro; group borders, titles and gaps; thumbnail boxes and crops per
line; name type; stepper (white buttons, disabled hub look, value); line prices (gray struck, purple);
plan row (icon, black bold, purple "Unlimited"); shipping row; badge; pill; totals type and baseline;
savings green; Checkout button; Save link. Allowed differences only: D-01/D-02 numbers ($69.96, $79.96,
$209.87, $260.79, $16.66) and D-28 (Cameras lines 8px apart and centered: prices 4.5px lower).

## 7. Data-driven check (SC-006)

```bash
grep -rnE "Wyze|Cam Unlimited|Fast Shipping|wyze-|cam-unlimited|[0-9]+\.[0-9]{2}" src/components \
  --include=*.ts --include=*.tsx | grep -v "\.test\.tsx"
```

Expected: only fixed UI copy from the design (badge alt "100% Wyze satisfaction guarantee badge") — no
product names, ids or prices. Image sizes (the plan icon's 20×23.704) live in CSS modules, as in the
reference's `.plan__name img`, so they do not match here.
