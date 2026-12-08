import { z } from "zod";

/** Reserved variant id for the single line of a product without variants. */
export const DEFAULT_VARIANT_ID = "default";

const cents = z.int().nonnegative();

export const imageSchema = z.object({
  src: z.string().min(1),
  alt: z.string(),
});

export const swatchSchema = z.object({
  src: z.string().min(1),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
});

export const variantSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  swatch: swatchSchema,
  image: imageSchema.optional(),
});

export const stepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  icon: z.object({
    src: z.string().min(1),
    width: z.number().positive(),
    height: z.number().positive(),
  }),
  nextLabel: z.string().min(1),
});

export const reviewGroupSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
});

export const productSchema = z
  .object({
    id: z.string().min(1),
    stepId: z.string().min(1),
    groupId: z.string().min(1),
    title: z.string().min(1),
    titleAccent: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    learnMoreUrl: z.string().min(1).optional(),
    image: imageSchema,
    imageLayout: z.enum(["portrait", "portrait-tall", "square"]),
    // D-28
    thumbLayout: z.enum(["fill", "cover", "inset-12", "inset-8"]),
    price: cents,
    compareAtPrice: cents.optional(),
    badge: z.string().min(1).optional(),
    billing: z.enum(["once", "monthly"]),
    variants: z.array(variantSchema).min(2).optional(),
    locked: z.boolean().optional(),
    maxQuantity: z.int().min(1).optional(),
  })
  .refine(
    (product) =>
      product.titleAccent === undefined ||
      product.title.endsWith(product.titleAccent),
    { message: "titleAccent must end title", path: ["titleAccent"] },
  );

export const settingsSchema = z.object({
  /** The page h1 (D-33). */
  pageTitle: z.string().min(1),
  financingMonths: z.int().min(1),
  maxQuantityPerLine: z.int().min(1),
  shipping: z.object({
    title: z.string().min(1),
    icon: z.string().min(1),
    price: cents,
    compareAtPrice: cents,
  }),
});

export const bundleSnapshotSchema = z.object({
  quantities: z.record(z.string(), z.int().nonnegative()),
  activeVariants: z.record(z.string(), z.string().nullable()),
});

export const catalogSchema = z
  .object({
    steps: z.array(stepSchema),
    reviewGroups: z.array(reviewGroupSchema),
    products: z.array(productSchema),
    seed: bundleSnapshotSchema,
    settings: settingsSchema,
  })
  .superRefine((catalog, ctx) => {
    const issue = (message: string, path: (string | number)[]) =>
      ctx.addIssue({ code: "custom", message, path });

    const checkUnique = (
      items: { id: string }[],
      label: string,
      path: (index: number) => (string | number)[],
    ) => {
      const seen = new Set<string>();
      items.forEach((item, index) => {
        if (seen.has(item.id))
          issue(`duplicate ${label} id "${item.id}"`, path(index));
        seen.add(item.id);
      });
    };

    // Rule 1: unique ids.
    checkUnique(catalog.steps, "step", (i) => ["steps", i, "id"]);
    checkUnique(catalog.reviewGroups, "review group", (i) => [
      "reviewGroups",
      i,
      "id",
    ]);
    checkUnique(catalog.products, "product", (i) => ["products", i, "id"]);

    const stepIds = new Set(catalog.steps.map((step) => step.id));
    const groupIds = new Set(catalog.reviewGroups.map((group) => group.id));

    catalog.products.forEach((product, p) => {
      // Rule 2: references exist.
      if (!stepIds.has(product.stepId)) {
        issue(`unknown step "${product.stepId}"`, ["products", p, "stepId"]);
      }
      if (!groupIds.has(product.groupId)) {
        issue(`unknown review group "${product.groupId}"`, [
          "products",
          p,
          "groupId",
        ]);
      }

      // Rules 1 and 3: variant ids unique within the product, never "default".
      const variants = product.variants ?? [];
      checkUnique(variants, "variant", (v) => [
        "products",
        p,
        "variants",
        v,
        "id",
      ]);
      variants.forEach((variant, v) => {
        if (variant.id === DEFAULT_VARIANT_ID) {
          issue(`variant id "${DEFAULT_VARIANT_ID}" is reserved`, [
            "products",
            p,
            "variants",
            v,
            "id",
          ]);
        }
      });
    });

    // Rule 2: every step has at least one product.
    catalog.steps.forEach((step, s) => {
      if (!catalog.products.some((product) => product.stepId === step.id)) {
        issue(`step "${step.id}" has no products`, ["steps", s]);
      }
    });

    const productsById = new Map(
      catalog.products.map((product) => [product.id, product]),
    );

    // Rules 4 and 5: seed line keys and quantities.
    Object.entries(catalog.seed.quantities).forEach(([key, quantity]) => {
      const path = ["seed", "quantities", key];
      const separator = key.indexOf(":");
      const productId = separator === -1 ? key : key.slice(0, separator);
      const variantId = separator === -1 ? undefined : key.slice(separator + 1);
      const product = productsById.get(productId);
      if (!product || variantId === undefined) {
        issue(`unknown product in line key "${key}"`, path);
        return;
      }
      const knownVariant = product.variants
        ? product.variants.some((variant) => variant.id === variantId)
        : variantId === DEFAULT_VARIANT_ID;
      if (!knownVariant) {
        issue(`unknown variant "${variantId}" in line key "${key}"`, path);
        return;
      }
      const lineCap = Math.min(
        catalog.settings.maxQuantityPerLine,
        product.maxQuantity ?? Infinity,
      );
      if (quantity > lineCap) {
        issue(
          `quantity ${quantity} for "${key}" is above the line cap ${lineCap}`,
          path,
        );
      }
    });

    // Rule 6: seed active variants.
    Object.entries(catalog.seed.activeVariants).forEach(
      ([productId, variantId]) => {
        const path = ["seed", "activeVariants", productId];
        const product = productsById.get(productId);
        if (!product) {
          issue(`unknown product "${productId}"`, path);
          return;
        }
        if (!product.variants) {
          issue(`product "${productId}" has no variants`, path);
          return;
        }
        if (
          variantId !== null &&
          !product.variants.some((variant) => variant.id === variantId)
        ) {
          issue(
            `unknown variant "${variantId}" for product "${productId}"`,
            path,
          );
        }
      },
    );
  });

export type Catalog = z.infer<typeof catalogSchema>;
export type Step = z.infer<typeof stepSchema>;
export type ReviewGroup = z.infer<typeof reviewGroupSchema>;
export type Product = z.infer<typeof productSchema>;
export type Variant = z.infer<typeof variantSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type BundleSnapshot = z.infer<typeof bundleSnapshotSchema>;
