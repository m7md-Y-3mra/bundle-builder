import { useContext } from "react";
import type { BundleState } from "../domain/bundle-reducer";
import { BundleStateContext } from "./bundle-context";

/** The current bundle state (D-12). Throws outside `<BundleProvider>`. */
export function useBundleState(): BundleState {
  const state = useContext(BundleStateContext);
  if (state === null) {
    throw new Error("useBundleState must be used inside <BundleProvider>");
  }
  return state;
}
