# Contract: catalog changes in Phase 003 (D-28)

Only the field below changes in `data/catalog.json` and `shared/catalog-schema.ts`. Everything else is as
in [../../003-builder/contracts/catalog-changes.md](../../003-builder/contracts/catalog-changes.md).

## Schema

```ts
// productSchema
thumbLayout: z.enum(["fill", "cover", "inset-12", "inset-8"]), // required (D-28)
```

The type stays `z.infer` (`Product["thumbLayout"]`); no hand-written copy.

## JSON

```jsonc
// products[] — one value per product, next to imageLayout
{ "id": "wyze-cam-v4",              "thumbLayout": "fill" }
{ "id": "wyze-cam-pan-v3",          "thumbLayout": "cover" }
{ "id": "wyze-cam-floodlight-v2",   "thumbLayout": "fill" }
{ "id": "wyze-duo-cam-doorbell",    "thumbLayout": "fill" }
{ "id": "wyze-battery-cam-pro",     "thumbLayout": "fill" }
{ "id": "cam-unlimited",            "thumbLayout": "fill" }      // unused: plan row has an icon (D-27)
{ "id": "wyze-sense-motion-sensor", "thumbLayout": "inset-12" }
{ "id": "wyze-sense-hub",           "thumbLayout": "inset-8" }   // includes the 41×40 box
{ "id": "wyze-microsd-256gb",       "thumbLayout": "fill" }
```

## Tests (`shared/catalog-schema.test.ts`)

- "rejects a product without thumbLayout"
- 'rejects an unknown thumbLayout ("wide")'
- "thumbLayout equals data-model §1" (the table in [../data-model.md](../data-model.md))

Requirement change to state in the PR (AGENTS.md): products gain a required field, so any fixture that
builds a product by hand must add it.
