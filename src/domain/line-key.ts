import { DEFAULT_VARIANT_ID, type Product } from "../../shared/catalog-schema";

export { DEFAULT_VARIANT_ID };

/** Identifies one quantity line: `productId:variantId`. */
export type LineKey = `${string}:${string}`;

/** Line key for a product's variant; a missing or null variant is the default line. */
export function lineKey(productId: string, variantId?: string | null): LineKey {
  return `${productId}:${variantId ?? DEFAULT_VARIANT_ID}`;
}

/** Variant ids of a product in catalog order, or the single default line. */
export function productVariantIds(product: Product): string[] {
  return product.variants
    ? product.variants.map((variant) => variant.id)
    : [DEFAULT_VARIANT_ID];
}
