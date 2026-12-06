import { describe, expect, it } from "vitest";
import catalogJson from "../../data/catalog.json";
import { catalogSchema, type Catalog } from "../../shared/catalog-schema";
import {
  createBundleReducer,
  createInitialState,
  type BundleAction,
  type BundleState,
} from "./bundle-reducer";
import {
  readSavedBundle,
  saveBundle,
  STORAGE_KEY,
  type StorageLike,
} from "./persistence";
import { getLineQuantity } from "./selectors";

const catalog = catalogSchema.parse(catalogJson);

const FIXED_NOW = new Date("2026-12-06T10:00:00.000Z");
const now = () => FIXED_NOW;

type FakeStorage = StorageLike & { entries: Map<string, string> };

/** In-memory storage: a `Map` behind `getItem` / `setItem`. */
function createFakeStorage(): FakeStorage {
  const entries = new Map<string, string>();
  return {
    entries,
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => {
      entries.set(key, value);
    },
  };
}

/** A fake holding `value` (stringified unless it is already a string). */
function storageWith(value: unknown): FakeStorage {
  const storage = createFakeStorage();
  storage.setItem(
    STORAGE_KEY,
    typeof value === "string" ? value : JSON.stringify(value),
  );
  return storage;
}

/** A valid saved payload with the given fields replaced. */
function savedPayload(overrides: Record<string, unknown> = {}) {
  return {
    version: 1,
    savedAt: FIXED_NOW.toISOString(),
    quantities: { "wyze-cam-v4:black": 2 },
    activeVariants: { "wyze-cam-v4": "black" },
    ...overrides,
  };
}

const restore = (storage: StorageLike, from: Catalog = catalog) =>
  createInitialState(from, readSavedBundle(from, { storage }));

const reduce = (state: BundleState, actions: BundleAction[]) =>
  actions.reduce(createBundleReducer(catalog), state);

describe("saveBundle", () => {
  it("writes version 1, savedAt and only lines > 0 and non-null active variants (D-20)", () => {
    const storage = createFakeStorage();
    const state: BundleState = {
      quantities: {
        "wyze-cam-v4:black": 2,
        "wyze-cam-v4:grey": 0,
        "wyze-sense-hub:default": 1,
      },
      activeVariants: {
        "wyze-cam-v4": "black",
        "wyze-cam-pan-v3": null,
      },
    };

    expect(saveBundle(state, { storage, now })).toBe(true);

    expect([...storage.entries.keys()]).toEqual(["bundle-builder:v1"]);
    expect(JSON.parse(storage.getItem(STORAGE_KEY) ?? "")).toEqual({
      version: 1,
      savedAt: "2026-12-06T10:00:00.000Z",
      quantities: {
        "wyze-cam-v4:black": 2,
        "wyze-sense-hub:default": 1,
      },
      activeVariants: { "wyze-cam-v4": "black" },
    });
  });

  it("returns false and does not throw when setItem throws", () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };

    expect(() =>
      saveBundle(createInitialState(catalog), { storage, now }),
    ).not.toThrow();
    expect(saveBundle(createInitialState(catalog), { storage, now })).toBe(
      false,
    );
  });
});

