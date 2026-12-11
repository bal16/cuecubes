import { Alg } from "cubing/alg";
import { describe, expect, it } from "vitest";

import { NOTATION_MOVES } from "./notation";

const UUID_V7_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("notation dataset", () => {
  it("contains the 18 base moves (faces, wide, slices, rotations)", () => {
    expect(NOTATION_MOVES).toHaveLength(18);
  });

  it("parses every base token and its prime/double variants", () => {
    for (const move of NOTATION_MOVES) {
      expect(() => new Alg(move.token), move.token).not.toThrow();
      expect(() => new Alg(`${move.token}'`), move.token).not.toThrow();
      expect(() => new Alg(`${move.token}2`), move.token).not.toThrow();
    }
  });

  it("gives every entry a unique UUIDv7 id and unique token", () => {
    const ids = new Set(NOTATION_MOVES.map((m) => m.id));
    const tokens = new Set(NOTATION_MOVES.map((m) => m.token));
    expect(ids.size).toBe(NOTATION_MOVES.length);
    expect(tokens.size).toBe(NOTATION_MOVES.length);
    for (const move of NOTATION_MOVES) {
      expect(move.id).toMatch(UUID_V7_PATTERN);
    }
  });

  it("has unique, contiguous order values", () => {
    const orders = NOTATION_MOVES.map((m) => m.order).sort((a, b) => a - b);
    expect(orders).toEqual(orders.map((_, i) => i + 1));
  });
});
