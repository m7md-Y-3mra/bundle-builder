# Implementation Plan: Project Setup (Phase 000)

**Branch**: `001-setup` | **Date**: 2026-12-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-setup/spec.md`

## Summary

Stand up the foundation every later phase builds on: a Vite + React + TypeScript project (D-10) that
installs and runs from a clean clone, renders a placeholder in Gilroy with a token color, and passes five
quality gates — lint (type-checked + a11y, zero warnings), Prettier check, type check, tests, build —
locally and in GitHub Actions (D-14, D-18). Port the design foundations verbatim from `docs/reference/`:
all 77 tokens (desktop defaults + `--ls-item` phone override), the base stylesheet, five Gilroy faces and
33 assets. Create the full `docs/structure.md` folder skeleton. Version pins come from peer-dependency
research ([research.md](./research.md)): TypeScript 6.0 (not 7), ESLint 9 (not 10), Node ≥ 22.12.

## Technical Context

**Language/Version**: TypeScript ~6.0.3 (strict) on Node 24 LTS (`.nvmrc` 24; `engines >=22.12.0`, D-15)

**Primary Dependencies**: react / react-dom ^19.3, clsx ^2.1, zod ^4.6 (runtime); vite ^8.4 +
@vitejs/plugin-react ^6.3 (build); full dev list in D-18

**Storage**: N/A (localStorage arrives in Phase 004)

**Testing**: Vitest ^5.1 + jsdom ^31 + @testing-library/react ^16.3 (+ dom ^10.4, user-event ^14.6,
jest-dom ^8.0); static file-comparison tests in the Node environment

**Target Platform**: Modern evergreen browsers (desktop 1440 → phone 320); dev/CI on Node 22.12+/24

**Project Type**: Single-page web app (frontend), with a small API added in Phase 006

**Performance Goals**: N/A for setup (dev server start and test run in seconds)

**Constraints**: No dependency outside AGENTS.md list + D-18; no `--legacy-peer-deps`; tokens/base
styles copied verbatim from the reference; lint fails on any warning

**Scale/Scope**: ~25 config/source files, 10 font files, 33 assets, 5 test files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Source: `.specify/memory/constitution.md` (v1.0.0). Mark each gate ✅ pass, ➖ not touched by this
feature, or ❌ violation. Every ❌ MUST name a decision (D-xx) in `docs/decisions.md` and appear in
Complexity Tracking.

| # | Gate | Check for this feature | Status |
|---|------|------------------------|--------|
| I | Desktop Fidelity (NON-NEGOTIABLE) | Tokens = union of the three reference `:root` blocks, values unchanged; `global.css` = reference Base block verbatim; `fonts.css` = reference `@font-face` with only the path prefix changed. Placeholder page is temporary (replaced in Phase 001) and adds no component styling beyond a token color | ✅ |
| II | Data-Driven UI | No catalog or product UI in this phase (`data/` and `shared/` are empty skeleton folders) | ➖ |
| III | One Source of Truth for Quantities | No state in this phase | ➖ |
| IV | Pure, Tested Domain | No domain code yet (`src/domain/` is a skeleton folder). Setup itself is tested: smoke, token, font, public-files tests | ➖ |
| V | Accessible by Default | Placeholder uses `<main>` + `<h1>`; `eslint-plugin-jsx-a11y` recommended enforced from day one with `--max-warnings 0` | ✅ |
| VI | Simplicity | Every package is on the AGENTS.md list or in D-18 (complete list + pins recorded before install) | ✅ |
| VII | Structure and Naming | Full `docs/structure.md` skeleton created; files kebab-case. `src/app/` is the App shell (not a `components/` folder): `app.tsx`, `app.module.css`, `index.ts`, `app.test.tsx`; its hook arrives with real logic in Phase 001 | ✅ |

**Post-design re-check (after Phase 1)**: unchanged — all ✅ / ➖, no violations.

**Flag for the user (no violation)**: the constitution's Quality Gates line says CI runs
"the same commands plus `npm run build`". After clarification (D-18) CI also runs `format:check`.
This is a superset, not a breach; consider a PATCH amendment of the constitution to mention it.

## Project Structure

### Documentation (this feature)

```text
specs/001-setup/
├── spec.md
├── plan.md              # this file
├── research.md          # Phase 0: version pins, config choices (R-01 … R-12)
├── data-model.md        # Phase 1: token / font / asset / quality-gate entities
├── quickstart.md        # Phase 1: clean-clone + manual browser validation
├── contracts/
│   └── scripts.md       # Phase 1: npm scripts, runtime declaration, CI steps, stylesheet contract
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
.github/workflows/ci.yml      # every push: npm ci → lint → format:check → typecheck → test → build
.nvmrc                        # 24
.gitignore                    # node_modules, dist, coverage, *.local, *.tsbuildinfo
.prettierrc.json              # {}
.prettierignore               # docs/reference/ .specify/ specs/ package-lock.json dist/ coverage/
eslint.config.js              # flat config, order per research R-03
package.json / package-lock.json
index.html                    # Vite entry; <div id="root">; lang="en"
tsconfig.json                 # references only
tsconfig.app.json             # src (no tests) — types: vite/client
tsconfig.test.json            # src/**/*.test.ts(x) + setup — types: vite/client, node
tsconfig.node.json            # vite.config.ts — types: node
vite.config.ts                # react plugin + Vitest (jsdom, setupFiles)

