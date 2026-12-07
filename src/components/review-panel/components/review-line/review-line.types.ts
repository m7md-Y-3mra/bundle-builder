import type { MouseEvent } from "react";
import type { Product } from "../../../../../shared/catalog-schema";
import type { ReviewLine } from "../../../../domain/selectors";

export type ReviewLineProps = {
  /** One line from `getReviewGroups` (domain/selectors.ts). */
  line: ReviewLine;
};

export type ReviewLineView = {
  name: string;
  image: { src: string; alt: string };
  /** CSS module class of the product's `thumbLayout` preset (D-28). */
  thumbClass: string;
  quantity: number;
  canIncrease: boolean;
  canDecrease: boolean;
  increaseLabel: string;
  decreaseLabel: string;
  /** Line price in cents. */
  price: number;
  /** Line compare-at in cents; only when the product has `compareAtPrice` (FR-007, R-07). */
  compareAtPrice: number | undefined;
  billing: Product["billing"];
  increase: () => void;
  decrease: (event: MouseEvent<HTMLButtonElement>) => void;
};
