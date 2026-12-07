import type { Product } from "../../../../../shared/catalog-schema";
import { useCatalog } from "../../../../state";
import type { PlanRowProps, PlanRowView } from "./plan-row.types";

/** Splits the title at `titleAccent`; the part before keeps its trailing space as U+00A0 (R-11). */
function splitTitle(product: Product): {
  titleStart: string;
  accent: string | undefined;
} {
  const { title, titleAccent } = product;
  const index = titleAccent === undefined ? -1 : title.lastIndexOf(titleAccent);
  if (titleAccent === undefined || index < 0) {
    return { titleStart: title, accent: undefined };
  }
  return {
    titleStart: title.slice(0, index).replace(/ $/, "\u00a0"),
    accent: titleAccent,
  };
}

export function usePlanRow({ line }: PlanRowProps): PlanRowView {
  const catalog = useCatalog();

  const product = catalog.products.find(
    (candidate) => candidate.id === line.productId,
  );
  if (!product) throw new Error(`Unknown product "${line.productId}"`);

  return {
    iconSrc: product.image.src,
    ...splitTitle(product),
    price: line.priceCents,
    compareAtPrice:
      product.compareAtPrice !== undefined ? line.compareAtCents : undefined,
    billing: line.billing,
  };
}
