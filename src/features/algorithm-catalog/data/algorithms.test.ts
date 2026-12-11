import { Alg } from "cubing/alg";
import { describe, expect, it } from "vitest";

import { ALGORITHMS } from "./algorithms";

const UUID_V7_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("algorithm dataset", () => {
  it("contains the 3x3x3 and 2x2x2 Ortega sets", () => {
    const count = (puzzleId: string, category: string) =>
      ALGORITHMS.filter((a) => a.puzzleId === puzzleId && a.category === category).length;
    expect(count("3x3x3", "F2L")).toBe(41);
    expect(count("3x3x3", "OLL")).toBe(57);
    expect(count("3x3x3", "PLL")).toBe(21);
    expect(count("3x3x3", "PATTERNS")).toBe(17);
    expect(count("2x2x2", "OLL")).toBe(7);
    expect(count("2x2x2", "PBL")).toBe(8);
    expect(count("pyraminx", "LL")).toBe(5);
    expect(count("megaminx", "LL")).toBe(32);
    expect(count("megaminx", "OLL")).toBe(36);
    expect(count("megaminx", "PLL")).toBe(25);
    expect(count("4x4x4", "EDGES")).toBe(2);
    expect(count("4x4x4", "PARITY")).toBe(14);
    expect(count("4x4x4", "OLL")).toBe(57);
    expect(count("4x4x4", "PLL")).toBe(21);
  });

  it("parses every alg with the cubing Alg parser", () => {
    for (const algorithm of ALGORITHMS) {
      expect(() => new Alg(algorithm.alg), algorithm.slug).not.toThrow();
    }
  });

  it("gives every entity a unique UUIDv7 id and unique slug", () => {
    const ids = new Set(ALGORITHMS.map((a) => a.id));
    const slugs = new Set(ALGORITHMS.map((a) => a.slug));
    expect(ids.size).toBe(ALGORITHMS.length);
    expect(slugs.size).toBe(ALGORITHMS.length);
    for (const algorithm of ALGORITHMS) {
      expect(algorithm.id).toMatch(UUID_V7_PATTERN);
    }
  });

  it("prefixes every slug with its puzzleId", () => {
    for (const algorithm of ALGORITHMS) {
      expect(algorithm.slug.startsWith(`${algorithm.puzzleId}-`)).toBe(true);
    }
  });

  it("gives every entry source-language recognition text", () => {
    for (const algorithm of ALGORITHMS) {
      expect(algorithm.recognition.en.trim(), algorithm.slug).not.toBe("");
    }
  });

  it("has unique, contiguous order values per puzzle and category", () => {
    const groups = new Map<string, number[]>();
    for (const algorithm of ALGORITHMS) {
      const key = `${algorithm.puzzleId}:${algorithm.category}`;
      groups.set(key, [...(groups.get(key) ?? []), algorithm.order]);
    }
    for (const orders of groups.values()) {
      const sorted = [...orders].sort((a, b) => a - b);
      expect(sorted).toEqual(sorted.map((_, i) => i + 1));
    }
  });
});
