import { useContext, type Dispatch } from "react";
import type { BundleAction } from "../domain/bundle-reducer";
import { BundleDispatchContext } from "./bundle-context";

/** Dispatch for bundle actions (D-12). Throws outside `<BundleProvider>`. */
export function useBundleDispatch(): Dispatch<BundleAction> {
  const dispatch = useContext(BundleDispatchContext);
  if (dispatch === null) {
    throw new Error("useBundleDispatch must be used inside <BundleProvider>");
  }
  return dispatch;
}
