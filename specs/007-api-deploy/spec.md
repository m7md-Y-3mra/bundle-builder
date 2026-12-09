# Feature Specification: API & Deploy — bonus (Phase 006)

**Feature Branch**: `007-api-deploy`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "read 006 api & deploy from phases.md spec from docs/phases.md" → Phase 006 · API &
deploy — bonus (`007-api-deploy`): `server/app.ts` (Hono, `GET /api/catalog`, validates with the shared schema),
`server/dev.ts`, `api/[[...route]].ts`, Vite proxy, `npm run dev` starts both. `fetchCatalog()` switches to the
API. Vercel project, live link in README. Requirements: R25 (bonus: serve the JSON from a small backend/API).
Decisions: D-13 (data source and bonus API), D-15 (deploy and package manager).

> **Scope note.** The app is complete after Phase 005: it reads the catalog from the local JSON file. This
> bonus phase moves the catalog behind a small read-only API and puts the app online. Its users are the
> **reviewer** (who runs the project from a clean clone with one command, and opens a live link in one click)
> and the **shopper** (who must see no difference at all: same page, same data, same behavior). One endpoint
> only, read-only. Saving stays in the browser (D-09); there is no server storage, account or database. The
> UI does not change (D-13): the existing loading and error states cover the network. This phase **changes**
> the requirement behind the existing test "D-13: resolves to the validated local catalog": the catalog now
> comes from the API, so that test changes because the requirement changed. **If time runs out, stop: the
> app is already complete** (phases.md).

## Clarifications

### Session 2026-12-09

- Q: How does one `npm run dev` start the app and the API? → A: One Hono app (`server/app.ts`) imported in three
  places: Vite's dev server (as middleware), Vite's preview server (as middleware) and the Vercel function in
  `api/`. One process, one port (5173); no :3001, no proxy, no `server/dev.ts`. D-13 is amended; AGENTS.md and
  `docs/structure.md` updated.
- Q: How does `npm run preview` get the catalog? → A: The preview server serves the API too, the same way the
  dev server does (same middleware).
- Q: Who sets up the Vercel deploy? → A: The owner imports the GitHub repo in the Vercel dashboard (Git
  integration, auto-deploy on push); the phase prepares the config and the exact steps. After the import, the
  live URL is checked: `/api/catalog` returns the catalog JSON, and Save → reload restores the system.
- Q: What happens in the browser when the API fails? → A: The existing error alert shows; no fallback to local
  data, no retry button.
- Q: When does the server check the catalog against the schema? → A: On every request; 500 with a short JSON
  error when it fails.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The catalog is served by an API (Priority: P1)

The product catalog (steps, products, prices, variants, seed and settings) is served by a small API at one
address, `/api/catalog`. Before sending, the API checks the catalog against the same shared schema the app
uses; it never sends data that fails the check.

**Why this priority**: R25 is the bonus itself; D-13 fixes the endpoint and the shared schema. Every other
story in this phase depends on it.

**Independent Test**: Send a request to the catalog address (in-process in a test, or with a browser / HTTP
client against the running dev server) and compare the response with `data/catalog.json` validated by the shared
schema.

**Acceptance Scenarios**:

1. **Given** the API is running, **When** a client asks for `/api/catalog`, **Then** it gets a success
   response whose body is the catalog as JSON, equal to `data/catalog.json` after schema validation (9
   products, 4 steps, seed, settings).
2. **Given** the catalog data fails the shared schema, **When** a client asks for `/api/catalog`, **Then** it
   gets a server error response with a short JSON error message, and never the unchecked data.
3. **Given** the API is running, **When** a client asks for any other address under `/api/` (e.g.
   `/api/nothing`), **Then** it gets a "not found" response.
4. **Given** the API is running, **When** a client uses a method other than GET (or HEAD) on `/api/catalog`,
   **Then** the catalog is not changed and the client gets an error response (not found or method not
   allowed).

---

### User Story 2 - The app reads its data from the API, with one start command (Priority: P1)

A reviewer clones the repo, runs `npm install` and `npm run dev`, and opens the app in the browser. One
command serves both the app and the API from the same local server; the app loads its catalog from the API and looks and works exactly
as after Phase 005.

**Why this priority**: phases.md "Done when" #1 ("`npm run dev` from a clean clone serves the app with data
from the API"); D3 (clear run steps, runs from a clean clone).

