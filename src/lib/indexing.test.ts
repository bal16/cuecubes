import { describe, expect, it } from "vitest";

import {
  INDEXED_PUZZLE_IDS,
  isIndexedAlgorithmPage,
  isIndexedNotationPage,
  isIndexedPuzzleHub,
} from "@/lib/indexing";
import { CONTENT_PUZZLE_IDS } from "@/types/puzzle-id";

describe("indexing", () => {
  it("indexes only 3x3x3 as a puzzle hub", () => {
    expect(INDEXED_PUZZLE_IDS).toEqual(["3x3x3"]);
    for (const puzzleId of CONTENT_PUZZLE_IDS) {
      expect(isIndexedPuzzleHub(puzzleId)).toBe(puzzleId === "3x3x3");
    }
  });

  it("indexes 3x3x3 OLL and PLL algorithm pages", () => {
    expect(isIndexedAlgorithmPage({ puzzleId: "3x3x3", category: "OLL" })).toBe(true);
    expect(isIndexedAlgorithmPage({ puzzleId: "3x3x3", category: "PLL" })).toBe(true);
  });

  it("does not index 3x3x3 F2L or PATTERNS algorithm pages", () => {
    expect(isIndexedAlgorithmPage({ puzzleId: "3x3x3", category: "F2L" })).toBe(false);
    expect(isIndexedAlgorithmPage({ puzzleId: "3x3x3", category: "PATTERNS" })).toBe(false);
  });

  it("does not index algorithm pages for other puzzles", () => {
    for (const puzzleId of CONTENT_PUZZLE_IDS) {
      if (puzzleId === "3x3x3") continue;
      expect(isIndexedAlgorithmPage({ puzzleId, category: "OLL" })).toBe(false);
      expect(isIndexedAlgorithmPage({ puzzleId, category: "PLL" })).toBe(false);
    }
  });

  it("does not index notation pages for any content puzzle", () => {
    for (const puzzleId of CONTENT_PUZZLE_IDS) {
      expect(isIndexedNotationPage(puzzleId)).toBe(false);
    }
  });
});
