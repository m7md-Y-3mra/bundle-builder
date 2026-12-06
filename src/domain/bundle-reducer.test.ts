import { describe, expect, it } from "vitest";
import catalogJson from "../../data/catalog.json";
import { catalogSchema } from "../../shared/catalog-schema";
import {
  createBundleReducer,
  createInitialState,
  normalizeSnapshot,
  type BundleAction,
  type BundleState,
} from "./bundle-reducer";
import {
  getCardQuantity,
  getCardVariantId,
  getLineQuantity,
  isProductSelected,
} from "./selectors";

const catalog = catalogSchema.parse(catalogJson);

const SEED_QUANTITIES = {
  "wyze-cam-v4:white": 1,
  "wyze-cam-pan-v3:white": 2,
  "cam-unlimited:default": 1,
  "wyze-sense-motion-sensor:default": 2,
  "wyze-sense-hub:default": 1,
  "wyze-microsd-256gb:default": 2,
};

const SEED_ACTIVE_VARIANTS = {
  "wyze-cam-v4": "white",
  "wyze-cam-pan-v3": "white",
  "wyze-cam-floodlight-v2": null,
  "wyze-battery-cam-pro": null,
};

/** Every product with variants, none active. */
const NO_ACTIVE_VARIANTS = {
  "wyze-cam-v4": null,
  "wyze-cam-pan-v3": null,
  "wyze-cam-floodlight-v2": null,
  "wyze-battery-cam-pro": null,
};

/** The locked hub line that every normalized state carries. */
const HUB = { "wyze-sense-hub:default": 1 };

describe("normalizeSnapshot / createInitialState", () => {
  it("D-19: the seed gives the 6 seed lines and White active only on Cam v4 and Pan v3", () => {
    const state = createInitialState(catalog);
    expect(state.quantities).toStrictEqual(SEED_QUANTITIES);
    expect(state.activeVariants).toStrictEqual(SEED_ACTIVE_VARIANTS);
  });

  it("has no active-variant entry for products without variants", () => {
    const { activeVariants } = createInitialState(catalog);
    expect(Object.keys(activeVariants).sort()).toEqual(
      Object.keys(SEED_ACTIVE_VARIANTS).sort(),
    );
  });

  it("null saved data gives the seed state", () => {
    expect(createInitialState(catalog, null)).toStrictEqual(
      createInitialState(catalog),
    );
  });

  it("saved data replaces the seed", () => {
    const state = createInitialState(catalog, {
      quantities: { "wyze-cam-v4:black": 2 },
      activeVariants: { "wyze-cam-v4": "black" },
    });
    expect(state.quantities).toStrictEqual({ "wyze-cam-v4:black": 2, ...HUB });
    expect(state.activeVariants).toStrictEqual({
      ...NO_ACTIVE_VARIANTS,
      "wyze-cam-v4": "black",
    });
  });

  it("does not share objects with the catalog seed", () => {
    const state = createInitialState(catalog);
    expect(state.quantities).not.toBe(catalog.seed.quantities);
    expect(state.activeVariants).not.toBe(catalog.seed.activeVariants);
  });

  it("drops zero quantities", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: { "wyze-cam-v4:white": 0, "wyze-microsd-256gb:default": 0 },
      activeVariants: {},
    });
    expect(state.quantities).toStrictEqual(HUB);
  });

  it("D-21: clamps a quantity above the line cap to the cap", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: { "wyze-cam-v4:black": 15, "cam-unlimited:default": 2 },
      activeVariants: { "wyze-cam-v4": "black" },
    });
    expect(state.quantities).toStrictEqual({
      "wyze-cam-v4:black": 10,
      "cam-unlimited:default": 1,
      ...HUB,
    });
  });

  it("D-20: a locked product with another quantity gets its seed quantity", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: { "wyze-sense-hub:default": 5 },
      activeVariants: {},
    });
    expect(state.quantities).toStrictEqual({ "wyze-sense-hub:default": 1 });
  });

  it("D-20: a locked product missing from the snapshot gets its seed quantity", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: {},
      activeVariants: {},
    });
    expect(state.quantities).toStrictEqual({ "wyze-sense-hub:default": 1 });
  });

  it("D-20: a missing active variant is null when the product total is 0", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: {},
      activeVariants: {},
    });
    expect(state.activeVariants).toStrictEqual(NO_ACTIVE_VARIANTS);
  });

  it("D-20: a missing active variant becomes the first line with units", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: { "wyze-cam-floodlight-v2:black": 2 },
      activeVariants: {},
    });
    expect(state.activeVariants["wyze-cam-floodlight-v2"]).toBe("black");
  });

  it("D-20: a missing active variant becomes the first variant in catalog order with units", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: { "wyze-cam-v4:black": 1, "wyze-cam-v4:grey": 1 },
      activeVariants: {},
    });
    expect(state.activeVariants["wyze-cam-v4"]).toBe("grey");
  });

  it("D-20: a null active variant becomes the first line with units", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: { "wyze-cam-floodlight-v2:black": 2 },
      activeVariants: { "wyze-cam-floodlight-v2": null },
    });
    expect(state.activeVariants["wyze-cam-floodlight-v2"]).toBe("black");
  });

  it("an active variant that is not one of the product's variants is null when the product total is 0", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: {},
      activeVariants: { "wyze-cam-v4": "purple" },
    });
    expect(state.activeVariants["wyze-cam-v4"]).toBeNull();
  });

  it("an active variant that is not one of the product's variants becomes the first line with units", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: { "wyze-cam-v4:black": 2 },
      activeVariants: { "wyze-cam-v4": "purple" },
    });
    expect(state.activeVariants["wyze-cam-v4"]).toBe("black");
  });

  it("R11/R12: keeps a valid active variant whose own line is 0", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: { "wyze-cam-v4:black": 2 },
      activeVariants: { "wyze-cam-v4": "white" },
    });
    expect(state.quantities).toStrictEqual({ "wyze-cam-v4:black": 2, ...HUB });
    expect(state.activeVariants["wyze-cam-v4"]).toBe("white");
  });

  it("keeps a valid active variant when the product total is 0", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: {},
      activeVariants: { "wyze-cam-floodlight-v2": "black" },
    });
    expect(state.activeVariants["wyze-cam-floodlight-v2"]).toBe("black");
  });

  it("ignores line keys for unknown products and unknown variants", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: {
        "no-such-product:default": 3,
        "wyze-cam-v4:purple": 3,
        "wyze-cam-v4:default": 3,
        "wyze-microsd-256gb:black": 3,
        "wyze-microsd-256gb:default": 1,
      },
      activeVariants: {},
    });
    expect(state.quantities).toStrictEqual({
      "wyze-microsd-256gb:default": 1,
      ...HUB,
    });
    expect(state.activeVariants).toStrictEqual(NO_ACTIVE_VARIANTS);
  });

  it("ignores active variants for unknown products and products without variants", () => {
    const state = normalizeSnapshot(catalog, {
      quantities: {},
      activeVariants: {
        "no-such-product": "white",
        "wyze-duo-cam-doorbell": "white",
      },
    });
    expect(state.activeVariants).toStrictEqual(NO_ACTIVE_VARIANTS);
  });
});

