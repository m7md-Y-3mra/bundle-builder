// @vitest-environment node
import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../../", import.meta.url);
const list = (path: string) => {
  const url = new URL(path, root);
  return existsSync(url) ? readdirSync(url).sort() : [];
};

describe("public/assets", () => {
  it("mirrors docs/reference/assets (33 files, same names)", () => {
    const reference = list("docs/reference/assets/");
    expect(reference).toHaveLength(33);
    expect(list("public/assets/")).toEqual(reference);
  });
});
