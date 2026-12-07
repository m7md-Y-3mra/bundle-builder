# Data Model: Persistence & Checkout (Phase 004)

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md)

No catalog or domain type changes. This phase uses the saved-data format from Phase 001 and adds two pieces
of UI state that are never saved.

## Saved system (existing, D-09 / D-20)

Stored in `localStorage` under `bundle-builder:v1` by `saveBundle()`; read by `readSavedBundle()`. Full
format and load rules: [contracts/saved-data.md](./contracts/saved-data.md).

| Field            | Type                                | Rule                                                       |
| ---------------- | ----------------------------------- | ---------------------------------------------------------- |
| `version`        | `1`                                 | Any other value → seed (D-09)                              |
| `savedAt`        | ISO string                          | Written on save; not read by the UI                        |
| `quantities`     | `{ "productId:variantId": number }` | Only lines with qty > 0 (D-20)                             |
| `activeVariants` | `{ productId: variantId \| null }`  | Only non-null values are written (D-20); `null` is accepted |

- One saved system per browser; each Save replaces it (FR-003).
- Holds no prices (FR-014) and no open step (FR-001, FR-013).

**Lifecycle**

```text
(none) ──Save ok──▶ saved v1 ──Save ok──▶ saved v1 (replaced)
                       │
                       └─ load ─▶ readSavedBundle ─▶ valid → createInitialState(catalog, snapshot)
                                                    └ invalid / unreadable → createInitialState(catalog) (seed)
Save failed → stored value unchanged
```

## Bundle state on load (existing)

`BundleState = { quantities, activeVariants }` from `createInitialState(catalog, readSavedBundle(catalog))`,
computed once in `BundleProvider`'s lazy init (R-02). `normalizeSnapshot` applies: missing line → 0, over
cap → cap, locked → seed quantity, units without active variant → first variant with units (D-19 – D-21).

## Save status (new, UI only — `use-summary.ts`)

`Flash<"saved" | "failed"> = { value, id } | null`

| State     | Save link text               | Hidden status text | Lasts                      |
| --------- | ---------------------------- | ------------------ | -------------------------- |
| `null`    | "Save my system for later"   | (empty)            | until the next click       |
| `"saved"` | "Saved ✓"                    | "Saved ✓"          | 2000 ms (`SAVE_FEEDBACK_MS`) |
| `"failed"`| "Couldn’t save"              | "Couldn’t save"    | 2000 ms                    |

Transitions: click → `saveBundle(state)` → `true` ⇒ `"saved"`, `false` ⇒ `"failed"`, `id + 1`, timer
(re)starts. Timer end ⇒ `null`. Unmount ⇒ timer cleared. Bundle changes do not touch it (spec Q4).

## Checkout message (new, UI only — `use-summary.ts`)

`Flash<true> = { value: true, id } | null`

| State  | Visible message (role="status")              | Lasts                          |
| ------ | -------------------------------------------- | ------------------------------ |
| `null` | (empty, takes no space)                      | until the next click           |
| shown  | "Checkout isn’t available in this demo."     | 4000 ms (`CHECKOUT_MESSAGE_MS`) |

Transitions: click ⇒ shown, `id + 1`, timer (re)starts (one message at a time). Timer end ⇒ `null`.
Unmount ⇒ timer cleared. Never dispatches, never saves (FR-015).

## Summary view (changed — `summary.types.ts`)

Fields added to `SummaryView` (existing fields unchanged):

| Field             | Type                                  | Meaning                                                 |
| ----------------- | ------------------------------------- | ------------------------------------------------------- |
| `saveLabel`       | `string`                              | Now dynamic: label, "Saved ✓" or "Couldn’t save"        |
| `saveStatus`      | `{ text: string; key: number } \| undefined` | Text for the hidden status region while a result shows |
| `checkoutMessage` | `{ text: string; key: number } \| undefined` | Text for the visible status region while shown          |
| `onSave`          | `() => void`                          | Save click handler                                      |
| `onCheckout`      | `() => void`                          | Checkout click handler                                  |

## Constants (changed — `summary.constants.ts`)

`SAVED_LABEL = "Saved ✓"`, `SAVE_FAILED_LABEL = "Couldn’t save"`, `SAVE_FEEDBACK_MS = 2000`,
`CHECKOUT_MESSAGE = "Checkout isn’t available in this demo."`, `CHECKOUT_MESSAGE_MS = 4000`. Apostrophes are
U+2019 (spec Assumptions).
