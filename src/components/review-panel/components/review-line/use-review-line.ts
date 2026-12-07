import type { Product } from "../../../../../shared/catalog-schema";
import { canDecrease, canIncrease } from "../../../../domain/selectors";
import {
  useBundleDispatch,
  useBundleState,
  useCatalog,
} from "../../../../state";
import { THUMB_LAYOUT_CLASS } from "./review-line.constants";
import type { ReviewLineProps, ReviewLineView } from "./review-line.types";

/** Stepper accessible names (FR-011): product title, plus the variant label when it has variants. */
function stepperLabels(
  product: Product,
  variantId: string,
): { increaseLabel: string; decreaseLabel: string } {
  const variant = product.variants?.find(
    (candidate) => candidate.id === variantId,
  );
  const subject = variant ? `${product.title} ${variant.label}` : product.title;
  return {
    increaseLabel: `Increase ${subject} quantity`,
    decreaseLabel: `Decrease ${subject} quantity`,
  };
}

export function useReviewLine({ line }: ReviewLineProps): ReviewLineView {
  const catalog = useCatalog();
  const state = useBundleState();
  const dispatch = useBundleDispatch();

  const product = catalog.products.find(
    (candidate) => candidate.id === line.productId,
  );
  if (!product) throw new Error(`Unknown product "${line.productId}"`);

  return {
    name: line.name,
    image: line.image,
    thumbClass: THUMB_LAYOUT_CLASS[product.thumbLayout],
    quantity: line.quantity,
    canIncrease: canIncrease(catalog, state, line.productId, line.variantId),
    canDecrease: canDecrease(catalog, state, line.productId, line.variantId),
    ...stepperLabels(product, line.variantId),
    price: line.priceCents,
    compareAtPrice:
      product.compareAtPrice !== undefined ? line.compareAtCents : undefined,
    billing: line.billing,
    // Edits this line's own variant; never selectVariant, so the card's chip stays put (R-05).
    increase: () => {
      dispatch({
        type: "changeQuantity",
        productId: line.productId,
        variantId: line.variantId,
        delta: 1,
      });
    },
    decrease: () => {
      dispatch({
        type: "changeQuantity",
        productId: line.productId,
        variantId: line.variantId,
        delta: -1,
      });
    },
  };
}
