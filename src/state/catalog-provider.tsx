import type { ReactNode } from "react";
import type { Catalog } from "../../shared/catalog-schema";
import { CatalogContext } from "./bundle-context";

type CatalogProviderProps = {
  catalog: Catalog;
  children: ReactNode;
};

/** Provides the loaded catalog; rendered only after a successful load (D-22). */
export function CatalogProvider({ catalog, children }: CatalogProviderProps) {
  return <CatalogContext value={catalog}>{children}</CatalogContext>;
}
