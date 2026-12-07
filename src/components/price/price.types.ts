import type { Product } from "../../../shared/catalog-schema";

export type PriceProps = {
  /** Price in cents. */
  price: number;
  /** Compare-at price in cents; struck through when present. */
  compareAtPrice?: number | undefined;
  billing: Product["billing"];
  /** Both variants are stacked; they differ in type and color (research R-03). */
  variant: "card" | "review";
};

export type PriceView = {
  oldText?: string;
  newText: string;
};
