import { useContext } from "react";
import type { Catalog } from "../../shared/catalog-schema";
import { CatalogContext } from "./bundle-context";

/** The loaded catalog (D-22). Throws outside `<CatalogProvider>`. */
export function useCatalog(): Catalog {
  const catalog = useContext(CatalogContext);
  if (catalog === null) {
    throw new Error("useCatalog must be used inside <CatalogProvider>");
  }
  return catalog;
}
