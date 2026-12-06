import { useMemo, useReducer, type ReactNode } from "react";
import {
  createBundleReducer,
  createInitialState,
} from "../domain/bundle-reducer";
import { BundleDispatchContext, BundleStateContext } from "./bundle-context";
import { useCatalog } from "./use-catalog";

type BundleProviderProps = {
  children: ReactNode;
};

/** Holds the bundle state for the catalog from `<CatalogProvider>` (D-12). */
export function BundleProvider({ children }: BundleProviderProps) {
  const catalog = useCatalog();
  const reducer = useMemo(() => createBundleReducer(catalog), [catalog]);
  const [state, dispatch] = useReducer(reducer, catalog, createInitialState);

  return (
    <BundleDispatchContext value={dispatch}>
      <BundleStateContext value={state}>{children}</BundleStateContext>
    </BundleDispatchContext>
  );
}
