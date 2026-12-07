import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import catalogJson from "../../data/catalog.json";
import { catalogSchema } from "../../shared/catalog-schema";
import { createInitialState } from "../domain/bundle-reducer";
import { STORAGE_KEY } from "../domain/persistence";
import {
  BundleProvider,
  CatalogProvider,
  useBundleDispatch,
  useBundleState,
  useCatalog,
} from "./index";

const catalog = catalogSchema.parse(catalogJson);

function wrapper({ children }: { children: ReactNode }) {
  return (
    <CatalogProvider catalog={catalog}>
      <BundleProvider>{children}</BundleProvider>
    </CatalogProvider>
  );
}

describe("state providers", () => {
  it("D-22: useCatalog returns the catalog", () => {
    const { result } = renderHook(() => useCatalog(), { wrapper });

    expect(result.current).toBe(catalog);
  });

  it("D-12: useBundleState starts from createInitialState(catalog)", () => {
    const { result } = renderHook(() => useBundleState(), { wrapper });

    expect(result.current).toEqual(createInitialState(catalog));
  });

  it("FR-009: the first render is the saved system (no seed flash)", () => {
    const quantities = {
      "wyze-cam-v4:white": 1,
      "wyze-cam-v4:black": 2,
      "wyze-sense-hub:default": 1,
    };
    const activeVariants = { "wyze-cam-v4": "black" };
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: "2026-12-07T10:00:00.000Z",
        quantities,
        activeVariants,
      }),
    );

    const { result } = renderHook(() => useBundleState(), { wrapper });

    expect(result.current).toEqual(
      createInitialState(catalog, { quantities, activeVariants }),
    );
    expect(result.current.quantities["wyze-cam-pan-v3:white"]).toBeUndefined();
  });

  it("D-09: invalid saved data starts from the seed", () => {
    localStorage.setItem(STORAGE_KEY, "{broken");

    const { result } = renderHook(() => useBundleState(), { wrapper });

    expect(result.current).toEqual(createInitialState(catalog));
  });

  it("D-12: a dispatched action updates the state", () => {
    const { result } = renderHook(
      () => ({ state: useBundleState(), dispatch: useBundleDispatch() }),
      { wrapper },
    );

    act(() =>
      result.current.dispatch({
        type: "changeQuantity",
        productId: "wyze-cam-v4",
        variantId: "black",
        delta: 1,
      }),
    );

    expect(result.current.state.quantities["wyze-cam-v4:black"]).toBe(1);
    expect(result.current.state.quantities["wyze-cam-v4:white"]).toBe(1);
  });

  describe("outside the providers", () => {
    beforeEach(() => {
      vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("D-22: useCatalog throws an error naming <CatalogProvider>", () => {
      expect(() => renderHook(() => useCatalog())).toThrow(
        "useCatalog must be used inside <CatalogProvider>",
      );
    });

    it("D-12: useBundleState throws an error naming <BundleProvider>", () => {
      expect(() => renderHook(() => useBundleState())).toThrow(
        "useBundleState must be used inside <BundleProvider>",
      );
    });

    it("D-12: useBundleDispatch throws an error naming <BundleProvider>", () => {
      expect(() => renderHook(() => useBundleDispatch())).toThrow(
        "useBundleDispatch must be used inside <BundleProvider>",
      );
    });
  });
});
