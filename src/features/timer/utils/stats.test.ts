import { describe, expect, it } from "vitest";

import { averageOf, bestTime } from "./stats";

describe("bestTime", () => {
  it("returns the minimum, or null for no times", () => {
    expect(bestTime([12000, 9876, 15000])).toBe(9876);
    expect(bestTime([])).toBeNull();
  });
});

describe("averageOf", () => {
  it("returns null until enough solves exist", () => {
    expect(averageOf([10000, 11000], 5)).toBeNull();
    expect(averageOf([], 5)).toBeNull();
  });

  it("trims the fastest and slowest of the newest count solves", () => {
    // newest five: 9000 dropped as fastest, 20000 as slowest; mean of 10000/11000/12000.
    expect(averageOf([20000, 9000, 10000, 11000, 12000, 50000], 5)).toBeCloseTo(11000);
  });

  it("averages exactly count solves", () => {
    expect(averageOf([10000, 11000, 12000], 3)).toBe(11000);
  });
});
