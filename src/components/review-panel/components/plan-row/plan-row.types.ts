import type { Product } from "../../../../../shared/catalog-schema";
import type { ReviewLine } from "../../../../domain/selectors";

export type PlanRowProps = {
  /** The plan line from `getReviewGroups` (domain/selectors.ts). */
  line: ReviewLine;
};

export type PlanRowView = {
  /** Decorative icon (the product image), rendered with `alt=""`. */
  iconSrc: string;
  /** Title before the accent; its trailing space is a U+00A0 (R-11). Whole title when no accent. */
  titleStart: string;
  /** `product.titleAccent`, when the product has one. */
  accent: string | undefined;
  /** Line price in cents. */
  price: number;
  /** Line compare-at in cents; only when the product has `compareAtPrice`. */
  compareAtPrice: number | undefined;
  billing: Product["billing"];
};
