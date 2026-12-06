import { formatDisplayPrice } from "../../domain/money";
import type { PriceProps, PriceView } from "./price.types";

export function usePrice({
  price,
  compareAtPrice,
  billing,
}: PriceProps): PriceView {
  const newText = formatDisplayPrice(price, billing);
  if (compareAtPrice === undefined) return { newText };
  return { oldText: formatDisplayPrice(compareAtPrice, billing), newText };
}
