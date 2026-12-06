import { createContext, type Dispatch } from "react";
import type { Catalog } from "../../shared/catalog-schema";
import type { BundleAction, BundleState } from "../domain/bundle-reducer";

/** Validated catalog; never changes after load (D-22). */
export const CatalogContext = createContext<Catalog | null>(null);

/** Current bundle state; changes on every action (D-12). */
export const BundleStateContext = createContext<BundleState | null>(null);

/** Stable dispatch, split from state so writers don't re-render (D-12). */
export const BundleDispatchContext =
  createContext<Dispatch<BundleAction> | null>(null);
