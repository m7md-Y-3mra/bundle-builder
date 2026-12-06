# Feature Specification: Project Setup (Phase 000)

**Feature Branch**: `001-setup`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "read the first phase from docs/phases.md" → Phase 000 · Setup (`001-setup`):
tooling, tokens, fonts, assets, CI. Requirements: D3. Decisions: D-10, D-11, D-14, D-15 (plus D-17 for fonts).

> **Scope note.** This phase builds the foundation the bundle builder is built on. Its "users" are the
> developer building the prototype and the reviewer who clones the repository. The technology stack was
> already fixed by earlier decisions (D-10 framework, D-11 styling, D-14 testing/CI, D-15 package manager
> and runtime); this spec refers to those decisions by ID instead of re-deciding them.

## Clarifications

### Session 2026-12-05

- Q: Node 20 is EOL (April 2026); which Node version should the project pin? → A: Node 24 LTS — `.nvmrc` 24,
  engines `>=22` (Node 22, 24 and 26 all work). D-15 and `docs/phases.md` updated. *(Amended during
  planning: the floor is `>=22.12.0`, see next item.)*
- Q (planning): Vite 8, @vitejs/plugin-react and Vitest 5 need Node ≥22.12; change the engines floor? → A:
  engines `>=22.12.0`, `.nvmrc` stays 24. Node 22.12+, 24 and 26 all work. D-15, `docs/phases.md` updated.
- Q: Add `@testing-library/jest-dom` for test assertions? → A: Yes, as a devDependency, registered in the
  test setup file via `import "@testing-library/jest-dom/vitest";`. Recorded in D-18; added to the AGENTS.md
  allowed list.
- Q: Add a code formatter? → A: Yes — Prettier + `eslint-config-prettier` (devDependencies, D-18), config
  close to defaults; `format` / `format:check` scripts; CI runs `format:check`; `.prettierignore` covers
  `docs/reference/`, `.specify/`, `specs/`, `package-lock.json`, `dist/`, `coverage/`; first full format
  in its own commit `style: format codebase with Prettier`.
- Q: Which ESLint setup does the lint gate enforce? → A: typescript-eslint `recommendedTypeChecked` (not
  strict) + react-hooks + react-refresh + jsx-a11y (recommended), `eslint-config-prettier` last,
  `--max-warnings 0`; ignores `docs/reference/`, `.specify/`, `specs/`, `dist/`, `coverage/`. Recorded in D-18.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Reviewer runs the project from a clean clone (Priority: P1)

A reviewer clones the public repository on a machine that has never seen it, installs dependencies with
the standard command, starts the development server and opens the page. The page renders in the design's
brand font (Gilroy) and uses a color from the design tokens, proving that fonts, tokens and the toolchain
are wired together.

**Why this priority**: Brief deliverable D3 says the project "must build and run from a clean clone".
Every later phase depends on this working; without it nothing else can be shown or evaluated.

**Independent Test**: In a fresh clone, run the install command, then the dev command; open the local URL
in a real browser and confirm (manual check, see SC-001) the visible text is set in Gilroy and colored with
a token value.

**Acceptance Scenarios**:

1. **Given** a fresh clone with only the supported runtime installed, **When** the reviewer runs
   `npm install && npm run dev` and opens the printed local address, **Then** a page appears whose text
   renders in Gilroy (not a fallback font) and whose color comes from a design token — verified in a real
   browser (e.g. the browser's "rendered fonts" inspector shows Gilroy, or a font-availability check for
   Gilroy returns true), because the simulated test browser does not load fonts or apply stylesheets.
2. **Given** the same clone, **When** the reviewer checks the required runtime version, **Then** the
   repository states it (version file pinning Node 24, declared minimum Node 22.12.0, per D-15) so the right
   version can be selected.
3. **Given** the page is open, **When** the reviewer inspects the network/font loading, **Then** all five
   Gilroy faces declared by the design (Regular, Regular Italic, Medium, SemiBold, Bold) are available
   from the project itself, with no external font service.

---

### User Story 2 - Developer has working quality gates locally and in CI (Priority: P1)

The developer runs the project's lint, format check, type check, test and production build commands, and
each one succeeds. A continuous-integration workflow runs the same five checks automatically on every push, so a
broken clean-clone build is caught before submission.

**Why this priority**: AGENTS.md requires `lint && typecheck && test` before every commit, and D-14 makes CI
the proof of "builds from a clean clone". Every later phase relies on these gates existing.

