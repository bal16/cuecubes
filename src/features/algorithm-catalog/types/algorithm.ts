import type { LocalizedText } from "@/i18n/messages";
import type { PuzzleId } from "@/types/puzzle-id";

export type AlgorithmCategory =
  | "OLL"
  | "PLL"
  | "PBL"
  | "LL"
  | "EDGES"
  | "PARITY"
  | "PATTERNS"
  | "COLL"
  | "ZBLL"
  | "CMLL"
  | "F2L";

export interface Algorithm {
  /** UUIDv7; generated once, stored literally. */
  id: string;
  slug: string;
  puzzleId: PuzzleId;
  name: string;
  aliases?: string[];
  category: AlgorithmCategory;
  alg: string;
  setupAlg?: string;
  stickering?: string;
  recognition: LocalizedText;
  fingertricks?: LocalizedText;
  mirrorOf?: string;
  prerequisites?: string[];
  order: number;
}
