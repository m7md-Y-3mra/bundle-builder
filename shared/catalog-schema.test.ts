// @vitest-environment node
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import catalogJson from "../data/catalog.json";
import { catalogSchema, type Catalog } from "./catalog-schema";

const root = new URL("../", import.meta.url);

const loadCatalog = (): Catalog => catalogSchema.parse(catalogJson);

/** A deep copy of the real catalog, ready to be broken in one place. */
const cloneCatalog = (): Catalog => structuredClone(loadCatalog());

const productIndex = (catalog: Catalog, id: string): number => {
  const index = catalog.products.findIndex((product) => product.id === id);
  if (index === -1) throw new Error(`no product ${id} in catalog`);
  return index;
};

const productById = (catalog: Catalog, id: string) =>
  catalog.products[productIndex(catalog, id)];

const variantsOf = (catalog: Catalog, id: string) => {
  const variants = productById(catalog, id).variants;
  if (!variants) throw new Error(`product ${id} has no variants`);
  return variants;
};

/** Asserts that parsing fails with an issue at `path` whose message matches. */
const expectIssue = (
  data: unknown,
  path: (string | number)[],
  message: RegExp,
) => {
  const result = catalogSchema.safeParse(data);
  expect(result.success).toBe(false);
  const issues = result.error?.issues ?? [];
  expect(
    issues.some(
      (issue) =>
        JSON.stringify(issue.path) === JSON.stringify(path) &&
        message.test(issue.message),
    ),
    `expected an issue at ${JSON.stringify(path)} matching ${String(message)}; got ${JSON.stringify(
      issues.map(({ path: p, message: m }) => ({ path: p, message: m })),
    )}`,
  ).toBe(true);
};

describe("catalogSchema", () => {
  it("parses data/catalog.json", () => {
    expect(catalogSchema.safeParse(catalogJson).success).toBe(true);
  });

  describe("rejects a broken cross-reference", () => {
    it("duplicate product id", () => {
      const catalog = cloneCatalog();
      const index = productIndex(catalog, "wyze-cam-floodlight-v2");
      catalog.products[index].id = "wyze-cam-v4";
      expectIssue(catalog, ["products", index, "id"], /duplicate product id/i);
    });

    it("duplicate variant id in one product", () => {
      const catalog = cloneCatalog();
      const index = productIndex(catalog, "wyze-cam-v4");
      variantsOf(catalog, "wyze-cam-v4")[2].id = "grey";
      expectIssue(
        catalog,
        ["products", index, "variants", 2, "id"],
        /duplicate variant id/i,
      );
    });

    it("unknown stepId", () => {
      const catalog = cloneCatalog();
      const index = productIndex(catalog, "wyze-cam-floodlight-v2");
      catalog.products[index].stepId = "nowhere";
      expectIssue(catalog, ["products", index, "stepId"], /unknown step/i);
    });

    it("unknown groupId", () => {
      const catalog = cloneCatalog();
      const index = productIndex(catalog, "wyze-cam-floodlight-v2");
      catalog.products[index].groupId = "nowhere";
      expectIssue(
        catalog,
        ["products", index, "groupId"],
        /unknown review group/i,
      );
    });

    it("a step with no products", () => {
      const catalog = cloneCatalog();
      catalog.steps.push({
        id: "empty",
        title: "Empty step",
        icon: "/assets/icon-cameras.svg",
        nextLabel: "Next: Nothing",
      });
      expectIssue(
        catalog,
        ["steps", catalog.steps.length - 1],
        /has no products/i,
      );
    });

    it('a variant with id "default"', () => {
      const catalog = cloneCatalog();
      const index = productIndex(catalog, "wyze-cam-v4");
      variantsOf(catalog, "wyze-cam-v4")[2].id = "default";
      expectIssue(
        catalog,
        ["products", index, "variants", 2, "id"],
        /reserved/i,
      );
    });

    it("titleAccent that does not end title", () => {
      const catalog = cloneCatalog();
      const index = productIndex(catalog, "cam-unlimited");
      catalog.products[index].titleAccent = "Cam";
      expectIssue(catalog, ["products", index, "titleAccent"], /must end/i);
    });

    it("seed line key with unknown product", () => {
      const catalog = cloneCatalog();
      catalog.seed.quantities["ghost-cam:default"] = 1;
      expectIssue(
        catalog,
        ["seed", "quantities", "ghost-cam:default"],
        /unknown product/i,
      );
    });

    it("seed line key with unknown variant", () => {
      const catalog = cloneCatalog();
      catalog.seed.quantities["wyze-cam-v4:pink"] = 1;
      expectIssue(
        catalog,
        ["seed", "quantities", "wyze-cam-v4:pink"],
        /unknown variant/i,
      );
    });

    it("default key on a product that has variants", () => {
      const catalog = cloneCatalog();
      catalog.seed.quantities["wyze-cam-v4:default"] = 1;
      expectIssue(
        catalog,
        ["seed", "quantities", "wyze-cam-v4:default"],
        /unknown variant/i,
      );
    });

    it("seed quantity above the line cap", () => {
      const catalog = cloneCatalog();
      catalog.seed.quantities["cam-unlimited:default"] = 2;
      expectIssue(
        catalog,
        ["seed", "quantities", "cam-unlimited:default"],
        /line cap/i,
      );
    });

    it.each([-1, 1.5])("seed quantity negative or non-integer (%s)", (qty) => {
      const catalog = cloneCatalog();
      catalog.seed.quantities["wyze-cam-v4:white"] = qty;
      expectIssue(catalog, ["seed", "quantities", "wyze-cam-v4:white"], /./);
    });

    it("seed active variant on a product without variants", () => {
      const catalog = cloneCatalog();
      catalog.seed.activeVariants["wyze-duo-cam-doorbell"] = "white";
      expectIssue(
        catalog,
        ["seed", "activeVariants", "wyze-duo-cam-doorbell"],
        /no variants/i,
      );
    });

    it("seed active variant with an unknown variant id", () => {
      const catalog = cloneCatalog();
      catalog.seed.activeVariants["wyze-cam-v4"] = "pink";
      expectIssue(
        catalog,
        ["seed", "activeVariants", "wyze-cam-v4"],
        /unknown variant/i,
      );
    });
  });
});

