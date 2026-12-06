import { describe, expect, it } from "vitest";
import catalogJson from "../../data/catalog.json";
import { catalogSchema } from "../../shared/catalog-schema";
import { createInitialState, type BundleState } from "./bundle-reducer";
import {
  findLineProduct,
  canDecrease,
  canIncrease,
  getCardQuantity,
  getCardVariantId,
  getLineCap,
  getLineQuantity,
  getProductTotalQuantity,
  getReviewGroups,
  getStepSelectedCount,
  getTotals,
  isProductSelected,
} from "./selectors";

const catalog = catalogSchema.parse(catalogJson);
const seedState = createInitialState(catalog);

function productById(productId: string) {
  const product = catalog.products.find(
    (candidate) => candidate.id === productId,
  );
  if (!product) throw new Error(`Unknown product ${productId}`);
  return product;
}

describe("getLineCap", () => {
  it("D-21: is settings.maxQuantityPerLine for a product without maxQuantity", () => {
    expect(getLineCap(catalog, "wyze-cam-v4")).toBe(10);
  });

  it("D-03: is lowered by the product's maxQuantity", () => {
    expect(getLineCap(catalog, "cam-unlimited")).toBe(1);
  });

  it("follows the settings in the data", () => {
    const capped = {
      ...catalog,
      settings: { ...catalog.settings, maxQuantityPerLine: 3 },
    };
    expect(getLineCap(capped, "wyze-cam-v4")).toBe(3);
  });

  it("is 0 for an unknown product", () => {
    expect(getLineCap(catalog, "no-such-product")).toBe(0);
  });
});

describe("getLineQuantity", () => {
  it("reads a seeded line", () => {
    expect(getLineQuantity(seedState, "wyze-cam-pan-v3", "white")).toBe(2);
    expect(
      getLineQuantity(seedState, "wyze-sense-motion-sensor", "default"),
    ).toBe(2);
  });

  it("is 0 for a line that is not in the state", () => {
    expect(getLineQuantity(seedState, "wyze-cam-v4", "black")).toBe(0);
    expect(getLineQuantity(seedState, "no-such-product", "default")).toBe(0);
  });
});

describe("getProductTotalQuantity", () => {
  it("sums every variant line of the product", () => {
    const state: BundleState = {
      quantities: { "wyze-cam-v4:white": 1, "wyze-cam-v4:black": 2 },
      activeVariants: { ...seedState.activeVariants },
    };
    expect(getProductTotalQuantity(catalog, state, "wyze-cam-v4")).toBe(3);
  });

  it("reads the default line of a product without variants", () => {
    expect(
      getProductTotalQuantity(catalog, seedState, "wyze-microsd-256gb"),
    ).toBe(2);
  });

  it("is 0 for a product with no units or an unknown product", () => {
    expect(
      getProductTotalQuantity(catalog, seedState, "wyze-cam-floodlight-v2"),
    ).toBe(0);
    expect(getProductTotalQuantity(catalog, seedState, "no-such-product")).toBe(
      0,
    );
  });
});

