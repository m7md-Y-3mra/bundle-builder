import type { MouseEvent } from "react";
import type { Product } from "../../../../../shared/catalog-schema";
import type { VariantChip } from "./components/variant-chips";

export type ProductCardProps = {
  productId: string;
  /** "stacked" is added in Phase 005 (D-26). */
  layout: "row";
};

/** CSS module class of each `imageLayout` preset (D-23). */
export type ImageLayoutClass = "portrait" | "portraitTall" | "square";

export type ProductCardView = {
  product: Product;
  imageClass: ImageLayoutClass;
  /** Any units in any line (D-05). */
  selected: boolean;
  /** Undefined when the product has no variants. */
  chips: VariantChip[] | undefined;
  quantity: number;
  canIncrease: boolean;
  canDecrease: boolean;
  increaseLabel: string;
  decreaseLabel: string;
  selectVariant: (variantId: string) => void;
  increase: () => void;
  decrease: () => void;
  /** Stops a "#" placeholder URL from navigating; other URLs work as normal links (FR-012a). */
  onLearnMoreClick: (event: MouseEvent<HTMLAnchorElement>) => void;
};
