import type { PuzzleId } from "@/types/puzzle-id";

export type AlgorithmCategory =
  | "OLL"
  | "PLL"
  | "PBL"
  | "LL"
  | "EDGES"
  | "PARITY"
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
  recognition: string;
  fingertricks?: string;
  mirrorOf?: string;
  prerequisites?: string[];
  order: number;
}