**Independent Test**: Run each of the commands `lint`, `format:check`, `typecheck`, `test`, `build` on a
clean checkout and confirm each exits successfully; confirm a CI workflow file exists that runs all five on push.

**Acceptance Scenarios**:

1. **Given** a clean checkout after install, **When** the developer runs
   `npm run lint && npm run format:check && npm run typecheck && npm test && npm run build`, **Then** all
   five succeed.
2. **Given** the test command, **When** it runs, **Then** real tests execute and pass (an empty test suite
   is treated as a failure, not a pass): at least an app-renders smoke test and the token-completeness
   check from User Story 3.
3. **Given** the CI workflow, **When** code is pushed to the remote, **Then** CI installs dependencies from
   scratch and runs lint, format check, type check, test and build, failing the run if any step fails.
4. **Given** the developer is working, **When** they run `npm run test:watch`, **Then** tests re-run on change;
   **and when** they run `npm run preview` after a build, **Then** the built app is served locally.

---

### User Story 3 - Developer has the complete design-token set (Priority: P2)

Before any component is built, every design value defined by the three reference frames (desktop, tablet,
phone) is available as a named global token, with the same names as the reference, so later phases copy
values from the reference without guessing or hard-coding.

**Why this priority**: AGENTS.md forbids hard-coded colors and font sizes; components in Phases 002–005 can
only follow that rule if the tokens exist first. Lower than P1 because the app runs without the full set.

**Independent Test**: An automated test reads the `:root` blocks of `docs/reference/index.html`,
`page-2.html` and `page-3.html` and the project's token file as text, and asserts every name is defined
with the reference value, including the phone override (this is a static text comparison, not a rendered
check). The breakpoint behavior is also confirmed manually in a real browser.

**Acceptance Scenarios**:

1. **Given** the three reference `:root` blocks (77 distinct token names), **When** the token file is
   compared against them, **Then** every name is present, spelled exactly as in the reference.
2. **Given** a token whose value is the same in every frame, **When** it is read at any screen width,
   **Then** it has the reference value.
3. **Given** `--ls-item` (0.07px on desktop, 0.06px on phone), **When** the token file is read, **Then** it
   defines 0.07px as the default and 0.06px inside the phone media query (max-width: 768px); **and when**
   checked manually in a real browser, the computed value is 0.07px above 768px and 0.06px at 768px or narrower.
4. **Given** the base styles of the reference (box-sizing, body background/color/font, margin resets,
   image/button/list resets, visually-hidden helper), **When** the page loads, **Then** the same base
   styles apply globally.

---

### User Story 4 - Developer finds the agreed project layout and assets in place (Priority: P3)

The developer opening the repository finds the folder skeleton described in `docs/structure.md` and all
design assets (product images, icons, swatches, badge) available to the app under stable paths, so later
phases add files to known places instead of deciding structure.

**Why this priority**: Saves decisions later and keeps every phase consistent, but nothing user-visible
depends on it in this phase.

**Independent Test**: Compare the repository tree to the top-level and `src/` layout in `docs/structure.md`;
compare the app's asset folder to `docs/reference/assets/`.

**Acceptance Scenarios**:

1. **Given** a fresh clone, **When** the developer lists the repository, **Then** the folders named in
   `docs/structure.md` exist (`api/`, `server/`, `shared/`, `data/`, `public/assets/`, `public/fonts/`,
   `src/app/`, `src/api/`, `src/domain/`, `src/state/`, `src/components/`, `src/styles/`), even if they
   contain only a placeholder.
2. **Given** `docs/reference/assets/` (33 files), **When** the app's asset folder is compared to it,
   **Then** every file is present with the same file name, so paths ported from the reference CSS work unchanged.

---

### Edge Cases

- **Empty folders in a clean clone**: version control does not keep empty folders, so skeleton folders
  without content would vanish on clone. Each must hold a placeholder file until real files arrive.
- **Empty test suite**: the test runner reports "no tests found" as a failure; the phase must ship at least
  one meaningful smoke test so the test gate is green for a real reason.
- **Font fails to load**: if a Gilroy file is missing or the path is wrong, the browser silently uses the
  fallback font. Automated checks confirm every declared font file exists in the project; the manual
  browser check (SC-001) confirms Gilroy is actually rendered, not just declared.
- **Button font unavailable**: TT Norms Pro (Checkout button) is not available to the project; the button
  font token must fall back to Gilroy, as documented in D-17 and AGENTS.md.
