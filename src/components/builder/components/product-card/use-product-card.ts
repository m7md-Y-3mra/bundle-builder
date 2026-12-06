import type { MouseEvent } from "react";
import type { Product } from "../../../../../shared/catalog-schema";
import {
  canDecrease,
  canIncrease,
  getCardQuantity,
  getCardVariantId,
  isProductSelected,
} from "../../../../domain/selectors";
import {
  useBundleDispatch,
  useBundleState,
  useCatalog,
} from "../../../../state";
import {
  DEFAULT_SWATCH_SIZE,
  IMAGE_LAYOUT_CLASS,
  PLACEHOLDER_URL,
} from "./product-card.constants";
import type { ProductCardProps, ProductCardView } from "./product-card.types";

/** Stepper accessible names (research R-10, FR-021). */
function stepperLabels(
  product: Product,
  activeVariantId: string | null | undefined,
): { increaseLabel: string; decreaseLabel: string } {
  const { title, variants } = product;
  if (!variants) {
    return {
      increaseLabel: `Increase ${title} quantity`,
      decreaseLabel: `Decrease ${title} quantity`,
    };
  }
  const active = variants.find((variant) => variant.id === activeVariantId);
  if (!active) {
    return {
      increaseLabel: `Add ${title}, ${variants[0]?.label ?? ""}`,
      decreaseLabel: `Decrease ${title} quantity`,
    };
  }
  return {
    increaseLabel: `Increase ${title} ${active.label} quantity`,
    decreaseLabel: `Decrease ${title} ${active.label} quantity`,
  };
}

export function useProductCard({
  productId,
}: Pick<ProductCardProps, "productId">): ProductCardView {
  const catalog = useCatalog();
  const state = useBundleState();
  const dispatch = useBundleDispatch();

  const product = catalog.products.find(
    (candidate) => candidate.id === productId,
  );
  if (!product) throw new Error(`Unknown product "${productId}"`);

  const activeVariantId = state.activeVariants[productId];
  const cardVariantId = getCardVariantId(catalog, state, productId);

  return {
    product,
    imageClass: IMAGE_LAYOUT_CLASS[product.imageLayout],
    selected: isProductSelected(catalog, state, productId),
    chips: product.variants?.map((variant) => ({
      id: variant.id,
      label: variant.label,
      swatch: {
        src: variant.swatch.src,
        width: variant.swatch.width ?? DEFAULT_SWATCH_SIZE,
        height: variant.swatch.height ?? DEFAULT_SWATCH_SIZE,
      },
      pressed: variant.id === activeVariantId,
    })),
    quantity: getCardQuantity(catalog, state, productId),
    canIncrease: canIncrease(catalog, state, productId, cardVariantId),
    canDecrease: canDecrease(catalog, state, productId, cardVariantId),
    ...stepperLabels(product, activeVariantId),
    selectVariant: (variantId) => {
      dispatch({ type: "selectVariant", productId, variantId });
    },
    increase: () => {
      dispatch({
        type: "changeQuantity",
        productId,
        variantId: cardVariantId,
        delta: 1,
      });
    },
    decrease: () => {
      dispatch({
        type: "changeQuantity",
        productId,
        variantId: cardVariantId,
        delta: -1,
      });
    },
    onLearnMoreClick: (event: MouseEvent<HTMLAnchorElement>) => {
      if (product.learnMoreUrl === PLACEHOLDER_URL) event.preventDefault();
    },
  };
}