describe("reducer — variants", () => {
  const reduce = createBundleReducer(catalog);
  const seedState = createInitialState(catalog);

  function plus(productId: string, variantId: string): BundleAction {
    return { type: "changeQuantity", productId, variantId, delta: 1 };
  }

  function minus(productId: string, variantId: string): BundleAction {
    return { type: "changeQuantity", productId, variantId, delta: -1 };
  }

  function select(productId: string, variantId: string): BundleAction {
    return { type: "selectVariant", productId, variantId };
  }

  function run(state: BundleState, ...actions: BundleAction[]): BundleState {
    return actions.reduce(reduce, state);
  }

  it("R10: each variant of a product has its own quantity", () => {
    const state = run(
      seedState,
      plus("wyze-cam-v4", "black"),
      plus("wyze-cam-v4", "black"),
      plus("wyze-cam-v4", "grey"),
    );
    expect(getLineQuantity(state, "wyze-cam-v4", "white")).toBe(1);
    expect(getLineQuantity(state, "wyze-cam-v4", "grey")).toBe(1);
    expect(getLineQuantity(state, "wyze-cam-v4", "black")).toBe(2);
  });

  it("R11/R12: 2 Black, switch to White → White 0, Black 2", () => {
    const productId = "wyze-cam-floodlight-v2";
    const state = run(
      seedState,
      select(productId, "black"),
      plus(productId, "black"),
      plus(productId, "black"),
      select(productId, "white"),
    );
    expect(state.activeVariants[productId]).toBe("white");
    expect(getCardQuantity(catalog, state, productId)).toBe(0);
    expect(getLineQuantity(state, productId, "black")).toBe(2);
    expect(isProductSelected(catalog, state, productId)).toBe(true);
  });

  it("R11: switching the active variant never changes a quantity", () => {
    const before = run(seedState, plus("wyze-cam-v4", "black"));
    const after = run(
      before,
      select("wyze-cam-v4", "black"),
      select("wyze-cam-v4", "grey"),
      select("wyze-cam-floodlight-v2", "black"),
    );
    expect(after.activeVariants["wyze-cam-v4"]).toBe("grey");
    expect(after.quantities).toStrictEqual(before.quantities);
    expect(after.quantities).toBe(before.quantities);
  });

  it("R11: + with no active chip selects the first variant and adds 1", () => {
    const productId = "wyze-cam-floodlight-v2";
    expect(seedState.activeVariants[productId]).toBeNull();

    const state = reduce(
      seedState,
      plus(productId, getCardVariantId(catalog, seedState, productId)),
    );

    expect(state.activeVariants).toStrictEqual({
      ...seedState.activeVariants,
      [productId]: "white",
    });
    expect(state.quantities).toStrictEqual({
      ...seedState.quantities,
      "wyze-cam-floodlight-v2:white": 1,
    });
  });

  it("R19: changing a line by product + variant changes only that line, whatever is active", () => {
    const start = run(
      seedState,
      plus("wyze-cam-v4", "black"),
      plus("wyze-cam-v4", "black"),
    );
    expect(start.activeVariants["wyze-cam-v4"]).toBe("white");

    const state = reduce(start, plus("wyze-cam-v4", "black"));

    expect(getLineQuantity(state, "wyze-cam-v4", "black")).toBe(3);
    expect(getLineQuantity(state, "wyze-cam-v4", "white")).toBe(1);
    expect(state.activeVariants["wyze-cam-v4"]).toBe("white");
    expect(state.quantities).toStrictEqual({
      ...start.quantities,
      "wyze-cam-v4:black": 3,
    });
  });

  it("+ on a product that already has an active variant keeps it", () => {
    const state = reduce(seedState, plus("wyze-cam-pan-v3", "black"));
    expect(state.activeVariants).toBe(seedState.activeVariants);
  });

  it("+ and − change the default line of a product without variants", () => {
    const up = reduce(seedState, plus("wyze-microsd-256gb", "default"));
    expect(getLineQuantity(up, "wyze-microsd-256gb", "default")).toBe(3);
    const down = reduce(up, minus("wyze-microsd-256gb", "default"));
    expect(getLineQuantity(down, "wyze-microsd-256gb", "default")).toBe(2);
    expect(down.activeVariants).toStrictEqual(seedState.activeVariants);
  });

  it("− to 0 removes the line key", () => {
    const state = reduce(seedState, minus("wyze-cam-v4", "white"));
    const expected: Record<string, number> = { ...seedState.quantities };
    delete expected["wyze-cam-v4:white"];
    expect(state.quantities).not.toHaveProperty(["wyze-cam-v4:white"]);
    expect(state.quantities).toStrictEqual(expected);
  });

  it("− to 0 keeps the active variant", () => {
    const state = reduce(seedState, minus("wyze-cam-v4", "white"));
    expect(state.activeVariants["wyze-cam-v4"]).toBe("white");
  });

  it("− on a line at 0 returns the same state object", () => {
    expect(reduce(seedState, minus("wyze-cam-v4", "black"))).toBe(seedState);
    expect(reduce(seedState, minus("wyze-duo-cam-doorbell", "default"))).toBe(
      seedState,
    );
  });

  it("unknown product returns the same state object", () => {
    expect(reduce(seedState, plus("no-such-product", "default"))).toBe(
      seedState,
    );
    expect(reduce(seedState, minus("no-such-product", "default"))).toBe(
      seedState,
    );
    expect(reduce(seedState, select("no-such-product", "white"))).toBe(
      seedState,
    );
  });

  it("unknown variant returns the same state object", () => {
    expect(reduce(seedState, plus("wyze-cam-v4", "purple"))).toBe(seedState);
    expect(reduce(seedState, plus("wyze-cam-v4", "default"))).toBe(seedState);
    expect(reduce(seedState, plus("wyze-microsd-256gb", "white"))).toBe(
      seedState,
    );
    expect(reduce(seedState, select("wyze-cam-v4", "purple"))).toBe(seedState);
    expect(reduce(seedState, select("wyze-cam-v4", "default"))).toBe(seedState);
  });

  it("selectVariant on a product without variants returns the same state object", () => {
    expect(reduce(seedState, select("wyze-microsd-256gb", "default"))).toBe(
      seedState,
    );
    expect(reduce(seedState, select("wyze-duo-cam-doorbell", "white"))).toBe(
      seedState,
    );
  });

  it("selectVariant on the already active variant returns the same state object", () => {
    expect(reduce(seedState, select("wyze-cam-v4", "white"))).toBe(seedState);
  });

  it("never mutates the input state", () => {
    const snapshot = structuredClone(seedState);
    reduce(seedState, plus("wyze-cam-v4", "black"));
    reduce(seedState, minus("wyze-cam-v4", "white"));
    reduce(seedState, plus("wyze-cam-floodlight-v2", "white"));
    reduce(seedState, select("wyze-cam-pan-v3", "black"));
    expect(seedState).toStrictEqual(snapshot);
  });
});

