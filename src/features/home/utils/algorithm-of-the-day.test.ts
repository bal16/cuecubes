import { describe, expect, it } from "vitest";

import { isAlgorithmOfDayEligible, pickAlgorithmOfDay } from "./algorithm-of-the-day";

describe("pickAlgorithmOfDay", () => {
  const items = ["a", "b", "c"];

  it("is deterministic for the same date", () => {
    const date = new Date("2026-12-11T10:00:00Z");
    expect(pickAlgorithmOfDay(items, date)).toBe(pickAlgorithmOfDay(items, date));
  });

  it("always returns an item from the list", () => {
    for (const day of ["01", "15", "28"]) {
      const picked = pickAlgorithmOfDay(items, new Date(`2026-01-${day}T00:00:00Z`));
      expect(items).toContain(picked);
    }
  });
});

describe("isAlgorithmOfDayEligible", () => {
  it("admits every non-megaminx puzzle", () => {
    expect(isAlgorithmOfDayEligible({ puzzleId: "3x3x3", slug: "3x3x3-pll-t" })).toBe(true);
    expect(isAlgorithmOfDayEligible({ puzzleId: "2x2x2", slug: "2x2x2-pbl-adj-adj" })).toBe(true);
    expect(isAlgorithmOfDayEligible({ puzzleId: "pyraminx", slug: "pyraminx-ll-cycle-cw" })).toBe(
      true,
    );
  });

  it("admits only EO/EP megaminx starter cases", () => {
    expect(isAlgorithmOfDayEligible({ puzzleId: "megaminx", slug: "megaminx-ll-eo-1" })).toBe(true);
    expect(isAlgorithmOfDayEligible({ puzzleId: "megaminx", slug: "megaminx-ll-ep-4" })).toBe(true);
    expect(isAlgorithmOfDayEligible({ puzzleId: "megaminx", slug: "megaminx-ll-co-13" })).toBe(
      false,
    );
    expect(isAlgorithmOfDayEligible({ puzzleId: "megaminx", slug: "megaminx-ll-cp-8" })).toBe(
      false,
    );
  });

  it("excludes the 4x4x4 pairing trigger but admits its flip and parity cases", () => {
    expect(
      isAlgorithmOfDayEligible({ puzzleId: "4x4x4", slug: "4x4x4-edges-pairing-trigger" }),
    ).toBe(false);
    expect(isAlgorithmOfDayEligible({ puzzleId: "4x4x4", slug: "4x4x4-edges-flip-inner" })).toBe(
      true,
    );
    expect(isAlgorithmOfDayEligible({ puzzleId: "4x4x4", slug: "4x4x4-parity-pll" })).toBe(true);
  });
});
