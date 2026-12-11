import { isContentPuzzleId, type ContentPuzzleId } from "@/types/puzzle-id";

import type { TimerEntry } from "../stores/timer-store";

export interface SharePayload {
  timeMs: number;
  puzzleId: ContentPuzzleId;
  scramble: string;
  createdAt: string;
}

const MAX_SCRAMBLE_LENGTH = 4096;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToBytes(value: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(value)) {
    return null;
  }
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  try {
    const binary = atob(padded);
    return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  } catch {
    return null;
  }
}

export function encodeSharePayload(entry: TimerEntry): string {
  const json = JSON.stringify({
    t: entry.timeMs,
    p: entry.puzzleId,
    s: entry.scramble,
    d: entry.createdAt,
  });
  return bytesToBase64Url(new TextEncoder().encode(json));
}

export function decodeSharePayload(value: string): SharePayload | null {
  const bytes = base64UrlToBytes(value);
  if (bytes === null) {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
  if (!isRecord(parsed)) {
    return null;
  }
  const { t, p, s, d } = parsed;
  if (
    typeof t !== "number" ||
    !Number.isFinite(t) ||
    t <= 0 ||
    !isContentPuzzleId(p) ||
    typeof s !== "string" ||
    s.length === 0 ||
    s.length > MAX_SCRAMBLE_LENGTH ||
    typeof d !== "string" ||
    d.length === 0
  ) {
    return null;
  }
  return { timeMs: t, puzzleId: p, scramble: s, createdAt: d };
}

export function buildShareUrl(entry: TimerEntry, baseUrl: string): string {
  return `${baseUrl}?result=${encodeSharePayload(entry)}`;
}
