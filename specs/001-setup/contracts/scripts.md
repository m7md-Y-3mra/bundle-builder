# Contract: npm scripts and CI

The project's external interface in this phase is its command line (used by reviewers, CI and agents)
and the CI workflow. Later phases may rely on every entry below.

## npm scripts (`package.json`)

| Script | Command | Contract |
|---|---|---|
| `dev` | `vite` | Serves the app on `http://localhost:5173`, HMR on. (Phase 006 adds the API on :3001.) |
| `build` | `tsc -b && vite build` | Type-checks all projects, then writes the production bundle to `dist/`. Exit ≠ 0 on any type or build error. |
| `preview` | `vite preview` | Serves `dist/` locally. Requires a prior `build`. |
| `lint` | `eslint . --max-warnings 0` | Exit ≠ 0 on any error **or warning**. Ignores `dist/`, `coverage/`, `docs/reference/`, `.specify/`, `specs/`. |
| `typecheck` | `tsc -b` | Type-checks app, tests and config; emits nothing. Exit ≠ 0 on any error. |
| `test` | `vitest run` | Runs all tests once. Exit ≠ 0 on failure or when no test files are found. |
| `test:watch` | `vitest` | Watch mode; re-runs affected tests on change. |
| `format` | `prettier --write .` | Rewrites files in place. Honors `.prettierignore`. |
| `format:check` | `prettier --check .` | Exit ≠ 0 if any non-ignored file is not Prettier-formatted. |

## Runtime declaration

- `.nvmrc`: `24`
- `package.json`: `"engines": { "node": ">=22.12.0" }`, `"type": "module"`, `"private": true`

## CI (`.github/workflows/ci.yml`)

- **Triggers**: `push` (all branches).
- **Steps, in order, each must succeed**: checkout → setup Node from `.nvmrc` (npm cache) → `npm ci` →
  `npm run lint` → `npm run format:check` → `npm run typecheck` → `npm test` → `npm run build`.
- **Guarantee**: a green run means a clean clone installs from the lockfile and passes every gate (D3, D-14).

## Global stylesheet contract (consumed by every later component)

- `src/styles/tokens.css` — every reference token name, desktop default, phone override for `--ls-item`.
- `src/styles/fonts.css` — `font-family: "Gilroy"` at 400 / 400 italic / 500 / 600 / 700; `"TT Norms Pro"` local only.
- `src/styles/global.css` — reference base rules, including the `.visually-hidden` utility class.
- Imported once, in this order, by `src/main.tsx`. Component CSS Modules use `var(--…)` only.
