import type { NotationMove } from "../types/notation-move";
import { isContentPuzzleId, type ContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

export interface NotationRepository {
  list(puzzleId?: PuzzleId): Promise<NotationMove[]>;
  getByToken(token: string, puzzleId?: PuzzleId): Promise<NotationMove | null>;
}

type PuzzleDataLoader = () => Promise<NotationMove[]>;

const PUZZLE_LOADERS: Record<ContentPuzzleId, PuzzleDataLoader> = {
  "3x3x3": () => import("../data/notation/3x3x3").then((module) => module.NOTATION_MOVES),
  "2x2x2": () => import("../data/notation/2x2x2").then((module) => module.NOTATION_MOVES),
  pyraminx: () => import("../data/notation/pyraminx").then((module) => module.NOTATION_MOVES),
  megaminx: () => import("../data/notation/megaminx").then((module) => module.NOTATION_MOVES),
  "4x4x4": () => import("../data/notation/4x4x4").then((module) => module.NOTATION_MOVES),
};

async function loadPuzzle(puzzleId: ContentPuzzleId): Promise<NotationMove[]> {
  return PUZZLE_LOADERS[puzzleId]();
}

async function loadAll(): Promise<NotationMove[]> {
  const parts = await Promise.all(Object.values(PUZZLE_LOADERS).map((load) => load()));
  return parts.flat();
}

export const localNotationRepository: NotationRepository = {
  async list(puzzleId) {
    const source =
      puzzleId && isContentPuzzleId(puzzleId) ? await loadPuzzle(puzzleId) : await loadAll();
    return source
      .filter((move) => !puzzleId || move.puzzleId === puzzleId)
      .sort((a, b) => a.order - b.order);
  },

  async getByToken(token, puzzleId) {
    const source =
      puzzleId && isContentPuzzleId(puzzleId) ? await loadPuzzle(puzzleId) : await loadAll();
    // Exact match: tokens are case-sensitive ("R" face vs "r" wide).
    return (
      source.find((move) => move.token === token && (!puzzleId || move.puzzleId === puzzleId)) ??
      null
    );
  },
};
