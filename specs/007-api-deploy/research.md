# Research: API & Deploy — bonus (Phase 006)

Each item: **Decision**, **Rationale**, **Alternatives considered**. Items marked *verify* are checked on the
first Vercel preview deploy (quickstart §5) before the branch merges.

## R-01 · One Hono app inside Vite's dev and preview servers

- **Decision:** `vite.config.ts` adds a small plugin `honoApi()` with both `configureServer` and
  `configurePreviewServer`. Each hook calls `server.middlewares.use(fn)` where `fn` sends requests whose path
  is `/api` or starts with `/api/` to `getRequestListener(app.fetch)` from `@hono/node-server`, and calls
  `next()` for everything else. The middleware is added directly in the hook (not in a returned function), so
  it runs before Vite's own HTML/static handling, which never sees `/api/*`.
- **Rationale:** clarify Q1/Q2: one process, one port, same `/api/catalog` URL as live; `getRequestListener`
  turns Node's `req`/`res` into a Web `Request`/`Response` for Hono. Mounting without a path argument keeps
  `req.url` whole (Connect's `use("/api", fn)` strips the prefix, so Hono would see `/catalog`).
- **Alternatives:** `@hono/vite-dev-server` (new package, dev only, no preview hook); a separate process on
  :3001 + proxy (rejected in clarify, D-13 amended).
- **Notes:** Vite bundles `vite.config.ts` with its imports, so `server/app.ts` and the JSON import need no
  TypeScript runtime. Editing `server/app.ts` restarts the dev server (it is a config dependency). Vitest also
  loads `vite.config.ts`; the plugin is harmless there (tests never call `/api` over HTTP).

## R-02 · Vercel function: `api/index.ts` + one rewrite

- **Decision:** the function file is `api/index.ts`, `export default app` (a Hono app is an object with a
  Web-standard `fetch`, which Vercel's Node.js runtime accepts as a default export). `vercel.json` rewrites
  `/api/(.*)` to `/api`, so every `/api/*` path reaches the one function, and Hono routes on the original path.
  `docs/structure.md` and `docs/phases.md` change `api/[[...route]].ts` → `api/index.ts` + `vercel.json`.
- **Rationale:** Vercel's Node.js runtime docs show `export default { fetch }` in `api/index.ts` and recommend
  "one shared function … configure rewrites to send related API paths to the same function". Optional
  catch-all names (`[[...route]]`) are documented for Next.js only; none of the Vercel pages read confirm them
  for a Vite project (spec Assumption "Function routing").
- **Alternatives:** `api/[[...route]].ts` (undocumented outside Next.js); `hono/vercel` `handle(app)` (not
  needed when the default export has `fetch`); `@hono/vite-build/vercel` (new package, Build Output API —
  more moving parts).
- *Verify:* `<preview URL>/api/catalog` → 200 JSON; `<preview URL>/api/nothing` → 404 JSON (the rewrite passes
  the original path to Hono).

## R-03 · ESM imports the function can load on Vercel

- **Decision:** files the function loads (`api/index.ts`, `server/app.ts`, `shared/catalog-schema.ts`) use
  explicit `.js` extensions on relative imports (`"../server/app.js"`, `"../shared/catalog-schema.js"`).
  `shared/catalog-schema.ts` imports only `zod` today, so nothing changes there.
- **Rationale:** `package.json` has `"type": "module"`, so Vercel runs the compiled function as native ESM, and
  Node's ESM loader does not guess extensions; extensionless imports crash with `ERR_MODULE_NOT_FOUND`
  (Vercel community reports, the same `/var/task/server/app` error). TypeScript's `bundler` resolution, Vite
  and Vitest all map `.js` to the `.ts` source, so local dev, tests and typecheck keep working. Vercel docs
  allow importing modules outside `api/` from the entry.
- **Alternatives:** extensionless imports (crash); move the app into `api/` (breaks the dev/preview import and
  the `api/` = one function rule); a pre-bundled function via Build Output API (more build config).
- *Verify:* function cold start on the preview deploy (no `ERR_MODULE_NOT_FOUND` in the function log).

## R-04 · The catalog JSON inside the function

- **Decision:** `server/app.ts` imports the data with `import rawCatalog from "../data/catalog.json" with {
  type: "json" };`. `tsconfig.node.json` gains `resolveJsonModule`.
- **Rationale:** Node ESM requires the JSON import attribute (Vercel runs Node 22+/24, which support it); a
  static import is traced into the function bundle, so no runtime file path is needed (spec Assumption
  "Bundling the catalog"). Vite/Rolldown and TypeScript (module `ESNext`) accept the attribute.
- **Alternatives:** `readFileSync` with a computed path (file tracing may miss it); copying the JSON into a
  `.ts` module (two sources of truth, Constitution II).
- **Fallback if the preview deploy fails to load it:** `createRequire(import.meta.url)("../data/catalog.json")`
  — a static `require` path is traced too. Recorded here so the implementer does not improvise.

## R-05 · Server shape: factory, per-request validation, JSON errors

- **Decision:** `server/app.ts` exports `createApp(loadCatalog: () => unknown = () => rawCatalog)` and
  `app = createApp()`. Routes:
  - `GET /api/catalog` → `catalogSchema.safeParse(loadCatalog())` on every request (clarify Q5). Success → 200,
    `c.json(data)`, header `Cache-Control: no-store` (FR-001a). Failure → 500 `{ "error": "Catalog data is
    invalid" }`; issues logged with `console.error`, never sent.
  - `app.notFound` → 404 `{ "error": "Not found" }` (unknown `/api/*` path and any non-GET method on
    `/api/catalog`, since only GET is routed).
  - `app.onError` → 500 `{ "error": "Internal server error" }` (FR-010: an API error never stops the dev server).
- **Rationale:** the factory lets tests inject bad data without mocking modules; `safeParse` per request is the
  clarified behavior and costs nothing for 9 products; one short error shape for every failure.
- **Alternatives:** validate once at load (clarify Q5 B/C rejected); `vi.mock` of the JSON (brittle).

## R-06 · Client `fetchCatalog()`

- **Decision:** `fetch("/api/catalog", { headers: { Accept: "application/json" } })`; reject with an `Error` if
  `!response.ok`; `await response.json()` (rejects on a non-JSON body); `catalogSchema.parseAsync(data)`. No
  import of `data/catalog.json`; no fallback (clarify Q4). The return type stays `Promise<Catalog>`, so
  `use-app.ts` and the UI do not change (FR-007).
- **Tests:** `vi.stubGlobal("fetch", vi.fn(...))` with real `Response` objects: 200 + valid catalog → resolves
  equal to `catalogSchema.parse(rawJson)`; 500 JSON → rejects; network `TypeError` → rejects; 200 HTML →
  rejects; 200 + invalid data → rejects; the call uses `/api/catalog`. The old test "D-13: resolves to the
  validated local catalog" is replaced (requirement changed, FR-015, PR note). `app.test.tsx` already mocks
  `fetchCatalog`, so no app test needs a server (FR-016).

## R-07 · Typecheck, lint, tests for the new files

- **Decision:**
  - `tsconfig.node.json`: `include` → `["vite.config.ts", "server", "api"]`, `exclude` →
    `["server/**/*.test.ts"]`, add `"resolveJsonModule": true`. `shared/` is type-checked through the
    import (it is already in `tsconfig.app.json`).
  - `tsconfig.test.json`: add `"server/**/*.test.ts"` to `include`.
  - `server/app.test.ts` starts with `// @vitest-environment node` (Web `Request`/`Response` from Node, not
    jsdom) and calls `app.request("/api/catalog")` in-process (FR-014: no port, no network).
  - ESLint: no change; the type-aware config already covers every `.ts` file via `projectService`.
- **Rationale:** FR-017 — every new file is linted, type-checked and built in CI with no extra service.

## R-08 · Packages

- **Decision:** `hono` (^5) in `dependencies` (runs in the function); `@hono/node-server` (^2.1, peer
  `hono ^4 || ^5`) in `devDependencies` (only `vite.config.ts` uses it). Both are on the AGENTS.md allowed
  list, so no new decision (FR-018). No other package.
- **Rationale:** no `concurrently`, no `tsx` (clarify Q1). `hono@5` requires Node `>=22.12.0`, the project's
  existing `engines` floor.

## R-09 · "No catalog copy in the browser bundle" check (SC-003)

- **Decision:** after `npm run build`, search `dist/assets/*.js` for a string that exists only in
  `data/catalog.json` (a product description, e.g. the first words of Cam v4's description) → no match.
  Done by hand in the quickstart, not as a test (D-14: no build-output tests).
- **Rationale:** FR-006 removes the only browser import (`src/api/fetch-catalog.ts`); the check proves it.

## R-10 · Deploy: Git import, preview first

- **Decision:** the owner imports the GitHub repo in the Vercel dashboard (clarify Q3): Framework Preset
  **Vite** (auto-detected), build `npm run build`, output `dist`, Node.js version **24.x** (matches `.nvmrc`).
  No environment variables. Vercel then builds every push: the `007-api-deploy` branch gets a **preview URL**
  where R-02/R-03/R-04 are verified before merge; `main` gets the production URL, which goes into the README.
- **Rationale:** D-15 auto-deploy on push; the preview deploy catches host-only problems without touching
  `main`. No CLI package.
- **Notes:** the page has one route (`/`), so a reload never needs an SPA rewrite. Saved bundles are per origin:
  a bundle saved on the preview URL is not visible on the production URL (expected, not a bug).

## R-11 · README and docs

- **Decision:** README gets a "Live demo" section right under the title (production URL), run steps that say
  `npm run dev` / `npm run preview` serve app + API on `http://localhost:5173` (catalog at `/api/catalog`),
  the layout pointer names `server/app.ts`, `api/index.ts`, `vercel.json`; the "empty folders", "local file"
  and "No live demo and no API yet" lines go. `docs/structure.md` and `docs/phases.md`: `api/index.ts` +
  `vercel.json` (R-02). D-13 gains one line naming the function file and rewrite.
- **Rationale:** FR-019, D-15 (first line of the README).
