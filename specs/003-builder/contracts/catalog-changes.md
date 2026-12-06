# Contract: catalog changes in Phase 002 (D-23)

Only the fields below change in `data/catalog.json` and `shared/catalog-schema.ts`. Everything else is
as in [../../002-data-state/contracts/catalog-json.md](../../002-data-state/contracts/catalog-json.md).

## Schema

```ts
// stepSchema
icon: z.object({
  src: z.string().min(1),
  width: z.number().positive(),
  height: z.number().positive(),
}),

// productSchema
imageLayout: z.enum(["portrait", "portrait-tall", "square"]), // required

// swatchSchema
src: z.string().min(1),
width: z.number().positive().optional(),  // missing → 22 (applied in the UI hook, not in data)
height: z.number().positive().optional(), // missing → 22
```

Types stay `z.infer` (`Step["icon"]`, `Product["imageLayout"]`); no hand-written copies.

## JSON

```jsonc
// steps[]
{ "id": "cameras",          "icon": { "src": "/assets/icon-cameras.svg",           "width": 26,    "height": 26 } }
{ "id": "plan",             "icon": { "src": "/assets/icon-plan.svg",              "width": 26,    "height": 27 } }
{ "id": "sensors",          "icon": { "src": "/assets/icon-sensors.svg",           "width": 27.55, "height": 27.55 } }
{ "id": "extra-protection", "icon": { "src": "/assets/icon-extra-protection.svg",  "width": 19.47, "height": 21.5 } }

// products[] → imageLayout
"wyze-cam-v4": "portrait", "wyze-cam-pan-v3": "portrait", "wyze-cam-floodlight-v2": "portrait-tall",
"wyze-duo-cam-doorbell": "square", "wyze-battery-cam-pro": "square", "cam-unlimited": "square",
"wyze-sense-motion-sensor": "square", "wyze-sense-hub": "square", "wyze-microsd-256gb": "square"

// products[].variants[].swatch → only where the reference is not 22×22
"wyze-cam-v4"            white: { "width": 28, "height": 28 }, grey: { "width": 28, "height": 27 },
                         black: { "width": 23, "height": 22 }
"wyze-cam-floodlight-v2" white: { "width": 24, "height": 25 }
```

## Tests

- New: a step icon without width/height fails; a product without `imageLayout` fails; an unknown preset
  fails; a swatch with `width: 0` or a negative size fails; a swatch without a size passes.
- Changed (data shape changed — say so in the PR): the `step.icon` fixture and "every src/icon path exists
  under public/" (reads `step.icon.src`).