**Independent Test**: Clean clone in a new folder → follow the README → the page shows the seed bundle
($209.87, Cameras "2 selected"); the browser's network panel shows the catalog coming from `/api/catalog`
(in development React's strict mode may send the request twice; that is fine); a test double that makes the
request fail shows the existing error alert.

**Acceptance Scenarios**:

1. **Given** a clean clone and `npm install`, **When** the reviewer runs `npm run dev`, **Then** the app and
   the API are both served by that one command on one local address, the same as before
   (`http://localhost:5173`), with the catalog at `http://localhost:5173/api/catalog`.
2. **Given** the app is open, **When** the page loads, **Then** the catalog comes from `/api/catalog`, is validated again in the browser with the shared schema, and the page shows the same first
   load as before: step 1 open, Cam v4 1, Pan v3 2, total $209.87, savings $50.92, financing $16.66.
3. **Given** the catalog request is in flight, **Then** the existing "Loading your security system…" status
   shows; **given** it fails (API down, network error, error status, or data that fails the schema),
   **Then** the existing error alert shows. No new visual element is added (D-13, Constitution I).
4. **Given** a saved bundle, **When** the page loads from the API, **Then** the saved quantities and active
   variants are restored as before (R21, R22); unsaved changes are not (D-09).
5. **Given** the reviewer stops `npm run dev` (Ctrl+C), **Then** the app and the API stop together (one
   process); nothing is left running.
6. **Given** a production build, **When** the reviewer runs `npm run preview`, **Then** the preview server
   serves the built app and `/api/catalog` the same way, and the page loads its catalog from it.

---

### User Story 3 - A live link the reviewer can open (Priority: P2)

The reviewer clicks the live demo link at the top of the README and the app opens in their browser, served
from the public deployment with its catalog from the deployed API. They change the bundle, click "Save my
system for later", reload the page, and see the saved bundle again.

**Why this priority**: phases.md "Done when" #2 ("Live Vercel URL works, including a reload after Save");
D-15 (reviewers see the app in one click). P2 because the app is complete and runnable without it, and the
deploy needs the project owner's hosting account.

**Independent Test**: Open the live URL in a fresh private browser window; check the first load; change a
quantity and a color, Save, reload → the same bundle shows; open `<live URL>/api/catalog` → the catalog JSON. This check is done right after the owner imports the repo
in the Vercel dashboard.

**Acceptance Scenarios**:

1. **Given** the live URL, **When** a reviewer opens it, **Then** the app loads with the seed bundle and the
   same look as running it locally.
2. **Given** the live app, **When** the reviewer changes quantities and active colors, clicks "Save my system
   for later" and reloads the page, **Then** the saved quantities and active colors are restored (R21, R22).
3. **Given** the live app, **When** the reviewer opens `<live URL>/api/catalog`, **Then** the catalog JSON is
   returned by the deployed API (same app as locally, D-13: one deploy).
4. **Given** a push to `main`, **Then** the live deployment updates from it (D-15: auto-deploy on push).
5. **Given** the README, **Then** the live URL is the first thing under the title, in a "Live demo" section (D-15: first line of
   the README).

---

### User Story 4 - The README matches the project with the API (Priority: P2)

The reviewer reads the README and it describes the project as it is now: the app and the API start with one
command, the catalog comes from the API, the live link is at the top, and the "not done" list no longer says
there is no API or live demo.

**Why this priority**: D3/D4 are graded deliverables; a README that still says "the catalog is read from the
local file" or "no live demo" would be wrong after this phase.

**Independent Test**: Read the README after the phase; follow its run steps literally from a clean clone.

**Acceptance Scenarios**:

1. **Given** the README, **Then** the run steps say `npm run dev` (and `npm run preview`) serves the app and
   the API together on one address (`http://localhost:5173`, catalog at `/api/catalog`).
2. **Given** the README, **Then** it no longer says the catalog is read from the local file in the browser, no
   longer says the `api/` and `server/` folders are empty, and the "not done" list no longer lists the API
   or the live demo.
3. **Given** the README, **Then** its project layout section names the server files (`server/app.ts`, `api/`) in
   one line each, linking to `docs/structure.md`.

---

### Edge Cases

- **API not reachable** (e.g. the network drops, the function fails on the host, or the dev server was
  stopped and the page reloaded): the catalog request fails and the existing error alert shows; the page never stays blank and never quietly falls back
  to the local JSON file (a fallback would hide that the API is broken).
- **Port 5173 already taken**: same as before this phase (Vite picks the next free port and prints it); the
  API moves with it because it is served by the same server.
- **API code throws on an unexpected error**: the API answers with a server error and a short JSON message; the
  dev server keeps running and the app shows the error alert.
- **API returns data that fails the schema in the browser** (e.g. a stale deployment with an older catalog
  shape): the browser's own check rejects it and the error alert shows (D-13: validated on both sides).
- **API returns an error status with a JSON body** (e.g. 500 from a failed server-side check): treated as a
  failure, not parsed as a catalog; the error alert shows.
- **API returns a non-JSON body** (e.g. an HTML error page from the host): treated as a failure; the error
  alert shows.
- **Slow API**: the loading status shows until the response arrives; the page does not show half a catalog.
- **Reload after Save on the live site**: restore works because the saved bundle is in the browser (D-09), not
  on the server; the reload must not hit a "not found" page for the app's address.
- **Saved bundle from before this phase**: still restores, because the catalog and the saved-data format do not
  change.
- **`npm run preview`** (serve the production build locally): its server serves the API too, the same way the
  dev server does, so the README's preview step works from a clean clone.
- **Tests without a server**: `npm test` never needs the API or the network; API behavior is tested
  in-process and the browser's catalog request is replaced by a test double.
- **Caching**: the browser does not cache the catalog response, so a reload after a redeploy with a changed
  catalog shows the new catalog.

## Requirements *(mandatory)*

### Functional Requirements

**API (R25, D-13)**

- **FR-001**: The project MUST include a small read-only API with one endpoint, `GET /api/catalog`, that
  returns the catalog from `data/catalog.json` as JSON.
- **FR-001a**: The catalog response MUST tell the browser not to cache it, so a reload after a redeploy
  always gets the current catalog.
- **FR-002**: The API MUST validate the catalog with the single shared schema (`shared/catalog-schema.ts`)
  on every request, before sending it. If validation fails, it MUST respond with a server error status and a short JSON error
  message, and MUST NOT send the unchecked data.
- **FR-003**: Any other address under `/api/` MUST return a "not found" response. The API MUST NOT offer any way
  to change the catalog.
- **FR-004**: There MUST be one API app, imported in three places: the dev server, the preview server (both as
  middleware in the same process as the app) and the deployment's serverless function. No second copy, no
  separate local API process (D-13, amended 2026-12-09).

**Client (D-13)**

- **FR-005**: `fetchCatalog()` MUST be the only place in the app that knows where the catalog comes from. It
  MUST request `/api/catalog` and validate the response with the shared schema. It MUST reject (so the app shows
  its error alert) when the request fails, the response status is not a success, the body is not JSON, or the
  data fails the schema.
- **FR-006**: The app's browser code MUST NOT import `data/catalog.json` any more (today only
  `src/api/fetch-catalog.ts` does; tests may still use it); the catalog reaches the
  browser only through the API.
