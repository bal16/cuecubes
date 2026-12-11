import { describe, expect, it } from "vitest";

import { SHARE_ASPECTS, wrapScrambleLines } from "./share-card";

describe("SHARE_ASPECTS", () => {
  it("matches the spec sizes", () => {
    expect(SHARE_ASPECTS).toEqual({
      story: { width: 1080, height: 1920 },
      square: { width: 1080, height: 1080 },
      landscape: { width: 1920, height: 1080 },
    });
  });
});

describe("wrapScrambleLines", () => {
  it("keeps a short scramble on one line", () => {
    expect(wrapScrambleLines("R U R' U", 20)).toEqual(["R U R' U"]);
  });

  it("wraps at the limit without splitting move tokens", () => {
    const scramble = Array.from({ length: 30 }, () => "R").join(" ");
    const lines = wrapScrambleLines(scramble, 10);
    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(10);
      expect(line.split(" ").every((token) => token === "R")).toBe(true);
    }
    expect(lines.join(" ")).toBe(scramble);
  });

  it("puts a token longer than the limit on its own line", () => {
    expect(wrapScrambleLines("Rw2' U", 3)).toEqual(["Rw2'", "U"]);
  });

  it("returns an empty array for an empty scramble", () => {
    expect(wrapScrambleLines("", 10)).toEqual([]);
    expect(wrapScrambleLines("   ", 10)).toEqual([]);
  });
});