- **Wrong runtime version**: a reviewer on an older runtime should get a clear signal (declared minimum
  version) instead of an obscure failure.
- **Token defined in only one frame**: tokens that exist only in the tablet or phone frame (e.g.
  `--container-width`, `--column-width`, `--fs-hero`, `--color-purple-hover`) are still defined globally,
  so any layout can use them.
- **Lint warnings**: a single lint warning fails the gate (zero-warning policy), so the placeholder page,
  tests and config files must lint clean from the first commit.
- **Unused legacy font formats**: the reference font folder also holds `.eot` files that the reference
  page never loads; they are not needed by the app.

## Requirements *(mandatory)*

### Functional Requirements

**Run from a clean clone (D3, D-10, D-15)**

- **FR-001**: The project MUST install with a single standard install command on a clean clone and start a
  local development server with `npm run dev`.
- **FR-002**: The project MUST provide the commands `dev`, `build`, `preview`, `lint`, `typecheck`, `test`,
  `test:watch`, `format` (rewrite files with the formatter) and `format:check` (fail on unformatted files).
- **FR-003**: The project MUST pin its runtime to Node 24 LTS in a version file (`24`) and declare a minimum
  of Node 22.12.0 in the package manifest (`>=22.12.0`, the real floor of the build and test tooling),
  per D-15. Node 20 is EOL and not supported.
- **FR-004**: The type checker MUST run in its strictest standard mode (D-10).
- **FR-005**: The development page MUST render visible content set in Gilroy and colored with a design token.

**Quality gates (D-14)**

- **FR-006**: The project MUST include automated tests that: (a) render the app and find the placeholder
  content; (b) compare the token file against the three reference `:root` blocks as text (every name and
  value, plus the `--ls-item` phone override); (c) confirm the font stylesheet declares the five Gilroy faces
  and every font file it references exists in the project. Visual checks that need a real browser (font
  actually rendered, computed values at breakpoints) are manual, as part of SC-001 and SC-003.
- **FR-007**: The test environment MUST support component rendering tests in a simulated browser (D-14),
  so later phases can add UI behavior tests without further setup. A shared test setup file MUST register
  the `@testing-library/jest-dom` matchers for the test runner (`import "@testing-library/jest-dom/vitest";`,
  D-18), so DOM and accessibility matchers (e.g. `toBeDisabled`, `toHaveAttribute`) and their types are
  available in every test.
- **FR-008**: A CI workflow MUST run, on every push, a fresh install followed by lint, format check, type
  check, test and build, and fail if any step fails.
- **FR-008a**: Formatting MUST use Prettier with a config close to its defaults, and lint rules that
  conflict with it MUST be disabled (`eslint-config-prettier`, D-18). A formatter ignore file MUST exclude
  `docs/reference/`, `.specify/`, `specs/`, `package-lock.json`, `dist/` and `coverage/`. The first
  whole-codebase format MUST be a separate commit (`style: format codebase with Prettier`) with no other changes.
- **FR-008b**: The lint gate MUST use type-aware TypeScript rules (typescript-eslint `recommendedTypeChecked`,
  not `strict`), React hooks rules, React refresh rules and accessibility rules (jsx-a11y recommended), with
  the Prettier-conflict config applied last (D-18). Lint MUST fail on any warning (`--max-warnings 0`) and
  MUST ignore `docs/reference/`, `.specify/`, `specs/`, `dist/` and `coverage/`.

**Design tokens and base styles (D-11)**

- **FR-009**: A global token file MUST define every custom property declared in the `:root` of any of the
  three reference pages, with the reference name and value.
- **FR-010**: Where a token name has different values across frames, the desktop value MUST be the default
  and the frame value MUST apply at that frame's breakpoint (phone: max-width 768px; tablet: max-width
  1024px). Currently this applies only to `--ls-item`.
- **FR-011**: A global base stylesheet MUST reproduce the reference's base rules (box-sizing, body
  background/color/font and font smoothing, heading/paragraph/list margin resets, image and button resets,
  strikethrough decoration, visually-hidden helper).
- **FR-012**: The project MUST NOT introduce visual elements, values or styles not present in the reference
  files; any deviation needs a decision in `docs/decisions.md`.

**Fonts (D-17)**

- **FR-013**: The app MUST serve the five Gilroy faces used by the design — Regular (400), Regular Italic
  (400 italic), Medium (500), SemiBold (600), Bold (700) — from the project itself, in the same two formats
  the reference loads (woff, with ttf fallback).
