// Local mirror of cubing.js PuzzleID values; domain types must not import cubing.
export type PuzzleId =
  | "2x2x2"
  | "3x3x3"
  | "4x4x4"
  | "5x5x5"
  | "6x6x6"
  | "7x7x7"
  | "megaminx"
  | "pyraminx"
  | "skewb"
  | "clock"
  | "square1"
  | "fto";

/** Puzzles with a curated dataset in this app; the puzzle switcher offers only these. */
export const CONTENT_PUZZLE_IDS = [
  "3x3x3",
  "2x2x2",
  "pyraminx",
  "megaminx",
  "4x4x4",
] as const satisfies readonly PuzzleId[];

export type ContentPuzzleId = (typeof CONTENT_PUZZLE_IDS)[number];

export function isContentPuzzleId(value: unknown): value is ContentPuzzleId {
  return typeof value === "string" && (CONTENT_PUZZLE_IDS as readonly string[]).includes(value);
}
