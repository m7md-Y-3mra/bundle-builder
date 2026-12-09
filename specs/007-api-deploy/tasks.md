---
description: "Task list for Phase 006 · API & deploy (bonus)"
---

# Tasks: API & Deploy — bonus (Phase 006)

**Input**: Design documents from `specs/007-api-deploy/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/catalog-api.md](./contracts/catalog-api.md),
[quickstart.md](./quickstart.md)

**Tests**: REQUIRED by Constitution Principle IV. The API and `fetchCatalog()` get co-located tests named after
D-13 / FR ids, written first and seen failing. Host behavior (Vercel) and the browser checks are manual
(D-14) and listed as quickstart tasks. No domain, component or style file changes.

**Organization**: Tasks are grouped by user story (spec.md US1–US4). Every response shape comes from
[contracts/catalog-api.md](./contracts/catalog-api.md); every "why" from [research.md](./research.md) (R-xx).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 … US4 from spec.md
- **Commit** lines mark where `npm run format && npm run lint && npm run typecheck && npm test` must pass and
  one small commit is made (AGENTS.md "commit small"). Commit messages end with the session's attribution
  trailer.

## Rules for every task

- **Relative imports in `server/` and `api/` end in `.js`** (`"../shared/catalog-schema.js"`,
  `"../server/app.js"`) — Vercel runs the function as native ESM (R-03). `src/` keeps its extensionless
  imports (Vite bundles it).
- **The catalog JSON is imported only by `server/app.ts`** (and tests), with `with { type: "json" }` (R-04).
  No browser module imports `data/catalog.json` (FR-006).
- **No UI change**: no edit under `src/components/`, `src/styles/`, `src/app/` or `src/domain/` (FR-007).
- **No package** other than `hono` and `@hono/node-server` (R-08, FR-018).
- Tests never open a port or reach the network: `app.request()` for the server, `vi.stubGlobal("fetch", …)` for
  the client; `vi.unstubAllGlobals()` + `vi.restoreAllMocks()` in `afterEach`.
- Pushing, opening the PR and merging are outward-facing: ask the owner first (T021, T026).

---

## Phase 1: Setup

**Purpose**: packages and type-check coverage for the new folders (R-07, R-08).

- [x] T001 Install packages: `npm install hono@^5` (→ `dependencies`) and `npm install -D @hono/node-server@^2.1`
  (→ `devDependencies`) in `package.json` / `package-lock.json`. Check `node_modules/@hono/node-server`
  exports `getRequestListener` from its root entry (`grep getRequestListener
  node_modules/@hono/node-server/dist/index.d.mts`). `npm run lint && npm run typecheck && npm test` still pass.
  **Commit**: `build: add hono and @hono/node-server (D-13)`.
- [x] T002 TypeScript coverage (R-07): in `tsconfig.node.json` set `"include": ["vite.config.ts", "server",
  "api"]`, add `"exclude": ["server/**/*.test.ts"]` and `"resolveJsonModule": true`; in `tsconfig.test.json`
  add `"server/**/*.test.ts"` to `include`. No commit yet (folders still empty except `.gitkeep`; committed
  with T005).

---

## Phase 2: Foundational (blocking prerequisites)

None beyond Phase 1: the Hono app (US1) is what US2 and US3 build on, so US1 is done first.

---

## Phase 3: User Story 1 — The catalog is served by an API (Priority: P1) 🎯 MVP

**Goal**: `server/app.ts` answers `GET /api/catalog` with the schema-checked catalog, JSON errors otherwise
(contract "GET /api/catalog", "Any other /api/* path").

**Independent Test**: `npm test -- server/app.test.ts` (in-process, no port).

### Tests for User Story 1 ⚠️

- [x] T003 [US1] Create `server/app.test.ts` with first line `// @vitest-environment node`. Import
  `createApp, app` from `"./app.js"`, `catalogSchema` from `"../shared/catalog-schema.js"`, the raw JSON with
  `import rawCatalog from "../data/catalog.json" with { type: "json" };`. Tests (`describe("catalog API")`):
  - `it("D-13: GET /api/catalog returns the schema-checked catalog", …)` — `await app.request("/api/catalog")`
    → status 200, `content-type` contains `application/json`, body equals `catalogSchema.parse(rawCatalog)`,
    9 products.
  - `it("FR-001a: the catalog response is not cached", …)` — header `cache-control` is `no-store`.
  - `it("FR-002: an invalid catalog returns 500 and never the data", …)` — `createApp(() => ({ steps: [] }))`
    → status 500, body `{ error: "Catalog data is invalid" }`, body has no `products` key. Spy
    `console.error` with `vi.spyOn(console, "error").mockImplementation(() => {})` and expect it called.
  - `it("FR-002: the catalog is checked on every request", …)` — a `loadCatalog` `vi.fn` returning the raw
    catalog; two requests → called twice.
  - `it("FR-003: an unknown /api path returns 404 JSON", …)` — `/api/nothing` → 404 `{ error: "Not found" }`.
  - `it("FR-003: POST /api/catalog returns 404 and changes nothing", …)` — `app.request("/api/catalog",
    { method: "POST", body: "{}" })` → 404 `{ error: "Not found" }`; a following GET still equals the catalog.
  - `it("FR-010: an unexpected error returns 500 JSON", …)` — `createApp(() => { throw new Error("boom"); })`
    → 500 `{ error: "Internal server error" }` (silence `console.error`).
  Run `npx vitest run server/app.test.ts`: fails (no `server/app.ts`).

