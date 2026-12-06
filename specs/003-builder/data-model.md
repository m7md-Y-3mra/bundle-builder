# Data Model: Builder (Phase 002)

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md)

Phase 001's model ([../002-data-state/data-model.md](../002-data-state/data-model.md)) is unchanged except
for the catalog fields below. The bundle state, actions and selectors are reused as they are.

## 1. Catalog changes (D-23)

| Entity | Field | Before | After | Rule |
| --- | --- | --- | --- | --- |
| Step | `icon` | `string` (path) | `{ src: string; width: number; height: number }` | `src` non-empty and exists in `public/`; width/height > 0, decimals allowed |
| Product | `imageLayout` | — | `"portrait" \| "portrait-tall" \| "square"` | **required** |
| Variant | `swatch.width`, `swatch.height` | — | `number` (optional each) | > 0, decimals allowed; missing → 22 |

Values (from `docs/reference/index.html`):

| Step | `icon.src` | width × height |
| --- | --- | --- |
| cameras | `/assets/icon-cameras.svg` | 26 × 26 |
| plan | `/assets/icon-plan.svg` | 26 × 27 |
| sensors | `/assets/icon-sensors.svg` | 27.55 × 27.55 |
| extra-protection | `/assets/icon-extra-protection.svg` | 19.47 × 21.5 |

| Product | `imageLayout` |
| --- | --- |
| wyze-cam-v4, wyze-cam-pan-v3 | `portrait` |
| wyze-cam-floodlight-v2 | `portrait-tall` |
| wyze-duo-cam-doorbell, wyze-battery-cam-pro | `square` |
| cam-unlimited, wyze-sense-motion-sensor, wyze-sense-hub, wyze-microsd-256gb | `square` (no design, D-03) |

| Variant (swatch) | width × height |
| --- | --- |
| wyze-cam-v4 · white | 28 × 28 |
| wyze-cam-v4 · grey | 28 × 27 |
| wyze-cam-v4 · black | 23 × 22 |
| wyze-cam-floodlight-v2 · white | 24 × 25 |
| every other swatch | not set → 22 × 22 |

The chip box stays 63×26 with centered content and visible overflow, so Cam v4 White's 28px thumbnail
extends 1px past the chip's top and bottom edges, as in the reference (D-23).

## 2. UI state (not saved, not in the bundle state)

| Owner | State | Type | Initial | Transitions |
| --- | --- | --- | --- | --- |
| `useBuilder` | `openStepId` | `string \| null` | first catalog step id | `toggle(id)`: `id === open ? null : id` · `next(id)`: following step id, or `null` on the last step |
| `useBuilder` | pending scroll | ref `{ target, mode: "start" \| "nearest-if-outside" } \| null` | `null` | set by `toggle`/`next`; run on `transitionend` of the closing region, fallback timer, or at once (reduced motion / nothing was open); then cleared |

## 3. View models (derived in hooks, never stored)

**Step view** (`useBuilder`, per catalog step): `{ step, index, total, open, selectedCount, pairs, single }`,
where `selectedCount = getStepSelectedCount(...)`, `pairs: string[][]` (product ids in rows of two, catalog
order) and `single: string | undefined` (an odd last product, drawn alone at single width).

**Product card view** (`useProductCard(productId)`):

| Field | Source |
| --- | --- |
| `product` | `useCatalog()` lookup |
| `selected` | `isProductSelected` (D-05) |
| `cardVariantId` | `getCardVariantId` (active, else first, else `default`; D-19) |
| `hasActiveVariant` | `state.activeVariants[productId] != null` |
| `chips` | `product.variants` → `{ id, label, swatch: { src, width, height } (defaults 22), pressed: id === activeVariant }` |
| `quantity` | `getCardQuantity` |
| `canIncrease` / `canDecrease` | selectors on `(productId, cardVariantId)` (D-03, D-21) |
| `increaseLabel` / `decreaseLabel` | [research.md R-10](./research.md) table |
| handlers | `selectVariant(id)`, `increase()`, `decrease()` → `dispatch(...)` with explicit `variantId` |

**Stepper look** (`useQuantityStepper`, card variant): `minusMuted = quantity <= 1`, `plusMuted =
!canIncrease` (D-25).

**Price text**: `formatDisplayPrice(cents, billing)` → `"FREE"` | `"$9.99/mo"` | `"$27.98"`.
