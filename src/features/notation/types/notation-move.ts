import type { LocalizedText } from "@/i18n/messages";
import type { PuzzleId } from "@/types/puzzle-id";

export interface NotationMove {
  /** UUIDv7; generated once, stored literally. */
  id: string;
  token: string;
  puzzleId: PuzzleId;
  name: string;
  description: LocalizedText;
  order: number;
}
