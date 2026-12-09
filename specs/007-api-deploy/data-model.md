# Data Model: API & Deploy (Phase 006)

No data shape changes in this phase. `data/catalog.json`, `shared/catalog-schema.ts` and the saved-bundle format
(`bundle-builder:v1`, D-09) stay as they are, so bundles saved before this phase still restore.

| Entity | Where | Change |
|---|---|---|
| **Catalog** (`steps`, `reviewGroups`, `products`, `seed`, `settings`) | `data/catalog.json`, type `Catalog` = `z.infer<typeof catalogSchema>` | None. Read by `server/app.ts` (static JSON import) instead of the browser. Validated twice: by the server before sending (every request), by `fetchCatalog()` after receiving (D-13). |
| **API error body** | `server/app.ts` | New, response-only: `{ error: string }`. Three fixed messages (contract). Not shared with the client; the client only checks the status. |
| **Saved bundle** | browser `localStorage`, `src/domain/persistence.ts` | None. Never sent to the API (FR-008). Per origin: preview and production deploys have separate saved bundles. |

No new types in `shared/`: the API sends a `Catalog`, and the error body is never parsed by the client.
