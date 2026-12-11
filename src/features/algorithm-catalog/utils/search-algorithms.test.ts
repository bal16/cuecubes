import { describe, expect, it } from "vitest";

import type { Algorithm } from "../types/algorithm";

import { searchAlgorithms } from "./search-algorithms";

function makeAlgorithm(overrides: Partial<Algorithm> = {}): Algorithm {
  return {
    id: "00000000-0000-7000-8000-000000000001",
    slug: "3x3x3-oll-21",
    puzzleId: "3x3x3",
    name: "OLL 21",
    aliases: ["H"],
    category: "OLL",
    alg: "R U R' U R U2' R'",
    recognition: { en: "test" },
    order: 21,
    ...overrides,
  };
}

const INDEX: Algorithm[] = [
  makeAlgorithm(),
  makeAlgorithm({
    id: "00000000-0000-7000-8000-000000000002",
    slug: "3x3x3-oll-27",
    name: "OLL 27",
    aliases: ["Sune"],
    alg: "R U R' U R U2' R'",
    order: 27,
  }),
  makeAlgorithm({
    id: "00000000-0000-7000-8000-000000000003",
    slug: "3x3x3-pll-aa",
    name: "Aa Permutation",
    aliases: undefined,
    category: "PLL",
    alg: "R' F R' B2 R F' R' B2 R2",
    order: 1,
  }),
  makeAlgorithm({
    id: "00000000-0000-7000-8000-000000000004",
    slug: "2x2x2-oll-1",
    name: "OLL 1",
    puzzleId: "2x2x2",
    order: 1,
  }),
];

describe("searchAlgorithms", () => {
  it("finds OLL 21 by spaced, compact, and slug queries", () => {
    expect(searchAlgorithms(INDEX, "oll 21", "3x3x3")[0]?.slug).toBe("3x3x3-oll-21");
    expect(searchAlgorithms(INDEX, "oll21", "3x3x3")[0]?.slug).toBe("3x3x3-oll-21");
    expect(searchAlgorithms(INDEX, "3x3x3-oll-21", "3x3x3")[0]?.slug).toBe("3x3x3-oll-21");
  });

  it("finds algorithms by alias", () => {
    expect(searchAlgorithms(INDEX, "sune", "3x3x3")[0]?.slug).toBe("3x3x3-oll-27");
  });

  it("finds algorithms by alg tokens", () => {
    const results = searchAlgorithms(INDEX, "rur", "3x3x3");
    expect(results.map((a) => a.slug)).toContain("3x3x3-oll-21");
  });

  it("matches category plus letter queries for PLL cases", () => {
    expect(searchAlgorithms(INDEX, "pll aa", "3x3x3")[0]?.slug).toBe("3x3x3-pll-aa");
  });

  it("boosts the active puzzle above identical names", () => {
    const results = searchAlgorithms(INDEX, "oll 21", "2x2x2");
    expect(results).toHaveLength(1);
    expect(searchAlgorithms(INDEX, "oll", "2x2x2")[0]?.slug).toBe("2x2x2-oll-1");
  });

  it("returns nothing for an empty query", () => {
    expect(searchAlgorithms(INDEX, "  ", "3x3x3")).toEqual([]);
  });
});
