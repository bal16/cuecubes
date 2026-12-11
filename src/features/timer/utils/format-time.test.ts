import { describe, expect, it } from "vitest";

import { formatTime } from "./format-time";

describe("formatTime", () => {
  it("formats sub-minute times as seconds with three decimals", () => {
    expect(formatTime(0)).toBe("0.000");
    expect(formatTime(12345)).toBe("12.345");
    expect(formatTime(59999)).toBe("59.999");
  });

  it("formats longer times as minutes and zero-padded seconds", () => {
    expect(formatTime(60000)).toBe("1:00.000");
    expect(formatTime(61234)).toBe("1:01.234");
    expect(formatTime(600000)).toBe("10:00.000");
  });

  it("clamps negative and non-finite values to zero", () => {
    expect(formatTime(-5)).toBe("0.000");
    expect(formatTime(Number.NaN)).toBe("0.000");
  });
});