api/.gitkeep                  # Phase 006
server/.gitkeep               # Phase 006
shared/.gitkeep               # Phase 001
data/.gitkeep                 # Phase 001
public/
├── assets/                   # 33 files copied from docs/reference/assets/
└── fonts/                    # Gilroy-{Regular,RegularItalic,Medium,SemiBold,Bold}.{woff,ttf}
src/
├── main.tsx                  # imports fonts.css → tokens.css → global.css, mounts <App />
├── setup-tests.ts            # import "@testing-library/jest-dom/vitest";
├── app/
│   ├── app.tsx               # placeholder <main><h1>Bundle Builder</h1></main>
│   ├── app.module.css        # color: var(--color-purple)
│   ├── app.test.tsx          # renders heading
│   └── index.ts
├── api/.gitkeep
├── domain/.gitkeep
├── state/.gitkeep
├── components/.gitkeep
└── styles/
    ├── tokens.css            # 77 tokens + @media (max-width: 768px) { --ls-item: 0.06px }
    ├── fonts.css             # 5 Gilroy faces + TT Norms Pro local()
    ├── global.css            # reference Base block
    ├── tokens.test.ts        # @vitest-environment node — vs. 3 reference :root blocks
    ├── global.test.ts        # @vitest-environment node — vs. reference Base block
    ├── fonts.test.ts         # @vitest-environment node — 5 faces, every url() exists
    └── public-files.test.ts  # @vitest-environment node — public/assets mirrors reference assets
```

**Structure Decision**: single Vite project at the repository root, exactly as `docs/structure.md`.
Server-side folders (`api/`, `server/`) exist as placeholders now and are filled in Phase 006 (then
added to a tsconfig so type-checked lint covers them).

## Implementation Order (for `/speckit-tasks`)

The format commit comes **first**, so it touches only pre-existing files (FR-008a) and every later
commit passes `format:check` on its own.

0. **Docs commit** (with the user's OK): the uncommitted spec/plan work and the D-15 / D-18 / AGENTS.md /
   phases.md edits → `docs: phase 000 spec, plan, D-15/D-18`.
1. **Prettier first**: minimal `package.json` (`private`, `type: module`, engines, `format` /
   `format:check` scripts), `.nvmrc`, `.gitignore`; `npm install -D prettier`; `.prettierrc.json`,
   `.prettierignore`; commit `chore: add Prettier config`.
2. **Format commit**: `npx prettier --list-different .` → report the list to the user → `npm run format` →
   commit `style: format codebase with Prettier` (only pre-existing files change).
3. **Scaffold**: rest of `package.json` scripts per [contracts/scripts.md](./contracts/scripts.md),
   `index.html`, tsconfigs, `vite.config.ts`.
4. **Install**: plain `npm install` of the rest of the D-18 list with the pinned ranges; commit
   `package-lock.json`. Any `ERESOLVE` → fix the pin, never `--legacy-peer-deps`. Verify
   `npx tsc -p tsconfig.app.json --showConfig`.
5. **Design foundations**: copy fonts (10) + assets (33); write `tokens.css`, `fonts.css`, `global.css`.
6. **Tests first** for the static checks (tokens, fonts, public files) and the app smoke test → see them
   fail → add placeholder app + `main.tsx` → green.
7. **Lint**: `eslint.config.js`; fix to zero warnings.
8. **Skeleton**: `.gitkeep` in the eight empty folders.
9. **CI**: `.github/workflows/ci.yml`.
10. **Validate**: [quickstart.md](./quickstart.md) steps 1–4 (manual browser checks included).

All new files are written Prettier-formatted (`npm run format` before each commit).

## Risks

| Risk | Mitigation |
|---|---|
| Peer conflicts on install (TS 7, ESLint 10 are npm `latest`) | Pins in D-18 / research R-02, R-03; plain `npm install` must succeed |
| Type-checked lint errors on files outside any tsconfig | `projectService`; three tsconfigs cover every TS file; `disableTypeChecked` for JS |
| TS 6 default changes (`types`, etc.) | Every option set explicitly; `--showConfig` check |
| Prettier reformats `.claude/` and `docs/` Markdown | `--list-different` review before the style commit; ignore list changes only with user approval. `.claude/` holds only `.md` files (checked), so ESLint has nothing to lint there |
| Font silently falls back | `fonts.test.ts` checks files exist; manual Rendered Fonts check |

## Complexity Tracking

No constitution violations — table intentionally empty.

| Violation (gate) | Decision | Why Needed | Simpler Alternative Rejected Because |
|------------------|----------|------------|-------------------------------------|
