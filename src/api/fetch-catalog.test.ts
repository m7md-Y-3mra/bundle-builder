import { describe, expect, it } from "vitest";
import rawJson from "../../data/catalog.json";
import { catalogSchema } from "../../shared/catalog-schema";
import { fetchCatalog } from "./fetch-catalog";

describe("fetchCatalog", () => {
  it("D-13: resolves to the validated local catalog", async () => {
    const catalog = await fetchCatalog();

    expect(catalog.products).toHaveLength(9);
    expect(catalog).toEqual(catalogSchema.parse(rawJson));
  });
});