### Implementation for User Story 1

- [x] T004 [US1] Create `server/app.ts` (R-05, contract):
  - `import { Hono } from "hono";`, `import { catalogSchema } from "../shared/catalog-schema.js";`,
    `import rawCatalog from "../data/catalog.json" with { type: "json" };`.
  - `export function createApp(loadCatalog: () => unknown = () => rawCatalog): Hono` — `new Hono()`;
    `GET /api/catalog`: `const result = catalogSchema.safeParse(loadCatalog());` on failure
    `console.error("Catalog data is invalid", result.error.issues)` and return
    `c.json({ error: "Catalog data is invalid" }, 500)`; on success `c.header("Cache-Control", "no-store")`
    and `return c.json(result.data)`.
  - `app.notFound((c) => c.json({ error: "Not found" }, 404))`;
    `app.onError((err, c) => { console.error(err); return c.json({ error: "Internal server error" }, 500); })`.
  - `export const app = createApp();`. A short header comment: one app, imported by `vite.config.ts` (dev,
    preview) and `api/index.ts` (Vercel), D-13.
  - Delete `server/.gitkeep`. T003 passes; `npm run typecheck` passes (T002 config).
- [x] T005 [US1] Gates: `npm run format && npm run lint && npm run typecheck && npm test`.
  **Commit** (with T002): `feat(server): catalog API validated with the shared schema (D-13)`.

**Checkpoint**: the API contract holds in-process; nothing serves it over HTTP yet.

---

## Phase 4: User Story 2 — The app reads its data from the API, with one start command (Priority: P1)

**Goal**: `npm run dev` and `npm run preview` serve `/api/*` with the same app on :5173 (R-01);
`fetchCatalog()` reads `/api/catalog` (R-06). The UI is unchanged.

**Independent Test**: quickstart §1–§4.

### Vite mount (R-01)

- [x] T006 [US2] In `vite.config.ts` add a plugin `honoApi()` and list it after `react()` in `plugins`:
  - `import type { Plugin, Connect } from "vite";`, `import { getRequestListener } from "@hono/node-server";`,
    `import { app } from "./server/app";` (extensionless is fine here; Vite bundles the config).
  - `const listener = getRequestListener(app.fetch);` a `mount(server: { middlewares: Connect.Server })`
    that calls `server.middlewares.use((req, res, next) => { … })` **without a path argument** (a path would
    strip `/api` from `req.url`): take `req.url` without its query string; if it is `"/api"` or starts with
    `"/api/"`, `void listener(req, res)`; else `next()`.
  - Return `{ name: "hono-api", configureServer: mount, configurePreviewServer: mount }` — the middleware is
    added directly in the hook so it runs before Vite's SPA/static handling.
  - A comment: one process, no proxy, D-13 amended.
  - If Vite fails to load the config because of the `.js` import inside `server/app.ts`, record the error and
    switch the config loader with `--configLoader runner` in the `dev`, `build` and `preview` scripts of
    `package.json` (Vite resolves `.js` → `.ts` through its own resolver), then re-run all gates.
