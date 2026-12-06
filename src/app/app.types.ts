import type { Catalog } from "../../shared/catalog-schema";

export type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; catalog: Catalog };
