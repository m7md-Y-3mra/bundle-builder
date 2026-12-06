import type { Catalog } from "../../shared/catalog-schema";

/**
 * Highest quantity one line of a product may hold (D-21): the global
 * per-line cap, lowered by the product's own `maxQuantity`. 0 for an unknown
 * product, which has no lines.
 */
export function getLineCap(catalog: Catalog, productId: string): number {
  const product = catalog.products.find(
    (candidate) => candidate.id === productId,
  );
  if (!product) return 0;
  return Math.min(
    catalog.settings.maxQuantityPerLine,
    product.maxQuantity ?? Infinity,
  );
}
