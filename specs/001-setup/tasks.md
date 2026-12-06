---

description: "Task list for Phase 000 · Project Setup"
---

# Tasks: Project Setup (Phase 000)

**Input**: Design documents from `specs/001-setup/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/scripts.md](./contracts/scripts.md), [quickstart.md](./quickstart.md)

**Tests**: Required (constitution IV, spec FR-006). No behavioral R-ids are touched in this phase, so tests
are the setup checks: app smoke test, token parity, base-style parity, font files, public assets. Write each
test first and see it fail before the file it checks exists.

**Organization**: Tasks are grouped by user story. Tooling and design foundations that every later commit
needs (lint, typecheck, tokens, base styles) are in Phase 2, because AGENTS.md requires
`lint && typecheck && test` before every commit.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US4 from spec.md)

## Path Conventions

- Repository root = `/home/m7md/a/EcomExperts-task`; paths below are relative to it.
- Layout follows `docs/structure.md`. Tests are co-located; no `tests/` folder.
- Reference sources: `docs/reference/index.html` (desktop), `page-2.html` (tablet), `page-3.html` (phone).

## Global rules for every task

- Never use `npm install --legacy-peer-deps` or `--force`. An `ERESOLVE` error means a pin is wrong:
  stop, compare with D-18 / research R-02, R-03, and fix the pin.
- No package outside the AGENTS.md allowed list + D-18.
- Every new file is written Prettier-formatted (`npx prettier --write <file>` before staging).
- Before every commit: `npm run lint && npm run typecheck && npm test` (once those scripts exist), plus
  `npm run format:check`. Conventional commit messages; end each with the
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` line.
- Do not push. Pushing (and the first CI run) is the developer's call.

---

## Phase 1: Setup (Prettier first, then the format commit)

**Purpose**: Make the whole-codebase format a commit with no other changes (FR-008a), before any new
source exists.

- [X] T001 Ask the user for OK, then commit the pending docs/spec work: `AGENTS.md`, `docs/decisions.md`, `docs/phases.md`, `.specify/feature.json`, `specs/001-setup/` → `docs: phase 000 spec, plan, D-15/D-18`
- [X] T002 Create minimal `package.json`: `"name": "bundle-builder"`, `"version": "0.0.0"`, `"private": true`, `"type": "module"`, `"engines": { "node": ">=22.12.0" }`, scripts only `"format": "prettier --write ."` and `"format:check": "prettier --check ."`
- [X] T003 [P] Create `.nvmrc` containing exactly `24` (one line)
- [X] T004 [P] Create `.gitignore` with: `node_modules/`, `dist/`, `coverage/`, `*.local`, `*.tsbuildinfo`, `.DS_Store`
- [X] T005 Install Prettier: `npm install -D prettier@^3.10.2` (creates `package-lock.json`)
- [X] T006 [P] Create `.prettierrc.json` containing `{}`
- [X] T007 [P] Create `.prettierignore` with one entry per line: `docs/reference/`, `.specify/`, `specs/`, `package-lock.json`, `dist/`, `coverage/`
- [X] T008 Run `npx prettier --write package.json .prettierrc.json`, then commit `package.json`, `package-lock.json`, `.nvmrc`, `.gitignore`, `.prettierrc.json`, `.prettierignore` → `chore: add Prettier config`
- [X] T009 Run `npx prettier --list-different .` and show the file list to the user (expected: `.claude/` skill Markdown, `docs/*.md`, `AGENTS.md`, `CLAUDE.md`). Do not change `.prettierignore` without the user's approval. Then `npm run format`, confirm `npm run format:check` exits 0, and commit only those pre-existing files → `style: format codebase with Prettier`

**Checkpoint**: `git log --oneline` shows the `style:` commit before any source/config commit; `git show --stat HEAD` lists only pre-existing files.

---

## Phase 2: Foundational (tooling + design foundations — blocks all stories)

**Purpose**: Everything a commit needs to pass the gates, and the global tokens/base styles every UI
file depends on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete. `npm run typecheck` reports
"no inputs" (TS18003) for the app project until US1 adds `src/main.tsx`; the first commit after this
phase therefore happens at the end of US1.

### Package scripts and install

