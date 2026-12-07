# Research: Persistence & Checkout (Phase 004)

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Date**: 2026-12-07

The stack is fixed (D-10 – D-12, D-18) and no new dependency is needed. This file records the choices
needed to build the spec inside that stack and the facts checked to make them. Facts were read from the
code on `005-persistence` (branched from `main` after Phase 003): `src/domain/persistence.ts` (+ test),
`src/domain/bundle-reducer.ts`, `src/state/bundle-provider.tsx` (+ test), `src/app/app.tsx` (+ test),
`src/components/review-panel/components/summary/*`, `src/components/review-panel/review-panel.test.tsx`,
`src/setup-tests.ts`, `src/styles/global.css`, and `docs/reference/index.html` (`.summary*`, lines 709–825,
1215–1228).

## R-01 · No domain change

- **Decision**: Use the Phase 001 functions as they are: `saveBundle(state)` → `boolean`,
  `readSavedBundle(catalog)` → `BundleSnapshot | null`, `createInitialState(catalog, saved)`.
- **Facts checked**:
  - `saveBundle` wraps every storage access in `try/catch` and returns `false` instead of throwing, including
    the `SecurityError` thrown by reading `globalThis.localStorage` when storage is blocked (FR-008, D-30).
  - It stores only lines with qty > 0 and non-null active variants (D-20), under `bundle-builder:v1` with
    `version: 1` and `savedAt` (D-09). The open step is not part of `BundleState`, so it cannot be saved
    (FR-001).
  - `readSavedBundle` returns `null` for no data, unreadable storage, invalid JSON, wrong shape or version,
    and unknown product / variant ids (FR-011). `normalizeSnapshot` (inside `createInitialState`) sets
    missing lines to 0, clamps to caps and forces locked products to their seed quantity (FR-012).
  - Domain tests already cover every fallback and normalisation rule, plus "D-09: nothing is written without
    an explicit save".
- **Rationale**: FR-019 asks for no second copy of these rules. Every spec rule about stored data is already
  a tested domain rule; this phase only connects them to the page.
- **Alternatives**: a `usePersistence` state hook that owns save/load (a second place for the same rules); a
  `save` action in the reducer (the reducer must stay pure, Constitution IV).

## R-02 · Where the saved system is read

- **Decision**: `BundleProvider` passes an init function to `useReducer`:
  `useReducer(reducer, catalog, (c) => createInitialState(c, readSavedBundle(c)))`.
- **Rationale**: D-10 / D-12 already chose the reducer's lazy init: the first render is the saved system,
  so there is no seed flash (FR-009, SC-005). The provider renders only after the catalog has loaded
  (`App` shows the loading status first), so the catalog needed for validation is always there. In
  `StrictMode` React calls the init twice in development; it only reads, so this is harmless.
- **Alternatives**: restore in an effect after mount (renders the seed first, then jumps — exactly what
  SC-005 forbids); read in `useApp` next to `fetchCatalog` (mixes catalog loading with bundle state and
  needs a new prop on the provider).

## R-03 · Where Save and Checkout live

- **Decision**: Both stay in the existing private `summary/` component. `use-summary.ts` gains:
  - `onSave`: `saveBundle(state)` with the current `useBundleState()` value, then shows the result
    ("Saved ✓" or "Couldn’t save") for `SAVE_FEEDBACK_MS` (2000).
  - `onCheckout`: shows the Checkout message for `CHECKOUT_MESSAGE_MS` (4000). No dispatch, no save.
  - `summary.tsx` stays markup only (AGENTS.md); it wires `onClick` and renders the texts.
- **Rationale**: The two buttons already live in `Summary` (Phase 003). The behavior is small (one call and
  one timed text each); new child components would add five files each for a few lines. Only
  `persistence.ts` touches storage (AGENTS.md); the hook just calls it.
- **Alternatives**: `save-link/` and `checkout-button/` private children (more files, no reuse); a
  `saveSystem` callback in a context (no second caller).

## R-04 · Timed messages

