---
description: "Task list for Phase 004 · Persistence & Checkout"
---

# Tasks: Persistence & Checkout (Phase 004)

**Input**: Design documents from `specs/005-persistence/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/saved-data.md](./contracts/saved-data.md),
[contracts/summary-ui.md](./contracts/summary-ui.md), [quickstart.md](./quickstart.md)

**Tests**: REQUIRED by Constitution Principle IV. UI behavior tests are named after the requirement
(`it("R22: …", …)`). Test names listed in [quickstart.md §2](./quickstart.md) MUST be used verbatim. Write
each test first and see it fail before the implementation task that follows it (tests that only check
behavior already built by an earlier story are expected to pass at once; that is stated on the task). No
domain function is added or changed in this phase (research R-01): `saveBundle`, `readSavedBundle`,
`createInitialState` and `STORAGE_KEY` are used as they are from `src/domain/persistence.ts` and
`src/domain/bundle-reducer.ts`.

**Organization**: Tasks are grouped by user story (spec.md US1–US5). No visual change at 1440px while no
message shows (Constitution I, research R-05); the only new UI is D-29 (Checkout message) and D-30
("Couldn’t save"). Exact copy, with U+2019 apostrophes: `Saved ✓`, `Couldn’t save`,
`Checkout isn’t available in this demo.`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 … US5 from spec.md
- **Commit** lines mark where `npm run format && npm run lint && npm run typecheck && npm test` must pass and
  one small commit is made (AGENTS.md "commit small"). Commit messages end with the session's attribution
  trailer.

## Path Conventions and test rules

- Summary files: `src/components/review-panel/components/summary/` (`summary.tsx` markup only, logic in
  `use-summary.ts`, copy and durations in `summary.constants.ts`, types in `summary.types.ts`).
- **Relative imports only**. Components only through `index.ts`. Only `src/domain/persistence.ts` touches
  `localStorage` in non-test code.
- UI tests use the real catalog (`catalogSchema.parse(catalogJson)`, or a clone parsed the same way), call
  `cleanup()` in `afterEach` (Vitest `globals: false`), and use `userEvent.setup()`.
- **Storage**: `localStorage` is cleared before every test by `src/setup-tests.ts` (T002). Tests that spy on
  `Storage.prototype` call `vi.restoreAllMocks()` in `afterEach`.
- **Fake timers** (research R-08): only in synchronous `Summary` renders. Pattern:
  `vi.useFakeTimers()` at the start of the test, `const user = userEvent.setup({ advanceTimers:
  vi.advanceTimersByTime })`, every advance as `act(() => { vi.advanceTimersByTime(ms); })`,
  `vi.useRealTimers()` in `afterEach`. No `findBy*` / `waitFor` while fake timers are on.
  In `summary.test.tsx` use the existing `fakeTimerUser()` helper (it also stubs a global `jest` for RTL,
  research R-08 correction).
- **App tests** (`src/app/app.test.tsx`) use real timers, `vi.mocked(fetchCatalog).mockResolvedValue(…)`
  and `await screen.findByRole("main")` after each `render(<App />)`.
- **Query scoping**: card and review stepper buttons share names. Stepper and chip queries go through
  `within(card)` or `within(aside)` (aside = `screen.getByRole("complementary", { name: "Your security
  system" })`). Status regions have no name: find them inside the summary (`saveButton.parentElement`) with
  `querySelectorAll('[role="status"]')`, never with `screen.getByRole("status")` alone.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: confirm the branch starts green (no new tooling is needed in this phase).

- [X] T001 On branch `005-persistence`, run `npm run lint && npm run typecheck && npm test && npm run build` and confirm all pass before any change (baseline; no commit)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: test isolation — once the provider reads `localStorage`, saved data must not leak between tests.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T002 In `src/setup-tests.ts`, import `beforeEach` from `vitest` and register a global `beforeEach(() => { window.localStorage.clear(); })`, inside a `typeof window !== "undefined"` guard like the existing stubs (some files run with `@vitest-environment node`) (research R-07). Run `npm test` green. **Commit**: `test: clear localStorage before each test`

**Checkpoint**: every test starts with empty storage.

---

## Phase 3: User Story 1 - Save my system and find it again later (Priority: P1) 🎯 MVP

**Goal**: Save writes the bundle on click and shows "Saved ✓" for 2 s (or "Couldn’t save"); the next load
shows exactly the saved quantities and active variants from the first render.

**Independent Test**: change quantities and active variants, click Save, unmount and mount `App` again, read
every card, review line and total (quickstart §3).

### Restore on load

- [X] T003 [US1] In `src/state/bundle-provider.test.tsx`, add `it("FR-009: the first render is the saved system (no seed flash)")`: before rendering, `localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, savedAt: "2026-12-07T10:00:00.000Z", quantities: { "wyze-cam-v4:white": 1, "wyze-cam-v4:black": 2, "wyze-sense-hub:default": 1 }, activeVariants: { "wyze-cam-v4": "black" } }))` (`STORAGE_KEY` from `../domain/persistence`); `const { result } = renderHook(() => useBundleState(), { wrapper })`; assert at once (no `waitFor`, no `act`) `expect(result.current).toEqual(createInitialState(catalog, { quantities: …same…, activeVariants: …same… }))` and `result.current.quantities["wyze-cam-pan-v3:white"]` is `undefined` (seed line not restored) (research R-09). Also add `it("D-09: invalid saved data starts from the seed")` with `localStorage.setItem(STORAGE_KEY, "{broken")` → `toEqual(createInitialState(catalog))`. Run: FR-009 fails.
- [X] T004 [US1] In `src/state/bundle-provider.tsx`, import `readSavedBundle` from `../domain/persistence` and change the lazy init to `useReducer(reducer, catalog, (source) => createInitialState(source, readSavedBundle(source)))` (research R-02). Keep the existing "D-12: useBundleState starts from createInitialState(catalog)" test unchanged (storage is empty, T002). Run T003 green. **Commit**: `feat(state): restore the saved system on load (R22)`

### Save link

- [X] T005 [US1] In `src/components/review-panel/components/summary/summary.test.tsx`: delete the test "FR-020: clicking Checkout and Save my system for later changes nothing" (requirement replaced by Phase 004, plan "Requirement changes"); add `afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); })` next to `cleanup()`; add a helper `getSummaryRoot()` = the Save button's `parentElement` (the summary root) and `saveStatus()` = the root's `p.visually-hidden[role="status"]` (`querySelector`); add a test-only `function AddCamV4()` component in the test file that calls `useBundleDispatch()` and renders `<button type="button" onClick={() => dispatch({ type: "changeQuantity", productId: "wyze-cam-v4", variantId: "white", delta: 1 })}>add</button>`, rendered next to `<Summary />` inside the providers for the test that needs it. Add, in a `describe("Save my system for later")`, using the fake-timer pattern above:
  - `it("R21: Save writes the bundle to localStorage")` — click Save; `JSON.parse(localStorage.getItem(STORAGE_KEY)!)` has `version: 1`, a string `savedAt`, `quantities` equal to the seed lines (`catalog.seed.quantities`) and `activeVariants` equal to `catalog.seed.activeVariants` (first real round trip through jsdom storage, research R-07).
  - `it("FR-004: Saved ✓ shows for 2 seconds, then the label returns")` — before the click `saveStatus()` is empty; click → `getByRole("button", { name: "Saved ✓" })` exists and `saveStatus()` has text `Saved ✓`; advance 1999 ms → still `Saved ✓`; advance 1 ms → button named `Save my system for later`, `saveStatus()` empty.
  - `it("FR-006: a second Save restarts the 2 seconds")` — click, advance 1500, click again, advance 1500 → still `Saved ✓`; advance 500 → label back.
  - `it("FR-004: a bundle change does not end Saved ✓ early")` — render with `<AddCamV4 />`; click Save, advance 1000, click `add`, → still `Saved ✓`; advance 1000 → label back; stored `quantities["wyze-cam-v4:white"]` is still 1 (the change was not saved, FR-002).
  - `it("FR-008: a failed save shows Couldn’t save for 2 seconds and keeps the old saved data")` — `localStorage.setItem(STORAGE_KEY, "old")`, then `vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("full", "QuotaExceededError"); })`; click → button named `Couldn’t save`, `saveStatus()` text `Couldn’t save`, no `Saved ✓` anywhere; advance 2000 → label back; restore the spy, `localStorage.getItem(STORAGE_KEY)` is `"old"`.
  - `it("FR-007: focus stays on the Save link")` — `user.tab()` until the Save button has focus (or `saveButton.focus()`), `user.keyboard("{Enter}")` → the button named `Saved ✓` has focus; `user.keyboard(" ")` → still focused, still `Saved ✓`.
  - `it("FR-008a: unmount clears the message timers")` — `expect(vi.getTimerCount()).toBe(0)` right after render; click Save; `unmount()`; `expect(vi.getTimerCount()).toBe(0)`.
  - `it("FR-005: the save result is in a status region present from the first render")` — before the click `saveStatus()` is in the document and empty; click → it holds `Saved ✓` (role only, no `aria-live` attribute, research R-05).
  Run: the new tests fail.
- [X] T006 [P] [US1] In `src/components/review-panel/components/summary/summary.constants.ts`, add `SAVED_LABEL = "Saved ✓"`, `SAVE_FAILED_LABEL = "Couldn’t save"` (U+2019), `SAVE_FEEDBACK_MS = 2000`, each with a one-line doc comment citing D-09 / D-30. In `summary.types.ts`, add to `SummaryView`: `saveStatus?: { text: string; key: number }` (hidden status text while a result shows), `onSave: () => void`; keep `saveLabel: string` (now dynamic) (data-model "Summary view").
- [X] T007 [US1] In `src/components/review-panel/components/summary/use-summary.ts`, add a module-local hook (research R-04): `type Flash<T> = { value: T; id: number } | null;` `function useFlash<T>(durationMs: number): [Flash<T>, (value: T) => void]` with `const [flash, setFlash] = useState<Flash<T>>(null)`; `const show = useCallback((value: T) => { setFlash((prev) => ({ value, id: (prev?.id ?? 0) + 1 })); }, [])`; `useEffect(() => { if (flash === null) return; const timer = setTimeout(() => { setFlash(null); }, durationMs); return () => { clearTimeout(timer); }; }, [flash, durationMs])`. In `useSummary`, read `const state = useBundleState()` once (reuse it for `getTotals`), `const [saveFlash, showSave] = useFlash<"saved" | "failed">(SAVE_FEEDBACK_MS)`, `onSave = () => { showSave(saveBundle(state) ? "saved" : "failed"); }` (`saveBundle` from `../../../../domain/persistence`); `saveLabel` = `SAVED_LABEL` / `SAVE_FAILED_LABEL` / `SAVE_LABEL` by `saveFlash?.value`; `saveStatus` = `{ text: <same label>, key: saveFlash.id }` only while `saveFlash` is set. Never set state in the effect body or read a ref during render. Run `npm run lint` on this file at once (react-hooks compiler rules).
- [X] T008 [US1] In `src/components/review-panel/components/summary/summary.tsx`, give the Save button `onClick={view.onSave}`, and after it, as the last child of the root, render `<p className="visually-hidden" role="status">{view.saveStatus && <span key={view.saveStatus.key}>{view.saveStatus.text}</span>}</p>` (contract [summary-ui.md](./contracts/summary-ui.md); no `aria-live` attribute). In `src/app/app.test.tsx` "D-13: renders the builder and review panel inside main once the catalog loads", replace `expect(screen.queryByRole("status")).not.toBeInTheDocument()` with `expect(screen.queryByText("Loading your security system…")).not.toBeInTheDocument()` (requirement change, research R-10). Run T005 and the whole suite green (incl. review-panel "FR-021: totals have no live region"). **Commit**: `feat(review): save my system for later (R21, D-09, D-30)`

### Re-mount through the page

- [ ] T009 [US1] In `src/app/app.test.tsx`, add a `describe("persistence")` with helpers copied from `src/components/review-panel/review-panel.test.tsx` (`getCard(stepIndex, title)`, `cardQuantity(card)`, `findLine` / `getLine(aside, name)`, `lineQuantity(line)`), plus `async function renderApp() { const view = render(<App />); await screen.findByRole("main"); return view; }`, `getAside()`, `clickSave(user)` (clicks `within(getAside()).getByRole("button", { name: "Save my system for later" })`) and `total()` = the summary root (the Save button's `parentElement`) `.querySelector("s + span")?.textContent` (the total right after the struck pre-discount total). `beforeEach`: `vi.mocked(fetchCatalog).mockResolvedValue(catalog)`. Add (real timers):
  - `it("R22: saved quantities and active variants are restored after re-mount")` — US1 #1: in the Cam v4 card press "Increase Wyze Cam v4 White quantity" (→ 2); in the Pan v3 card click chip "Black"; in the aside press "Decrease Wyze MicroSD Card (256GB) quantity" twice; remember `total()`; Save; `unmount()`; `await renderApp()` → Cam v4 card: chip "White" `aria-pressed="true"`, quantity "2"; Pan v3 card: chip "Black" pressed, quantity "0"; review line "Wyze Cam Pan v3" quantity "2"; no "Wyze MicroSD Card (256GB)" line; `total()` equals the remembered value.
  - `it("R22: an active variant with 0 units is restored")` — Floodlight v2 card: click "Black" (no "+"); Save; re-mount → Floodlight "Black" pressed, quantity "0".
  - `it("R22: two colors of one camera are restored as two lines")` — Cam v4: click "Black", "+" twice; Save; re-mount → lines "Wyze Cam v4 (White)" × 1 and "Wyze Cam v4 (Black)" × 2; card "Black" pressed, quantity "2".
  - `it("FR-013: step 1 is open after a restore")` — open step 2 ("Choose your plan" header), Save, re-mount → "Choose your cameras" `aria-expanded="true"`, the other three `"false"`.
  - `it("FR-014a: a restore shows no notice")` — Save, re-mount → Save button named "Save my system for later"; every `[role="status"]` in the summary is empty; no `alert`.
  Expected to pass on T004 + T008. **Commit**: `test(app): save, re-mount and restore (R21, R22)`

**Checkpoint**: phases.md "Done when" #1 passes; quickstart §3 works by hand.

---

## Phase 4: User Story 2 - Nothing is kept without a click (Priority: P1)

**Goal**: only the Save link saves; the next load shows the last saved system (or the seed).

**Independent Test**: change without saving, re-mount; save, change, re-mount (quickstart §4).

- [ ] T010 [US2] In `src/app/app.test.tsx` `describe("persistence")`, add (helpers from T009):
  - `it("R21: changes without Save are not restored")` — Cam v4 "+", Pan v3 "Black"; no Save; `unmount()`; re-mount → Cam v4 "White" pressed, quantity "1"; Pan v3 "White" pressed, quantity "2"; `total()` is `$209.87` (D-01).
  - `it("R21: changes after a Save are not restored; the saved system is")` — Cam v4 "+" (2); Save; Cam v4 "+" (3); re-mount → Cam v4 quantity "2".
  - `it("FR-003: a newer Save replaces the older one")` — Cam v4 "+"; Save; Cam v4 "+"; Save; re-mount → quantity "3".
  - `it("FR-002: only the Save link saves")` — Cam v4 "+", Pan v3 "Black", open step 2, click "Checkout" → `localStorage.getItem(STORAGE_KEY)` is `null`.
  Expected to pass on US1 code. **Commit**: `test(app): nothing is saved without a click (R21, D-09)`

**Checkpoint**: phases.md "Done when" #2 passes.

---

## Phase 5: User Story 3 - A saved system that no longer fits the catalog (Priority: P2)

**Goal**: invalid or unreadable saved data loads the seed; missing lines load at 0; over-cap loads at the cap.

**Independent Test**: put prepared saved data in storage, mount `App`, read the page (quickstart §5).

- [ ] T011 [US3] In `src/app/app.test.tsx` `describe("persistence")`, add a helper `storeSaved(value: unknown)` (`localStorage.setItem(STORAGE_KEY, typeof value === "string" ? value : JSON.stringify(value))`) and `payload(overrides)` (`{ version: 1, savedAt: "2026-12-07T10:00:00.000Z", quantities: { "wyze-sense-hub:default": 1 }, activeVariants: {}, ...overrides }`), `afterEach(() => { vi.restoreAllMocks(); })`, then add (store first, then `renderApp()`):
  - `it("R22: invalid saved data loads the seed")` — for `"{broken"` and `payload({ version: 2 })` (two renders with `cleanup()` between): Cam v4 quantity "1", Pan v3 "2", `total()` `$209.87`, no `alert`.
  - `it("R22: unknown ids load the seed")` — `payload({ quantities: { "no-such-product:default": 1 } })` → seed as above.
  - `it("R22: over-cap loads at the cap")` — `payload({ quantities: { "wyze-cam-v4:white": 12, "wyze-sense-hub:default": 1 }, activeVariants: { "wyze-cam-v4": "white" } })` → Cam v4 quantity "`String(catalog.settings.maxQuantityPerLine)`" ("10"), and its "+" is disabled.
  - `it("R22: an all-zero saved bundle loads as zeros")` — `payload()` → Cam v4 "0", Pan v3 "0"; the aside has no "Cameras", "Accessories" or "Plan" group (`queryByRole("region", { name })`), the "Sensors" group shows "Wyze Sense Hub (Required)" × 1; not the seed.
  - `it("R22: a product added after saving loads as 0")` — store the seed as saved data (`payload({ quantities: catalog.seed.quantities, activeVariants: catalog.seed.activeVariants })`); mock `fetchCatalog` with a clone of `catalogJson` where a copy of the Floodlight v2 product gets `id: "test-cam"` and `title: "Test Cam"` (parsed with `catalogSchema.parse`) → card "Test Cam" quantity "0"; Cam v4 "1" and Pan v3 "2" kept.
  - `it("R22: unreadable storage loads the seed")` — `vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); })` → seed as above, no `alert`.
  Expected to pass on US1 code (rules are Phase 001 domain rules, research R-01). **Commit**: `test(app): saved data that no longer fits loads safely (R22)`

**Checkpoint**: SC-004 tests pass.

---

## Phase 6: User Story 4 - Checkout gives a simple confirmation (Priority: P2)

**Goal**: Checkout shows "Checkout isn’t available in this demo." under the button for 4 s; nothing else
changes.

**Independent Test**: click Checkout, read the message, check that the page, the bundle and storage are unchanged
(quickstart §6).

- [ ] T012 [US4] In `src/components/review-panel/components/summary/summary.test.tsx`, add a helper `checkoutMessage()` = the root's `p[role="status"]` that is not `.visually-hidden` (the one after the Checkout button) and, in a `describe("Checkout")` with the fake-timer pattern:
  - `it("R20: Checkout shows a confirmation and changes nothing")` — remember `window.location.href`, the summary root's total text; before the click `checkoutMessage()` is in the document and empty; click "Checkout" → `checkoutMessage()` has text `Checkout isn’t available in this demo.`; `window.location.href` unchanged; total text unchanged; `localStorage.getItem(STORAGE_KEY)` is `null`; the Save button is still named "Save my system for later".
  - `it("FR-015: the message hides after 4 seconds")` — click; advance 3999 → still shown; advance 1 → `checkoutMessage()` empty (still in the document).
  - `it("FR-017: a second Checkout restarts the 4 seconds")` — click, advance 3000, click, advance 3000 → shown, and `getAllByText("Checkout isn’t available in this demo.")` has length 1; advance 1000 → empty.
  - `it("FR-016: focus stays on Checkout")` — focus Checkout, `user.keyboard("{Enter}")` → message shown, Checkout has focus.
  - Extend `"FR-008a: unmount clears the message timers"`: also click Checkout before `unmount()`.
  Run: the new tests fail.
- [ ] T013 [P] [US4] In `summary.constants.ts`, add `CHECKOUT_MESSAGE = "Checkout isn’t available in this demo."` (U+2019) and `CHECKOUT_MESSAGE_MS = 4000` (doc comments cite D-29). In `summary.types.ts`, add `checkoutMessage?: { text: string; key: number }` and `onCheckout: () => void`.
- [ ] T014 [US4] In `use-summary.ts`, add `const [checkoutFlash, showCheckout] = useFlash<true>(CHECKOUT_MESSAGE_MS)`; `onCheckout = () => { showCheckout(true); }` (no dispatch, no save); `checkoutMessage` = `{ text: CHECKOUT_MESSAGE, key: checkoutFlash.id }` only while `checkoutFlash` is set.
- [ ] T015 [US4] In `summary.tsx`, wrap the Checkout button in a plain `<div>` (no class) and render after the button, inside that div, `<p className={styles.message} role="status">{view.checkoutMessage && <span key={view.checkoutMessage.key}>{view.checkoutMessage.text}</span>}</p>`; give the button `onClick={view.onCheckout}`. In `summary.module.css`, add `.message` with a comment "D-29: .summary__savings text style in the label color" — `width: 100%`, `color: var(--color-label)`, `font-size: var(--fs-12)`, `font-weight: 600`, `line-height: 1`, `letter-spacing: -0.056px; /* .summary__savings letter-spacing; no token */`, `text-align: center` — and `.message:not(:empty) { margin-top: var(--space-4); }` (research R-05, R-06; empty = 0 height, no gap). Run T012 and the whole suite green. **Commit**: `feat(review): checkout confirmation (R20, D-29)`

**Checkpoint**: SC-006 passes; the 1440px layout is unchanged while no message shows (checked in T018).

---

## Phase 7: User Story 5 - Save and Checkout with a keyboard and a screen reader (Priority: P2)

**Goal**: both buttons work with Enter and Space, keep focus and announce their result.

**Independent Test**: Tab to each button, press Enter / Space; check focus and status text (quickstart §7).

- [ ] T016 [US5] In `src/components/review-panel/components/summary/summary.test.tsx`, add (fake-timer pattern):
  - `it("FR-007: Space on Save saves, announces and keeps focus")` — focus Save, `user.keyboard(" ")` → stored data exists, `saveStatus()` text `Saved ✓`, the button has focus.
  - `it("FR-005: a repeat Save mounts a new announcement")` — click Save, keep a reference to `saveStatus()?.firstElementChild`; click again → `saveStatus()?.firstElementChild` is a different node with the same text (keyed span, FR-005, research R-05).
  - `it("FR-008: a failed save keeps focus on the link")` — `setItem` spy throws (as in T005); focus Save, `user.keyboard("{Enter}")` → the button named `Couldn’t save` has focus.
  Expected to pass on US1 + US4 code. **Commit**: `test(review): save and checkout from the keyboard`

**Checkpoint**: quickstart §7 steps 1–2 pass in the tests.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T017 [P] Run quickstart §1: `npm run lint && npm run typecheck && npm test && npm run build && npm run format:check`; fix anything that fails (no test loosened). Commit fixes only if any: `fix: …`
- [ ] T018 Desktop fidelity pass (Constitution I, quickstart §6): `npm run dev`, 1440px, compare the summary with `docs/reference/index.html` side by side with no message showing — Checkout button and Save link at the same positions as on `main` (empty status regions take no space); then check the Checkout message (12px, weight 600, label color, centered, 4px under the button) and the "Saved ✓" / "Couldn’t save" text in the link's italic underlined look. **Commit** any fixes: `fix(review): persistence fidelity pass`
- [ ] T019 Manual checks by hand: quickstart §3 (save → close tab → open), §4 (no autosave), §5 (broken data, blocked storage), §7 step 3 (screen reader, if one is available; note it in the PR if not). No commit unless a fix is needed.
- [ ] T020 Tick both Phase 004 "Done when" boxes in `docs/phases.md`; in the PR description list the requirement changes (AGENTS.md, plan "Requirement changes"): `summary.test.tsx` FR-020 test removed (Phase 004 replaces Phase 003 FR-020), `app.test.tsx` status assertion → loading text. **Commit**: `docs: tick phase 004 checklist`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none.
- **Foundational (Phase 2)**: after Setup. T002 blocks every story (storage leaks otherwise).
- **US1 (Phase 3)**: after Phase 2. T003 → T004 (restore). T005 → T006 ‖ (T007 after T006) → T008 (save).
  T009 after T004 and T008.
- **US2 (Phase 4)**: after US1 (needs restore + Save).
- **US3 (Phase 5)**: after T004 (restore); independent of the Save link. Can run before or after US2.
- **US4 (Phase 6)**: after T008 (same summary files, uses `useFlash`). Independent of US2/US3.
- **US5 (Phase 7)**: after US1 and US4.
- **Polish (Phase 8)**: after all stories.

### Within each story

Tests first (fail) → implementation → tests green → gates → commit.

### Parallel Opportunities

- T006 (constants/types) can be written while T005's tests are being written (different files).
- T013 ‖ T012 (different files).
- US2 (T010), US3 (T011) and US4 (T012–T015) are independent after US1, but T010 and T011 both edit
  `src/app/app.test.tsx`, and T012/T016 both edit `summary.test.tsx`: one agent per file at a time.
- T017 ‖ T019.

---

## Parallel Example: after US1

```bash
Task: "T010 + T011 app.test.tsx — no autosave and invalid saved data (one agent, same file)"
Task: "T012–T015 summary — Checkout confirmation (D-29)"
```

## Parallel Example: User Story 4

```bash
Task: "T012 Checkout tests in summary.test.tsx"
Task: "T013 CHECKOUT_MESSAGE constants and SummaryView fields"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 → Phase 2.
2. Phase 3 (US1) → **STOP and VALIDATE**: save → re-mount restores exactly (phases.md "Done when" #1,
   quickstart §3).

### Incremental Delivery

1. US1 → Save + restore (Done when #1).
2. US2 → no autosave proven (Done when #2).
3. US3 → invalid / changed saved data proven through the page.
4. US4 → Checkout confirmation (R20, D-29).
5. US5 → keyboard and announcements.
6. Polish → gates, fidelity pass, manual checks, tick `docs/phases.md`, PR.

---

## Notes

- [P] = different files and no dependency on an unfinished task.
- Never change a test to make it pass unless the requirement changed (AGENTS.md); the planned requirement
  changes are listed in T020.
- Tests may name products and prices; components may not.
- Commit after each **Commit** marker; do not batch several finished pieces into one commit.
