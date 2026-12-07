# Data Model: Review Panel (Phase 003)

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md)

Phase 001's model ([../002-data-state/data-model.md](../002-data-state/data-model.md)) and Phase 002's
catalog changes ([../003-builder/data-model.md](../003-builder/data-model.md)) are unchanged except for the
catalog field below. The bundle state, actions and selectors (`getReviewGroups`, `getTotals`,
`canIncrease`, `canDecrease`) are reused as they are; no new state and no new selector.

## 1. Catalog change (D-28)

| Entity | Field | Before | After | Rule |
| --- | --- | --- | --- | --- |
| Product | `thumbLayout` | — | `"fill" \| "cover" \| "inset-12" \| "inset-8"` | **required** |

Values (from `docs/reference/index.html` lines 1116–1178; D-28):

| Product | `thumbLayout` | Why |
| --- | --- | --- |
| wyze-cam-v4 | `fill` | reference default thumb |
| wyze-cam-pan-v3 | `cover` | `review-item__thumb--cover` |
| wyze-cam-floodlight-v2 | `fill` | no review line in the design |
| wyze-duo-cam-doorbell | `fill` | no review line in the design |
| wyze-battery-cam-pro | `fill` | no review line in the design |
| cam-unlimited | `fill` | unused: the plan row shows an icon (D-27) |
| wyze-sense-motion-sensor | `inset-12` | `review-item__thumb--inset-12` |
| wyze-sense-hub | `inset-8` | `review-item__thumb--short --inset-8` (box 41×40) |
| wyze-microsd-256gb | `fill` | reference default thumb |

Presets (CSS, ported from the reference; `img` alt from data):

| Preset | Box | Image |
| --- | --- | --- |
| `fill` | 41×41, white, radius 5, overflow hidden | 100% × 100%, radius 5 |
| `cover` | same | as `fill` + `object-fit: cover` |
| `inset-12` | same | absolute, top/left 12%, 76% × 76% |
| `inset-8` | 41×**40** | absolute, top/left 8.33%, 83.33% × 83.33% |

## 2. Derived data used (Phase 001, unchanged)

- `getReviewGroups(catalog, state)` → `ReviewGroupView[]` (`id`, `title`, `lines`), groups in catalog
  order, empty groups omitted; `ReviewLine` = `key`, `productId`, `variantId`, `name` (D-08), `image`
  (variant image else product image), `quantity`, `priceCents`, `compareAtCents` (falls back to price),
  `billing`, `locked`.
- `getTotals(catalog, state)` → `totalCents`, `preDiscountCents`, `savingsCents`,
  `financingMonthlyCents` (D-01, D-02, D-16).
- `canIncrease` / `canDecrease(catalog, state, productId, variantId)` → stepper enabled states (D-03,
  D-21).

## 3. View models (component hooks, not stored)

| Hook | Returns | Rules |
| --- | --- | --- |
| `useReviewPanel()` | `headingId`, `groups: { id, title, rows: { key, kind: "product" \| "plan", line }[] }[]` | `kind = "plan"` when `line.billing === "monthly"` (research R-02) |
| `useReviewLine({ line })` | `name`, `image {src, alt}`, `thumbClass`, `quantity`, `canIncrease`, `canDecrease`, `increaseLabel`, `decreaseLabel`, `price`, `compareAtPrice?`, `billing`, `increase()`, `decrease(event)` | `compareAtPrice` only when the product has one (R-07); labels per FR-011; `decrease` moves focus before removing the line (R-06) |
| `usePlanRow({ line })` | `icon`, `titleStart`, `titleAccent?`, `price`, `compareAtPrice?` | `titleStart` = title without the accent, its trailing space as U+00A0 (R-11) |
| `useShippingRow()` | `title`, `icon`, `price`, `compareAtPrice` | from `catalog.settings.shipping` |
| `useSummary()` | `financingText`, `totalText`, `preDiscountText?`, `savingsText?` | pre-discount and savings absent when `savingsCents <= 0` (FR-019); all via `formatPrice` (R-10) |

## 4. Seed values the panel must show (SC-004)

| Row | Qty | Struck | Price |
| --- | --- | --- | --- |
| Wyze Cam v4 | 1 | $35.98 | $27.98 |
| Wyze Cam Pan v3 | 2 | $79.96 | $69.96 (D-01) |
| Wyze Sense Motion Sensor | 2 | — | $59.98 |
| Wyze Sense Hub (Required) | 1 (locked) | $29.92 | FREE |
| Wyze MicroSD Card (256GB) | 2 | — | $41.96 |
| Cam Unlimited (plan row) | — | $12.99/mo | $9.99/mo |
| Fast Shipping | — | $5.99 | FREE |
| Summary | — | $260.79 | $209.87 · as low as $16.66/mo · saving $50.92 |
