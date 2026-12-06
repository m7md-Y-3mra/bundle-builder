import type { Product } from "../../../shared/catalog-schema";

export type PriceProps = {
  /** Price in cents. */
  price: number;
  /** Compare-at price in cents; struck through when present. */
  compareAtPrice?: number | undefined;
  billing: Product["billing"];
  /** "inline" is added in Phase 003. */
  layout: "stacked";
};

export type PriceView = {
  oldText?: string;
  newText: string;
};