describe("data/catalog.json content", () => {
  const catalog = loadCatalog();

  it("every src/icon path exists under public/", () => {
    const paths = [
      ...catalog.steps.map((step) => step.icon),
      ...catalog.products.flatMap((product) => [
        product.image.src,
        ...(product.variants ?? []).flatMap((variant) => [
          variant.swatch.src,
          ...(variant.image ? [variant.image.src] : []),
        ]),
      ]),
      catalog.settings.shipping.icon,
    ];
    expect(paths.length).toBeGreaterThan(0);
    const missing = paths.filter(
      (path) =>
        !path.startsWith("/") ||
        !existsSync(new URL(`public/${path.slice(1)}`, root)),
    );
    expect(missing).toEqual([]);
  });

  it("product ids and titles match the contract, in order", () => {
    expect(catalog.products.map(({ id, title }) => [id, title])).toEqual([
      ["wyze-cam-v4", "Wyze Cam v4"],
      ["wyze-cam-pan-v3", "Wyze Cam Pan v3"],
      ["wyze-cam-floodlight-v2", "Wyze Cam Floodlight v2"],
      ["wyze-duo-cam-doorbell", "Wyze Duo Cam Doorbell"],
      ["wyze-battery-cam-pro", "Wyze Battery Cam Pro"],
      ["cam-unlimited", "Cam Unlimited"],
      ["wyze-sense-motion-sensor", "Wyze Sense Motion Sensor"],
      ["wyze-sense-hub", "Wyze Sense Hub (Required)"],
      ["wyze-microsd-256gb", "Wyze MicroSD Card (256GB)"],
    ]);
  });

  it("step ids match the contract, in order", () => {
    expect(catalog.steps.map((step) => step.id)).toEqual([
      "cameras",
      "plan",
      "sensors",
      "extra-protection",
    ]);
  });

  it("review groups match the contract, in order", () => {
    expect(catalog.reviewGroups).toEqual([
      { id: "cameras", title: "Cameras" },
      { id: "sensors", title: "Sensors" },
      { id: "accessories", title: "Accessories" },
      { id: "plan", title: "Plan" },
    ]);
  });

  it("seed equals data-model §2", () => {
    expect(catalog.seed).toEqual({
      quantities: {
        "wyze-cam-v4:white": 1,
        "wyze-cam-pan-v3:white": 2,
        "cam-unlimited:default": 1,
        "wyze-sense-motion-sensor:default": 2,
        "wyze-sense-hub:default": 1,
        "wyze-microsd-256gb:default": 2,
      },
      activeVariants: { "wyze-cam-v4": "white", "wyze-cam-pan-v3": "white" },
    });
  });
});
