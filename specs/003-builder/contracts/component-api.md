# Contract: components and functions added in Phase 002

Signatures and accessible names are the contract (tests query them); bodies are implementation.
Imports are relative and go through each folder's `index.ts` (Principle VII).

## `src/domain/money.ts` (added)

```ts
export function formatDisplayPrice(cents: number, billing: "once" | "monthly"): string;
// 0 → "FREE" · monthly → `${formatPrice(cents)}/mo` · else formatPrice(cents). Calls formatPrice (D-16).
```

## `src/components/builder/` — `Builder`

```ts
export function Builder(): JSX.Element; // no props; reads useCatalog / useBundleState / useBundleDispatch
```

DOM contract:

- One `<section>` per catalog step, in order.
- Step label text: `Step {index} of {total}` (uppercase via CSS only).
- Header: `<h2><button aria-expanded aria-controls aria-labelledby={title} aria-describedby={label status}>`.
  Accessible name = step title. Description = "Step X of Y" (+ "N selected" when open).
- Region: `role="region"`, named by the step title, `inert` when collapsed.
- Open region ends with `<button>` whose text is the step's `nextLabel`.

## `builder/components/step/` — `Step` (private)

```ts
type StepProps = {
  step: Step;               // catalog step (title, icon {src,width,height}, nextLabel)
  index: number;            // 1-based
  total: number;            // catalog.steps.length
  open: boolean;
  selectedCount: number;
  headerRef: Ref<HTMLButtonElement>;
  onToggle: () => void;
  onNext: () => void;
  onCollapseEnd: () => void; // transitionend of the region wrapper (grid-template-rows)
  children: ReactNode;      // the card grid
};
```

## `builder/components/product-card/` — `ProductCard` (private)

```ts
type ProductCardProps = {
  productId: string;
  layout: "row";            // "stacked" added in Phase 005 (D-26)
};
// A card alone in its row is wrapped by the builder in a single-width (360px) wrapper (research R-07);
// the card itself always fills its parent.
```

Content in order (each only when the data has it): badge, image (`alt` from data) in the
`imageLayout` box, title (`h3`), description + Learn More link, chip group, stepper, price.
Learn More: visible "Learn More", accessible name "Learn More about {title}"; `#` → no navigation.

## `product-card/components/variant-chips/` — `VariantChips` (private)

```ts
type VariantChipsProps = {
  productTitle: string;
  chips: {
    id: string;
    label: string;
    swatch: { src: string; width: number; height: number }; // data size, default 22×22 (D-23)
    pressed: boolean;
  }[];
  onSelect: (variantId: string) => void;
};
```

`role="group"`, `aria-label="{productTitle} color"`; each chip `<button aria-pressed>` named by its label;
thumbnail `alt=""` with `width`/`height` from `swatch`. The chip is 26px tall, centers its content and
does not clip it (Cam v4 White's 28px thumbnail extends 1px past the chip's edges, D-23).

## `src/components/quantity-stepper/` — `QuantityStepper` (shared)

```ts
type QuantityStepperProps = {
  variant: "card";          // "review" added in Phase 003
  quantity: number;
  canIncrease: boolean;
  canDecrease: boolean;
  increaseLabel: string;
  decreaseLabel: string;
  onIncrease: () => void;
  onDecrease: () => void;
};
```

- Buttons: native, `type="button"`, `aria-label` = the labels, `disabled` when `!canX`.
- Value: `aria-live="polite"`.
- Card look (D-25): "−" muted at `quantity <= 1`; "+" muted when disabled.

Accessible names (FR-021):

| Case | "+" | "−" |
| --- | --- | --- |
| active variant | `Increase {title} {variant} quantity` | `Decrease {title} {variant} quantity` |
| variants, none active | `Add {title}, {first variant}` | `Decrease {title} quantity` |
| no variants | `Increase {title} quantity` | `Decrease {title} quantity` |

## `src/components/price/` — `Price` (shared)

```ts
type PriceProps = {
  price: number;            // cents
  compareAtPrice?: number;  // cents; struck through when present
  billing: "once" | "monthly";
  layout: "stacked";        // "inline" added in Phase 003
};
```

`<p>` with `<s>` (compare-at) then the price, both via `formatDisplayPrice`.

## `src/components/review-panel/` — `ReviewPanel` (shared shell, filled in Phase 003)

```ts
export function ReviewPanel(): JSX.Element;
export const REVIEW_HEADING_ID: string; // exported from index.ts; the builder focuses this element (D-07)
```

`<aside aria-labelledby>` with the "Review" label and `<h2 id={REVIEW_HEADING_ID} tabIndex={-1}>Your
security system</h2>`.

## `src/app/` — page shell (changed)

`<main>` with the visually hidden `<h1>Build your security system</h1>`, `<Builder />` and
`<ReviewPanel />` in the two-column `.page` grid (`--builder-width` / `--review-width`).
