# Contract: `data/catalog.json`

Validated by `catalogSchema` in `shared/catalog-schema.ts` (client now, server in Phase 006, D-13).
Field rules: [data-model.md §1](../data-model.md#1-catalog-datacatalogjson-validated-by-catalogschema).
Every string below is copied from `docs/reference/index.html`; every `src` exists in `public/`.

## Steps (in order)

| id | title | icon | nextLabel |
|---|---|---|---|
| `cameras` | Choose your cameras | `/assets/icon-cameras.svg` | Next: Choose your plan |
| `plan` | Choose your plan | `/assets/icon-plan.svg` | Next: Choose your sensors |
| `sensors` | Choose your sensors | `/assets/icon-sensors.svg` | Next: Add extra protection |
| `extra-protection` | Add extra protection | `/assets/icon-extra-protection.svg` | Next: Review your system |

## Review groups (in order)

`cameras` "Cameras" · `sensors` "Sensors" · `accessories` "Accessories" · `plan` "Plan"

## Products (in order)

| id | title | description | image `src` · `alt` |
|---|---|---|---|
| `wyze-cam-v4` | Wyze Cam v4 | The clearest Wyze Cam ever made. | `/assets/wyze-cam-v4.png` · Wyze Cam v4 indoor/outdoor security camera in white |
| `wyze-cam-pan-v3` | Wyze Cam Pan v3 | 360° pan and 180° tilt security camera. | `/assets/wyze-cam-pan-v3.png` · Wyze Cam Pan v3 pan and tilt security camera in white |
| `wyze-cam-floodlight-v2` | Wyze Cam Floodlight v2 | 2K floodlight camera with a 160° wide-angle view for your garage. | `/assets/wyze-cam-floodlight-v2.png` · Wyze Cam Floodlight v2 camera with two floodlights in white |
| `wyze-duo-cam-doorbell` | Wyze Duo Cam Doorbell | Two cameras. Two views. Double the porch protection. | `/assets/wyze-duo-cam-doorbell.png` · Wyze Duo Cam Doorbell with chime in black |
| `wyze-battery-cam-pro` | Wyze Battery Cam Pro | Protect anywhere. See everything in 2.5K HDR. No power outlet or electrician needed. | `/assets/wyze-battery-cam-pro.png` · Wyze Battery Cam Pro wire-free security camera in white |
| `cam-unlimited` | Cam Unlimited | — | `/assets/icon-cam-unlimited.svg` · *(empty, decorative)* |
| `wyze-sense-motion-sensor` | Wyze Sense Motion Sensor | — | `/assets/wyze-sense-motion-sensor.png` · Wyze Sense Motion Sensor |
| `wyze-sense-hub` | Wyze Sense Hub (Required) | — | `/assets/wyze-sense-hub.png` · Wyze Sense Hub |
| `wyze-microsd-256gb` | Wyze MicroSD Card (256GB) | — | `/assets/wyze-microsd-256gb.png` · Black 256GB Wyze microSD card, Class 10 and UHS-3 (U3) |

`cam-unlimited` has `titleAccent: "Unlimited"` (purple in the reference review row).
The five step-1 products have `learnMoreUrl: "#"` (the reference link target). Line breaks in the
reference markup (`<br>`, `&nbsp;`) are layout, not data; Phase 002 handles them in CSS if needed.

Prices, badges, billing and rules: [data-model.md "Catalog content"](../data-model.md#catalog-content-r24-fr-003--fr-005).

## Variants (chip order)

| product | id · label · swatch `src` |
|---|---|
| `wyze-cam-v4` | `white` · White · `/assets/swatch-cam-v4-white.png`; `grey` · Grey · `/assets/swatch-cam-v4-grey.png`; `black` · Black · `/assets/swatch-cam-v4-black.png` |
| `wyze-cam-pan-v3` | `white` · White · `/assets/swatch-cam-pan-v3-white.png`; `black` · Black · `/assets/swatch-cam-pan-v3-black.png` |
| `wyze-cam-floodlight-v2` | `white` · White · `/assets/swatch-floodlight-white.png`; `black` · Black · `/assets/swatch-floodlight-black.png` |
| `wyze-battery-cam-pro` | `white` · White · `/assets/wyze-battery-cam-pro.png`; `black` · Black · `/assets/swatch-battery-cam-pro-black.png` |

No variant has an `image` (no per-color product images exist); lines use the product image (D-08).

## Seed and settings

Seed: [data-model.md §2](../data-model.md#2-bundle-snapshot-shared-shape-for-seed-and-saved-data).
Settings: `financingMonths: 12`, `maxQuantityPerLine: 10`, `shipping: { title: "Fast Shipping",
icon: "/assets/icon-delivery.svg", price: 0, compareAtPrice: 599 }`.

## Exports of `shared/catalog-schema.ts`

```ts
export const catalogSchema;          // root schema incl. cross-reference superRefine
export const bundleSnapshotSchema;   // { quantities, activeVariants } — reused by persistence
export type Catalog = z.infer<typeof catalogSchema>;
export type Step, ReviewGroup, Product, Variant, Settings, BundleSnapshot; // z.infer of sub-schemas
```
