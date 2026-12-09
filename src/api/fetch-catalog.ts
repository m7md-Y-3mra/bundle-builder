import { catalogSchema, type Catalog } from "../../shared/catalog-schema";

/**
 * The only catalog source the UI calls (D-13). Reads `GET /api/catalog` and validates the body again on
 * the client with the shared schema. No fallback to local data: a network failure, an error status, a
 * non-JSON body or a schema failure rejects the promise, and the App shows its error state.
 */
export async function fetchCatalog(): Promise<Catalog> {
  const response = await fetch("/api/catalog", {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Catalog request failed: ${response.status}`);
  }
  const data: unknown = await response.json();
  return catalogSchema.parseAsync(data);
}