describe("readSavedBundle", () => {
  it("R22: save then reload restores quantities and active variants exactly", () => {
    const storage = createFakeStorage();
    const state = reduce(createInitialState(catalog), [
      { type: "selectVariant", productId: "wyze-cam-v4", variantId: "black" },
      {
        type: "changeQuantity",
        productId: "wyze-cam-v4",
        variantId: "black",
        delta: 1,
      },
      {
        type: "changeQuantity",
        productId: "wyze-cam-v4",
        variantId: "black",
        delta: 1,
      },
      { type: "selectVariant", productId: "wyze-cam-v4", variantId: "white" },
    ]);
    expect(getLineQuantity(state, "wyze-cam-v4", "black")).toBe(2);

    saveBundle(state, { storage, now });

    expect(readSavedBundle(catalog, { storage })).not.toBeNull();
    const restored = restore(storage);
    expect(restored).toEqual(state);
    expect(getLineQuantity(restored, "wyze-cam-v4", "black")).toBe(2);
    expect(restored.activeVariants["wyze-cam-v4"]).toBe("white");
  });

  it("returns a plain snapshot without version or savedAt", () => {
    const storage = storageWith(savedPayload());

    expect(readSavedBundle(catalog, { storage })).toEqual({
      quantities: { "wyze-cam-v4:black": 2 },
      activeVariants: { "wyze-cam-v4": "black" },
    });
  });

  describe("falls back to the seed state (D-09)", () => {
    const fallbacks: [string, () => StorageLike][] = [
      ["nothing saved", () => createFakeStorage()],
      ["malformed JSON", () => storageWith("{not json")],
      ["version 2", () => storageWith(savedPayload({ version: 2 }))],
      [
        "missing quantities",
        () =>
          storageWith({
            version: 1,
            savedAt: FIXED_NOW.toISOString(),
            activeVariants: { "wyze-cam-v4": "black" },
          }),
      ],
      [
        "negative quantity",
        () =>
          storageWith(
            savedPayload({ quantities: { "wyze-cam-v4:black": -1 } }),
          ),
      ],
      [
        "non-integer quantity",
        () =>
          storageWith(
            savedPayload({ quantities: { "wyze-cam-v4:black": 1.5 } }),
          ),
      ],
      [
        "unknown product in a line key",
        () =>
          storageWith(
            savedPayload({
              quantities: { "wyze-cam-v4:black": 2, "wyze-cam-v9:black": 1 },
            }),
          ),
      ],
      [
        "unknown variant in a line key",
        () =>
          storageWith(
            savedPayload({
              quantities: { "wyze-cam-v4:black": 2, "wyze-cam-v4:red": 1 },
            }),
          ),
      ],
      [
        "default key on a product with variants",
        () =>
          storageWith(
            savedPayload({
              quantities: { "wyze-cam-v4:black": 2, "wyze-cam-v4:default": 1 },
            }),
          ),
      ],
      [
        "line key without a variant",
        () =>
          storageWith(
            savedPayload({
              quantities: { "wyze-cam-v4:black": 2, "wyze-microsd-256gb": 1 },
            }),
          ),
      ],
      [
        "unknown product key in activeVariants",
        () =>
          storageWith(
            savedPayload({
              activeVariants: { "wyze-cam-v4": "black", "wyze-cam-v9": null },
            }),
          ),
      ],
      [
        "activeVariants key for a product without variants",
        () =>
          storageWith(
            savedPayload({
              activeVariants: {
                "wyze-cam-v4": "black",
                "wyze-microsd-256gb": null,
              },
            }),
          ),
      ],
      [
        "unknown variant value in activeVariants",
        () =>
          storageWith(
            savedPayload({ activeVariants: { "wyze-cam-v4": "red" } }),
          ),
      ],
      [
        "storage whose getItem throws",
        () => ({
          getItem: () => {
            throw new Error("SecurityError");
          },
          setItem: () => {},
        }),
      ],
    ];

    it.each(fallbacks)("%s", (_name, makeStorage) => {
      const storage = makeStorage();

      expect(readSavedBundle(catalog, { storage })).toBeNull();
      expect(restore(storage)).toEqual(createInitialState(catalog));
    });
  });

  it("R22: a seed line reduced to 0 and saved stays 0 after reload", () => {
    const storage = createFakeStorage();
    const state = reduce(createInitialState(catalog), [
      {
        type: "changeQuantity",
        productId: "wyze-sense-motion-sensor",
        variantId: "default",
        delta: -1,
      },
      {
        type: "changeQuantity",
        productId: "wyze-sense-motion-sensor",
        variantId: "default",
        delta: -1,
      },
    ]);
    expect(getLineQuantity(state, "wyze-sense-motion-sensor", "default")).toBe(
      0,
    );

    saveBundle(state, { storage, now });

    expect(readSavedBundle(catalog, { storage })).not.toBeNull();
    const restored = restore(storage);
    expect(
      getLineQuantity(restored, "wyze-sense-motion-sensor", "default"),
    ).toBe(0);
    expect(restored).toEqual(state);
  });

  it("R22: a product added to the catalog after saving loads as 0 and the saved lines are kept", () => {
    const storage = createFakeStorage();
    const state = reduce(createInitialState(catalog), [
      {
        type: "changeQuantity",
        productId: "wyze-cam-v4",
        variantId: "white",
        delta: 1,
      },
    ]);
    saveBundle(state, { storage, now });

    const microsd = catalog.products.find(
      (product) => product.id === "wyze-microsd-256gb",
    );
    if (!microsd) throw new Error("fixture product missing");
    const grown: Catalog = {
      ...catalog,
      products: [...catalog.products, { ...microsd, id: "wyze-microsd-512gb" }],
      seed: {
        ...catalog.seed,
        quantities: {
          ...catalog.seed.quantities,
          "wyze-microsd-512gb:default": 3,
        },
      },
    };

    expect(readSavedBundle(grown, { storage })).not.toBeNull();
    const restored = restore(storage, grown);
    expect(getLineQuantity(restored, "wyze-microsd-512gb", "default")).toBe(0);
    expect(restored).toEqual(state);
  });

  it("R22: a saved qty above the cap loads clamped to the cap", () => {
    const storage = storageWith(
      savedPayload({
        quantities: { "wyze-cam-v4:black": 15, "wyze-cam-pan-v3:white": 2 },
        activeVariants: { "wyze-cam-v4": "black" },
      }),
    );

    expect(readSavedBundle(catalog, { storage })).not.toBeNull();
    const restored = restore(storage);
    expect(getLineQuantity(restored, "wyze-cam-v4", "black")).toBe(10);
    expect(getLineQuantity(restored, "wyze-cam-pan-v3", "white")).toBe(2);
  });

  it("R22: saved units without an active variant load with the first line that has units as active", () => {
    const storage = storageWith(
      savedPayload({
        quantities: { "wyze-cam-floodlight-v2:black": 2 },
        activeVariants: {},
      }),
    );

    expect(readSavedBundle(catalog, { storage })).not.toBeNull();
    const restored = restore(storage);
    expect(getLineQuantity(restored, "wyze-cam-floodlight-v2", "black")).toBe(
      2,
    );
    expect(restored.activeVariants["wyze-cam-floodlight-v2"]).toBe("black");
  });

  it("accepts a null active variant and keeps the product unselected", () => {
    const storage = storageWith(
      savedPayload({
        quantities: { "wyze-cam-v4:black": 2 },
        activeVariants: { "wyze-cam-v4": "black", "wyze-cam-pan-v3": null },
      }),
    );

    expect(readSavedBundle(catalog, { storage })).not.toBeNull();
    expect(restore(storage).activeVariants["wyze-cam-pan-v3"]).toBeNull();
  });

  it("a locked hub stored as 5 loads as 1", () => {
    const storage = storageWith(
      savedPayload({
        quantities: { "wyze-cam-v4:black": 2, "wyze-sense-hub:default": 5 },
      }),
    );

    expect(readSavedBundle(catalog, { storage })).not.toBeNull();
    const restored = restore(storage);
    expect(getLineQuantity(restored, "wyze-sense-hub", "default")).toBe(1);
    expect(getLineQuantity(restored, "wyze-cam-v4", "black")).toBe(2);
  });
});

it("D-09: nothing is written without an explicit save", () => {
  const storage = createFakeStorage();

  reduce(createInitialState(catalog), [
    {
      type: "changeQuantity",
      productId: "wyze-cam-v4",
      variantId: "black",
      delta: 1,
    },
    { type: "selectVariant", productId: "wyze-cam-pan-v3", variantId: "black" },
    {
      type: "changeQuantity",
      productId: "wyze-sense-motion-sensor",
      variantId: "default",
      delta: -1,
    },
  ]);
  readSavedBundle(catalog, { storage });

  expect(storage.entries.size).toBe(0);
});
