# Quickstart & Validation: Builder (Phase 002)

Run these in order to prove the phase is done. Each step names the spec item it checks.
Interfaces: [contracts/component-api.md](./contracts/component-api.md) · data:
[data-model.md](./data-model.md).

## Prerequisites

- Phase 001 merged. Node ≥ 22.12 (`nvm use` → 24). `npm install` (no new packages).

## 1. Gates (SC-006)

```bash
npm run lint && npm run typecheck && npm test && npm run build && npm run format:check
```

Expected: all pass, zero lint warnings.

## 2. Behavior tests (SC-002, User Stories 1–4)

```bash
npx vitest run src/components src/app src/domain/money.test.ts shared
```

Expected, at least these tests pass:

- "R4: step 1 is open on load and opening a step closes the others"
- "R4: clicking the open step's header closes it"
- "R5: Next opens the following step and focuses its header"
- "R5: Next on the last step focuses the review heading"
- "FR-006a: a header opened outside the viewport scrolls into view" (+ the inside-viewport case: no scroll)
- "R8: a card with quantity > 0 shows the selected border"
- "R11: switching chip shows the new variant's quantity and keeps the other"
- "R11: + with no active chip presses the first chip and adds 1" (D-19)
- "R3: N selected counts products, not units"
- "R14: a product without variants has no chips"
- "D-03: the hub's stepper is disabled", "D-21: + is disabled at the cap" (plan at 1)
- "D-25: card − is muted at 1 and disabled at 0"
- `formatDisplayPrice`: `0 → FREE`, monthly → `/mo`

## 3. Keyboard and screen reader (SC-003, User Story 5)

Automated (in step 2): Tab from the top reaches step 1's header, every chip, every enabled stepper button,
each Learn More link and the Next button, then step 2's header; Enter and Space toggle a header; collapsed
regions have `inert`.

**By hand in a browser** (jsdom ignores `inert`, research R-03): `npm run dev`, open
`http://localhost:5173`, press Tab through the whole page with only step 1 open → focus never enters
steps 2–4's content. Open step 3 with Enter → its cards are reachable, step 1's are not. With a screen
reader (or the browser's accessibility tree): headers read "Choose your cameras, button, expanded, Step 1
of 4, 2 selected"; chips "White, toggle button, pressed"; Learn More "Learn More about Wyze Cam v4".

## 4. Desktop fidelity (SC-001)

`npm run dev`, window 1440px wide, next to `docs/reference/index.html` (open the file in a second window).
Check, side by side:

- Step 1: label, icon, title, "2 selected" + caret, blue surface, borders.
- Collapsed steps 2–4: height and borders equal the reference (no extra 15px under the header, R-06).
- Cards: image boxes, badge, title, description wrap, Learn More, chips (pressed / not), stepper (muted,
  active, disabled), prices, selected border, row heights, single-card width.
- Accepted differences only as listed in D-24 (named check: Cam v4's text column and price edge).
- Next button: size, border, hover.

## 5. Steps 2–4 (User Story 4)

Open each step: plan card "$12.99/mo" struck + "$9.99/mo", "+" disabled at 1; hub "$29.92" struck + "FREE",
both buttons disabled; Motion Sensor $29.99 × 2; MicroSD alone at single width. Step 4's Next scrolls to the
review column and focuses "Your security system". Repeat with the OS "reduce motion" setting on: no
animation, instant scroll.

## 6. Data-driven (SC-005)

```bash
grep -rnE "wyze|Wyze|cam-unlimited|[0-9]+\.[0-9]{2}" src/components src/app --include=*.tsx --include=*.ts \
  | grep -v "\.test\."
```

Expected: no matches.