- **Decision**: A small local hook in `use-summary.ts`, used twice:

  ```ts
  type Flash<T> = { value: T; id: number } | null;
  // show(value) → setFlash(prev => ({ value, id: (prev?.id ?? 0) + 1 }))
  // useEffect([flash]) → if flash: setTimeout(() => setFlash(null), ms); cleanup clearTimeout
  ```

  Each `show` creates a new object, so the effect re-runs: the old timer is cleared and a new one starts
  (restart on repeat click, FR-006 / FR-017). The effect cleanup also runs on unmount (FR-008a). State is
  set only in the click handler and in the timeout callback, never in the effect body or during render
  (`react-hooks` compiler rules in the lint config).
- **Rationale**: React built-ins only (Constitution VI); no ref read during render; one code path for both
  messages.
- **Alternatives**: `useRef` timer id cleared by hand (more code, easy to leak on unmount); CSS animation to
  hide the text (screen readers would still read a "hidden" message; tests cannot drive it).

## R-05 · Announcements without moving the layout

- **Facts checked**: `.root` (gap 8px) and `.checkout` (gap 4px) are flex columns in the reference. An
  always-rendered element in normal flow gets a gap even when empty, which would move the Save link and
  break Constitution I. `.visually-hidden` (global.css) is `position: absolute`, so it is out of flow and
  gets no gap. Global CSS sets `p { margin: 0 }`, so an empty `<p>` has 0 height.
- **Decision**:
  - **Checkout message** (D-29): the visible message is itself the `role="status"` element. It is rendered
    from the first render, empty, inside a new wrapper `<div>` that holds the Checkout button and the message
    (the wrapper is a plain block, as tall as the button when the message is empty, so `.checkout`'s gap is
    unchanged). While shown, the message gets `margin-top: var(--space-4)` (`.message:not(:empty)`).
  - **Save result** (D-09, D-30): the link's own text changes ("Saved ✓" / "Couldn’t save"), and a
    `<p role="status" className="visually-hidden">` in the summary root, always rendered, holds the same text
    while it shows. The button's accessible name changes with its text; focus stays because it is the same
    element.
  - **Repeat announcements**: the text inside each status region is wrapped in `<span key={flash.id}>`. A
    repeat click mounts a new span, so the region gets a new node and screen readers announce it again even
    when the text is the same (FR-005).
  - Regions use `role="status"`, which ARIA defines with an implicit `aria-live="polite"` (Constitution V;
    D-29 asks for `role="status"`), so no explicit `aria-live` attribute is needed. The totals stay outside
    every live region (Phase 003 FR-021); its test keeps passing unchanged.
- **Rationale**: Many screen readers skip a live region that is inserted together with its text, or that
  goes from `display: none` to visible; an always-present, empty region is the reliable pattern. The wrapper
  and the hidden region keep the 1440px layout identical to the reference while nothing is shown.
- **Alternatives**: render the message only when shown (often not announced); `display: none` while empty
  (same problem); `aria-live` on the Save button (a live region on a focusable control is announced
  inconsistently); one shared hidden region for both messages plus an `aria-hidden` visible Checkout message
  (the visible text would be hidden from screen-reader browsing, and D-29 asks for the message to be the
  status).

## R-06 · Checkout message look

- **Decision**: `.message` copies `.savings` (font-size `--fs-12`, weight 600, line-height 1,
  letter-spacing -0.056px, centered, width 100%) with `color: var(--color-label)` (D-29). Its 4px top
  margin is `--space-4`, the same as the `.checkout` gap.
- **Rationale**: D-29: existing tokens only, the design's own small-text style, the label color (as the Save
  link) so it does not read as the green savings promise.

## R-07 · Test isolation and storage

- **Decision**: `src/setup-tests.ts` clears `window.localStorage` in a global `beforeEach`, guarded with
  `typeof window !== "undefined"` like the existing stubs (some files run in `@vitest-environment node`).
- **Facts checked**: every current persistence test injects a fake storage; no test touches jsdom's real
  `localStorage` yet. Once the provider reads it, any test that clicks Save would leak into later tests in the
  same file.
