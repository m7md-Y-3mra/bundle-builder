# Research: Project Setup (Phase 000)

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Date**: 2026-12-05

All versions were checked against the npm registry (`npm view <pkg> version peerDependencies engines`)
on 2026-12-05. Stack choices themselves are fixed by D-10, D-11, D-14, D-15 and D-18; this file records
the version constraints and configuration choices needed to make them work together.

## R-01 · Runtime floor

- **Decision**: `.nvmrc` = `24`; `"engines": { "node": ">=22.12.0" }` (D-15, amended during planning).
- **Rationale**: Node 20 is EOL. Vite 8 and `@vitejs/plugin-react` 6 declare `node ^20.19.0 || >=22.12.0`;
  Vitest 5 declares `^22.12.0 || ^24.0.0 || >=26.0.0`; jest-dom 8 declares `>=22`. The real floor for
  the toolchain is therefore 22.12. A declared floor of `>=22` would let 22.0–22.11 install and then
  fail with unclear errors.
- **Alternatives**: `>=22` (rejected by the user during planning: dishonest floor); `>=24` (needlessly
  excludes Node 22 maintenance LTS).
- **Local note**: the development machine runs Node 22.23.2 — satisfies the floor.

## R-02 · TypeScript version

- **Decision**: `typescript` **~6.0.3**.
- **Rationale**: npm `latest` is 7.0.2 (the native port), but `typescript-eslint` 8.74 — required for
  `recommendedTypeChecked` (D-18) — declares `typescript >=4.8.4 <6.1.0`. 6.0.x is the newest supported line.
- **Alternatives**: 7.x (peer conflict, would need `--legacy-peer-deps`, forbidden by D-18); 5.x (older for
  no reason).
- **Config consequence**: TS 6 changed several defaults (e.g. `types`). Every tsconfig sets `strict`,
  `types`, `module`, `moduleResolution`, `target`, `jsx`, `noEmit` **explicitly**; verify with
  `npx tsc -p <file> --showConfig` after install.

## R-03 · ESLint version and config

- **Decision**: `eslint` + `@eslint/js` **^9.39** (flat config, `eslint.config.js`).
  Order: `@eslint/js` recommended → `typescript-eslint` `recommendedTypeChecked` with
  `parserOptions.projectService: true` → `eslint-plugin-react-hooks` recommended (flat) →
  `eslint-plugin-react-refresh` (Vite preset) → `eslint-plugin-jsx-a11y` `flatConfigs.recommended` →
  `tseslint.configs.disableTypeChecked` for `**/*.{js,mjs,cjs}` → `eslint-config-prettier` **last**.
  Global ignores: `dist/`, `coverage/`, `docs/reference/`, `.specify/`, `specs/`.
  Script: `eslint . --max-warnings 0`.
- **Rationale**: npm `latest` is ESLint 10.16, but `eslint-plugin-jsx-a11y` 6.10.2 declares eslint up to
  `^9`. All other plugins (`typescript-eslint` 8.74, react-hooks 7.1, react-refresh 0.5, eslint-config-prettier
  10.1) accept ^9.
- **Pitfall handled**: with type-checked rules, any linted TS file not in a tsconfig is a hard error.
  `projectService` finds the right tsconfig per file; every TS file (app, tests, `vite.config.ts`) is
  covered by one of the three tsconfigs (R-04). `eslint.config.js` is JS and gets `disableTypeChecked`.
  When `shared/`, `server/`, `api/` get TS files (Phases 001/006) they must be added to a tsconfig.
- **Alternatives**: ESLint 10 (peer conflict with jsx-a11y); `eslint.config.ts` (needs `jiti`, an extra
  dependency, for no gain).

## R-04 · TypeScript project layout

- **Decision**: solution-style `tsconfig.json` with `files: []` and three references:
  - `tsconfig.app.json` — `src/**` excluding tests and the test setup; `types: ["vite/client"]`
    (CSS-module and asset imports); DOM libs; `jsx: "react-jsx"`.
  - `tsconfig.test.json` — `src/**/*.test.ts(x)` and `src/setup-tests.ts`;
    `types: ["vite/client", "node"]` (tests read reference files with `node:fs`); DOM libs.
    jest-dom matcher types arrive through the setup file's `import "@testing-library/jest-dom/vitest"`.
  - `tsconfig.node.json` — `vite.config.ts`; `types: ["node"]`.
  All: `strict: true`, `noEmit: true`, `moduleResolution: "bundler"`, `module: "ESNext"`,
  `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`.
  Each referenced tsconfig sets `tsBuildInfoFile: "./node_modules/.tmp/<name>.tsbuildinfo"` so `tsc -b`
  leaves no build-info files in the repo (as the Vite template does); `.gitignore` also lists `*.tsbuildinfo`.
  Scripts: `typecheck` = `tsc -b`; `build` = `tsc -b && vite build` (Vercel runs only `build`, so it
  must also type-check).
- **Rationale**: keeps Node types out of app code while letting tests and config use them; matches the
  Vite React-TS template layout reviewers expect.
- **Alternatives**: one tsconfig with `node` types everywhere (leaks `process`/`Buffer` into browser code).

## R-05 · Test runner setup