- [X] T010 Add the remaining scripts to `package.json` exactly as in `specs/001-setup/contracts/scripts.md`: `"dev": "vite"`, `"build": "tsc -b && vite build"`, `"preview": "vite preview"`, `"lint": "eslint . --max-warnings 0"`, `"typecheck": "tsc -b"`, `"test": "vitest run"`, `"test:watch": "vitest"` (keep `format`, `format:check`)
- [X] T011 Install runtime dependencies: `npm install react@^19.3.1 react-dom@^19.3.1 clsx@^2.1.1 zod@^4.6.7`
- [X] T012 Install dev dependencies (D-18 pins) in one command: `npm install -D vite@^8.4.1 @vitejs/plugin-react@^6.3.1 typescript@~6.0.3 vitest@^5.1.2 jsdom@^31.0.1 @testing-library/react@^16.3.3 @testing-library/dom@^10.4.2 @testing-library/user-event@^14.6.14 @testing-library/jest-dom@^8.0.0 eslint@^9.39.5 @eslint/js@^9.39.5 typescript-eslint@^8.74.0 eslint-plugin-react-hooks@^7.1.1 eslint-plugin-react-refresh@^0.5.8 eslint-plugin-jsx-a11y@^6.10.2 eslint-config-prettier@^10.1.9 globals@^17.15.0 @types/react@^19.3.3 @types/react-dom@^19.3.0 @types/node@^24.19.4` — must finish with no `ERESOLVE`; `npm ls` must report no invalid/missing peers

### TypeScript, Vite, Vitest, ESLint config

- [X] T013 [P] Create `tsconfig.json`: `{ "files": [], "references": [{ "path": "./tsconfig.app.json" }, { "path": "./tsconfig.test.json" }, { "path": "./tsconfig.node.json" }] }`
- [X] T014 [P] Create `tsconfig.app.json`: `include: ["src"]`, `exclude: ["src/**/*.test.ts", "src/**/*.test.tsx", "src/setup-tests.ts"]`; `compilerOptions`: `tsBuildInfoFile: "./node_modules/.tmp/tsconfig.app.tsbuildinfo"`, `target: "ES2022"`, `lib: ["ES2023", "DOM", "DOM.Iterable"]`, `module: "ESNext"`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `types: ["vite/client"]`, `strict: true`, `noEmit: true`, `verbatimModuleSyntax: true`, `moduleDetection: "force"`, `allowImportingTsExtensions: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`, `skipLibCheck: true`
- [X] T015 [P] Create `tsconfig.test.json`: same options as `tsconfig.app.json` but `include: ["src/**/*.test.ts", "src/**/*.test.tsx", "src/setup-tests.ts"]`, no `exclude`, `types: ["vite/client", "node"]`, `tsBuildInfoFile: "./node_modules/.tmp/tsconfig.test.tsbuildinfo"`
- [X] T016 [P] Create `tsconfig.node.json`: `include: ["vite.config.ts"]`; `tsBuildInfoFile: "./node_modules/.tmp/tsconfig.node.tsbuildinfo"`, `target: "ES2023"`, `lib: ["ES2023"]`, `module: "ESNext"`, `moduleResolution: "bundler"`, `types: ["node"]`, `strict: true`, `noEmit: true`, `verbatimModuleSyntax: true`, `allowImportingTsExtensions: true`, `skipLibCheck: true`
- [X] T017 [P] Create `vite.config.ts`: `import { defineConfig } from "vitest/config"`, `import react from "@vitejs/plugin-react"`; `plugins: [react()]`; `test: { environment: "jsdom", setupFiles: ["./src/setup-tests.ts"], globals: false }`
- [X] T018 [P] Create `src/setup-tests.ts` containing only `import "@testing-library/jest-dom/vitest";`
- [X] T019 [P] Create `index.html` (Vite entry): `<!doctype html>`, `<html lang="en">`, `<meta charset="UTF-8" />`, viewport `width=device-width, initial-scale=1.0`, `<title>Build your security system – Bundle Builder</title>` (from the reference), `<div id="root"></div>`, `<script type="module" src="/src/main.tsx"></script>`
- [X] T020 [P] Create `eslint.config.js` (flat config, research R-03), using `defineConfig` and `globalIgnores` from `eslint/config`: global ignores `dist/`, `coverage/`, `docs/reference/`, `.specify/`, `specs/`; then `@eslint/js` `configs.recommended`; `typescript-eslint` `configs.recommendedTypeChecked` with `languageOptions.parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }` and `globals.browser`; `eslint-plugin-react-hooks` flat recommended config; `eslint-plugin-react-refresh` Vite config (`reactRefresh.configs.vite`); `eslint-plugin-jsx-a11y` `flatConfigs.recommended`; `tseslint.configs.disableTypeChecked` for `**/*.{js,mjs,cjs}` with `globals.node`; `eslint-config-prettier` **last**. Check each plugin's README in `node_modules/<pkg>/` for the exact flat-config export name of the installed version
- [X] T021 Verify TS options: run `npx tsc -p tsconfig.app.json --showConfig`, `npx tsc -p tsconfig.test.json --showConfig`, `npx tsc -p tsconfig.node.json --showConfig`; each shows `strict: true`, `noEmit: true` and the `types` set in T014–T016

