// Vercel Node.js function. The Hono app is a default export with a Web-standard `fetch`, which the runtime
// accepts. `vercel.json` rewrites every /api/* path to this function, and Hono routes on the original path
// (research R-02). The ".js" extension is required: Vercel runs the function as native ESM (D-13).
import { app } from "../server/app.js";

export default app;
