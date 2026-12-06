import type { Catalog, Product } from "../../shared/catalog-schema";
import type { BundleState } from "./bundle-reducer";
import {
  DEFAULT_VARIANT_ID,
  lineKey,
  productVariantIds,
  type LineKey,
} from "./line-key";
import { divideRoundHalfUp } from "./money";

/** One review-panel line: a single variant line with quantity > 0. */
export type ReviewLine = {
  key: LineKey;
  productId: string;
  variantId: string;
  /** Product title, plus " (Label)" when the product has 2+ lines (D-08). */
  name: string;
  /** Variant image, else the product image (D-08). */
  image: { src: string; alt: string };
  quantity: number;
  /** Unit price × quantity. */
  priceCents: number;
  /** Unit compare-at (or price when none) × quantity (D-16). */
  compareAtCents: number;
  billing: "once" | "monthly";
  locked: boolean;
};

export type ReviewGroupView = {
  id: string;
  title: string;
  lines: ReviewLine[];
};

export type Totals = {
  /** Σ line price + shipping price. */
  totalCents: number;
  /** Σ line compare-at; shipping excluded (D-16). */
  preDiscountCents: number;
  /** preDiscountCents − totalCents. */
  savingsCents: number;
  /** Σ one-time line prices ÷ financingMonths, ties rounded up (D-02). */
  financingMonthlyCents: number;
};

function findProduct(catalog: Catalog, productId: string): Product | undefined {
  return catalog.products.find((candidate) => candidate.id === productId);
}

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

/** Quantity of one line; 0 when the line is not in the state. */
export function getLineQuantity(
  state: BundleState,
  productId: string,
  variantId: string,
): number {
  return state.quantities[lineKey(productId, variantId)] ?? 0;
}

/** Units of a product over all its lines; 0 for an unknown product. */
export function getProductTotalQuantity(
  catalog: Catalog,
  state: BundleState,
  productId: string,
): number {
  const product = findProduct(catalog, productId);
  if (!product) return 0;
  return productVariantIds(product).reduce(
    (sum, variantId) => sum + getLineQuantity(state, productId, variantId),
    0,
  );
}

/** A product (card) is selected when it has any units in any line (D-05). */
export function isProductSelected(
  catalog: Catalog,
  state: BundleState,
  productId: string,
): boolean {
  return getProductTotalQuantity(catalog, state, productId) > 0;
}

/** Number of distinct products in a step that are selected (R3, D-05). */
export function getStepSelectedCount(
  catalog: Catalog,
  state: BundleState,
  stepId: string,
): number {
  return catalog.products.filter(
    (product) =>
      product.stepId === stepId &&
      isProductSelected(catalog, state, product.id),
  ).length;
}

/**
 * Variant the card stepper edits (D-19): the active variant, else the first
 * variant in catalog order, else the default line.
 */
export function getCardVariantId(
  catalog: Catalog,
  state: BundleState,
  productId: string,
): string {
  const product = findProduct(catalog, productId);
  return (
    state.activeVariants[productId] ??
    product?.variants?.[0]?.id ??
    DEFAULT_VARIANT_ID
  );
}

/**
 * Quantity the card stepper shows (R11): the active variant's line, 0 when a
 * product with variants has no active variant, the default line otherwise.
 */
export function getCardQuantity(
  catalog: Catalog,
  state: BundleState,
  productId: string,
): number {
  const product = findProduct(catalog, productId);
  if (!product) return 0;
  if (product.variants && state.activeVariants[productId] == null) return 0;
  return getLineQuantity(
    state,
    productId,
    getCardVariantId(catalog, state, productId),
  );
}

/** The product when `variantId` is one of its lines, else undefined. */
export function findLineProduct(
  catalog: Catalog,
  productId: string,
  variantId: string,
): Product | undefined {
  const product = findProduct(catalog, productId);
  if (!product || !productVariantIds(product).includes(variantId)) {
    return undefined;
  }
  return product;
}

/**
 * Whether "+" may add a unit to a line (D-03, D-21): a known line of an
 * unlocked product below its line cap.
 */
export function canIncrease(
  catalog: Catalog,
  state: BundleState,
  productId: string,
  variantId: string,
): boolean {
  const product = findLineProduct(catalog, productId, variantId);
  if (!product || product.locked) return false;
  return (
    getLineQuantity(state, productId, variantId) <
    getLineCap(catalog, productId)
  );
}

/**
 * Whether "−" may remove a unit from a line (D-03, FR-011): a known line of
 * an unlocked product above 0.
 */
export function canDecrease(
  catalog: Catalog,
  state: BundleState,
  productId: string,
  variantId: string,
): boolean {
  const product = findLineProduct(catalog, productId, variantId);
  if (!product || product.locked) return false;
  return getLineQuantity(state, productId, variantId) > 0;
}

function getProductLines(product: Product, state: BundleState): ReviewLine[] {
  const unitCompareAt = product.compareAtPrice ?? product.price;
  const filled = productVariantIds(product)
    .map((variantId) => ({
      variantId,
      quantity: getLineQuantity(state, product.id, variantId),
    }))
    .filter(({ quantity }) => quantity > 0);
  const named = filled.length >= 2;

  return filled.map(({ variantId, quantity }) => {
    const variant = product.variants?.find(
      (candidate) => candidate.id === variantId,
    );
    return {
      key: lineKey(product.id, variantId),
      productId: product.id,
      variantId,
      name:
        named && variant
          ? `${product.title} (${variant.label})`
          : product.title,
      image: variant?.image ?? product.image,
      quantity,
      priceCents: product.price * quantity,
      compareAtCents: unitCompareAt * quantity,
      billing: product.billing,
      locked: product.locked ?? false,
    };
  });
}

/**
 * Review panel content: groups in catalog order, each with one line per
 * variant line with quantity > 0 (products then variants in catalog order).
 * Groups without lines are omitted.
 */
export function getReviewGroups(
  catalog: Catalog,
  state: BundleState,
): ReviewGroupView[] {
  return catalog.reviewGroups
    .map((group) => ({
      id: group.id,
      title: group.title,
      lines: catalog.products
        .filter((product) => product.groupId === group.id)
        .flatMap((product) => getProductLines(product, state)),
    }))
    .filter((group) => group.lines.length > 0);
}

/** Bundle totals in cents (R18, D-01, D-02, D-16). */
export function getTotals(catalog: Catalog, state: BundleState): Totals {
  let linesCents = 0;
  let preDiscountCents = 0;
  let oneTimeCents = 0;

  for (const group of getReviewGroups(catalog, state)) {
    for (const line of group.lines) {
      linesCents += line.priceCents;
      preDiscountCents += line.compareAtCents;
      if (line.billing === "once") oneTimeCents += line.priceCents;
    }
  }

  const totalCents = linesCents + catalog.settings.shipping.price;
  return {
    totalCents,
    preDiscountCents,
    savingsCents: preDiscountCents - totalCents,
    financingMonthlyCents: divideRoundHalfUp(
      oneTimeCents,
      catalog.settings.financingMonths,
    ),
  };
}
