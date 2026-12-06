// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../../", import.meta.url);

type Face = {
  family: string;
  weight: string;
  style: string;
  src: string;
  display: string;
};

const prop = (body: string, name: string) =>
  new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`).exec(body)?.[1].trim() ?? "";

function faces(): Face[] {
  const css = readFileSync(
    new URL("src/styles/fonts.css", root),
    "utf8",
  ).replace(/\/\*[\s\S]*?\*\//g, "");
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, body]) => ({
    family: prop(body, "font-family"),
    weight: prop(body, "font-weight"),
    style: prop(body, "font-style"),
    src: prop(body, "src"),
    display: prop(body, "font-display"),
  }));
}

const urls = (src: string) =>
  [...src.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);

describe("fonts.css", () => {
  const all = faces();
  const gilroy = all.filter((face) => face.family === '"Gilroy"');

  it("declares the five Gilroy faces", () => {
    expect(gilroy.map((face) => [face.weight, face.style])).toEqual([
      ["400", "normal"],
      ["400", "italic"],
      ["500", "normal"],
      ["600", "normal"],
      ["700", "normal"],
    ]);
  });

  it("each Gilroy face lists /fonts/*.woff before /fonts/*.ttf and swaps", () => {
    for (const face of gilroy) {
      const sources = urls(face.src);
      expect(sources).toHaveLength(2);
      expect(sources[0]).toMatch(/^\/fonts\/.+\.woff$/);
      expect(sources[1]).toMatch(/^\/fonts\/.+\.ttf$/);
      expect(face.display).toBe("swap");
    }
  });

  it("every url() points at a file in public/ and no .eot is used", () => {
    const sources = all.flatMap((face) => urls(face.src));
    expect(sources.length).toBeGreaterThan(0);
    for (const source of sources) {
      expect(source).toMatch(/^\//);
      expect(source).not.toMatch(/\.eot$/);
      expect(existsSync(new URL(`public${source}`, root)), source).toBe(true);
    }
  });

  it('declares "TT Norms Pro" with local() sources only', () => {
    const norms = all.filter((face) => face.family === '"TT Norms Pro"');
    expect(norms).toHaveLength(1);
    expect(norms[0].src).toMatch(/local\(/);
    expect(urls(norms[0].src)).toEqual([]);
  });
});
