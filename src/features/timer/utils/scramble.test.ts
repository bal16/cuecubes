import { Alg } from "cubing/alg";
import { describe, expect, it } from "vitest";

import type { ContentPuzzleId } from "@/types/puzzle-id";

import { generateScramble, type RandomSource } from "./scramble";

function mulberry32(seed: number): RandomSource {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AXIS_BY_FACE: Record<string, number> = {
  U: 0,
  D: 0,
  L: 1,
  R: 1,
  F: 2,
  B: 2,
};

function faceOf(token: string): string {
  return token.replace(/['2+]+$/u, "");
}

describe("generateScramble", () => {
  it("generates a parseable 20-move 3x3x3 scramble without same-axis repeats", () => {
    const rng = mulberry32(42);
    for (let i = 0; i < 50; i += 1) {
      const scramble = generateScramble("3x3x3", rng);
      const tokens = scramble.split(" ");
      expect(tokens).toHaveLength(20);
      expect(() => new Alg(scramble)).not.toThrow();
      for (let j = 1; j < tokens.length; j += 1) {
        expect(AXIS_BY_FACE[faceOf(tokens[j] as string)]).not.toBe(
          AXIS_BY_FACE[faceOf(tokens[j - 1] as string)],
        );
      }
    }
  });

  it("generates a parseable 11-move 2x2x2 scramble using only U, R, F", () => {
    const rng = mulberry32(7);
    for (let i = 0; i < 50; i += 1) {
      const scramble = generateScramble("2x2x2", rng);
      const tokens = scramble.split(" ");
      expect(tokens).toHaveLength(11);
      for (const token of tokens) {
        expect(token).toMatch(/^[URF]['2]?$/u);
      }
      expect(() => new Alg(scramble)).not.toThrow();
    }
  });

  it("generates a parseable pyraminx scramble with main moves and tip turns", () => {
    const rng = mulberry32(99);
    for (let i = 0; i < 50; i += 1) {
      const scramble = generateScramble("pyraminx", rng);
      const tokens = scramble.split(" ");
      expect(tokens.length).toBeGreaterThanOrEqual(8);
      expect(tokens.length).toBeLessThanOrEqual(12);
      expect(() => new Alg(scramble)).not.toThrow();
    }
  });

  it("generates a parseable megaminx scramble with a U turn every sixth move", () => {
    const rng = mulberry32(1234);
    for (let i = 0; i < 20; i += 1) {
      const scramble = generateScramble("megaminx", rng);
      const tokens = scramble.split(" ");
      expect(tokens).toHaveLength(72);
      tokens.forEach((token, index) => {
        if (index % 6 === 5) {
          expect(token).toMatch(/^U['2]?$/u);
        } else {
          expect(token).toMatch(/^[RDLFB](\+\+|--)$/u);
        }
      });
      expect(() => new Alg(scramble)).not.toThrow();
    }
  });

  it("generates a parseable 40-move 4x4x4 scramble with wide moves", () => {
    const rng = mulberry32(555);
    for (let i = 0; i < 20; i += 1) {
      const scramble = generateScramble("4x4x4" as ContentPuzzleId, rng);
      const tokens = scramble.split(" ");
      expect(tokens).toHaveLength(40);
      expect(() => new Alg(scramble)).not.toThrow();
    }
  });

  it("covers every content puzzle", () => {
    const puzzles: ContentPuzzleId[] = ["3x3x3", "2x2x2", "pyraminx", "megaminx"];
    for (const puzzleId of puzzles) {
      expect(generateScramble(puzzleId, mulberry32(1))).not.toBe("");
    }
  });
});
