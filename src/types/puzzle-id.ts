/**
 * Puzzle identifiers shared across features. Values mirror cubing.js
 * `PuzzleID`s; defined locally so domain types never import `cubing/*`.
 */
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
