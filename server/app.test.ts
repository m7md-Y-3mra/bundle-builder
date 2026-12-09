// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogSchema } from "../shared/catalog-schema.js";
import rawCatalog from "../data/catalog.json" with { type: "json" };
import { app, createApp } from "./app.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("catalog API", () => {
  it("D-13: GET /api/catalog returns the schema-checked catalog", async () => {
    const res = await app.request("/api/catalog");

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    const body: unknown = await res.json();
    const expected = catalogSchema.parse(rawCatalog);
    expect(body).toEqual(expected);
    expect(body).toHaveProperty("products.length", 9);
  });

  it("FR-001a: the catalog response is not cached", async () => {
    const res = await app.request("/api/catalog");

    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("FR-002: an invalid catalog returns 500 and never the data", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await createApp(() => ({ steps: [] })).request("/api/catalog");

    expect(res.status).toBe(500);
    const body: unknown = await res.json();
    expect(body).toEqual({ error: "Catalog data is invalid" });
    expect(body).not.toHaveProperty("products");
    expect(errorSpy).toHaveBeenCalled();
  });

  it("FR-002: the catalog is checked on every request", async () => {
    const loadCatalog = vi.fn(() => rawCatalog);
    const testApp = createApp(loadCatalog);

    await testApp.request("/api/catalog");
    await testApp.request("/api/catalog");

    expect(loadCatalog).toHaveBeenCalledTimes(2);
  });

  it("FR-003: an unknown /api path returns 404 JSON", async () => {
    const res = await app.request("/api/nothing");

    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("application/json");
    const body: unknown = await res.json();
    expect(body).toEqual({ error: "Not found" });
  });

  it("FR-003: POST /api/catalog returns 404 and changes nothing", async () => {
    const res = await app.request("/api/catalog", {
      method: "POST",
      body: "{}",
    });

    expect(res.status).toBe(404);
    const body: unknown = await res.json();
    expect(body).toEqual({ error: "Not found" });

    const after = await app.request("/api/catalog");
    const afterBody: unknown = await after.json();
    expect(afterBody).toEqual(catalogSchema.parse(rawCatalog));
  });

  it("FR-010: an unexpected error returns 500 JSON", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await createApp(() => {
      throw new Error("boom");
    }).request("/api/catalog");

    expect(res.status).toBe(500);
    const body: unknown = await res.json();
    expect(body).toEqual({ error: "Internal server error" });
  });
});
