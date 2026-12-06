# Data Model: Data & State (Phase 001)

**Feature**: [spec.md](./spec.md) · **Research**: [research.md](./research.md)

Money is integer **cents** everywhere. Types for catalog data come from `z.infer` in
`shared/catalog-schema.ts` (AGENTS.md); domain types live in `src/domain/`.

## 1. Catalog (`data/catalog.json`, validated by `catalogSchema`)

```text
Catalog
├── steps: Step[]                 ordered (display order)
├── reviewGroups: ReviewGroup[]   ordered (review panel order)
├── products: Product[]           ordered (order inside a step and inside a group)
├── seed: BundleSnapshot
└── settings: Settings
```

### Step

| Field | Type | Rule |
|---|---|---|
| `id` | string | unique; kebab-case |
| `title` | string | e.g. "Choose your cameras" |
| `icon` | string | `/assets/…` URL |
| `nextLabel` | string | e.g. "Next: Choose your plan"; step 4 = "Next: Review your system" (D-07) |

"Step X of 4" is derived from the position, not stored.

### ReviewGroup

| Field | Type | Rule |
|---|---|---|
| `id` | string | unique |
| `title` | string | "Cameras", "Sensors", "Accessories", "Plan" |

### Product

| Field | Type | Rule |
|---|---|---|
| `id` | string | unique; kebab-case |
| `stepId` | string | must name a step |
| `groupId` | string | must name a review group |
| `title` | string | verbatim from the design |
| `titleAccent` | string? | suffix of `title` shown in the accent color; refine: `title.endsWith(titleAccent)` |
| `description` | string? | only where the design has one (step 1) |
| `learnMoreUrl` | string? | only where the design shows "Learn More" |
| `image` | `{ src, alt }` | product image; `alt` may be `""` only for a decorative icon (plan) |
| `price` | int ≥ 0 | unit price, cents |
| `compareAtPrice` | int ≥ 0? | unit compare-at, cents |
| `badge` | string? | e.g. "Save 22%" |
| `billing` | `"once" \| "monthly"` | `monthly` = recurring, excluded from financing (D-02) |
| `variants` | Variant[]? | ≥ 2 when present; order = chip order |
| `locked` | boolean? | quantity never changes (D-03) |
| `maxQuantity` | int ≥ 1? | lowers the line cap (D-03, D-21) |

### Variant

| Field | Type | Rule |
|---|---|---|
| `id` | string | unique within the product; never `"default"` |
| `label` | string | "White", "Grey", "Black" |
| `swatch` | `{ src }` | chip thumbnail (decorative) |
| `image` | `{ src, alt }`? | line image; falls back to the product image (D-08) |

### Settings

| Field | Type | Value |
|---|---|---|
| `financingMonths` | int ≥ 1 | 12 (D-02) |
| `maxQuantityPerLine` | int ≥ 1 | 10 (D-21) |
| `shipping` | `{ title, icon, price, compareAtPrice }` | "Fast Shipping", `/assets/icon-delivery.svg`, 0, 599 |

### Catalog content (R24, FR-003 … FR-005)

| id | step → group | price / compare | badge | variants (chip order) | rules |
|---|---|---|---|---|---|
| `wyze-cam-v4` | cameras → cameras | 2798 / 3598 | Save 22% | white, grey, black | |
| `wyze-cam-pan-v3` | cameras → cameras | 3498 / 3998 (D-01) | Save 12% | white, black | |
| `wyze-cam-floodlight-v2` | cameras → cameras | 6998 / 8998 | Save 22% | white, black | |
| `wyze-duo-cam-doorbell` | cameras → cameras | 6998 / — | — | — | |
| `wyze-battery-cam-pro` | cameras → cameras | 8998 / — | — | white, black | |
| `cam-unlimited` | plan → plan | 999 / 1299 | — | — | `billing: monthly`, `maxQuantity: 1`, `titleAccent: "Unlimited"` |
| `wyze-sense-motion-sensor` | sensors → sensors | 2999 / — | — | — | |
| `wyze-sense-hub` | sensors → sensors | 0 / 2992 | — | — | `locked: true` |
| `wyze-microsd-256gb` | extra-protection → accessories | 2098 / — | — | — | |

Steps: `cameras` (icon-cameras.svg), `plan` (icon-plan.svg), `sensors` (icon-sensors.svg),
`extra-protection` (icon-extra-protection.svg). Review groups in order: `cameras`, `sensors`,
`accessories`, `plan`. Titles, descriptions, alt texts and image files: copied from
`docs/reference/index.html` (see [contracts/catalog-json.md](./contracts/catalog-json.md)).

### Cross-reference rules (`superRefine`, FR-006)

1. Ids unique: steps, review groups, products; variant ids unique within a product.
2. `stepId` and `groupId` exist; every step has ≥ 1 product.
3. No variant id equals `"default"`; `titleAccent`, when present, ends `title`.
4. Seed line keys name a product and one of its variants (`default` only when it has none).
5. Seed quantities are integers in `0 … lineCap` (D-21).
6. Seed active variants: key is a product with variants; value is one of its variant ids or `null`.

## 2. Bundle snapshot (shared shape for seed and saved data)

```ts
type BundleSnapshot = {
  quantities: Record<LineKey, number>;            // sparse: only lines > 0 need to appear
  activeVariants: Record<ProductId, VariantId | null>; // sparse: missing = null
};
```

Seed (FR-005, D-19):

```json
{
  "quantities": {
    "wyze-cam-v4:white": 1,
    "wyze-cam-pan-v3:white": 2,
    "cam-unlimited:default": 1,
    "wyze-sense-motion-sensor:default": 2,
    "wyze-sense-hub:default": 1,
    "wyze-microsd-256gb:default": 2
  },
  "activeVariants": { "wyze-cam-v4": "white", "wyze-cam-pan-v3": "white" }
}
```

