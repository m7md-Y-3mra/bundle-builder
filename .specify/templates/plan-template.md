# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]

**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: [e.g., Python 3.11, Swift 5.9, Rust 1.75 or NEEDS CLARIFICATION]

**Primary Dependencies**: [e.g., FastAPI, UIKit, LLVM or NEEDS CLARIFICATION]

**Storage**: [if applicable, e.g., PostgreSQL, CoreData, files or N/A]

**Testing**: [e.g., pytest, XCTest, cargo test or NEEDS CLARIFICATION]

**Target Platform**: [e.g., Linux server, iOS 15+, WASM or NEEDS CLARIFICATION]

**Project Type**: [e.g., library/cli/web-service/mobile-app/compiler/desktop-app or NEEDS CLARIFICATION]

**Performance Goals**: [domain-specific, e.g., 1000 req/s, 10k lines/sec, 60 fps or NEEDS CLARIFICATION]

**Constraints**: [domain-specific, e.g., <200ms p95, <100MB memory, offline-capable or NEEDS CLARIFICATION]

**Scale/Scope**: [domain-specific, e.g., 10k users, 1M LOC, 50 screens or NEEDS CLARIFICATION]

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Source: `.specify/memory/constitution.md` (v1.0.0). Mark each gate ✅ pass, ➖ not touched by this
feature, or ❌ violation. Every ❌ MUST name a decision (D-xx) in `docs/decisions.md` and appear in
Complexity Tracking.

| # | Gate | Check for this feature | Status |
|---|------|------------------------|--------|
| I | Desktop Fidelity (NON-NEGOTIABLE) | Every size, color, spacing, radius, line-height and state is taken from `docs/reference/index.html` (tablet/phone: `page-2.html`, `page-3.html`); no added visual elements; any difference has a D-xx | [ ] |
| II | Data-Driven UI | All products, steps, prices, badges, variants, seed and settings come from `data/catalog.json` via `shared/catalog-schema.ts`; no product names, prices or productId checks in components | [ ] |
| III | One Source of Truth for Quantities | Quantities keyed once by `productId:variantId`; cards and review lines share the entry; counts, selected state, lines, totals, savings, financing are selectors, not state | [ ] |
| IV | Pure, Tested Domain | `src/domain/` has no React/DOM/fetch/storage (except `persistence.ts`); money in integer cents; every new domain function has a co-located `*.test.ts`; each behavioral R-id touched has a test named after it | [ ] |
| V | Accessible by Default | Native buttons/links with accessible names; `aria-expanded` + `aria-controls` on step headers; `disabled` on steppers; `aria-pressed` on chips; `aria-live` on status; descriptive `alt` | [ ] |
| VI | Simplicity | Only React built-ins for state; no new dependency without a D-xx; nothing outside `docs/brief.md` without a D-xx | [ ] |
| VII | Structure and Naming | Files follow `docs/structure.md`: kebab-case component folders with `.tsx` (markup only), `use-*.ts`, `.module.css`, `.types.ts`, `index.ts`; imports through `index.ts`; private children in `components/` | [ ] |

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
# [REMOVE IF UNUSED] Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# [REMOVE IF UNUSED] Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# [REMOVE IF UNUSED] Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure: feature modules, UI flows, platform tests]
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified.** Each row MUST cite the
> decision (D-xx) in `docs/decisions.md` that allows it.

| Violation (gate) | Decision | Why Needed | Simpler Alternative Rejected Because |
|------------------|----------|------------|-------------------------------------|
| [e.g., VI: new dependency] | [D-xx] | [current need] | [why React built-ins are insufficient] |
| [e.g., I: visual difference from frame] | [D-xx] | [specific problem] | [why matching the reference is not possible] |