### Design foundations (tests first)

- [X] T022 [P] Write failing test `src/styles/tokens.test.ts` (first line `// @vitest-environment node`; read files with `node:fs` relative to the repo root via `new URL("../../", import.meta.url)`): extract `--name: value` pairs from the first `:root { … }` block of `docs/reference/index.html`, `page-2.html`, `page-3.html`; build the expected map = desktop value when present, else the tablet/phone value; assert there are 77 distinct names; parse `src/styles/tokens.css` and assert its top-level `:root` defines every expected name with the expected value (compare after collapsing whitespace); assert a `@media (max-width: 768px)` block contains `:root` with `--ls-item: 0.06px`; assert `tokens.css` defines no name that is absent from all three references
- [X] T023 [P] Write failing test `src/styles/global.test.ts` (`// @vitest-environment node`): take the text of `docs/reference/index.html` between the `/* ---------- Base ---------- */` comment and the next `/* ---------- ` comment (`Page layout`); assert `src/styles/global.css`, with comments removed and whitespace collapsed, equals that block with comments removed and whitespace collapsed
- [X] T024 Create `src/styles/tokens.css` (makes T022 pass): one `:root { … }` with all 77 tokens grouped under the reference comments `/* Colors */`, `/* Typography */`, `/* Spacing */`, `/* Radius */`, `/* Layout */` in reference order (desktop tokens first, then tablet-only and phone-only additions in each group), values copied character-for-character; then `@media (max-width: 768px) { :root { --ls-item: 0.06px; } }`
- [X] T025 Create `src/styles/global.css` (makes T023 pass): copy the Base block of `docs/reference/index.html` (lines 94–113: `*, *::before, *::after` … `.visually-hidden`) verbatim, de-indented
- [X] T026 Run `npx vitest run src/styles` → `tokens.test.ts` and `global.test.ts` pass

**Checkpoint**: tooling installed and configured; tokens and base styles ported and tested.

---

## Phase 3: User Story 1 — Reviewer runs the project from a clean clone (Priority: P1) 🎯 MVP

**Goal**: `npm install && npm run dev` shows a page in Gilroy with a token color (SC-001).

**Independent Test**: `npm run dev`, open http://localhost:5173, check in a real browser that the heading
renders in Gilroy and is purple (`--color-purple`) — quickstart §1.

### Tests for User Story 1 (write first, see them fail)

- [X] T027 [P] [US1] Write failing test `src/styles/fonts.test.ts` (`// @vitest-environment node`): parse `src/styles/fonts.css`; assert exactly five `font-family: "Gilroy"` faces with (weight, style) = (400, normal), (400, italic), (500, normal), (600, normal), (700, normal); each lists a `/fonts/….woff` source before a `/fonts/….ttf` source and `font-display: swap`; every `url("/…")` resolves to an existing file under `public/`; no `.eot` is referenced; a `"TT Norms Pro"` face exists that uses only `local(…)` sources
- [X] T028 [P] [US1] Write failing test `src/app/app.test.tsx`: `render(<App />)` from `./index`; assert `screen.getByRole("main")` is in the document and `screen.getByRole("heading", { level: 1, name: "Bundle Builder" })` is in the document

### Implementation for User Story 1

