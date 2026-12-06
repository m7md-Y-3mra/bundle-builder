# Quickstart & Validation: Project Setup (Phase 000)

Run these in order to prove the phase is done. Each step names the spec item it checks.

## Prerequisites

- Node **24** (`nvm use` reads `.nvmrc`); any Node ≥ 22.12.0 works.
- npm (bundled with Node). No other global tools.

## 1. Clean clone runs (SC-001, User Story 1)

```bash
git clone <repo> bundle-builder && cd bundle-builder
nvm use            # optional; picks Node 24
npm install
npm run dev        # → http://localhost:5173
```

Expected: a page with the heading "Bundle Builder" in purple.

**Manual browser checks** (jsdom cannot prove these):

1. DevTools → Elements → select the heading → Computed → **Rendered Fonts** shows `Gilroy`
   (or run `document.fonts.check('16px Gilroy')` in the console after load → `true`).
2. Computed `color` of the heading = `rgb(78, 47, 210)` (`--color-purple`).
3. Network tab: font files load from `/fonts/…` on the same origin; no external font requests.
4. Toggle device toolbar to ≤ 768px wide, inspect `:root` → `--ls-item` = `0.06px`; above 768px → `0.07px`.

## 2. Quality gates pass (SC-002, SC-006, SC-007, User Story 2)

```bash
npm run lint && npm run format:check && npm run typecheck && npm test && npm run build
npm run preview    # serves dist/ — same page as step 1
```

Expected: every command exits 0. `npm test` lists at least: app smoke test, token test, base-style test,
font test, public-files test — all passing.

## 3. CI (SC-002)

Push the branch. Expected: the **CI** workflow runs `npm ci`, lint, format check, typecheck, test, build —
all green. (Needs a push by the developer.)

## 4. Tokens, fonts, assets, skeleton (SC-003, SC-004, SC-005)

Covered by `npm test` (static comparisons against `docs/reference/`). Spot-check:

```bash
ls public/fonts | wc -l          # 10 (5 faces × woff + ttf)
ls public/assets | wc -l         # 33
ls -a api server shared data src/api src/domain src/state src/components   # each exists (.gitkeep)
```

## 5. Formatting commit

`git log --oneline` shows `style: format codebase with Prettier` **before** any source/config commit, and
`git show --stat` on it lists only pre-existing files (docs, `.claude/` skills, `AGENTS.md`, …). Before
making it, `npx prettier --list-different .` was run and the list reported.
