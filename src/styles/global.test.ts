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

function referenceBase(): string {
  const html = read("docs/reference/index.html");
  const start = html.indexOf("/* ---------- Base ---------- */");
  const end = html.indexOf("/* ---------- ", start + 1);
  if (start < 0 || end < 0) throw new Error("Base block not found");
  return html.slice(start, end);
}

describe("global.css", () => {
  it("equals the Base block of the desktop reference", () => {
    expect(normalize(read("src/styles/global.css"))).toBe(
      normalize(referenceBase()),
    );
  });
});
