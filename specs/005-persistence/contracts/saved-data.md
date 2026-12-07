# Contract: Saved data (`bundle-builder:v1`)

Existing format from Phase 001 (D-09, D-20, D-21); unchanged in this phase. Written by `saveBundle()`, read
by `readSavedBundle()` in `src/domain/persistence.ts` — the only module that touches `localStorage`.

## Key and value

- Key: `bundle-builder:v1` (`STORAGE_KEY`).
- Value: JSON

```json
{
  "version": 1,
  "savedAt": "2026-12-07T10:00:00.000Z",
  "quantities": {
    "wyze-cam-v4:white": 2,
    "wyze-cam-pan-v3:white": 2,
    "wyze-sense-motion-sensor:default": 2,
    "wyze-sense-hub:default": 1,
    "cam-unlimited:default": 1
  },
  "activeVariants": { "wyze-cam-v4": "white", "wyze-cam-pan-v3": "black" }
}
```

(Example: US1 #1 — Cam v4 +1, Pan v3 switched to Black, MicroSD lowered to 0.)

## Write rules (`saveBundle(state, { storage?, now? }) → boolean`)

| Rule                                                             | Source |
| ---------------------------------------------------------------- | ------ |
| Called only from the Save click                                  | D-09   |
| Writes only lines with qty > 0 and non-null active variants      | D-20   |
| Replaces the whole value                                         | FR-003 |
| Returns `false` (never throws) when storage is missing, blocked or full | D-30 |

## Read rules (`readSavedBundle(catalog, { storage? }) → BundleSnapshot | null`)

| Stored value                                             | Result on load                                 |
| -------------------------------------------------------- | ---------------------------------------------- |
| nothing / storage throws / invalid JSON / wrong shape / `version` ≠ 1 | `null` → seed (D-09)                 |
| a line key or active variant the catalog does not have   | `null` → seed (D-09)                           |
| valid                                                    | snapshot → `createInitialState` normalises it: |
| — catalog line not in `quantities`                       | 0 (D-20)                                       |
| — qty above the line cap                                 | the cap (D-21)                                 |
| — locked product with another qty                        | its seed qty (D-20)                            |
| — units but no active variant                            | first variant with units is active (D-20)      |

The read never throws and never shows an error (FR-011).
