# Quickstart: validate Persistence & Checkout (Phase 004)

**Feature**: [spec.md](./spec.md) · **Contracts**: [saved-data](./contracts/saved-data.md),
[summary-ui](./contracts/summary-ui.md)

## Prerequisites

- Node 24 (`.nvmrc`), `npm install` done, branch `005-persistence`.
- Phase 001 (persistence functions) and Phase 003 (summary) merged — they are on `main`.

## 1. Gates (SC-008)

```bash
npm run lint && npm run typecheck && npm test && npm run build && npm run format:check
```

Expected: all pass, zero lint warnings.

## 2. Automated checks by success criterion

```bash
npx vitest run src/app/app.test.tsx src/state/bundle-provider.test.tsx \
  src/components/review-panel/components/summary/summary.test.tsx src/domain/persistence.test.ts
```

| SC     | Test names to find (in the files above)                                                                                     |
| ------ | --------------------------------------------------------------------------------------------------------------------------- |
| SC-001 | "R22: saved quantities and active variants are restored after re-mount", "R22: an active variant with 0 units is restored" |
| SC-002 | "R21: changes without Save are not restored", "R21: changes after a Save are not restored; the saved system is"           |
| SC-003 | "FR-004: Saved ✓ shows for 2 seconds, then the label returns", "FR-006: a second Save restarts the 2 seconds", "FR-008: a failed save shows Couldn’t save for 2 seconds and keeps the old saved data" |
| SC-004 | "R22: invalid saved data loads the seed", "R22: unknown ids load the seed", "R22: over-cap loads at the cap", "R22: an all-zero saved bundle loads as zeros", "R22: a product added after saving loads as 0", "R22: unreadable storage loads the seed" |
| SC-005 | "FR-009: the first render is the saved system (no seed flash)" (provider, synchronous)                                    |
| SC-006 | "R20: Checkout shows a confirmation and changes nothing", "FR-017: a second Checkout restarts the 4 seconds"               |
| FR-008a | "FR-008a: unmount clears the message timers"                                                                             |

## 3. Manual: save → close → open (SC-007, US1)

1. `npm run dev`, open http://localhost:5173 in a private window (empty storage).
2. Cam v4 "+" (2), Pan v3 → Black chip, MicroSD "−" twice (0). Note the total.
3. Click "Save my system for later" → text reads "Saved ✓", back to the label after ~2 s.
4. DevTools → Application → Local Storage → `bundle-builder:v1` matches the example in
   [saved-data.md](./contracts/saved-data.md) (plus `savedAt`).
5. Close the tab, open the URL again → same cards (Cam v4 White 2, Pan v3 Black 0), review lines, total;
   step 1 open; no notice; Save shows its label.

## 4. Manual: no autosave (US2)

1. After §3, change any quantity, do **not** save, reload → the saved system from §3, not the change.
2. DevTools → delete the key, reload → seed: total $209.87.
3. Change quantities, open/close steps, click Checkout, reload → still the seed (nothing saved).

## 5. Manual: failures (US3, D-30)

1. DevTools console: `localStorage.setItem("bundle-builder:v1", "{broken")`, reload → seed, no error shown.
2. Block site data for localhost in the browser settings, reload → seed, no error; click Save →
   "Couldn’t save" for ~2 s; page keeps working. Unblock afterwards.

## 6. Manual: Checkout and fidelity (US4, Constitution I)

1. Click Checkout → "Checkout isn’t available in this demo." under the button (12px, label color, centered),
   gone after ~4 s; URL unchanged; bundle unchanged.
2. Click Checkout twice within 4 s → one message; it stays ~4 s after the second click.
3. At 1440px with no message showing, compare the summary with `docs/reference/index.html` side by side: the
   Checkout button and Save link are at the same positions as before this phase (empty status regions take no
   space).
4. With the Save text showing "Saved ✓" / "Couldn’t save", the link keeps its italic, underlined label look.

## 7. Manual: keyboard and screen reader (US5)

1. Tab to Save, press Enter, then Space → "Saved ✓" each time, focus stays on the link.
2. Tab to Checkout, press Enter → message shows, focus stays on Checkout.
3. With a screen reader (VoiceOver / NVDA): Save announces "Saved ✓" (again on a repeat press); Checkout
   announces the message; changing quantities does not announce totals.

## 8. Wrap-up

Tick Phase 004 in `docs/phases.md` when §1–§7 pass.
