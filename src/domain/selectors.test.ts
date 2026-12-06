import { describe, expect, it } from "vitest";
import catalogJson from "../../data/catalog.json";
import { catalogSchema } from "../../shared/catalog-schema";
import { getLineCap } from "./selectors";

const catalog = catalogSchema.parse(catalogJson);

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
