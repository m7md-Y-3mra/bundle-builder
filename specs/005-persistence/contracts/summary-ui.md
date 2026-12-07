# Contract: Summary — Save and Checkout (DOM, accessibility, timing)

Component: `src/components/review-panel/components/summary/` (private child of `review-panel`). No props
(reads the catalog and state through the hooks, D-22). Values from [data-model.md](../data-model.md).

## DOM (desktop; only the parts this phase changes)

```html
<div class="root">                                   <!-- flex column, gap 8px (reference .summary) -->
  <div class="card">
    …totals (unchanged)…
    <div class="checkout">                            <!-- flex column, gap 4px -->
      <p class="savings">Congrats! …</p>             <!-- unchanged; only when savings > 0 -->
      <div>                                           <!-- NEW plain wrapper: as tall as the button when the message is empty -->
        <button type="button" class="primary">Checkout</button>
        <p class="message" role="status"></p>       <!-- NEW: always rendered; empty = 0 height, no margin -->
      </div>
    </div>
  </div>
  <button type="button" class="save">Save my system for later</button>
  <p class="visually-hidden" role="status"></p>     <!-- NEW: always rendered; out of flow -->
</div>
```

- While shown, the message holds `<span key={id}>Checkout isn’t available in this demo.</span>` and gets
  `margin-top: var(--space-4)` (`.message:not(:empty)`); style per research R-06.
- While a save result shows, the hidden region holds `<span key={id}>Saved ✓</span>` (or "Couldn’t save").
- Live regions use `role="status"`, which carries an implicit `aria-live="polite"` under ARIA (Constitution V,
  D-29); no explicit `aria-live` attribute is added. The totals stay outside every live region (Phase 003
  FR-021).
- With both regions empty, the layout at 1440px is identical to `docs/reference/index.html` (checked by
  hand, quickstart §6).

## Behavior

| Action                          | Result                                                                                                  | Req.              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------- |
| Click / Enter / Space on Save   | `saveBundle(state)`; button text and hidden status = "Saved ✓" (true) or "Couldn’t save" (false), 2000 ms | FR-001, FR-004, FR-005, FR-008 |
| Save again during the 2000 ms   | saves again; new result; 2000 ms restart; new `<span>` (announced again)                                | FR-006            |
| Quantity / chip change during the 2000 ms | no effect on the text or timer; nothing saved                                                  | FR-002, FR-004    |
| Click / Enter / Space on Checkout | message shown 4000 ms; no dispatch, no save, no navigation                                            | FR-015, FR-016    |
| Checkout again while shown      | one message; 4000 ms restart; new `<span>`                                                              | FR-017            |
| Unmount while a text shows      | all timers cleared (`vi.getTimerCount() === 0`)                                                         | FR-008a           |
| Focus                           | stays on the button that was activated, in every case                                                  | FR-007, FR-016    |
| Initial render (saved or not)   | Save shows its label; both status regions empty                                                         | FR-014a           |

## Accessible names

- `button "Save my system for later"` → `button "Saved ✓"` / `button "Couldn’t save"` while the result shows
  (same element; focus kept).
- `button "Checkout"` (never changes).
- Two `status` regions without names; tests find them with `within(summary)` and by text, never by
  `getByRole("status")` alone (the App can also have its loading status).
