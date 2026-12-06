import rawCatalog from "../../data/catalog.json";
import { catalogSchema, type Catalog } from "../../shared/catalog-schema";

/**
 * The only catalog source the UI calls (D-13). For now it validates the local JSON; Phase 006 swaps
 * the body for `fetch("/api/catalog")` with the same validation. A schema failure rejects the promise.
 */
export function fetchCatalog(): Promise<Catalog> {
  return catalogSchema.parseAsync(rawCatalog);
}