- [X] T029 [P] [US1] Copy the 10 font files `docs/reference/fonts/Gilroy-{Regular,RegularItalic,Medium,SemiBold,Bold}.{woff,ttf}` to `public/fonts/` (do not copy `.eot`)
- [X] T030 [P] [US1] Create `src/styles/fonts.css`: the six `@font-face` rules of `docs/reference/index.html` lines 9–15, unchanged except `url("fonts/…")` → `url("/fonts/…")` (TT Norms Pro `local()` rule kept as-is) — makes T027 pass
- [X] T031 [P] [US1] Create `src/app/app.module.css` with `.title { color: var(--color-purple); }` (token only, no hard-coded values)
- [X] T032 [US1] Create `src/app/app.tsx`: `export function App()` returning `<main><h1 className={styles.title}>Bundle Builder</h1></main>` (`styles` from `./app.module.css`; markup only)
- [X] T033 [US1] Create `src/app/index.ts`: `export { App } from "./app";` — makes T028 pass
- [X] T034 [US1] Create `src/main.tsx`: import `./styles/fonts.css`, `./styles/tokens.css`, `./styles/global.css` in that order; get `#root` (throw an `Error` if missing, no non-null assertion); `createRoot(root).render(<StrictMode><App /></StrictMode>)` with `App` imported from `./app`
- [X] T035 [US1] Run `npm run lint && npm run format:check && npm run typecheck && npm test && npm run build`; fix until all exit 0 with zero lint warnings (fix the code, not the rules)
- [X] T036 [US1] Manual browser check (quickstart §1): `npm run dev` → Rendered Fonts = Gilroy (or `document.fonts.check("16px Gilroy")` → `true`), heading color `rgb(78, 47, 210)`, fonts load from same-origin `/fonts/…`; report the result to the user
- [X] T037 [US1] Commit in three commits (gates already green on the working tree): `chore: scaffold Vite, React, TypeScript, ESLint and Vitest` (package files, lockfile, tsconfigs, `vite.config.ts`, `eslint.config.js`, `index.html`, `src/setup-tests.ts`); `feat(styles): port design tokens, fonts and base styles` (`src/styles/*`, `public/fonts/`); `feat(app): placeholder page using Gilroy and a token color` (`src/app/*`, `src/main.tsx`)

**Checkpoint**: MVP — the project runs from a clean clone and shows Gilroy + a token color.

---

## Phase 4: User Story 2 — Quality gates locally and in CI (Priority: P1)

**Goal**: The five gates pass locally and a CI workflow runs them on every push (SC-002, SC-006, SC-007).

**Independent Test**: `npm ci && npm run lint && npm run format:check && npm run typecheck && npm test && npm run build` exits 0; `.github/workflows/ci.yml` runs the same steps on push.

- [X] T038 [US2] Create `.github/workflows/ci.yml` (research R-11): `name: CI`; `on: push` (all branches, no `pull_request`); one job `checks` on `ubuntu-latest`; steps: `actions/checkout@v7`; `actions/setup-node@v7` with `node-version-file: .nvmrc` and `cache: npm`; `npm ci`; `npm run lint`; `npm run format:check`; `npm run typecheck`; `npm test`; `npm run build`
- [X] T039 [US2] Verify scripts match the contract: `npm pkg get scripts engines type private` equals the table in `specs/001-setup/contracts/scripts.md`
- [X] T040 [US2] Clean-install run, exactly like CI: `rm -rf node_modules dist && npm ci && npm run lint && npm run format:check && npm run typecheck && npm test && npm run build`; then `npm run preview` serves the built page; `npm run test:watch` starts and re-runs on a file save (stop it after)
- [X] T041 [US2] Commit → `ci: add GitHub Actions workflow for lint, format, typecheck, test and build`

**Checkpoint**: Gates green locally; CI ready for the developer's first push.

---

## Phase 5: User Story 3 — Complete design-token set (Priority: P2)

**Goal**: Every reference token is available with the reference name and value (SC-003). Tokens and
base styles were built and tested in Phase 2 (T022–T026) because every story depends on them; this
phase verifies what the tests cannot.

**Independent Test**: `npx vitest run src/styles/tokens.test.ts src/styles/global.test.ts` passes, plus
the manual breakpoint check below.

- [X] T042 [US3] Manual browser check (quickstart §1 step 4): with `npm run dev`, inspect `:root` computed `--ls-item` → `0.07px` at 1440px wide and `0.06px` at 768px and narrower; `body` computed `margin` = `0px`, any element `box-sizing` = `border-box`; report the result to the user
- [X] T043 [US3] Cross-check counts: run a one-off shell count of distinct `--` names in the three reference `:root` blocks (expect 77) and in `src/styles/tokens.css` `:root` (expect 77); no commit needed if unchanged

**Checkpoint**: Token set complete and verified at both breakpoints.

---

## Phase 6: User Story 4 — Project layout and assets in place (Priority: P3)

**Goal**: Full `docs/structure.md` skeleton and all 33 design assets in the app (SC-004, SC-005).

**Independent Test**: `npx vitest run src/styles/public-files.test.ts` passes; each skeleton folder exists in a fresh clone.

### Tests for User Story 4 (write first, see it fail)

