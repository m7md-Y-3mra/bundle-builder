<!--
Sync Impact Report (1.0.1, 2026-12-08)
======================================
Version change: 1.0.0 → 1.0.1 (PATCH: a value in Principle I, no rule added or removed)
Modified: Principle I — tablet breakpoint ≤1024px → ≤1195px (D-31).
Templates: no change needed. AGENTS.md, docs/structure.md, docs/phases.md, add-component skill updated.

Sync Impact Report (1.0.0)
==========================
Version change: (template, unversioned) → 1.0.0 (initial ratification)

Principles (all new):
  I.   Desktop Fidelity (NON-NEGOTIABLE)
  II.  Data-Driven UI
  III. One Source of Truth for Quantities
  IV.  Pure, Tested Domain
  V.   Accessible by Default
  VI.  Simplicity
  VII. Structure and Naming

Added sections: Core Principles (7), Quality Gates, Development Workflow, Governance
Removed sections: none (template placeholders replaced; template had 5 principle slots, expanded to 7)

Templates:
  ✅ .specify/templates/plan-template.md   — Constitution Check lists gates I–VII; violations need a D-xx
  ✅ .specify/templates/tasks-template.md  — tests mandatory (Principle IV), co-located *.test.ts paths,
                                             fidelity + a11y tasks in Polish phase
  ✅ .specify/templates/spec-template.md   — reviewed, no change needed
  ✅ .claude/skills/speckit-*/SKILL.md      — reviewed, generic references only, no change needed
  ✅ docs/structure.md                     — already points to "Principle VII", numbering matches
  ✅ AGENTS.md                             — consistent, no change needed

Deferred items:
  TODO(USER_TEXT): The provided input was cut off in the middle of Principle VII ("each component is a
  kebab-case") and did not include the Quality Gates or Governance text. The end of Principle VII,
  the Quality Gates, the Development Workflow and the Governance sections below were derived from
  docs/structure.md, AGENTS.md, docs/phases.md and docs/decisions.md (D-14). Replace them with the
  original text if it differs (PATCH bump if wording only, MINOR if rules change).
-->

# Bundle Builder Constitution

## Core Principles

### I. Desktop Fidelity (NON-NEGOTIABLE)

At 1440px the UI MUST match the Figma desktop frame (68-9663): layout, spacing, typography, color,
radii and every state (selected/unselected card, active/inactive chip, disabled stepper). Exact values
MUST be taken from docs/reference/index.html, not estimated. No redesign, restyling or added visual
elements. Known differences are allowed only through a decision in docs/decisions.md (e.g. D-01).
Tablet (≤1195px, D-31) and phone (≤768px) MUST stay usable and coherent, using docs/reference/page-2.html
and page-3.html as references.

### II. Data-Driven UI

Every product, step, price, badge, variant, seed quantity and setting MUST come from
data/catalog.json, validated by the single Zod schema in shared/catalog-schema.ts. Components MUST NOT
contain product-specific markup, names, prices or productId checks. Product rules (locked,
maxQuantity) are data fields, not code.

### III. One Source of Truth for Quantities

Quantity is stored once per productId:variantId line. Product cards and review lines MUST read and
write the same entry. Anything derivable (counts, selected state, review lines, totals, savings,
financing) MUST be computed by selectors and MUST NOT be stored in state.

### IV. Pure, Tested Domain

src/domain/ MUST be pure TypeScript (no React, DOM, fetch or storage except persistence.ts). Money
MUST be integer cents. Every domain function MUST have unit tests. Every requirement with behavior
(R3, R4, R5, R8, R10–R12, R18, R19, R21, R22) MUST have at least one test named after it.

### V. Accessible by Default

Interactive elements MUST be native buttons/links with accessible names. Accordion headers expose
aria-expanded + aria-controls; disabled steppers use the disabled attribute; chips use aria-pressed;
status messages ("Saved ✓") use aria-live. Product images have descriptive alt text.

### VI. Simplicity

Use React's own tools first (useReducer, Context). A new dependency requires a decision in
docs/decisions.md. No feature outside docs/brief.md unless a decision records why (e.g. D-07).

### VII. Structure and Naming

<!-- TODO(USER_TEXT): input stopped at "each component is a kebab-case"; the rest of this
paragraph is completed from docs/structure.md. -->

Layout follows docs/structure.md: each component is a kebab-case folder containing `<name>.tsx` (markup only), `use-<name>.ts` (its logic), `<name>.module.css`,
`<name>.types.ts` and `index.ts`; `<name>.constants.ts` exists only when the component has constants.
Components MUST be imported only through their `index.ts`. A child used by one parent lives in that
parent's `components/` folder and MUST NOT be imported from outside it. Files are kebab-case;
components are PascalCase and hooks are camelCase (`useProductCard`).

## Quality Gates

<!-- TODO(USER_TEXT): derived from AGENTS.md, docs/phases.md and D-14; replace with original text. -->

- `npm run lint && npm run typecheck && npm test` MUST pass before every commit. CI runs the same
  commands plus `npm run build` on every push.
- A phase branch MUST NOT merge to `main` until every item on its checklist in docs/phases.md passes.
- Desktop fidelity (Principle I) is checked by hand at 1440px against docs/reference/index.html,
  side by side, before a UI phase merges (D-14: no screenshot tests).
- A test MUST NOT be changed to make it pass unless the requirement changed; the PR MUST say so.
- Every plan MUST pass the Constitution Check (gates I–VII) before research and again after design.

## Development Workflow

<!-- TODO(USER_TEXT): derived from AGENTS.md and docs/phases.md; replace with original text. -->

- One SpecKit phase per branch (`001-setup`, `002-data-state`, …), following
  `/speckit.specify` → `/speckit.clarify` → `/speckit.plan` → `/speckit.tasks` → `/speckit.implement`.
- Commits use Conventional Commits (`feat(builder): …`, `fix(review): …`, `test(domain): …`, `docs: …`).
- AGENTS.md is the runtime guidance for agents and MUST stay consistent with this constitution.

## Governance

<!-- TODO(USER_TEXT): derived from repo conventions; replace with original text. -->

This constitution supersedes all other practices in the repository. Where AGENTS.md, a spec, a plan
or a task conflicts with it, the constitution wins until it is amended.

- **Deviations**: any departure from a principle MUST be recorded as a decision (D-xx) in
  docs/decisions.md and referenced in the plan's Complexity Tracking table.
- **Amendments**: made by a PR that updates this file, bumps the version, prepends a Sync Impact
  Report and updates the dependent templates in `.specify/templates/`.
- **Versioning**: semantic versioning. MAJOR = a principle removed or redefined incompatibly;
  MINOR = a principle or section added or materially expanded; PATCH = wording and clarifications.
- **Compliance**: every plan runs the Constitution Check; every PR review verifies gates I–VII.

**Version**: 1.0.1 | **Ratified**: 2026-12-05 | **Last Amended**: 2026-12-08
