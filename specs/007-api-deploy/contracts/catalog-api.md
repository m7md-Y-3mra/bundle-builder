# Contract: Catalog API (Phase 006)

One read-only HTTP endpoint, one client function, one mount rule. Same URL locally (dev and preview servers,
`http://localhost:5173`) and live (`<deploy URL>`).

## `GET /api/catalog`

| Case | Status | Headers | Body |
|---|---|---|---|
| Catalog passes `catalogSchema` | `200` | `Content-Type: application/json`, `Cache-Control: no-store` | the parsed catalog (`Catalog`, `shared/catalog-schema.ts`) — equal to `catalogSchema.parse(data/catalog.json)` |
| Catalog fails `catalogSchema` (checked on **every** request) | `500` | `Content-Type: application/json` | `{ "error": "Catalog data is invalid" }` — never the unchecked data; issues go to the server log only |
| Unexpected error in the API | `500` | `Content-Type: application/json` | `{ "error": "Internal server error" }` |

- `HEAD /api/catalog`: whatever Hono does for a GET route (headers, no body); not asserted beyond "does not
  change anything".
- Any other method on `/api/catalog` (POST, PUT, PATCH, DELETE): `404 { "error": "Not found" }`. Nothing is ever
  written.

## Any other `/api/*` path

`404`, `Content-Type: application/json`, `{ "error": "Not found" }`.

## Paths outside `/api`

Not handled by the API: the dev/preview server or the host serves the app (`/`, `/assets/*`, `/fonts/*`).

## Mount rule (dev, preview, Vercel)

| Where | Entry | Rule |
|---|---|---|
| `npm run dev` | `vite.config.ts` → `configureServer` | path `=== "/api"` or starts with `"/api/"` → `getRequestListener(app.fetch)`; else `next()` |
| `npm run preview` | `vite.config.ts` → `configurePreviewServer` | same middleware |
| Vercel | `api/index.ts` (`export default app`) + `vercel.json` rewrite `/api/(.*)` → `/api` | Hono routes on the original path |

All three import the one `app` from `server/app.ts` (D-13). There is no second copy of the routes.

## Client: `fetchCatalog(): Promise<Catalog>` (`src/api/fetch-catalog.ts`)

| Response | Result |
|---|---|
| `200`, JSON body that passes `catalogSchema` | resolves to the parsed `Catalog` |
| network failure (`fetch` rejects) | rejects |
| status not 2xx (e.g. `500`, `404`) | rejects (body not parsed as a catalog) |
| `200`, body not JSON (e.g. an HTML page) | rejects |
| `200`, JSON that fails `catalogSchema` | rejects |

- Request: `GET /api/catalog`, `Accept: application/json`, same origin, no credentials, no retry, no fallback.
- A rejection makes the App show its existing error alert (`role="alert"`); while pending, the existing
  "Loading your security system…" status shows. No UI change (FR-007).
- `fetchCatalog` is the only browser module that knows the URL; no browser module imports `data/catalog.json`.
