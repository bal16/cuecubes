import { describe, expect, it } from "vitest";

import type { TimerEntry } from "../stores/timer-store";
import { buildShareText, canShareFiles, shareFilename } from "./share-actions";
import type { ShareCardStats } from "./share-card";

const ENTRY: TimerEntry = {
  id: "entry-1",
  puzzleId: "3x3x3",
  scramble: "R U R' U",
  timeMs: 12340,
  createdAt: "2026-12-11T10:00:00.000Z",
};

function fakeFile(): File {
  return new File(["x"], "card.png", { type: "image/png" });
}

describe("canShareFiles", () => {
  it("true only when canShare accepts files", () => {
    const yes = { canShare: () => true } as unknown as Navigator;
    const no = { canShare: () => false } as unknown as Navigator;
    const missing = {} as unknown as Navigator;
    const throwing = {
      canShare: () => {
        throw new Error("nope");
      },
    } as unknown as Navigator;
    expect(canShareFiles(yes, fakeFile())).toBe(true);
    expect(canShareFiles(no, fakeFile())).toBe(false);
    expect(canShareFiles(missing, fakeFile())).toBe(false);
    expect(canShareFiles(throwing, fakeFile())).toBe(false);
  });
});

describe("shareFilename", () => {
  it("encodes aspect and background variant", () => {
    expect(shareFilename(ENTRY, "square", { background: "solid", hatch: true })).toBe(
      "cuecubes-3x3x3-12340-square.png",
    );
    expect(shareFilename(ENTRY, "story", { background: "transparent", hatch: false })).toBe(
      "cuecubes-3x3x3-12340-story-transparent.png",
    );
    expect(shareFilename(ENTRY, "landscape", { background: "transparent", hatch: true })).toBe(
      "cuecubes-3x3x3-12340-landscape-transparent-hatch.png",
    );
    expect(shareFilename(ENTRY, "square", { background: "solid", hatch: false })).toBe(
      "cuecubes-3x3x3-12340-square-plain.png",
    );
  });
});

describe("buildShareText", () => {
  it("includes puzzle, time, Ao5 and PB marker when present", () => {
    const stats: ShareCardStats = { bestMs: 11000, ao5Ms: 14020, isBest: true };
    const text = buildShareText(ENTRY, stats, "en");
    expect(text).toContain("3X3X3");
    expect(text).toContain("12.340");
    expect(text).toContain("Ao5 14.020");
    expect(text).toContain("PB");
  });

  it("omits Ao5 and PB when absent", () => {
    const stats: ShareCardStats = { bestMs: null, ao5Ms: null, isBest: false };
    const text = buildShareText(ENTRY, stats, "en");
    expect(text).toContain("12.340");
    expect(text).not.toContain("Ao5");
    expect(text).not.toContain("PB");
  });
});
