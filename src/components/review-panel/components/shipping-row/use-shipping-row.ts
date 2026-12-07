import { useCatalog } from "../../../../state";
import { SHIPPING_SECTION_LABEL } from "./shipping-row.constants";
import type { ShippingRowView } from "./shipping-row.types";

export function useShippingRow(): ShippingRowView {
  const { shipping } = useCatalog().settings;

  return {
    label: SHIPPING_SECTION_LABEL,
    iconSrc: shipping.icon,
    title: shipping.title,
    price: shipping.price,
    compareAtPrice: shipping.compareAtPrice,
  };
}
