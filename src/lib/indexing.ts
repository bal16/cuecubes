/**
 * Which pages are offered to search engines, and which ship `noindex, follow`
 * until their content is enriched. Rationale and revert path: docs/seo-indexing.md.
 */
export const INDEXED_PUZZLE_IDS = ["3x3x3"] as const;

const INDEXED_ALGORITHM_CATEGORIES_BY_PUZZLE: Readonly<Record<string, readonly string[]>> = {
  "3x3x3": ["OLL", "PLL"],
};

/** Notation pages are ~35 words each, so none is indexed yet. */
const INDEXED_NOTATION_PUZZLE_IDS: readonly string[] = [];

export function isIndexedPuzzleHub(puzzleId: string): boolean {
  return (INDEXED_PUZZLE_IDS as readonly string[]).includes(puzzleId);
}

export function isIndexedAlgorithmPage(page: { puzzleId: string; category: string }): boolean {
  const categories = INDEXED_ALGORITHM_CATEGORIES_BY_PUZZLE[page.puzzleId] ?? [];
  return categories.includes(page.category);
}

export function isIndexedNotationPage(puzzleId: string): boolean {
  return INDEXED_NOTATION_PUZZLE_IDS.includes(puzzleId);
}