- [ ] T044 [P] [US4] Write failing test `src/styles/public-files.test.ts` (`// @vitest-environment node`): the sorted list of file names in `public/assets/` equals the sorted list in `docs/reference/assets/` (33 files)

### Implementation for User Story 4

- [ ] T045 [P] [US4] Copy all 33 files from `docs/reference/assets/` to `public/assets/` with unchanged names — makes T044 pass
- [ ] T046 [P] [US4] Create empty `.gitkeep` files in `api/`, `server/`, `shared/`, `data/`, `src/api/`, `src/domain/`, `src/state/`, `src/components/`
- [ ] T047 [US4] Run the full gate chain (`lint`, `format:check`, `typecheck`, `test`, `build`), then commit → `chore: add design assets and folder skeleton`

**Checkpoint**: All four stories complete.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T048 Fresh-clone validation (SC-001, SC-005, D3): `git clone /home/m7md/a/EcomExperts-task /tmp/claude-1000/s/542590210461/scratchpad/clone-check && cd` into it; `npm install`; run the full gate chain; `ls -a api server shared data src/api src/domain src/state src/components`; `ls public/fonts | wc -l` = 10; `ls public/assets | wc -l` = 33; no untracked files appear after `npm run typecheck` (`git status --short` empty)
- [ ] T049 Fidelity check (constitution I): diff-review `src/styles/tokens.css`, `global.css`, `fonts.css` against the reference blocks once more; confirm no hard-coded color or font size outside `tokens.css`
- [ ] T050 Accessibility check (constitution V): the placeholder has one `main` landmark and one `h1`; `npm run lint` (jsx-a11y) is clean
- [ ] T051 Tick the Phase 000 "Done when" boxes in `docs/phases.md` that are verified (leave "in CI" unticked until the developer has pushed and CI is green); commit → `docs: tick phase 000 checklist`
- [ ] T052 Report to the user: commits made, manual check results (T036, T042), the constitution Quality Gates wording that omits `format:check` (PATCH amendment suggested), and that pushing to trigger the first CI run is theirs to do

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: none — T001 needs the user's OK. Must finish before anything else so the
  format commit contains only pre-existing files.
- **Phase 2 (Foundational)**: after Phase 1. Blocks all stories.
- **US1 (Phase 3)**: after Phase 2. First commit of new source happens here (T037).
- **US2 (Phase 4)**: after US1 (the gates need `src/main.tsx` for `typecheck` and a real test suite).
- **US3 (Phase 5)**: after US1 (manual check needs the running page). Independent of US2.
- **US4 (Phase 6)**: after Phase 2. Independent of US1–US3 in content; commit after US1 so gates are green.
- **Polish (Phase 7)**: after all stories.

### Within Each Story

- Tests first, see them fail, then implement.
- Config/files before the gate run; gate run before commit.

### Parallel Opportunities

- Phase 1: T003, T004 together; T006, T007 together.
- Phase 2: T013–T020 all touch different files (run after T012); T022 and T023 together.
- US1: T027, T028 together; then T029, T030, T031 together.
- US3 and US4 can run side by side after US1.
- US4: T045 and T046 together after T044.

---

## Parallel Example: Phase 2 config files

```bash
Task: "Create tsconfig.json (references)"
Task: "Create tsconfig.app.json"
Task: "Create tsconfig.test.json"
Task: "Create tsconfig.node.json"
Task: "Create vite.config.ts"
Task: "Create src/setup-tests.ts"
Task: "Create index.html"
Task: "Create eslint.config.js"
```

## Parallel Example: User Story 1

```bash
# Tests first:
Task: "Write failing test src/styles/fonts.test.ts"
Task: "Write failing test src/app/app.test.tsx"
# Then:
Task: "Copy 10 Gilroy files to public/fonts/"
Task: "Create src/styles/fonts.css"
Task: "Create src/app/app.module.css"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 → format commit lands alone.
2. Phase 2 → tooling + tokens + base styles.
3. US1 → page in Gilroy with a token color; gates green; three commits.
4. **STOP and VALIDATE**: quickstart §1–2.

### Incremental Delivery

1. US2 → CI workflow (first green run after the developer pushes).
2. US3 → manual token/breakpoint verification.
3. US4 → assets + skeleton.
4. Polish → fresh-clone run, phases.md ticks, report.

---

## Notes

- [P] = different files, no dependency on an unfinished task.
- `typecheck` fails with TS18003 until `src/main.tsx` exists — expected during Phase 2; do not commit until US1.
- Never weaken a lint rule or a test to make a gate pass; fix the code. Rule changes need a D-xx.
