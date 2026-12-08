// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");

/** Comments removed, whitespace collapsed, no spaces around punctuation. */
const normalize = (css: string) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};:,])\s*/g, "$1")
    .trim();

describe("focus.css", () => {
  it("is the focus-visible rule of the desktop reference", () => {
    expect(normalize(read("docs/reference/index.html"))).toContain(
      normalize(read("src/styles/focus.css")),
    );
  });

  it("is loaded by the app", () => {
    expect(read("src/main.tsx")).toContain('import "./styles/focus.css";');
  });
});
