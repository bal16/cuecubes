import type { PuzzleId } from "@/types/puzzle-id";

/**
 * One notation move (face, wide, slice, or whole-cube rotation).
 * Plain serializable data only (CMS/database-ready): `id` is a UUIDv7
 * primary key; `token` is the base WCA notation token, e.g. "R", "r", "M".
 */
export interface NotationMove {
  /** UUIDv7 primary key (RFC 9562). Generated once, stored literally. */
  id: string;
  /** Base move token in WCA notation, e.g. "R", "r", "M", "x". */
  token: string;
  puzzleId: PuzzleId;
  /** Short English name, e.g. "Right face". */
  name: string;
  /** What the move does, in plain English. */
  description: string;
  /** Explicit display/learning order. */
  order: number;
}