- **FR-014**: The app MUST keep the reference's button-font declaration (TT Norms Pro from the user's system
  only), falling back to Gilroy when it is not installed.

**Assets and structure**

- **FR-015**: Every file in `docs/reference/assets/` MUST be available to the app under its original file name.
- **FR-016**: The repository MUST contain the full folder skeleton from `docs/structure.md` (top level,
  including `api/` and `server/`, and `src/`), each folder kept in version control.
- **FR-017**: Every package added (runtime or development) MUST be listed in the plan. Any package not on the
  AGENTS.md allowed list (react, react-dom, zod, clsx, hono, @hono/node-server, vitest,
  @testing-library/react, @testing-library/user-event, @testing-library/jest-dom, jsdom) — for example the
  build tool, its React plugin, the type checker, the linter and its plugins, or type packages — MUST be
  recorded in D-18 in `docs/decisions.md` before it is installed.

### Key Entities

- **Design token**: a named global design value (color, font size, letter spacing, spacing, radius, layout
  width) copied from a reference `:root`. Attributes: name (as in reference), default value, optional
  per-breakpoint override.
- **Font face**: one weight/style of Gilroy. Attributes: weight, style, file formats.
- **Design asset**: an image or icon exported from Figma. Attributes: file name (stable, as in the
  reference), type (svg/png).
- **Quality gate**: a named check (lint, format check, type check, test, build) that must pass locally and in CI.

## Success Criteria *(mandatory)*

### Measurable Outcomes

The first three criteria are the Phase 000 "Done when" items from `docs/phases.md`, verbatim.

- **SC-001**: Clean clone → `npm install && npm run dev` shows a page using Gilroy and a token color.
  Checked manually in a real browser (rendered font = Gilroy; text color = a token value).
- **SC-002**: `npm run lint && npm run typecheck && npm test && npm run build` pass locally and in CI.
- **SC-003**: Every token in the reference `:root` exists in `tokens.css`. Checked mechanically: 100% of
  the 77 distinct custom-property names declared across the three reference `:root` blocks are defined,
  with matching values (including the phone override for `--ls-item`).
- **SC-004**: 5 of 5 Gilroy faces and 33 of 33 reference assets are present in the app's public folders.
- **SC-005**: 100% of the `docs/structure.md` skeleton folders (FR-016, including `api/` and `server/`) exist in a fresh clone.
- **SC-006**: The test command runs the smoke, token-completeness and font-file tests (FR-006), and all pass.
- **SC-007**: `npm run format:check` passes on a clean checkout, locally and in CI.

## Assumptions

- **"First phase"** means Phase 000 · Setup — the first row of the phases table (branch `001-setup`).
- **Stack fixed by decisions**: framework, styling approach, test tooling, CI provider, package manager and
  runtime come from D-10, D-11, D-14 and D-15 and are not reopened here (except the Node version, updated
  in D-15 during clarification).
- **Token conflicts**: the three reference `:root` blocks declare 77 distinct names; only `--ls-item`
  differs between frames (0.07px desktop, 0.06px phone; absent on tablet, so tablet uses the default).
  Using the desktop value as default plus a phone override reproduces each frame exactly, so it is not a
  visual deviation and needs no new decision.
- **Font formats**: only woff + ttf are served, as the reference `@font-face` rules load; `.eot` files are
  not copied.
- **Asset paths**: assets and fonts move from relative reference paths (`assets/…`, `fonts/…`) to
  root-served paths (`/assets/…`, `/fonts/…`); file names stay the same.
- **Folder skeleton scope**: the whole `docs/structure.md` skeleton is created now with placeholders,
  including `api/` and `server/` (filled in Phase 006). Component sub-folders under `src/components/` are
  created by the phase that builds each component.
- **Test environment limits**: the simulated browser used by the test runner (D-14) does not load fonts,
  apply stylesheets or evaluate media queries reliably, and browser-level tests (Playwright) are out of
  scope per D-14. Rendered-font and breakpoint checks are therefore manual; token and font coverage is
  checked statically by reading the files.
- **CI first green run** depends on the code being pushed to the remote repository, which the developer
  does when ready; this phase guarantees the workflow exists and that the same commands pass locally.
- **Smoke page content**: the placeholder page shows only minimal text needed to prove font and token
  wiring; it is replaced by the app shell in Phase 001 and is not a design deviation.
- **Constitution**: `.specify/memory/constitution.md` is still an unfilled template; no project principles
  beyond AGENTS.md and `docs/decisions.md` are applied.
