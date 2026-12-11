import type { PuzzleId } from "@/types/puzzle-id";

export interface NotationMove {
  /** UUIDv7; generated once, stored literally. */
  id: string;
  token: string;
  puzzleId: PuzzleId;
  name: string;
  description: string;
  order: number;
}