- [x] T007 [US2] Manual check of `vite.config.ts` (quickstart §1, API part): `npm run dev`; `curl -i
  http://localhost:5173/api/catalog` → 200 JSON with `cache-control: no-store`; `curl -i
  http://localhost:5173/api/nothing` → 404 JSON (not the HTML page); `curl -i -X POST
  http://localhost:5173/api/catalog` → 404 JSON; `/` still serves the app. Ctrl+C stops everything (no
  process on 5173: `lsof -i :5173` empty). `npm test` still passes (Vitest loads the plugin harmlessly).
  **Commit**: `feat(dev): serve /api from the Vite dev and preview servers (D-13)`.

### Client (R-06)

- [x] T008 [US2] Rewrite `src/api/fetch-catalog.test.ts` (tests first). Keep `rawJson` / `catalogSchema`
  imports (tests may read the JSON). Helper `stubFetch(response: Response | Error)` →
  `vi.stubGlobal("fetch", vi.fn(() => response instanceof Error ? Promise.reject(response) :
  Promise.resolve(response)))`; `afterEach(() => vi.unstubAllGlobals())`. Tests:
  - `it("D-13: resolves to the catalog from /api/catalog, validated", …)` — 200
    `Response.json(rawJson)` → resolves equal to `catalogSchema.parse(rawJson)`; `fetch` called once with
    `"/api/catalog"` and `Accept: application/json`.
  - `it("FR-005: rejects on an error status", …)` — `Response.json({ error: "Catalog data is invalid" },
    { status: 500 })` → rejects.
  - `it("FR-005: rejects on a network failure", …)` — `new TypeError("Failed to fetch")` → rejects.
  - `it("FR-005: rejects on a non-JSON body", …)` — `new Response("<!doctype html>", { status: 200,
    headers: { "Content-Type": "text/html" } })` → rejects.
  - `it("FR-005: rejects data that fails the schema", …)` — 200 `Response.json({ steps: [] })` → rejects.
  This **replaces** "D-13: resolves to the validated local catalog" — requirement changed (FR-015); note it
  for the PR. Run: the first test fails (current code never calls `fetch`).
- [x] T009 [US2] Rewrite `src/api/fetch-catalog.ts`: remove the `data/catalog.json` import; `export async
  function fetchCatalog(): Promise<Catalog>` → `const response = await fetch("/api/catalog", { headers: {
  Accept: "application/json" } });` if `!response.ok` throw an `Error` whose message names the status (e.g. "Catalog request failed: 500");
  `const data: unknown = await response.json();` `return catalogSchema.parseAsync(data);`. Update the doc
  comment (Phase 006: reads the API; validated again on the client, D-13; no fallback). T008 passes; the
  App tests still pass (they mock `fetchCatalog`).
- [x] T010 [US2] Gates for `src/api/fetch-catalog.ts`, then manual checks quickstart §1 (page: seed bundle $209.87, Cameras "2 selected";
  Network shows `/api/catalog`), §2 (block `/api/catalog` in DevTools → existing error alert, no local data)
  and §3 (Save → reload restores; unsaved change not restored).
  **Commit**: `feat(api): fetchCatalog reads /api/catalog (D-13)`.
- [x] T011 [US2] Preview + bundle check of `dist/assets/` (quickstart §4): `npm run build && npm run preview`; the preview URL
  loads the seed bundle with **one** `/api/catalog` request; `/api/catalog` returns JSON; `grep -l "clearest
  Wyze Cam" dist/assets/*.js` prints nothing (SC-003). No commit unless a fix was needed.

