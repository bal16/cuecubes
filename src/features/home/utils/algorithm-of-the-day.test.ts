import { describe, expect, it } from "vitest";

import { pickAlgorithmOfDay } from "./algorithm-of-the-day";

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
