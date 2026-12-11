import { describe, expect, it } from "vitest";

import { validateAlg } from "./validate-alg";

describe("validateAlg", () => {
  it("accepts and expands a valid algorithm", () => {
    expect(validateAlg("R U R' U R U2' R'")).toEqual({
      ok: true,
      alg: "R U R' U R U2' R'",
    });
    expect(validateAlg("(R U R' U')3").ok).toBe(true);
  });

  it("rejects moves outside 3x3 notation", () => {
    expect(validateAlg("R Q").ok).toBe(false);
    expect(validateAlg("R Z9").ok).toBe(false);
  });

  it("rejects empty input", () => {
    expect(validateAlg("   ").ok).toBe(false);
  });
});