**Checkpoint**: locally the app is complete on the API (phases.md "Done when" #1 can be checked in T024).

---

## Phase 5: User Story 3 — A live link the reviewer can open (Priority: P2)

**Goal**: one Vercel project serves the app and `/api/*` from `api/index.ts` (R-02, R-10).

**Independent Test**: quickstart §5 on the preview URL, then on the production URL.

- [x] T012 [P] [US3] Create `api/index.ts`: `import { app } from "../server/app.js";` and `export default app;`
  with a comment (Vercel Node.js function; a default export with `fetch`; `vercel.json` sends every `/api/*`
  path here; Hono routes on the original path; R-02). Delete `api/.gitkeep`. `npm run typecheck` covers it
  (T002).
- [x] T013 [P] [US3] Create `vercel.json` at the repo root:
  `{ "$schema": "https://openapi.vercel.sh/vercel.json", "rewrites": [{ "source": "/api/(.*)", "destination":
  "/api" }] }`. No `functions`, `builds` or SPA rewrite (one route, R-10).
- [x] T014 [US3] Gates for `api/index.ts` and `vercel.json` (`npm run format:check` covers `vercel.json`; `npm run build` still outputs `dist/`).
  **Commit**: `feat(deploy): Vercel function and /api rewrite (D-15)`.

(The deploy itself is T021–T023, after the docs, so the preview deploy already has the final README.)

---

## Phase 6: User Story 4 — The README matches the project with the API (Priority: P2)

**Goal**: README, structure, phases and D-13 describe the one-process API and the Vercel files (R-11).

**Independent Test**: read the README; follow its run steps from a clean clone (T024).

- [x] T015 [P] [US4] `README.md`:
  - "Run": after the `npm run dev` line, say it serves the app and the API together on
    `http://localhost:5173` (catalog at `/api/catalog`); the `npm run preview` comment says it serves the
    production build **and** the API.
  - Replace "The app runs on its own: the catalog is read from the local `data/catalog.json` and validated
    before use." with: the catalog is served by a small Hono API (`GET /api/catalog`), validated with the
    shared schema on the server and again in the browser; no other service is needed.
  - "Project layout": replace "The empty `api/` and `server/` folders are for the bonus API (Phase 006)."
    with one line each for `server/app.ts` (the Hono app, also mounted in the Vite dev/preview servers),
    `api/index.ts` (the Vercel function) and `vercel.json` (sends `/api/*` to it).
  - "Decisions": D-13 line (Hono API, one app in dev, preview and Vercel) if not already listed; D-15 (Vercel).
  - "Not done": replace "No live demo and no API yet: …" with nothing about the API; keep the live-demo item
    until T023 adds the link ("No live demo yet: the Vercel deploy is pending (D-15).").
- [x] T016 [P] [US4] `docs/structure.md`: in the top-level tree replace `api/[[...route]].ts` with
  `api/index.ts  # Vercel function — default-exports the Hono app (D-13)` and add
  `vercel.json  # rewrites /api/* to api/index.ts (D-13)`; the `src/api/` line says fetchCatalog() calls
  `/api/catalog`.
- [x] T017 [P] [US4] `docs/phases.md` Phase 006 "Build": `api/[[...route]].ts` → `api/index.ts` + `vercel.json`
  rewrite.
- [x] T018 [P] [US4] `docs/decisions.md` D-13: one line under "Run / deploy" — Vercel entry is `api/index.ts`
  (`export default app`) plus a `vercel.json` rewrite `/api/(.*)` → `/api`; the optional catch-all file name
  is documented for Next.js only (research R-02). One line: relative imports in `server/` and `api/` end in
  `.js` (native ESM on Vercel, R-03).
- [x] T019 [US4] Gates for `README.md` and `docs/` (`npm run format:check` covers the docs). **Commit**: `docs: API run steps and layout`.

---

## Phase 7: Deploy & Polish (cross-cutting)

**Purpose**: the live link (US3), the final checks and the phase checklist.

- [x] T020 Constitution re-check of `package.json` and `src/`: `git diff main --stat` shows no file under `src/components/`, `src/styles/`,
  `src/domain/`, `src/app/` (I, III, IV); `package.json` adds only `hono`, `@hono/node-server` (VI);
  `grep -rn "catalog.json" src --include=*.ts --include=*.tsx | grep -v test` is empty (II, FR-006).
- [x] T021 Ask the owner, then (branch `007-api-deploy`, `vercel.json` already committed) `git push -u origin 007-api-deploy` and open the PR (body: summary, the test
  change from T008 — requirement changed, FR-015 — and the D-13 amendment; ends with the session's PR
  attribution line). Owner imports the repo in Vercel (quickstart §5 steps 1–2: Vite preset, Node.js 24.x).
- [x] T022 (skipped on preview: the PR was merged before the Vercel import; the same checks ran on production in T023) Verify `api/index.ts` and `server/app.ts` on the **preview URL** of `007-api-deploy` (quickstart §5): `/api/catalog` → 200 JSON;
  `/api/nothing` → 404 JSON; `/` → seed bundle; change → Save → reload → restored. On failure check the
  Functions log: `ERR_MODULE_NOT_FOUND` → a missing `.js` extension (R-03); JSON not found → switch
  `server/app.ts` to `createRequire(import.meta.url)("../data/catalog.json")` (R-04 fallback), re-run gates,
  commit `fix(server): …`, push, re-verify.
- [ ] T023 After the owner merges the PR: verify the **production URL** with the same four checks (FR-013,
  SC-004). Then in `README.md` add `## Live demo` right under the title with the production URL as its first
  line (D-15) and remove the "No live demo yet" item from "Not done". **Commit**: `docs: live demo link`
  (on `main` via a small PR, or as the owner prefers — ask).
- [x] T024 Clean clone following `README.md` (quickstart §6): clone into an empty folder in the session scratchpad, `npm install &&
  npm run dev`, page loads with data from `/api/catalog` using only the README steps.
- [x] T025 Full gates (`.github/workflows/ci.yml` commands): `npm run lint && npm run typecheck && npm test && npm run format:check && npm run build`;
  CI green on the PR.
- [ ] T026 Tick `docs/phases.md` Phase 006 "Done when" #1 (after T024) and #2 (after T023).
  **Commit**: `docs: tick phase 006 checklist`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (T001–T002)** → everything.
- **US1 (T003–T005)** → US2 and US3 (both import `server/app.ts`).
- **US2 (T006–T011)** and **US3 code (T012–T014)** are independent of each other after US1.
- **US4 (T015–T019)** can start after US1; written last so the text matches the code.
- **Deploy & Polish (T020–T026)** after US2, US3 and US4. T023 needs the owner's merge; T026 needs T023 and T024.

### Within Each Story

- Tests first and failing (T003 before T004, T008 before T009).
- One commit per **Commit** line.

### Stop rule

If time runs out at any point after T005, stop: revert nothing, the app still works (US1 adds an unused API;
until T009 the client still reads the local JSON). After T009 the app needs the API, so do not stop between
T009 and T010.

## Parallel Opportunities

- T012 and T013 (different new files).
- T015, T016, T017, T018 (different docs).
- US2 (T006–T011) and US3 code (T012–T014) after T005.

## Parallel Example: User Story 4

```bash
Task: "README run steps, layout and Not done in README.md"
Task: "api/index.ts + vercel.json in docs/structure.md"
Task: "Phase 006 build line in docs/phases.md"
Task: "D-13 Vercel entry and .js imports line in docs/decisions.md"
```

## Implementation Strategy

### MVP First

1. T001–T002 setup → T003–T005 (US1, API in-process).
2. T006–T011 (US2): the app runs on the API locally — the bonus R25 is met here.
3. **STOP and VALIDATE**: quickstart §1–§4.

### Incremental Delivery

1. US1 → US2 (local bonus done) → US3 code → US4 docs.
2. Push + owner's Vercel import → preview verified → merge → production verified → live link → tick.

## Notes

- [P] = different files, no dependency on an incomplete task.
- Requirement change to state in the PR: `src/api/fetch-catalog.test.ts` "D-13: resolves to the validated local
  catalog" replaced (FR-015); D-13 amended (clarify 2026-12-09).
- Avoid: a proxy or second port, `server/dev.ts`, `concurrently`/`tsx`, a fallback to local data, any UI change.