describe("seed state (SC-001)", () => {
  it("R3: seed gives Cameras 2 selected, Plan 1, Sensors 2, Accessories 1", () => {
    expect(getStepSelectedCount(catalog, seedState, "cameras")).toBe(2);
    expect(getStepSelectedCount(catalog, seedState, "plan")).toBe(1);
    expect(getStepSelectedCount(catalog, seedState, "sensors")).toBe(2);
    expect(getStepSelectedCount(catalog, seedState, "extra-protection")).toBe(
      1,
    );
  });

  it("D-05: seed selects Cam v4, Pan v3, plan, Motion Sensor, Hub, MicroSD and not Floodlight, Doorbell, Battery Cam Pro", () => {
    for (const productId of [
      "wyze-cam-v4",
      "wyze-cam-pan-v3",
      "cam-unlimited",
      "wyze-sense-motion-sensor",
      "wyze-sense-hub",
      "wyze-microsd-256gb",
    ]) {
      expect(isProductSelected(catalog, seedState, productId), productId).toBe(
        true,
      );
    }
    for (const productId of [
      "wyze-cam-floodlight-v2",
      "wyze-duo-cam-doorbell",
      "wyze-battery-cam-pro",
    ]) {
      expect(isProductSelected(catalog, seedState, productId), productId).toBe(
        false,
      );
    }
  });

  it("R24: seed review lines are 6 lines in groups Cameras, Sensors, Accessories, Plan with no (Color) in any name", () => {
    const groups = getReviewGroups(catalog, seedState);

    expect(groups.map((group) => [group.id, group.title])).toEqual([
      ["cameras", "Cameras"],
      ["sensors", "Sensors"],
      ["accessories", "Accessories"],
      ["plan", "Plan"],
    ]);

    const expected = [
      ["cameras", "wyze-cam-v4", "white", 1, 2798, 3598, "once", false],
      ["cameras", "wyze-cam-pan-v3", "white", 2, 6996, 7996, "once", false],
      [
        "sensors",
        "wyze-sense-motion-sensor",
        "default",
        2,
        5998,
        5998,
        "once",
        false,
      ],
      ["sensors", "wyze-sense-hub", "default", 1, 0, 2992, "once", true],
      [
        "accessories",
        "wyze-microsd-256gb",
        "default",
        2,
        4196,
        4196,
        "once",
        false,
      ],
      ["plan", "cam-unlimited", "default", 1, 999, 1299, "monthly", false],
    ] as const;

    const actual = groups.flatMap((group) =>
      group.lines.map((line) => ({ groupId: group.id, line })),
    );
    expect(actual).toHaveLength(6);

    expected.forEach(
      (
        [
          groupId,
          productId,
          variantId,
          quantity,
          priceCents,
          compareAtCents,
          billing,
          locked,
        ],
        index,
      ) => {
        const { groupId: actualGroupId, line } = actual[index];
        const product = productById(productId);
        expect(actualGroupId).toBe(groupId);
        expect(line).toEqual({
          key: `${productId}:${variantId}`,
          productId,
          variantId,
          name: product.title,
          image: product.image,
          quantity,
          priceCents,
          compareAtCents,
          billing,
          locked,
        });
      },
    );
  });

  it("R18: seed totals are 20987 total, 26079 pre-discount, 5092 savings, 1666 financing", () => {
    expect(getTotals(catalog, seedState)).toEqual({
      totalCents: 20987,
      preDiscountCents: 26079,
      savingsCents: 5092,
      financingMonthlyCents: 1666,
    });
  });
});

describe("getTotals", () => {
  it("R18: plan at 0 drops total and pre-discount but not financing", () => {
    const quantities = { ...catalog.seed.quantities };
    delete quantities["cam-unlimited:default"];
    const state = createInitialState(catalog, {
      ...catalog.seed,
      quantities,
    });

    expect(getTotals(catalog, state)).toEqual({
      totalCents: 20987 - 999,
      preDiscountCents: 26079 - 1299,
      savingsCents: 26079 - 1299 - (20987 - 999),
      financingMonthlyCents: 1666,
    });
  });

  it("D-16: shipping price is added to the total and excluded from pre-discount", () => {
    const paidShipping = {
      ...catalog,
      settings: {
        ...catalog.settings,
        shipping: { ...catalog.settings.shipping, price: 599 },
      },
    };

    expect(getTotals(paidShipping, seedState)).toEqual({
      totalCents: 20987 + 599,
      preDiscountCents: 26079,
      savingsCents: 26079 - (20987 + 599),
      financingMonthlyCents: 1666,
    });
  });

  it("is only shipping when no line has units", () => {
    const empty: BundleState = { quantities: {}, activeVariants: {} };
    expect(getTotals(catalog, empty)).toEqual({
      totalCents: 0,
      preDiscountCents: 0,
      savingsCents: 0,
      financingMonthlyCents: 0,
    });
  });
});

