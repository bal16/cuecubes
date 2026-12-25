import { describe, expect, it } from "vitest";

import { buildPageMetadata } from "@/lib/page-metadata";

describe("buildPageMetadata", () => {
  const { meta } = buildPageMetadata({
    title: "CueCubes: Learn Rubik's-cube algorithms in 3D",
    description: "Learn Rubik's-cube algorithms with interactive 3D playback.",
    path: "/",
  });

  it("points og:image and twitter:image at the social card asset", () => {
    const ogImage = meta.find((entry) => "property" in entry && entry.property === "og:image");
    const twitterImage = meta.find((entry) => "name" in entry && entry.name === "twitter:image");

    expect(ogImage).toMatchObject({ content: expect.stringContaining("/og-image.png") });
    expect(twitterImage).toMatchObject({
      content: expect.stringContaining("/og-image.png"),
    });
  });

  it("declares the site language for social platforms", () => {
    expect(meta).toContainEqual({ property: "og:locale", content: "en_US" });
  });

  it("declares the social card size and a large Twitter card", () => {
    expect(meta).toContainEqual({ property: "og:image:width", content: "1200" });
    expect(meta).toContainEqual({ property: "og:image:height", content: "630" });
    expect(meta).toContainEqual({ name: "twitter:card", content: "summary_large_image" });
  });

  it("emits a robots noindex, follow entry when noindex is true", () => {
    const { meta: noindexMeta } = buildPageMetadata({
      title: "About",
      description: "About CueCubes.",
      path: "/about",
      noindex: true,
    });

    expect(noindexMeta).toContainEqual({ name: "robots", content: "noindex, follow" });
  });

  it("emits no robots meta entry when noindex is omitted", () => {
    expect(meta.some((entry) => "name" in entry && entry.name === "robots")).toBe(false);
  });
});
