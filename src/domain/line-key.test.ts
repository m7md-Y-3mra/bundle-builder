import { describe, expect, it } from "vitest";
import catalogJson from "../../data/catalog.json";
import { catalogSchema, type Product } from "../../shared/catalog-schema";
import { DEFAULT_VARIANT_ID, lineKey, productVariantIds } from "./line-key";

const catalog = catalogSchema.parse(catalogJson);

const productById = (id: string): Product => {
  const product = catalog.products.find((candidate) => candidate.id === id);
  if (!product) throw new Error(`no product ${id} in catalog`);
  return product;
};

describe("DEFAULT_VARIANT_ID", () => {
  it('is "default"', () => {
    expect(DEFAULT_VARIANT_ID).toBe("default");
  });
});

describe("lineKey", () => {
  it("joins product id and variant id with a colon", () => {
    expect(lineKey("p", "v")).toBe("p:v");
  });

  it("uses the default variant when the variant id is missing", () => {
    expect(lineKey("p")).toBe("p:default");
  });

  it("uses the default variant when the variant id is null", () => {
    expect(lineKey("p", null)).toBe("p:default");
  });
});

describe("productVariantIds", () => {
  it("returns variant ids in catalog order for a product with variants", () => {
    expect(productVariantIds(productById("wyze-cam-v4"))).toEqual([
      "white",
      "grey",
      "black",
    ]);
  });

  it('returns ["default"] for a product without variants', () => {
    expect(productVariantIds(productById("wyze-duo-cam-doorbell"))).toEqual([
      "default",
    ]);
  });
});