describe("getReviewGroups", () => {
  it("omits empty groups", () => {
    const state: BundleState = {
      quantities: { "wyze-cam-v4:white": 1 },
      activeVariants: {
        ...seedState.activeVariants,
        "wyze-cam-pan-v3": null,
      },
    };

    const groups = getReviewGroups(catalog, state);
    expect(groups.map((group) => group.id)).toEqual(["cameras"]);
    expect(groups[0].lines.map((line) => line.key)).toEqual([
      "wyze-cam-v4:white",
    ]);
  });

  it("uses the variant image when the variant has one", () => {
    const variantImage = { src: "/assets/black.png", alt: "Black camera" };
    const withVariantImage = {
      ...catalog,
      products: catalog.products.map((product) =>
        product.id === "wyze-cam-v4" && product.variants
          ? {
              ...product,
              variants: product.variants.map((variant) =>
                variant.id === "black"
                  ? { ...variant, image: variantImage }
                  : variant,
              ),
            }
          : product,
      ),
    };
    const state: BundleState = {
      quantities: { "wyze-cam-v4:black": 1 },
      activeVariants: { ...seedState.activeVariants, "wyze-cam-v4": "black" },
    };

    const [group] = getReviewGroups(withVariantImage, state);
    expect(group.lines[0].image).toEqual(variantImage);
  });
});

describe("getCardVariantId", () => {
  it("is the active variant", () => {
    const state: BundleState = {
      quantities: {},
      activeVariants: { ...seedState.activeVariants, "wyze-cam-v4": "black" },
    };
    expect(getCardVariantId(catalog, state, "wyze-cam-v4")).toBe("black");
    expect(getCardVariantId(catalog, seedState, "wyze-cam-pan-v3")).toBe(
      "white",
    );
  });

  it("D-19: is the first variant when the active variant is null", () => {
    expect(getCardVariantId(catalog, seedState, "wyze-cam-floodlight-v2")).toBe(
      "white",
    );
  });

  it("is the default line for a product without variants", () => {
    expect(getCardVariantId(catalog, seedState, "wyze-microsd-256gb")).toBe(
      "default",
    );
  });
});

describe("getCardQuantity", () => {
  it("R11: is 0 when the active variant is null", () => {
    const state: BundleState = {
      quantities: { "wyze-cam-floodlight-v2:white": 2 },
      activeVariants: {
        ...seedState.activeVariants,
        "wyze-cam-floodlight-v2": null,
      },
    };
    expect(getCardQuantity(catalog, state, "wyze-cam-floodlight-v2")).toBe(0);
  });

  it("R11: is the active variant's line quantity", () => {
    const state: BundleState = {
      quantities: { "wyze-cam-v4:white": 1, "wyze-cam-v4:black": 2 },
      activeVariants: { ...seedState.activeVariants, "wyze-cam-v4": "black" },
    };
    expect(getCardQuantity(catalog, state, "wyze-cam-v4")).toBe(2);
  });

  it("is the default line quantity for a product without variants", () => {
    expect(getCardQuantity(catalog, seedState, "wyze-microsd-256gb")).toBe(2);
    expect(getCardQuantity(catalog, seedState, "wyze-duo-cam-doorbell")).toBe(
      0,
    );
  });

  it("is 0 for an unknown product", () => {
    expect(getCardQuantity(catalog, seedState, "no-such-product")).toBe(0);
  });
});

describe("variants in counts and review lines", () => {
  const twoCamV4Lines: BundleState = {
    quantities: { "wyze-cam-v4:white": 1, "wyze-cam-v4:black": 2 },
    activeVariants: { ...seedState.activeVariants, "wyze-cam-v4": "white" },
  };

  it("R3: two variants of one product count once", () => {
    expect(getStepSelectedCount(catalog, twoCamV4Lines, "cameras")).toBe(1);
  });

  it("R12: two variants of one product → two lines named with (Color)", () => {
    const [group] = getReviewGroups(catalog, twoCamV4Lines);
    expect(group.id).toBe("cameras");
    expect(
      group.lines.map((line) => [line.key, line.name, line.quantity]),
    ).toEqual([
      ["wyze-cam-v4:white", "Wyze Cam v4 (White)", 1],
      ["wyze-cam-v4:black", "Wyze Cam v4 (Black)", 2],
    ]);
  });

  it("D-08: one line keeps the plain name even when another chip is active", () => {
    const state: BundleState = {
      quantities: { "wyze-cam-v4:black": 2 },
      activeVariants: { ...seedState.activeVariants, "wyze-cam-v4": "white" },
    };
    const [group] = getReviewGroups(catalog, state);
    expect(group.lines.map((line) => [line.key, line.name])).toEqual([
      ["wyze-cam-v4:black", "Wyze Cam v4"],
    ]);
  });
});

