# Data Model: Responsive & Polish (Phase 005)

Only one data change. Layout ranges, card layouts and hit areas are CSS, not data (research R-01).

## Catalog settings (`shared/catalog-schema.ts`, `data/catalog.json`)

| Field | Type | Rule | Value |
|---|---|---|---|
| `settings.pageTitle` | string | required, min length 1 | `"Let’s get started!"` (U+2019) |

- Read once by `App` for the page `h1` (D-33). Never saved; not part of `BundleState`.
- Schema tests: a catalog without `pageTitle`, or with an empty one, fails validation.

## Unchanged

- `BundleState`, reducer, selectors, saved data (`bundle-builder:v1`): no change.
- `ProductCardProps`: loses `layout` (R-01); `productId` only.
- `imageLayout` presets (D-23) are reused by the stacked card for the media radius only (D-36).
