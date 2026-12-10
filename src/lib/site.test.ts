import { describe, expect, it } from "vitest";

import { SITE_NAME } from "@/lib/site";

describe("site config", () => {
  it("exposes the site name", () => {
    expect(SITE_NAME).toBe("CueCubes");
  });
});
