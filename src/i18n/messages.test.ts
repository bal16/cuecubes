import { describe, expect, it } from "vitest";

import { resolveLocalizedText } from "./messages";

describe("resolveLocalizedText", () => {
  it("returns the requested language when present", () => {
    const text = { en: "Up face", id: "Face atas", jv: "Face ndhuwur" };
    expect(resolveLocalizedText("id", text)).toBe("Face atas");
    expect(resolveLocalizedText("jv", text)).toBe("Face ndhuwur");
    expect(resolveLocalizedText("en", text)).toBe("Up face");
  });

  it("falls back to the source language when a translation is missing", () => {
    const text = { en: "Up face" };
    expect(resolveLocalizedText("id", text)).toBe("Up face");
    expect(resolveLocalizedText("jv", text)).toBe("Up face");
  });
});
