# Quickstart: validate Phase 006 (API & Deploy)

Contract: [contracts/catalog-api.md](contracts/catalog-api.md). Research items: [research.md](research.md).

## 0. Gates

```bash
npm run lint && npm run typecheck && npm test && npm run format:check && npm run build
```

All pass with no server running (SC-006). `server/app.test.ts` and `src/api/fetch-catalog.test.ts` cover the
contract tables.

## 1. Dev: one command, data from the API (US2, SC-001)

```bash
npm run dev
```

- Open `http://localhost:5173` → seed bundle: step 1 open, Cam v4 1, Pan v3 2, total $209.87, savings $50.92,
  financing $16.66, Cameras "2 selected".
- DevTools → Network: the catalog comes from `/api/catalog` (twice in dev is fine — React StrictMode).
- Open `http://localhost:5173/api/catalog` → catalog JSON; response header `Cache-Control: no-store`.
- Open `http://localhost:5173/api/nothing` → 404 `{ "error": "Not found" }`.
- `curl -i -X POST http://localhost:5173/api/catalog` → 404 JSON.
- Ctrl+C → the one process stops; nothing left on port 5173.

## 2. API failure shows the error alert (US2 #3, SC-005)

- In DevTools → Network, block the request URL `/api/catalog`, reload → the existing error alert; no blank page,
  no local data. Unblock, reload → page loads.

## 3. Save → reload (US2 #4)

- Change a quantity and a color, click "Save my system for later", reload → same bundle. Change again without
  saving, reload → the saved bundle, not the unsaved change (D-09).

## 4. Preview: production build + API, no catalog in the bundle (FR-011, SC-003)

```bash
npm run build && npm run preview
grep -l "clearest Wyze Cam" dist/assets/*.js   # no output = no catalog copy in the browser bundle
```

- Open the preview URL (`http://localhost:4173`) → same first load; Network shows **one** `/api/catalog`
  request; `/api/catalog` returns JSON.

## 5. Vercel: import, preview deploy, production (US3, R-10)

Owner, once:

1. Vercel dashboard → Add New → Project → import the GitHub repo.
2. Framework Preset: **Vite** (auto). Build command `npm run build`, output `dist` (defaults). Settings →
   Node.js Version **24.x**. No environment variables. Deploy.

Then, on the **preview URL** of the `007-api-deploy` branch (before merge):

- `<preview>/api/catalog` → 200 JSON (no `ERR_MODULE_NOT_FOUND` in Functions logs: R-03; catalog bundled: R-04).
- `<preview>/api/nothing` → 404 JSON (rewrite keeps the path: R-02).
- `<preview>/` → seed bundle; change bundle → Save → reload → restored.

After merge, on the **production URL**: repeat the three checks (FR-013, SC-004), then add the URL to the
README "Live demo" section and tick `docs/phases.md` Phase 006 "Done when" #2.

If a host check fails: R-03 (missing `.js` extension) or R-04 fallback (`createRequire`) first.

## 6. Clean clone (phases.md "Done when" #1, SC-001)

```bash
git clone <repo> <empty folder> && cd <empty folder>
npm install && npm run dev
```

Page loads with data from `/api/catalog` using only the README steps. Then tick "Done when" #1.
