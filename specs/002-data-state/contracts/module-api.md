# Contract: module interfaces for Phases 002–004

What later phases import. Signatures are the contract; bodies are implementation. All money values are
integer cents. Types: [data-model.md](../data-model.md).

## `src/api` — `fetchCatalog`

```ts
export function fetchCatalog(): Promise<Catalog>;
// Phase 001: validates the local JSON with catalogSchema; rejects on validation failure.
// Phase 006: fetch("/api/catalog") + same validation. Callers do not change (D-13).
```

## `src/domain/line-key.ts`

```ts
export { DEFAULT_VARIANT_ID }; // re-exported from shared/catalog-schema.ts ("default")
export type LineKey = `${string}:${string}`;
export function lineKey(productId: string, variantId?: string | null): LineKey; // missing → "default"
export function productVariantIds(product: Product): string[]; // variant ids in order, or ["default"]
```

## `src/domain/money.ts`

```ts
export function formatPrice(cents: number): string;                 // 2798 → "$27.98", 0 → "$0.00"
export function divideRoundHalfUp(cents: number, divisor: number): number; // ints ≥ 0, divisor ≥ 1
```

## `src/domain/bundle-reducer.ts`

```ts
export type BundleState = { quantities: Record<LineKey, number>; activeVariants: Record<string, string | null> };
export type BundleAction =
  | { type: "changeQuantity"; productId: string; variantId: string; delta: 1 | -1 }
  | { type: "selectVariant"; productId: string; variantId: string };
export function normalizeSnapshot(catalog: Catalog, snapshot: BundleSnapshot): BundleState;
export function createInitialState(catalog: Catalog, saved?: BundleSnapshot | null): BundleState;
//   saved ?? catalog.seed, then normalizeSnapshot
export function createBundleReducer(catalog: Catalog): (state: BundleState, action: BundleAction) => BundleState;
//   no-op → returns the same state object
```

## `src/domain/selectors.ts`

```ts
export function getLineCap(catalog: Catalog, productId: string): number;
export function getLineQuantity(state: BundleState, productId: string, variantId: string): number;
export function getProductTotalQuantity(catalog: Catalog, state: BundleState, productId: string): number;
export function isProductSelected(catalog: Catalog, state: BundleState, productId: string): boolean;
export function getStepSelectedCount(catalog: Catalog, state: BundleState, stepId: string): number;
export function getCardVariantId(catalog: Catalog, state: BundleState, productId: string): string;
export function getCardQuantity(catalog: Catalog, state: BundleState, productId: string): number;
export function canIncrease(catalog: Catalog, state: BundleState, productId: string, variantId: string): boolean;
export function canDecrease(catalog: Catalog, state: BundleState, productId: string, variantId: string): boolean;
export function getReviewGroups(catalog: Catalog, state: BundleState): ReviewGroupView[];
export function getTotals(catalog: Catalog, state: BundleState): Totals;
```

UI usage (Phase 002): the card stepper's "+" dispatches
`changeQuantity { productId, variantId: getCardVariantId(…), delta: 1 }`; its accessible name uses the
label of `getCardVariantId(…)` (D-19). Disabled = `!canIncrease` / `!canDecrease` (or the card quantity is
0 because no variant is active). Review steppers (Phase 003) dispatch with their line's own `variantId`.

## `src/domain/persistence.ts`

```ts
export const STORAGE_KEY = "bundle-builder:v1";
type StorageLike = Pick<Storage, "getItem" | "setItem">;
export function saveBundle(state: BundleState, options?: { storage?: StorageLike; now?: () => Date }): boolean;
export function readSavedBundle(catalog: Catalog, options?: { storage?: StorageLike }): BundleSnapshot | null;
// Never throw. Returns null (→ seed) for unknown ids in quantities keys AND in activeVariants
// keys/values. Phase 004 lazy init: createInitialState(catalog, readSavedBundle(catalog)).
```

## `src/state`

```ts
export function CatalogProvider(props: { catalog: Catalog; children: ReactNode }): JSX.Element; // D-22
export function BundleProvider(props: { children: ReactNode }): JSX.Element; // reads useCatalog()
export function useCatalog(): Catalog; // never null: CatalogProvider renders only after a successful load
export function useBundleState(): BundleState;
export function useBundleDispatch(): Dispatch<BundleAction>;
// Each hook throws `Error("useX must be used inside <BundleProvider>")` outside the provider.
```

## `src/app` — rendered states

| State | Markup (unstyled) |
|---|---|
| loading | `<p role="status">Loading your security system…</p>` |
| error | `<p role="alert">We couldn't load the products. Please reload the page.</p>` |
| ready | `<CatalogProvider catalog><BundleProvider>` around `<main><h1>Bundle Builder</h1></main>` (placeholder until Phase 002) |