describe("rules", () => {
  function withLine(key: string, quantity: number): BundleState {
    return {
      ...seedState,
      quantities: { ...seedState.quantities, [key]: quantity },
    };
  }

  it("+ is disabled at the line cap", () => {
    const atNine = withLine("wyze-cam-v4:black", 9);
    expect(canIncrease(catalog, atNine, "wyze-cam-v4", "black")).toBe(true);
    const atTen = withLine("wyze-cam-v4:black", 10);
    expect(canIncrease(catalog, atTen, "wyze-cam-v4", "black")).toBe(false);
    expect(canDecrease(catalog, atTen, "wyze-cam-v4", "black")).toBe(true);
  });

  it("D-03: + and − are disabled for the locked hub", () => {
    expect(canIncrease(catalog, seedState, "wyze-sense-hub", "default")).toBe(
      false,
    );
    expect(canDecrease(catalog, seedState, "wyze-sense-hub", "default")).toBe(
      false,
    );
  });

  it("FR-011: − is disabled at 0", () => {
    expect(canDecrease(catalog, seedState, "wyze-cam-v4", "black")).toBe(false);
    expect(canIncrease(catalog, seedState, "wyze-cam-v4", "black")).toBe(true);
  });

  it("D-03: + is disabled for the plan at 1, − is not", () => {
    expect(canIncrease(catalog, seedState, "cam-unlimited", "default")).toBe(
      false,
    );
    expect(canDecrease(catalog, seedState, "cam-unlimited", "default")).toBe(
      true,
    );
  });

  it("+ and − are enabled inside the range", () => {
    expect(canIncrease(catalog, seedState, "wyze-cam-pan-v3", "white")).toBe(
      true,
    );
    expect(canDecrease(catalog, seedState, "wyze-cam-pan-v3", "white")).toBe(
      true,
    );
  });

  it("follows the cap in the data", () => {
    const capped = {
      ...catalog,
      settings: { ...catalog.settings, maxQuantityPerLine: 3 },
    };
    const atThree = withLine("wyze-cam-v4:black", 3);
    expect(canIncrease(capped, atThree, "wyze-cam-v4", "black")).toBe(false);
    expect(canIncrease(catalog, atThree, "wyze-cam-v4", "black")).toBe(true);
  });

  it("is false for an unknown product or variant", () => {
    const lines: Array<[string, string]> = [
      ["no-such-product", "default"],
      ["wyze-cam-v4", "purple"],
      ["wyze-cam-v4", "default"],
      ["wyze-microsd-256gb", "white"],
    ];
    for (const [productId, variantId] of lines) {
      expect(canIncrease(catalog, seedState, productId, variantId)).toBe(false);
      expect(canDecrease(catalog, seedState, productId, variantId)).toBe(false);
    }
  });

  it("− is false for an unknown line even when its key holds units", () => {
    const state = withLine("wyze-cam-v4:purple", 2);
    expect(canDecrease(catalog, state, "wyze-cam-v4", "purple")).toBe(false);
  });
});

describe("findLineProduct", () => {
  it("returns the product for one of its variant lines", () => {
    expect(findLineProduct(catalog, "wyze-cam-v4", "black")?.id).toBe(
      "wyze-cam-v4",
    );
  });

  it("returns the product for the default line of a product without variants", () => {
    expect(findLineProduct(catalog, "wyze-sense-hub", "default")?.id).toBe(
      "wyze-sense-hub",
    );
  });

  it("returns undefined for an unknown product, an unknown variant or default on a product with variants", () => {
    expect(findLineProduct(catalog, "nope", "default")).toBeUndefined();
    expect(findLineProduct(catalog, "wyze-cam-v4", "purple")).toBeUndefined();
    expect(findLineProduct(catalog, "wyze-cam-v4", "default")).toBeUndefined();
  });
});
