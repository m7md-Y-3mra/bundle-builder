import type {
  VariantChipsProps,
  VariantChipsView,
} from "./variant-chips.types";

export function useVariantChips({
  productTitle,
}: Pick<VariantChipsProps, "productTitle">): VariantChipsView {
  return { groupLabel: `${productTitle} color` };
}
