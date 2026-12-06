import type { Product } from "../../../../../shared/catalog-schema";
import type { ImageLayoutClass } from "./product-card.types";

/** Image box modifier per catalog `imageLayout` (D-23). */
export const IMAGE_LAYOUT_CLASS: Record<
  Product["imageLayout"],
  ImageLayoutClass
> = {
  portrait: "portrait",
  "portrait-tall": "portraitTall",
  square: "square",
};

/** Chip thumbnail size when the variant's swatch has none (D-23). */
export const DEFAULT_SWATCH_SIZE = 22;

/** A Learn More URL that means "no page yet": the click does nothing (FR-012a). */
export const PLACEHOLDER_URL = "#";
