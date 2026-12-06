// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");

const REFERENCES = [
  "docs/reference/index.html",
  "docs/reference/page-2.html",
  "docs/reference/page-3.html",
];

type Block = { prelude: string; body: string };

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const collapse = (value: string) => value.replace(/\s+/g, " ").trim();

/** Top-level `prelude { body }` blocks, matching nested braces. */
function topLevelBlocks(css: string): Block[] {
  const blocks: Block[] = [];
  let depth = 0;
  let start = 0;
  let open = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "{") {
      if (depth === 0) open = i;
      depth++;
    } else if (css[i] === "}") {
      depth--;
      if (depth === 0) {
        blocks.push({
          prelude: collapse(css.slice(start, open)),
          body: css.slice(open + 1, i),
        });
        start = i + 1;
      }
    }
  }
  return blocks;
}

function declarations(body: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const match of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    map.set(match[1], collapse(match[2]));
  }
  return map;
}

/** First `:root { … }` block of a reference page. */
function referenceTokens(path: string): Map<string, string> {
  const css = stripComments(read(path));
  const match = /:root\s*\{([^}]*)\}/.exec(css);
  if (!match) throw new Error(`No :root block in ${path}`);
  return declarations(match[1]);
}

function expectedTokens(): Map<string, string> {
  const expected = new Map<string, string>();
  for (const path of REFERENCES) {
    for (const [name, value] of referenceTokens(path)) {
      if (!expected.has(name)) expected.set(name, value);
    }
  }
  return expected;
}

const tokensCss = topLevelBlocks(stripComments(read("src/styles/tokens.css")));
const rootBlocks = tokensCss.filter((block) => block.prelude === ":root");
const phoneMedia = tokensCss.filter(
  (block) => block.prelude === "@media (max-width: 768px)",
);
const expected = expectedTokens();

describe("tokens.css", () => {
  it("the three references define 77 distinct tokens", () => {
    expect(expected.size).toBe(77);
  });

  it("has one top-level :root with every reference token and value", () => {
    expect(rootBlocks).toHaveLength(1);
    const actual = declarations(rootBlocks[0].body);
    expect(Object.fromEntries(actual)).toEqual(Object.fromEntries(expected));
  });

  it("overrides --ls-item to 0.06px at max-width 768px (phone)", () => {
    expect(phoneMedia).toHaveLength(1);
    const inner = topLevelBlocks(phoneMedia[0].body);
    expect(inner.map((block) => block.prelude)).toEqual([":root"]);
    expect(Object.fromEntries(declarations(inner[0].body))).toEqual({
      "--ls-item": "0.06px",
    });
  });

  it("defines no token that is absent from all references", () => {
    const all = tokensCss.flatMap((block) => [
      ...declarations(block.body).keys(),
    ]);
    expect(all.filter((name) => !expected.has(name))).toEqual([]);
  });
});
