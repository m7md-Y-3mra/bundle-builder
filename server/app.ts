/**
 * The one catalog API (D-13). Imported by `vite.config.ts` (dev and preview servers)
 * and by `api/index.ts` (Vercel function); there is no second copy of the routes.
 */
import { Hono } from "hono";
import { catalogSchema } from "../shared/catalog-schema.js";
import rawCatalog from "../data/catalog.json" with { type: "json" };

export function createApp(loadCatalog: () => unknown = () => rawCatalog): Hono {
  const app = new Hono();

  app.get("/api/catalog", (c) => {
    // Checked on every request: invalid data is never sent (FR-002).
    const result = catalogSchema.safeParse(loadCatalog());
    if (!result.success) {
      console.error("Catalog data is invalid", result.error.issues);
      return c.json({ error: "Catalog data is invalid" }, 500);
    }
    c.header("Cache-Control", "no-store");
    return c.json(result.data);
  });

  app.notFound((c) => c.json({ error: "Not found" }, 404));

  app.onError((err, c) => {
    console.error(err);
    return c.json({ error: "Internal server error" }, 500);
  });

  return app;
}

export const app = createApp();
