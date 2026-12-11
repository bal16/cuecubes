import { Alg } from "cubing/alg";
import { describe, expect, it } from "vitest";

import { NOTATION_MOVES } from "./notation";

const UUID_V7_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("notation dataset", () => {
  it("contains the 3x3x3 base moves and the 2x2x2 subset", () => {
    const count = (puzzleId: string) =>
      NOTATION_MOVES.filter((m) => m.puzzleId === puzzleId).length;
    // 3x3x3: faces, wide, slices, rotations. 2x2x2: faces and rotations only.
    // Pyraminx: faces, tips, rotations. Megaminx: faces (incl. back-left/right), rotations.
    expect(count("3x3x3")).toBe(18);
    expect(count("2x2x2")).toBe(9);
    expect(count("pyraminx")).toBe(11);
    expect(count("megaminx")).toBe(11);
    expect(count("4x4x4")).toBe(21);
  });

  it("parses every base token and its prime/double variants", () => {
    for (const move of NOTATION_MOVES) {
      expect(() => new Alg(move.token), move.token).not.toThrow();
      expect(() => new Alg(`${move.token}'`), move.token).not.toThrow();
      expect(() => new Alg(`${move.token}2`), move.token).not.toThrow();
    }
  });

  it("gives every entry a unique UUIDv7 id and a unique token per puzzle", () => {
    const ids = new Set(NOTATION_MOVES.map((m) => m.id));
    const tokens = new Set(NOTATION_MOVES.map((m) => `${m.puzzleId}:${m.token}`));
    expect(ids.size).toBe(NOTATION_MOVES.length);
    expect(tokens.size).toBe(NOTATION_MOVES.length);
    for (const move of NOTATION_MOVES) {
      expect(move.id).toMatch(UUID_V7_PATTERN);
    }
  });

  it("gives every entry source-language description text", () => {
    for (const move of NOTATION_MOVES) {
      expect(move.description.en.trim(), move.token).not.toBe("");
    }
  });

  it("has unique, contiguous order values per puzzle", () => {
    const groups = new Map<string, number[]>();
    for (const move of NOTATION_MOVES) {
      const group = groups.get(move.puzzleId) ?? [];
      group.push(move.order);
      groups.set(move.puzzleId, group);
    }
    for (const orders of groups.values()) {
      const sorted = [...orders].sort((a, b) => a - b);
      expect(sorted).toEqual(sorted.map((_, i) => i + 1));
    }
  });
});
