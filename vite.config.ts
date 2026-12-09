import { defineConfig } from "vitest/config";
import type { Plugin, Connect } from "vite";
import react from "@vitejs/plugin-react";
import { getRequestListener } from "@hono/node-server";
import { app } from "./server/app.ts";

/**
 * Serves `/api/*` with the Hono app from `server/app.ts` inside Vite's dev and preview servers:
 * one process, one port, no proxy (D-13 amended). Everything else falls through to Vite.
 */
function honoApi(): Plugin {
  const listener = getRequestListener(app.fetch);

  const mount = (server: { middlewares: Connect.Server }) => {
    // No path argument: `use("/api", fn)` would strip `/api` from `req.url` before Hono sees it.
    server.middlewares.use((req, res, next) => {
      const path = (req.url ?? "").split("?")[0];
      if (path === "/api" || path.startsWith("/api/")) {
        void listener(req, res);
        return;
      }
      next();
    });
  };

  return {
    name: "hono-api",
    configureServer: mount,
    configurePreviewServer: mount,
  };
}

export default defineConfig({
  plugins: [react(), honoApi()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/setup-tests.ts"],
    globals: false,
  },
});
