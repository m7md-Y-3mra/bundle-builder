import type { BundleSnapshot, Catalog } from "../../shared/catalog-schema";
import { lineKey, productVariantIds, type LineKey } from "./line-key";
import { getLineCap } from "./selectors";

/**
 * The shopper's bundle.
 * - `quantities` is sparse: only lines with quantity > 0; a missing key is 0.
 * - `activeVariants` is dense over products with variants (`null` = no chip
 *   pressed, D-19) and has no entry for products without variants.
 */
export type BundleState = {
  quantities: Record<LineKey, number>;
  activeVariants: Record<string, string | null>;
};

export type BundleAction =
  | {
      type: "changeQuantity";
      productId: string;
      variantId: string;
      delta: 1 | -1;
    }
  | { type: "selectVariant"; productId: string; variantId: string };

/**
 * Turns seed or saved data into a valid state (D-19, D-20, D-21): lines are
 * read only for known products and variants, zeros are dropped, quantities
 * are clamped to the line cap, locked products take their seed quantity, and
 * a missing or unknown active variant becomes `null` when the product has no
 * units, else the first variant in catalog order with units.
 */
export function normalizeSnapshot(
  catalog: Catalog,
  snapshot: BundleSnapshot,
): BundleState {
  const quantities: Record<LineKey, number> = {};
  const activeVariants: Record<string, string | null> = {};

  for (const product of catalog.products) {
    const cap = getLineCap(catalog, product.id);
    const source = product.locked ? catalog.seed : snapshot;

    for (const variantId of productVariantIds(product)) {
      const key = lineKey(product.id, variantId);
      const quantity = Math.min(source.quantities[key] ?? 0, cap);
      if (quantity > 0) quantities[key] = quantity;
    }

    if (!product.variants) continue;
    const variantIds = productVariantIds(product);
    const saved = snapshot.activeVariants[product.id];
    activeVariants[product.id] =
      typeof saved === "string" && variantIds.includes(saved)
        ? saved
        : (variantIds.find(
            (variantId) => quantities[lineKey(product.id, variantId)] > 0,
          ) ?? null);
  }

  return { quantities, activeVariants };
}

/** Initial state from saved data, or from the catalog seed when there is none. */
export function createInitialState(
  catalog: Catalog,
  saved?: BundleSnapshot | null,
): BundleState {
  return normalizeSnapshot(catalog, saved ?? catalog.seed);
}
