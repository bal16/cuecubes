import { NOTATION_MOVES } from "../data/notation";
import type { NotationMove } from "../types/notation-move";
import type { PuzzleId } from "@/types/puzzle-id";

/**
 * Data-access boundary for notation moves. Implemented today by the
 * local curated dataset; see `AlgorithmRepository` for the pattern.
 */
export interface NotationRepository {
  list(puzzleId?: PuzzleId): Promise<NotationMove[]>;
  getByToken(token: string, puzzleId?: PuzzleId): Promise<NotationMove | null>;
}

export const localNotationRepository: NotationRepository = {
  async list(puzzleId) {
    return NOTATION_MOVES.filter((move) => !puzzleId || move.puzzleId === puzzleId).sort(
      (a, b) => a.order - b.order,
    );
  },

  async getByToken(token, puzzleId) {
    // Tokens are case-sensitive in WCA notation ("R" face vs "r" wide),
    // so matching is exact.
    return (
      NOTATION_MOVES.find(
        (move) => move.token === token && (!puzzleId || move.puzzleId === puzzleId),
      ) ?? null
    );
  },
};
