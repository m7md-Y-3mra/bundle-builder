# Implementation Plan: API & Deploy — bonus (Phase 006)

**Branch**: `007-api-deploy` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/007-api-deploy/spec.md`

## Summary

Move the catalog behind one read-only endpoint, `GET /api/catalog`, served by one Hono app (`server/app.ts`)
that validates `data/catalog.json` with the shared Zod schema on every request. The same app is mounted in
Vite's dev and preview servers as `/api/*` middleware (one process, :5173 — D-13 amended in clarify) and
exported as the Vercel function `api/index.ts`, with a `vercel.json` rewrite sending `/api/*` to it.
`fetchCatalog()` switches from the local JSON import to `fetch("/api/catalog")` + the same schema; the UI does
not change. The owner imports the repo into Vercel; host-only risks (ESM extensions, JSON bundling, rewrite) are
checked on the branch's preview deploy before merge. README gets the live link and new run steps.

## Technical Context

**Language/Version**: TypeScript ~6.0.3 (strict), ESM (`"type": "module"`); Node 24 LTS (engines `>=22.12.0`,
D-15); Vercel Node.js runtime 24.x

**Primary Dependencies**: existing react 19, zod 4, clsx; **added** `hono` ^5 (dependency) and
`@hono/node-server` ^2.1 (devDependency, Vite plugin only) — both on the AGENTS.md allowed list

**Storage**: N/A — catalog is a static JSON file bundled into the function; saved bundles stay in
`localStorage` (D-09)

**Testing**: Vitest — `server/app.test.ts` (node environment, `app.request()` in-process),
`src/api/fetch-catalog.test.ts` (stubbed `fetch`, real `Response`); existing app tests mock `fetchCatalog`.
Host behavior checked by hand on the Vercel preview deploy (D-14)

**Target Platform**: evergreen browsers; Vite dev/preview server on Node; Vercel (static `dist/` + one Node.js
function)

**Project Type**: single-page web app + one serverless endpoint, one repo

**Performance Goals**: N/A (one ~10 KB JSON response per page load; per-request validation of 9 products)

**Constraints**: no UI change (FR-007); one process / one port locally (D-13 amended); relative imports in
function code carry `.js` (R-03); no fallback, no retry (clarify Q4); tests need no server or network (FR-016)

**Scale/Scope**: new `server/app.ts` (+ test), `api/index.ts`, `vercel.json`; changed `vite.config.ts`,
`src/api/fetch-catalog.ts` (+ test), `tsconfig.node.json`, `tsconfig.test.json`, `package.json`, README,
`docs/structure.md`, `docs/phases.md`, `docs/decisions.md` (D-13 line)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Source: `.specify/memory/constitution.md` (v1.0.1). Mark each gate ✅ pass, ➖ not touched by this
feature, or ❌ violation. Every ❌ MUST name a decision (D-xx) in `docs/decisions.md` and appear in
Complexity Tracking.

| # | Gate | Check for this feature | Status |
|---|------|------------------------|--------|
| I | Desktop Fidelity (NON-NEGOTIABLE) | No markup or CSS change; loading/error states unchanged; same page after load at every width (SC-002) | ✅ |
| II | Data-Driven UI | Catalog still only from `data/catalog.json` via `shared/catalog-schema.ts`; validated on server and client; no copy in code | ✅ |
| III | One Source of Truth for Quantities | No state change | ➖ |
| IV | Pure, Tested Domain | `src/domain/` untouched (fetch stays in `src/api/`); new server and client functions have co-located tests named after D-13 / FR ids | ✅ |
| V | Accessible by Default | No new UI; existing `role="status"` / `role="alert"` reused | ➖ |
| VI | Simplicity | Only allowed packages (`hono`, `@hono/node-server`); no `concurrently`/`tsx`; one process; D-13 amended in clarify | ✅ |
| VII | Structure and Naming | `server/app.ts`, `api/index.ts` per `docs/structure.md` (updated: `api/index.ts` + `vercel.json` instead of `api/[[...route]].ts`, R-02); kebab-case files | ✅ |

**Post-design re-check (after Phase 1)**: unchanged; all gates ✅ or ➖.

**Decided during planning** (no user question needed; reasons in research):

1. **Function file** `api/index.ts` + `vercel.json` rewrite instead of `api/[[...route]].ts` (R-02): the catch-all
   name is documented for Next.js only.
2. **`.js` extensions** on relative imports in `server/` and `api/` (R-03), and a JSON import attribute (R-04),
   so Vercel's native-ESM function loads. Fallback for the JSON recorded in R-04.
3. **`createApp(loadCatalog)` factory** (R-05) so the invalid-catalog test injects data without module mocks.
4. **Preview deploy as the host test** (R-10): the owner's import happens before merge, so the branch's preview
   URL is checked first.

**Requirement changes to state in the PR** (AGENTS.md):
- `src/api/fetch-catalog.test.ts` "D-13: resolves to the validated local catalog" → replaced by API-based tests:
  the catalog now comes from `/api/catalog`, not the local file (FR-015).
- D-13 amended (clarify 2026-12-09): no :3001, no proxy, no `server/dev.ts`; AGENTS.md, `docs/structure.md`,
  `docs/phases.md` updated.

## Project Structure

### Documentation (this feature)

```text
specs/007-api-deploy/
├── spec.md
├── plan.md                    # this file
├── research.md                # R-01 … R-11
├── data-model.md              # no shape change; API error body
├── quickstart.md              # gates, dev, failure, save, preview, Vercel, clean clone
├── contracts/
│   └── catalog-api.md         # endpoint, mount rule, fetchCatalog
├── checklists/
│   └── requirements.md
└── tasks.md                   # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
server/
├── app.ts                     # NEW — createApp(loadCatalog), app; GET /api/catalog, notFound, onError (R-05)
└── app.test.ts                # NEW — node env, app.request(): 200 + no-store, invalid → 500, 404, POST → 404
api/
└── index.ts                   # NEW — `export default app` from "../server/app.js" (R-02, R-03); .gitkeep removed
vercel.json                    # NEW — rewrite /api/(.*) → /api
vite.config.ts                 # CHANGED — honoApi() plugin: configureServer + configurePreviewServer (R-01)
src/api/
├── fetch-catalog.ts           # CHANGED — fetch("/api/catalog") + ok/json/schema checks; no JSON import (R-06)
└── fetch-catalog.test.ts      # CHANGED — stubbed fetch; old local-catalog test replaced
tsconfig.node.json             # CHANGED — include server, api; resolveJsonModule (R-07)
tsconfig.test.json             # CHANGED — include server/**/*.test.ts
package.json, package-lock.json# CHANGED — hono, @hono/node-server (R-08)
README.md                      # CHANGED — Live demo, run steps, layout, Not done (R-11)
docs/structure.md, docs/phases.md, docs/decisions.md   # CHANGED — api/index.ts + vercel.json; D-13 line; tick
```

`server/.gitkeep` is removed once `server/app.ts` exists. No `src/` component, style or domain file changes.

**Structure Decision**: single Vite project (layout from `docs/structure.md`); the API is one module in
`server/`, entered by Vite (dev, preview) and by one Vercel function in `api/`.

## Implementation Order (for `/speckit-tasks`)

Each step is one small commit once lint, typecheck and tests pass.

1. **Plan docs** → `docs: plan phase 006 API & deploy`.
2. **Packages**: `npm install hono` and `npm install -D @hono/node-server` → `build: add hono and
   @hono/node-server`.
3. **Server, tests first**: `server/app.test.ts` (fails), then `server/app.ts`, tsconfig changes →
   `feat(server): catalog API validated with the shared schema (D-13)`.
4. **Vite mount**: `honoApi()` plugin in `vite.config.ts`; manual check quickstart §1 →
   `feat(dev): serve /api from the Vite dev and preview servers (D-13)`.
5. **Client, tests first**: new `fetch-catalog.test.ts` (fails), then `fetch-catalog.ts` →
   `feat(api): fetchCatalog reads /api/catalog (D-13)`; quickstart §1–§4.
6. **Vercel entry**: `api/index.ts`, `vercel.json` → `feat(deploy): Vercel function and /api rewrite (D-15)`.
7. **Docs**: `docs/structure.md`, `docs/phases.md`, D-13 line, README run steps/layout/Not done →
   `docs: API run steps and layout`.
8. **Deploy**: push branch; owner imports the repo (quickstart §5); verify preview URL; fix with R-03/R-04 if
   needed.
9. **Merge**, verify production URL, README "Live demo" → `docs: live demo link`; clean-clone check
   (quickstart §6); tick `docs/phases.md` Phase 006 → `docs: tick phase 006 checklist`.

## Risks

| Risk | Mitigation |
|---|---|
| `ERR_MODULE_NOT_FOUND` on Vercel (extensionless ESM imports) | `.js` extensions in function code (R-03); preview deploy before merge |
| Catalog JSON not in the function bundle | Static import with `with { type: "json" }` (R-04); `createRequire` fallback |
| Rewrite changes the path Hono sees | Contract test of 404 vs 200 on the preview URL (R-02) |
| Vite middleware order lets SPA fallback answer `/api/*` | Middleware added directly in the hook, before Vite's internals (R-01); quickstart §1 checks `/api/nothing` → JSON 404 |
| `hono@5` major differences from v4 docs | Contract covered by `server/app.test.ts`; only basic routing, `c.json`, `notFound`, `onError`, `app.request` used |
| Owner's Vercel import is late | The app is complete without it (stop rule); README keeps "no live demo" until production is verified |
| Tests accidentally hit the network | `fetch` stubbed in client tests; `app.request()` in server tests; app tests mock `fetchCatalog` |

## Complexity Tracking

There are no constitution violations, so this table is empty on purpose.

| Violation (gate) | Decision | Why Needed | Simpler Alternative Rejected Because |
|------------------|----------|------------|-------------------------------------|