describe("reducer — rules", () => {
  const reduce = createBundleReducer(catalog);
  const seedState = createInitialState(catalog);

  function plus(productId: string, variantId: string): BundleAction {
    return { type: "changeQuantity", productId, variantId, delta: 1 };
  }

  function minus(productId: string, variantId: string): BundleAction {
    return { type: "changeQuantity", productId, variantId, delta: -1 };
  }

  /** Applies `action` `times` times in a row. */
  function repeat(
    reducer: (state: BundleState, action: BundleAction) => BundleState,
    state: BundleState,
    action: BundleAction,
    times: number,
  ): BundleState {
    let next = state;
    for (let i = 0; i < times; i += 1) next = reducer(next, action);
    return next;
  }

  it("D-03: Sense Hub stays 1 on + and −", () => {
    expect(getLineQuantity(seedState, "wyze-sense-hub", "default")).toBe(1);
    expect(reduce(seedState, plus("wyze-sense-hub", "default"))).toBe(
      seedState,
    );
    expect(reduce(seedState, minus("wyze-sense-hub", "default"))).toBe(
      seedState,
    );
  });

  it("D-03: plan cannot exceed 1", () => {
    expect(getLineQuantity(seedState, "cam-unlimited", "default")).toBe(1);
    expect(reduce(seedState, plus("cam-unlimited", "default"))).toBe(seedState);

    const removed = reduce(seedState, minus("cam-unlimited", "default"));
    expect(getLineQuantity(removed, "cam-unlimited", "default")).toBe(0);

    const readded = reduce(removed, plus("cam-unlimited", "default"));
    expect(getLineQuantity(readded, "cam-unlimited", "default")).toBe(1);
  });

  it("FR-011: a line at 0 stays 0 on −", () => {
    const empty = reduce(seedState, minus("wyze-cam-v4", "white"));
    expect(getLineQuantity(empty, "wyze-cam-v4", "white")).toBe(0);
    expect(reduce(empty, minus("wyze-cam-v4", "white"))).toBe(empty);
  });

  it("D-21: a line stops at the cap of 10", () => {
    const full = repeat(reduce, seedState, plus("wyze-cam-v4", "black"), 10);
    expect(getLineQuantity(full, "wyze-cam-v4", "black")).toBe(10);
    expect(reduce(full, plus("wyze-cam-v4", "black"))).toBe(full);
  });

  it("D-03: a hub without locked in the data can change", () => {
    const products = catalog.products.map((product) => {
      if (product.id !== "wyze-sense-hub") return product;
      const unlocked = { ...product };
      delete unlocked.locked;
      return unlocked;
    });
    const unlockedCatalog = { ...catalog, products };
    const reduceUnlocked = createBundleReducer(unlockedCatalog);
    const start = createInitialState(unlockedCatalog);

    const up = reduceUnlocked(start, plus("wyze-sense-hub", "default"));
    expect(getLineQuantity(up, "wyze-sense-hub", "default")).toBe(2);
    const down = reduceUnlocked(start, minus("wyze-sense-hub", "default"));
    expect(getLineQuantity(down, "wyze-sense-hub", "default")).toBe(0);
  });

  it("D-21: the line cap comes from settings.maxQuantityPerLine", () => {
    const cappedCatalog = {
      ...catalog,
      settings: { ...catalog.settings, maxQuantityPerLine: 3 },
    };
    const reduceCapped = createBundleReducer(cappedCatalog);
    const start = createInitialState(cappedCatalog);
    expect(getLineQuantity(start, "wyze-cam-v4", "black")).toBe(0);

    const full = repeat(reduceCapped, start, plus("wyze-cam-v4", "black"), 3);
    expect(getLineQuantity(full, "wyze-cam-v4", "black")).toBe(3);
    expect(reduceCapped(full, plus("wyze-cam-v4", "black"))).toBe(full);
  });
});
