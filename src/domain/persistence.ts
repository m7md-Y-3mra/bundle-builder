import { z } from "zod";
import {
  bundleSnapshotSchema,
  type BundleSnapshot,
  type Catalog,
} from "../../shared/catalog-schema";
import type { BundleState } from "./bundle-reducer";
import { findLineProduct } from "./selectors";

/** Versioned localStorage key for the saved bundle (D-09). */
export const STORAGE_KEY = "bundle-builder:v1";

/** The part of `Storage` this module uses; injectable for tests. */
export type StorageLike = Pick<Storage, "getItem" | "setItem">;

const savedBundleSchema = bundleSnapshotSchema.extend({
  version: z.literal(1),
  savedAt: z.string(),
});

type SavedBundle = z.infer<typeof savedBundleSchema>;

/**
 * Explicit storage, or `globalThis.localStorage`. Call inside `try`: reading
 * `localStorage` throws a `SecurityError` when storage is blocked.
 */
function resolveStorage(storage?: StorageLike): StorageLike | undefined {
  return storage ?? globalThis.localStorage;
}

/**
 * Saves the bundle on an explicit click only (D-09): lines with qty > 0 and
 * non-null active variants (D-20). Returns `false` instead of throwing when
 * storage is unavailable or the write fails.
 */
export function saveBundle(
  state: BundleState,
  options: { storage?: StorageLike; now?: () => Date } = {},
): boolean {
  try {
    const storage = resolveStorage(options.storage);
    if (!storage) return false;

    const saved: SavedBundle = {
      version: 1,
      savedAt: (options.now ?? (() => new Date()))().toISOString(),
      quantities: Object.fromEntries(
        Object.entries(state.quantities).filter(([, quantity]) => quantity > 0),
      ),
      activeVariants: Object.fromEntries(
        Object.entries(state.activeVariants).filter(
          ([, variantId]) => variantId !== null,
        ),
      ),
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
}

/** Every line key splits at the first ":" into a known product and variant. */
function hasKnownLines(catalog: Catalog, snapshot: BundleSnapshot): boolean {
  return Object.keys(snapshot.quantities).every((key) => {
    const separator = key.indexOf(":");
    if (separator === -1) return false;
    return (
      findLineProduct(
        catalog,
        key.slice(0, separator),
        key.slice(separator + 1),
      ) !== undefined
    );
  });
}

/** Every key is a product with variants; every non-null value is one of them. */
function hasKnownActiveVariants(
  catalog: Catalog,
  snapshot: BundleSnapshot,
): boolean {
  return Object.entries(snapshot.activeVariants).every(
    ([productId, variantId]) => {
      const product = catalog.products.find(({ id }) => id === productId);
      if (!product?.variants) return false;
      return (
        variantId === null ||
        product.variants.some((variant) => variant.id === variantId)
      );
    },
  );
}

/**
 * Reads the saved bundle, or `null` (→ seed, D-09) when nothing is saved,
 * storage throws, the JSON or its shape is invalid, or any id is unknown.
 * Over-cap, missing and locked values pass through: `normalizeSnapshot`
 * fixes them (D-20, D-21). Never throws.
 */
export function readSavedBundle(
  catalog: Catalog,
  options: { storage?: StorageLike } = {},
): BundleSnapshot | null {
  try {
    const storage = resolveStorage(options.storage);
    if (!storage) return null;

    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return null;

    const parsed = savedBundleSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;

    const snapshot: BundleSnapshot = {
      quantities: parsed.data.quantities,
      activeVariants: parsed.data.activeVariants,
    };
    if (
      !hasKnownLines(catalog, snapshot) ||
      !hasKnownActiveVariants(catalog, snapshot)
    ) {
      return null;
    }
    return snapshot;
  } catch {
    return null;
  }
}
