import { describe, expect, it } from "vitest";

import type { TimerEntry } from "../stores/timer-store";
import { buildShareUrl, decodeSharePayload, encodeSharePayload } from "./share-payload";

const ENTRY: TimerEntry = {
  id: "entry-1",
  puzzleId: "3x3x3",
  scramble: "R U R' U R U2' R'",
  timeMs: 12340,
  createdAt: "2026-12-11T10:00:00.000Z",
};

function base64UrlOf(text: string): string {
  return btoa(unescape(encodeURIComponent(text)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

describe("encodeSharePayload / decodeSharePayload", () => {
  it("round-trips a 3x3x3 entry", () => {
    const decoded = decodeSharePayload(encodeSharePayload(ENTRY));
    expect(decoded).toEqual({
      timeMs: ENTRY.timeMs,
      puzzleId: ENTRY.puzzleId,
      scramble: ENTRY.scramble,
      createdAt: ENTRY.createdAt,
    });
  });

  it("round-trips a scramble with unicode", () => {
    const entry: TimerEntry = { ...ENTRY, scramble: "R U é' — ｱｲ" };
    expect(decodeSharePayload(encodeSharePayload(entry))?.scramble).toBe(entry.scramble);
  });

  it("returns null for malformed values", () => {
    expect(decodeSharePayload("")).toBeNull();
    expect(decodeSharePayload("not!base64!")).toBeNull();
    expect(decodeSharePayload(base64UrlOf("not json"))).toBeNull();
    expect(decodeSharePayload(base64UrlOf('{"t":"fast","p":"3x3x3","s":"R","d":"x"}'))).toBeNull();
    expect(decodeSharePayload(base64UrlOf('{"t":100,"p":"999x999","s":"R","d":"x"}'))).toBeNull();
    expect(decodeSharePayload(base64UrlOf('{"t":0,"p":"3x3x3","s":"R","d":"x"}'))).toBeNull();
    expect(decodeSharePayload(base64UrlOf('{"t":100,"p":"3x3x3"}'))).toBeNull();
    expect(
      decodeSharePayload(
        base64UrlOf(JSON.stringify({ t: 100, p: "3x3x3", s: "R ".repeat(5000), d: "x" })),
      ),
    ).toBeNull();
  });

  it("buildShareUrl appends the encoded payload", () => {
    const url = buildShareUrl(ENTRY, "http://127.0.0.1:5173/timer");
    expect(url.startsWith("http://127.0.0.1:5173/timer?result=")).toBe(true);
    const param = new URL(url).searchParams.get("result");
    expect(param).not.toBeNull();
    expect(decodeSharePayload(param ?? "")?.timeMs).toBe(ENTRY.timeMs);
  });
});