- **FR-007**: The app's UI MUST NOT change: same loading status, same error alert, same page after load at every
  width (D-13, Constitution I). No retry button, spinner or other new element is added, and there is no fallback to local data when the API
  fails.
- **FR-008**: Saving and restoring MUST stay in the browser exactly as before (D-09, R21, R22); the API stores
  nothing.

**Local run (D3, D-13)**

- **FR-009**: `npm run dev` MUST serve the app and the API from one process on one address
  (`http://localhost:5173`): requests to `/api/*` are handled by the API app, everything else by the app. The
  browser uses the same `/api/catalog` address locally and live. No proxy and no second port.
- **FR-010**: Stopping `npm run dev` MUST stop the app and the API together. An error inside the API MUST become
  a server error response, not stop the dev server.
- **FR-011**: `npm run preview` MUST serve `/api/*` with the same API app, the same way, so every run step in
  the README works from a clean clone.

**Deploy (D-15)**

- **FR-012**: The app and the API MUST be deployed as one Vercel project, created by the owner by importing the
  GitHub repo in the Vercel dashboard (Git integration), updating automatically on push to `main` (D-15). The
  phase MUST provide any config the host needs and written import steps. The deployed app MUST serve the page at its root address and the
  catalog at `/api/catalog`.
- **FR-013**: On the live site, loading the page, using the builder, saving, and reloading MUST behave as locally:
  the saved bundle is restored after a reload (phases.md "Done when" #2). Right after the import, the live URL
  MUST be checked by hand: `/api/catalog` returns the catalog JSON, and Save → reload restores the system.

**Tests and quality gates (Constitution IV, D-14)**

- **FR-014**: The API MUST have tests that run in-process (no real network or port): success returns the
  validated catalog; invalid catalog data returns a server error without the data; an unknown `/api/` address
  returns "not found"; an unexpected error returns a server error with a JSON message.
- **FR-015**: `fetchCatalog()` MUST have tests with the network replaced by a test double: success returns the
  validated catalog; an error status, a network failure, a non-JSON body and schema-invalid data each reject.
  The existing test "D-13: resolves to the validated local catalog" changes because the requirement changed
  (catalog from the API, not the local file); this MUST be stated in the PR.
- **FR-016**: Existing app tests (loading, error, first load, R-tests) MUST keep passing without a running
  server.
- **FR-017**: Lint, typecheck, format check and build MUST cover the new server and function files, and CI MUST
  keep passing with no extra service.
- **FR-018**: Any package added for this phase beyond those AGENTS.md already allows (`hono`,
  `@hono/node-server`) MUST first be recorded in a decision in `docs/decisions.md` (Constitution VI).

**README and docs (D3, D4, D-15)**

- **FR-019**: The README MUST show the live URL first, right under the title, in a "Live demo" section (D-15:
  first line of the README), once the deployment works. Its run steps MUST say that `npm run dev` and `npm run preview` serve the app and the API together on
  `http://localhost:5173`; the "catalog is read from the local file" line, the "empty `api/` and `server/` folders"
  line and the "no live demo and no API" item in "Not done" MUST be replaced to match the project.
- **FR-020**: `docs/phases.md` Phase 006 "Done when" items MUST be ticked only after they are checked by hand
  (clean clone; live URL with reload after Save).

### Key Entities

- **Catalog**: the steps, products, variants, prices, badges, seed and settings from `data/catalog.json`,
  validated by the shared schema. Read-only; served by the API; same shape as before this phase.
- **Catalog endpoint**: the one API address, `/api/catalog`; same address locally (served by the dev and preview
  servers) and live.
- **Saved bundle**: the shopper's saved quantities and active variants, kept in the browser only (D-09).
  Unchanged by this phase; never sent to the API.
- **Live deployment**: one public project serving the app and the API together, updated on push to `main`; its
  URL is the README's first section.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From a clean clone, a reviewer gets the app running with its data from the API using only
  `npm install` and one start command, in under 2 minutes after install, with no other tool, account or
  service.
- **SC-002**: The first load locally and live shows exactly the Phase 005 page: total $209.87, savings
  $50.92, financing $16.66, Cameras "2 selected", and no visual difference at 1440px, 1024px and 390px.
- **SC-003**: In the production build (live site and `npm run preview`) the browser makes exactly one catalog
  request per page load, and the app's browser code contains no copy of the catalog file.
- **SC-004**: On the live URL, 100% of "change bundle → Save → reload" checks restore the saved quantities and
  active colors.
- **SC-005**: With the API stopped, the page shows the error alert within the browser's normal request failure
  time, never a blank page or the local data.
- **SC-006**: The whole test suite passes with no server running and no network access; lint, typecheck, format
  check and build pass locally and in CI.
- **SC-007**: The live demo opens in one click from the first line under the README's title.

## Assumptions

- **Deploy is done by the project owner** in the Vercel dashboard (Git import). The phase prepares the config and
  the steps; the live URL is checked and then added to the README.
- **No fallback to local data** when the API fails: the error alert is the honest result, and it is the
  existing D-13 behavior.
- **Ports**: one port, 5173 (unchanged); the API has no port of its own (D-13 amended).
- **Caching**: the catalog response is not cached by the browser (FR-001a); no CDN or cache tuning beyond that.
- **No new package** is expected: the API app plugs into Vite's dev and preview servers through
  `@hono/node-server`, already allowed. If planning finds one is needed, it is recorded as a decision first
  (FR-018).
- **Bundling the catalog in the function**: in the deployment the API reads the catalog bundled with its code,
  not from a file at run time; planning confirms how the host bundles it.
- **Function routing**: planning checks whether the host accepts the planned catch-all function file name
  (`api/[[...route]].ts`, `docs/structure.md`) outside a Next.js project; if not, a routing config file routes
  `/api/*` to the function. The spec does not depend on the file name.
- **Out of scope**: writing to the API, server-side saving, accounts, a database, more endpoints, rate limiting,
  custom domain, analytics, end-to-end or screenshot tests (D-14).
- **Stop rule**: if time runs out, this phase stops and the app ships as after Phase 005 (phases.md, D-13); the
  README then keeps its "no API / no live demo" note.
