import { describe, expect, it } from "vitest";
import catalogJson from "../../data/catalog.json";
import { catalogSchema } from "../../shared/catalog-schema";
import { createInitialState, normalizeSnapshot } from "./bundle-reducer";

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
