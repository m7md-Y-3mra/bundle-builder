import { afterEach, describe, expect, it, vi } from "vitest";
import rawJson from "../../data/catalog.json";
import { catalogSchema } from "../../shared/catalog-schema";
import { fetchCatalog } from "./fetch-catalog";

function stubFetch(response: Response | Error) {
  const fetchMock = vi.fn(() =>
    response instanceof Error
      ? Promise.reject(response)
      : Promise.resolve(response),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("fetchCatalog", () => {
  it("D-13: resolves to the catalog from /api/catalog, validated", async () => {
    const fetchMock = stubFetch(Response.json(rawJson));

    const catalog = await fetchCatalog();

    expect(catalog).toEqual(catalogSchema.parse(rawJson));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/catalog",
      expect.objectContaining({
        headers: expect.objectContaining({
          Accept: "application/json",
        }) as unknown,
      }),
    );
  });

  it("FR-005: rejects on an error status", async () => {
    stubFetch(
      Response.json({ error: "Catalog data is invalid" }, { status: 500 }),
    );

    await expect(fetchCatalog()).rejects.toThrow();
  });

  it("FR-005: rejects on a network failure", async () => {
    stubFetch(new TypeError("Failed to fetch"));

    await expect(fetchCatalog()).rejects.toThrow("Failed to fetch");
  });

  it("FR-005: rejects on a non-JSON body", async () => {
    stubFetch(
      new Response("<!doctype html>", {
        status: 200,
        headers: { "Content-Type": "text/html" },
      }),
    );

    await expect(fetchCatalog()).rejects.toThrow();
  });

  it("FR-005: rejects data that fails the schema", async () => {
    stubFetch(Response.json({ steps: [] }));

    await expect(fetchCatalog()).rejects.toThrow();
  });
});
