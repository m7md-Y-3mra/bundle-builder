# Data Model: Project Setup (Phase 000)

**Feature**: [spec.md](./spec.md) · **Date**: 2026-12-05

This phase has no application data (the catalog arrives in Phase 001). The "entities" are the design
foundations the later phases rely on. Each has a source of truth in `docs/reference/` and a check.

## Design token

| Field | Rule |
|---|---|
| name | CSS custom property name, **identical** to the reference (e.g. `--color-purple`, `--ls-item`) |
| value | the reference value; desktop (`index.html`) wins when frames differ |
| override | optional `{ breakpoint, value }`; only `--ls-item` → `max-width: 768px` = `0.06px` |
| group | Colors · Typography · Spacing · Radius · Layout (the reference's own comment groups) |

- **Source**: `:root` of `docs/reference/index.html`, `page-2.html`, `page-3.html` — 77 distinct names.
- **Lives in**: `src/styles/tokens.css`.
- **Validation**: `src/styles/tokens.test.ts` (FR-009, FR-010, SC-003).

## Font face

| Field | Rule |
|---|---|
| family | `Gilroy` (and `TT Norms Pro` via `local()` only, no files) |
| weight / style | 400 normal · 400 italic · 500 · 600 · 700 |
| sources | `/fonts/Gilroy-<Face>.woff` then `/fonts/Gilroy-<Face>.ttf`; `font-display: swap` |

- **Lives in**: `src/styles/fonts.css`, files in `public/fonts/` (10 files).
- **Validation**: `src/styles/fonts.test.ts` — 5 Gilroy faces declared, every `url()` resolves to a file
  in `public/` (FR-013, FR-014, SC-004).

## Design asset

| Field | Rule |
|---|---|
| file name | unchanged from `docs/reference/assets/` (e.g. `wyze-cam-v4.png`, `icon-caret-up.svg`) |
| served at | `/assets/<file name>` |

- **Lives in**: `public/assets/` (33 files).
- **Validation**: `src/styles/public-files.test.ts` — the set of names equals the reference set (FR-015, SC-004).

## Quality gate

| Gate | Command | Passes when |
|---|---|---|
| Lint | `npm run lint` | 0 errors and 0 warnings |
| Format | `npm run format:check` | no file differs from Prettier output |
| Types | `npm run typecheck` | `tsc -b` reports 0 errors |
| Tests | `npm test` | ≥ 1 test file runs; all pass |
| Build | `npm run build` | type-check + production bundle succeed |

- **Runs**: locally before each commit; in CI on every push (see [contracts/scripts.md](./contracts/scripts.md)).
