import { describe, expect, it } from "vitest";

import { buildSitemapPaths, renderSitemapXml } from "@/lib/sitemap";

describe("buildSitemapPaths", () => {
  const algorithms = [
    { slug: "3x3x3-oll-27", puzzleId: "3x3x3", category: "OLL" },
    { slug: "3x3x3-f2l-1", puzzleId: "3x3x3", category: "F2L" },
    { slug: "2x2x2-oll-1", puzzleId: "2x2x2", category: "OLL" },
  ];
  const notations = [
    { token: "R", puzzleId: "3x3x3" },
    { token: "R", puzzleId: "2x2x2" },
  ];
  const paths = buildSitemapPaths(algorithms, notations);

  it("includes static pages and indexed puzzle hubs", () => {
    expect(paths).toContain("/");
    expect(paths).toContain("/about");
    expect(paths).toContain("/timer");
    expect(paths).toContain("/algorithms?puzzle=3x3x3");
    expect(paths).toContain("/notation?puzzle=3x3x3");
  });

  it("includes only indexed algorithm detail paths", () => {
    expect(paths).toContain("/algorithms/3x3x3-oll-27");
    expect(paths).not.toContain("/algorithms/3x3x3-f2l-1");
    expect(paths).not.toContain("/algorithms/2x2x2-oll-1");
  });

  it("excludes category facet paths and notation detail paths", () => {
    expect(paths.some((path) => path.includes("&category="))).toBe(false);
    expect(paths.some((path) => path.startsWith("/notation/"))).toBe(false);
  });

  it("produces no duplicate paths", () => {
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe("renderSitemapXml", () => {
  const origin = "https://example.com";

  it("starts with the XML declaration and escapes ampersands", () => {
    const xml = renderSitemapXml(origin, ["/", "/algorithms?puzzle=3x3x3&category=OLL"]);

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain(
      "<loc>https://example.com/algorithms?puzzle=3x3x3&amp;category=OLL</loc>",
    );
    expect(xml).not.toContain("&category=");
  });

  it("emits a well-formed urlset with one url entry per path", () => {
    const paths = ["/", "/about", "/algorithms?puzzle=3x3x3"];
    const xml = renderSitemapXml(origin, paths);
    const urlEntries = xml.match(/<url>/g) ?? [];

    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml.trimEnd().endsWith("</urlset>")).toBe(true);
    expect(urlEntries).toHaveLength(paths.length);
    expect(xml.match(/<\/url>/g) ?? []).toHaveLength(paths.length);
    for (const path of paths) {
      expect(xml).toContain(`<loc>${origin}${path}</loc>`);
    }
  });
});
