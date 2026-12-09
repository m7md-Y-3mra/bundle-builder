# Project structure

The canonical layout. The constitution (Principle VII) and `AGENTS.md` point here.

## Top level

```
bundle-builder/
├── api/
│   └── index.ts               # Vercel function — default-exports the Hono app (D-13)
├── server/
│   └── app.ts                 # Hono app: GET /api/catalog (validates with the shared schema); also mounted
│                              #   in Vite's dev and preview servers for /api/* (D-13)
├── shared/
│   └── catalog-schema.ts      # THE Zod schema + inferred types. Used by server and client
├── data/
│   └── catalog.json           # steps, products, seed, settings (D-13)
├── public/
│   ├── assets/                # product images + icons exported from Figma
│   └── fonts/                 # Gilroy .woff / .ttf
├── src/
│   ├── main.tsx
│   ├── app/                   # App shell: loads catalog, provides state, two-column layout
│   ├── api/                   # fetchCatalog() calls /api/catalog — the only place that knows where data comes from
│   ├── domain/                # PURE TypeScript. No React, no DOM, no fetch
│   ├── state/                 # CatalogProvider, BundleProvider, contexts, useCatalog / useBundleState / useBundleDispatch (D-22)
│   ├── components/            # UI components (layout below)
│   └── styles/                # tokens.css, fonts.css, global.css, focus.css
├── docs/                      # brief, decisions, phases, this file, reference HTML
├── vercel.json                # rewrites /api/* to api/index.ts (D-13)
└── .specify/                  # SpecKit
```

## `src/domain/` — pure logic

| File                | Contents                                                                                           |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `line-key.ts`       | `lineKey(productId, variantId)` → `"wyze-cam-v4:black"`; products without variants use `"default"` |
| `bundle-reducer.ts` | `BundleState`, actions, reducer, `createInitialState(catalog, saved?)`                             |
| `selectors.ts`      | review lines, step counts, selected state, totals, savings, financing                              |
| `money.ts`          | cents-based math and `formatPrice()`                                                               |
| `persistence.ts`    | save / load `bundle-builder:v1`, Zod-validated, fallback to seed (D-09)                            |

- Money is stored and calculated in **integer cents**. Format only at render time.
- Every file has a `*.test.ts` next to it.

## `src/components/` — component folders

Every component lives in its own **kebab-case folder**:

```
product-card/
├── product-card.tsx           # markup only; logic comes from the hook
├── product-card.module.css    # styles (D-11)
├── use-product-card.ts        # the component's logic (state reads, handlers, derived values)
├── product-card.types.ts      # props and local types
├── product-card.constants.ts  # only when the component has constants (no empty files)
├── product-card.test.tsx      # when the component has behavior worth testing
├── index.ts                   # `export { ProductCard } from "./product-card";`
└── components/                # private children, same layout, never imported from outside
    └── variant-chips/
```

- Files: kebab-case. Exports: PascalCase components, camelCase hooks (`useProductCard`).
- Import a component only through its `index.ts`.
- A child used by only one parent goes in that parent's `components/`. Used by two or more → top level.

### Planned components

```
src/components/
├── builder/                   # accordion: open-step state, Next behavior (D-06, D-07)
│   └── components/
│       ├── step/              # header (label, icon, title, count, chevron) + animated panel
│       └── product-card/      # row layout (desktop) / stacked layout
│           └── components/variant-chips/
├── review-panel/              # "Your security system"
│   └── components/
│       ├── review-group/      # Cameras / Sensors / Accessories / Plan
│       ├── review-line/       # thumbnail (thumbLayout, D-28), name (+ variant, D-08), stepper, price
│       ├── plan-row/          # plan icon, accented title, monthly price; no stepper (D-27)
│       ├── shipping-row/      # Fast Shipping from settings; no stepper (D-27)
│       └── summary/           # badge, financing, totals, savings, Checkout, Save
├── quantity-stepper/          # shared by cards and review lines; `variant: "card" | "review"`
└── price/                     # compare-at (struck) + active price; `variant: "card" | "review"`
```

## Styles

- `src/styles/tokens.css` — all design tokens as CSS variables. Copy values from the `:root`
  of `docs/reference/*.html`. Never hard-code a color or font size in a module.
- `src/styles/fonts.css` — `@font-face` for Gilroy (400, 400 italic, 500, 600, 700).
- `src/styles/focus.css` — the keyboard focus ring (`button:focus-visible, a:focus-visible`) from the reference.
- Breakpoints: tablet `max-width: 1195px`, phone `max-width: 768px` (D-31).
