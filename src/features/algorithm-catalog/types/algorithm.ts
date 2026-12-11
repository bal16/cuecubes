import type { PuzzleId } from "@/types/puzzle-id";

export type AlgorithmCategory = "OLL" | "PLL" | "COLL" | "ZBLL" | "CMLL" | "F2L";

/**
 * One curated algorithm. Plain serializable data only (CMS/database-ready):
 * `id` is a UUIDv7 primary key generated once at curation time, `slug` is
 * the human-readable unique handle used in URLs and cross-references.
 */
export interface Algorithm {
  /** UUIDv7 primary key (RFC 9562). Generated once, stored literally. */
  id: string;
  /** `${puzzleId}-${slug}`, e.g. "3x3x3-oll-21". Unique across puzzles. */
  slug: string;
  puzzleId: PuzzleId;
  name: string;
  aliases?: string[];
  category: AlgorithmCategory;
  /** WCA/SiGN notation, spaces between moves. */
  alg: string;
  /** Optional setup algorithm that generates the case from solved. */
  setupAlg?: string;
  /** cubing.js stickering value valid for this puzzle, if any. */
  stickering?: string;
  /** How to recognize this case. English copy. */
  recognition: string;
  fingertricks?: string;
  /** Slug of the mirror algorithm, if one exists in the dataset. */
  mirrorOf?: string;
  /** Slugs of prerequisite algorithms. */
  prerequisites?: string[];
  /** Explicit learning/display order within puzzle + category. */
  order: number;
}