## 3. Line key (`src/domain/line-key.ts`)

- `LineKey` = `` `${productId}:${variantId}` ``; `variantId = "default"` for products without variants.
- A product's lines: one per variant in catalog order, or the single `default` line.

## 4. Bundle state (`src/domain/bundle-reducer.ts`)

```ts
type BundleState = {
  quantities: Record<LineKey, number>;                 // sparse: only > 0; missing = 0
  activeVariants: Record<ProductId, VariantId | null>; // dense over products with variants
};
```

Invariants (always true after `createInitialState` and after every action):

- Every key in `quantities` names a real line; every value is an integer in `1 … lineCap`.
- A locked product's line equals its seed quantity.
- `activeVariants` has exactly one entry per product with variants; the value is one of its variants or
  `null`. Products without variants have no entry.
- An active variant is `null` **only when the product's total quantity is 0**. The reducer keeps this
  (the first "+" sets it, D-19; nothing resets it), and `normalizeSnapshot` enforces it for input data.

`lineCap(product, settings) = min(settings.maxQuantityPerLine, product.maxQuantity ?? ∞)` (D-21).

### `normalizeSnapshot(catalog, snapshot) → BundleState`

Applied to the seed and to saved data (D-20, D-21):

| Input | Result |
|---|---|
| line missing | 0 (absent) |
| quantity > `lineCap` | `lineCap` |
| locked product (any value or missing) | its seed quantity |
| active variant missing, product total = 0 | `null` |
| active variant missing, product total > 0 | first variant (catalog order) with quantity > 0 |
| active variant not a variant of the product *(defensive only: the schema and `readSavedBundle` reject unknown ids first)* | treated as missing |

### Actions and transitions

| Action | Effect | No-op (same state object) when |
|---|---|---|
| `changeQuantity { productId, variantId, delta: +1 }` | line + 1; if the product has variants and its active variant is `null`, set it to `variantId` (D-19) | unknown product/variant, locked, line at `lineCap` |
| `changeQuantity { productId, variantId, delta: -1 }` | line − 1; key removed at 0 | unknown product/variant, locked, line at 0 |
| `selectVariant { productId, variantId }` | `activeVariants[productId] = variantId`; quantities untouched (R11, R12) | unknown product/variant, product without variants, already active |

There is no transition back to `null` (D-19).

## 5. Derived values (`src/domain/selectors.ts`) — never stored (Principle III)

| Selector | Returns | Rule |
|---|---|---|
| `getLineQuantity(state, productId, variantId)` | int | `quantities[key] ?? 0` |
| `getProductTotalQuantity(catalog, state, productId)` | int | sum over the product's lines |
| `isProductSelected(…)` | boolean | total > 0 (D-05) |
| `getStepSelectedCount(catalog, state, stepId)` | int | products in step with total > 0 (R3) |
| `getCardVariantId(catalog, state, productId)` | VariantId | active, else first variant, else `default` (D-19) |
| `getCardQuantity(…)` | int | active line quantity; 0 when active is `null` (R11) |
| `getLineCap(catalog, productId)` | int | see `lineCap` |
| `canIncrease(catalog, state, productId, variantId)` | boolean | not locked and quantity < cap |
| `canDecrease(…)` | boolean | not locked and quantity > 0 |
| `getReviewGroups(catalog, state)` | `ReviewGroupView[]` | groups in data order; empty groups omitted |
| `getTotals(catalog, state)` | `Totals` | see below |

```ts
type ReviewLine = {
  key: LineKey; productId: ProductId; variantId: VariantId;
  name: string;            // title, + " (Label)" when the product has ≥ 2 lines (D-08)
  image: { src: string; alt: string }; // variant image ?? product image (D-08)
  quantity: number;
  priceCents: number;      // unit price × qty
  compareAtCents: number;  // unit compare-at × qty, or priceCents (D-16)
  billing: "once" | "monthly";
  locked: boolean;
};
type ReviewGroupView = { id: string; title: string; lines: ReviewLine[] };
type Totals = {
  totalCents: number;           // Σ line price + shipping price
  preDiscountCents: number;     // Σ line compare-at (no shipping)
  savingsCents: number;         // preDiscount − total
  financingMonthlyCents: number; // round-half-up(Σ line price where billing = once ÷ financingMonths)
};
```

Seed check (SC-001): total 20987 · pre-discount 26079 · savings 5092 · financing 1666.

## 6. Saved bundle (`localStorage["bundle-builder:v1"]`, `src/domain/persistence.ts`)

```ts
type SavedBundle = {
  version: 1;
  savedAt: string;                          // ISO 8601
  quantities: Record<LineKey, number>;      // only lines > 0; int ≥ 0 accepted on read
  activeVariants: Record<ProductId, VariantId>; // only non-null; null also accepted on read
};
```

Read outcome (D-09, D-20, D-21):

| Saved data | `readSavedBundle` | Initial state |
|---|---|---|
| nothing / storage throws / bad JSON | `null` | seed |
| wrong `version` or shape, negative or non-integer quantity | `null` | seed |
| unknown product, variant or line key in `quantities`, or unknown product key / variant value in `activeVariants` | `null` | seed |
| over-cap quantity, missing line, locked product with another value, units without an active variant | snapshot | normalized (clamp / 0 / seed qty / first line with units active) |
| valid | snapshot | restored exactly |

## 7. App shell load state (`src/app/app.types.ts`)

```ts
type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; catalog: Catalog };
```

`loading → ready` when `fetchCatalog()` resolves; `loading → error` when it rejects (network or schema).
No retry in this phase (reload the page).
