# Contract: components added or changed in Phase 003

Signatures, DOM and accessible names are the contract (tests query them); bodies are implementation.
Imports are relative and go through each folder's `index.ts` (Principle VII). Every component reads the
catalog / state / dispatch through `useCatalog` / `useBundleState` / `useBundleDispatch` (D-22).

## `src/components/review-panel/` — `ReviewPanel` (filled)

```ts
export function ReviewPanel(): JSX.Element;   // no props
export const REVIEW_HEADING_ID: string;        // unchanged (D-07 focus target)
```

DOM, in order (reference lines 1101–1230):

- `<aside aria-labelledby={REVIEW_HEADING_ID}>` → `<p>Review</p>` (uppercase by CSS).
- Intro: `<h2 id tabIndex={-1}>Your security system</h2>` + `<p>Review your personalized protection
  system designed to keep what matters most safe.</p>`.
- One `ReviewGroup` per non-empty group (catalog order), its rows as children: `PlanRow` when
  `line.billing === "monthly"`, else `ReviewLine` (research R-02). Keys = line keys.
- `ShippingRow`, then `Summary`.
- Scrolls with the page; nothing sticky (FR-001a). No transitions (FR-003a).

## `review-panel/components/review-group/` — `ReviewGroup` (private)

```ts
type ReviewGroupProps = { title: string; children: ReactNode };
```

`<section aria-label={title}>` → `<h3>{title}</h3>` → `<ul>{children}</ul>`. 8px between rows, rows
centered (D-28).

## `review-panel/components/review-line/` — `ReviewLine` (private)

```ts
type ReviewLineProps = { line: ReviewLine };   // from getReviewGroups (domain/selectors.ts)
```

- `<li>` → thumb box (preset class from `thumbLayout`, `<img alt={line.image.alt}>`) · name (`line.name`)
  · `QuantityStepper variant="review"` · `Price variant="review"`.
- Stepper: `quantity = line.quantity`; enabled states from `canIncrease` / `canDecrease` with
  `line.variantId`; dispatches `changeQuantity { productId, variantId: line.variantId, delta: ±1 }`.
- "−" carries `data-review-decrease`. When `line.quantity === 1` and the button is
  `document.activeElement`, focus moves before the dispatch to: next enabled `[data-review-decrease]` in
  the panel → else previous → else `#REVIEW_HEADING_ID` (FR-014, R-06).
- Price: `price = line.priceCents`; `compareAtPrice = line.compareAtCents` only when the product has
  `compareAtPrice` (FR-007, R-07).

Accessible names (FR-011):

| Line | "+" | "−" |
| --- | --- | --- |
| product with variants | `Increase {title} {variant label} quantity` | `Decrease {title} {variant label} quantity` |
| product without variants | `Increase {title} quantity` | `Decrease {title} quantity` |

`{title}` is the product title (not the D-08 line name), e.g. "Decrease Wyze Sense Hub (Required)
quantity".

## `review-panel/components/plan-row/` — `PlanRow` (private)

```ts
type PlanRowProps = { line: ReviewLine };
```

`<li>` → `<p>` with `<img alt="">` (product image; 20×23.704 set in the CSS module, as `.plan__name img`), the title before the accent
(trailing space as U+00A0) and `<span>{titleAccent}</span>` in the accent color; then
`Price variant="review" billing="monthly"`. No stepper (D-27). Without `titleAccent`, the whole title is
plain.

## `review-panel/components/shipping-row/` — `ShippingRow` (private)

```ts
export function ShippingRow(): JSX.Element;  // reads catalog.settings.shipping
```

`<section aria-label="Shipping">` → icon thumb (`alt=""`, 29×29) · title · `Price variant="review"
billing="once"`. No stepper (D-27).

## `review-panel/components/summary/` — `Summary` (private)

```ts
export function Summary(): JSX.Element;  // reads getTotals
```

- `<img alt="100% Wyze satisfaction guarantee badge" width=78 height=78>`.
- `<p>as low as {formatPrice(financing)}/mo</p>`.
- `<p><s>{formatPrice(preDiscount)}</s><span>{formatPrice(total)}</span></p>` — `<s>` only when
  savings > 0.
- `<p>Congrats! You’re saving {formatPrice(savings)} on your security bundle!</p>` — only when savings > 0.
- `<button type="button">Checkout</button>`, `<button type="button">Save my system for later</button>` —
  no handlers in this phase (FR-020).
- No live region on totals (FR-021).

## `src/components/quantity-stepper/` — `QuantityStepper` (changed)

```ts
type QuantityStepperProps = {
  variant: "card" | "review";   // "review" added
  // …unchanged: quantity, canIncrease, canDecrease, increaseLabel, decreaseLabel, onIncrease
  onDecrease: (event: MouseEvent<HTMLButtonElement>) => void;   // now receives the click event
};
```

- Review look: `.review-qty*` styles; icons `icon-minus.svg` / `icon-plus.svg`, the `-disabled` icon on a
  disabled button; no muted state (D-25 card-only).
- In the review look the "−" button carries `data-review-decrease` (set by the stepper itself; no extra
  prop). `onDecrease` receives the click event so the review line can read `event.currentTarget` (R-06);
  the card ignores it.

## `src/components/price/` — `Price` (changed)

```ts
type PriceProps = {
  price: number;               // cents
  compareAtPrice?: number;     // cents; struck through when present
  billing: "once" | "monthly";
  variant: "card" | "review";  // replaces layout: "stacked" (research R-03)
};
```

Both variants stacked (`<s>` above the price, right-aligned) via `formatDisplayPrice`. `card` = Phase 002
look; `review` = `.review-item__price/__old/__new`. `ProductCard` passes `variant="card"`.