- **Decision**: Vitest config inside `vite.config.ts` (`defineConfig` from `vitest/config`):
  `environment: "jsdom"`, `setupFiles: ["./src/setup-tests.ts"]`, `globals: false`, `css: true` not
  required (CSS modules return stable class names by default). `src/setup-tests.ts` contains only
  `import "@testing-library/jest-dom/vitest";` (export verified: `@testing-library/jest-dom@8.0.0` has
  `./vitest`). Static file tests declare `// @vitest-environment node`.
- **Rationale**: one config file; jsdom per D-14; RTL auto-cleanup works with explicit imports.
- **Peer set**: `@testing-library/react` 16.3 needs `@testing-library/dom` ^10 (installed explicitly),
  React 18/19 and their types; jest-dom 8 needs `vitest >=5 <6` and `@testing-library/dom >=10 <11`.

## R-06 · What the tests can and cannot prove

- **Decision**: automated tests cover (a) the app renders the placeholder, (b) `tokens.css` contains every
  reference `:root` name with the reference value plus the `--ls-item` phone override, (c) `fonts.css`
  declares the 5 faces and every referenced file exists, (d) `public/assets/` mirrors
  `docs/reference/assets/`. Rendered font and computed breakpoint values are checked by hand (quickstart).
- **Rationale**: jsdom does not load fonts, does not apply stylesheets imported by modules, and does not
  evaluate media queries; Playwright is out of scope (D-14).
- **Parsing rule**: extract `--name: value;` pairs from the first `:root { … }` block of each reference
  file; compare values after collapsing whitespace (Prettier formats `tokens.css`, not the reference).
  The `--ls-item` override is asserted inside `@media (max-width: 768px) { :root { … } }`.

## R-07 · Token merge

- **Decision**: `src/styles/tokens.css` = union of the three reference `:root` blocks (77 names),
  grouped by the reference's own comments (Colors, Typography, Spacing, Radius, Layout), desktop values
  by default. One override block: `@media (max-width: 768px) { :root { --ls-item: 0.06px; } }`.
- **Rationale**: only `--ls-item` differs across frames (checked by script on 2026-12-05); tablet does not
  declare it, so it inherits the default. Reproduces each frame exactly (constitution I).

## R-08 · Fonts and assets

- **Decision**: copy `Gilroy-{Regular,RegularItalic,Medium,SemiBold,Bold}.{woff,ttf}` (10 files) to
  `public/fonts/`; `src/styles/fonts.css` = the reference's six `@font-face` rules with `fonts/…` →
  `/fonts/…` (TT Norms Pro `local()` rule kept as-is). Copy all 33 files of `docs/reference/assets/` to
  `public/assets/` unchanged. `.eot` not copied.
- **Rationale**: D-17; root-absolute URLs in CSS that point at `public/` are left untouched by Vite and
  work in dev, preview and on Vercel.

## R-09 · Base styles

- **Decision**: `src/styles/global.css` = the reference "Base" block verbatim (box-sizing, html text-size-adjust,
  body margin/background/color/font/smoothing, h1/h2/h3/p margins, ul reset, img block, button inherit,
  `s` decoration, `.visually-hidden`). Import order in `main.tsx`: `fonts.css` → `tokens.css` → `global.css`.
- **Rationale**: constitution I — base rules copied, not re-derived.

## R-10 · Prettier

- **Decision**: Prettier is installed and committed **first**, then the whole-codebase format is its own
  commit, before any new source exists (FR-008a). `.prettierrc.json` = `{}` (pure defaults); `.prettierignore` = `docs/reference/`, `.specify/`,
  `specs/`, `package-lock.json`, `dist/`, `coverage/` (D-18). Before the first `style:` commit run
  `npx prettier --list-different .` and report what it touches: it will also reformat `.claude/` skill
  files and re-align Markdown tables in `docs/` and `AGENTS.md`. The ignore list is the user's; extend it
  only with their approval.
- **Alternatives**: `printWidth: 100` (closer to the docs' wrap width) — not chosen: user asked for
  "close to defaults"; Prettier keeps Markdown prose wrapping as-is (`proseWrap: "preserve"`).

## R-11 · CI

- **Decision**: `.github/workflows/ci.yml`, `on: push` (all branches; FR-008). No separate `pull_request`
  trigger — same-repo PRs are already covered by the push run. One job on
  `ubuntu-latest`: `actions/checkout@v7` → `actions/setup-node@v7` with `node-version-file: .nvmrc`,
  `cache: npm` → `npm ci` → `npm run lint` → `npm run format:check` → `npm run typecheck` → `npm test`
  → `npm run build`.
- **Rationale**: `npm ci` with the committed `package-lock.json` makes the "fresh install" reproducible;
  `.nvmrc` keeps CI on the same Node as local. Latest action majors checked via GitHub API (v7.0.1, v7.2.0).
- **Dependency**: the first green run needs a push by the developer.

## R-12 · Placeholder app and folder skeleton

- **Decision**: `src/main.tsx` mounts `App` from `src/app/index.ts`. `src/app/app.tsx` renders a single
  `<main>` with an `<h1>` "Bundle Builder" styled by `app.module.css` (`font-family: var(--font-primary)`,
  `color: var(--color-purple)`). Replaced by the real shell in Phase 001. Empty skeleton folders get a
  `.gitkeep`: `api/`, `server/`, `shared/`, `data/`, `src/api/`, `src/domain/`, `src/state/`,
  `src/components/`.
- **Rationale**: minimum needed to prove font + token wiring (SC-001); `.gitkeep` survives clone.