- **Failing storage**: `vi.spyOn(Storage.prototype, "setItem" | "getItem").mockImplementation(() => { throw
  new DOMException("…", "QuotaExceededError" | "SecurityError") })`, restored with `vi.restoreAllMocks()` in
  `afterEach`. `saveBundle` resolves `globalThis.localStorage`, whose methods come from `Storage.prototype`
  in jsdom, so the spy is hit.
- **First real round trip**: the first UI save test reads `localStorage.getItem(STORAGE_KEY)` after the click
  and checks the stored JSON (proves jsdom's global storage works with `saveBundle`).

## R-08 · Fake timers with Testing Library

- **Decision**: Timer tests (2 s / 4 s, restart, unmount) render the providers + `Summary` synchronously (as
  `summary.test.tsx` already does), with `vi.useFakeTimers()`,
  `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`, every `vi.advanceTimersByTime` inside
  `act`, and `vi.useRealTimers()` in `afterEach`. No `findBy*` / `waitFor` in those tests.
- **Correction (found in T005)**: with `globals: false`, RTL's `asyncWrapper` (around every user-event call)
  waits on a `setTimeout(0)` that it advances only when a global `jest` exists, so under fake timers every
  user-event call hangs, even in synchronous renders. `summary.test.tsx` has `fakeTimerUser()`:
  `vi.useFakeTimers()`, `vi.stubGlobal("jest", { advanceTimersByTime: vi.advanceTimersByTime })`, then
  `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`; `afterEach` calls `vi.unstubAllGlobals()`.
  Later timer tests reuse it.
- **Re-mount tests** (App with mocked `fetchCatalog`) use real timers and `findByRole`.
- **FR-008a**: unmount while a message shows, then `expect(vi.getTimerCount()).toBe(0)`.
- **Rationale**: with `globals: false`, Testing Library does not detect Vitest's fake timers, so its async
  helpers can hang. Keeping fake timers to synchronous renders avoids that.
- **Alternatives**: `shouldAdvanceTime: true` everywhere (timing-dependent tests); real 2 s / 4 s waits (slow,
  flaky).

## R-09 · "No seed flash" test (SC-005)

- **Decision**: provider-level test: put a valid saved system in `localStorage`, `renderHook(useBundleState,
  { wrapper })`, and assert the **first** `result.current` equals `createInitialState(catalog, saved)` — no
  `waitFor`, no `act`.
- **Rationale**: an App-level test would also pass if the restore ran in an effect (the assertion would wait
  for the second render). Only the synchronous first value proves FR-009.

## R-10 · Tests that change because the requirement changed

- `summary.test.tsx` "FR-020: clicking Checkout and Save my system for later changes nothing" → replaced: this
  phase replaces Phase 003 FR-020 (spec scope note).
- `app.test.tsx` "renders the builder and review panel …" asserts `queryByRole("status")` is absent after
  load, meaning "the loading status is gone". The summary now always has two (empty) status regions → the
  assertion becomes "the loading text is gone" (`queryByText("Loading your security system…")`).
- `bundle-provider.test.tsx` "D-12: useBundleState starts from createInitialState(catalog)" stays true (storage
  is cleared before each test, R-07); new tests add the saved case.
- To be stated in the PR (AGENTS.md).

## R-11 · Where the persistence UI tests live

- **Decision**:
  - `src/state/bundle-provider.test.tsx`: restore on first render (SC-005), invalid / blocked storage → seed.
  - `src/components/review-panel/components/summary/summary.test.tsx`: Save feedback, failure, timers, focus,
    Checkout message (SC-003, SC-006, FR-004–FR-008a, FR-015–FR-017).
  - `src/app/app.test.tsx`: re-mount scenarios through the whole page (SC-001, SC-002, SC-004, US1, US2,
    US3), named after R21 / R22.
- **Rationale**: tests sit next to the code they check (AGENTS.md); "re-mount the app" (phases.md) is the App.
