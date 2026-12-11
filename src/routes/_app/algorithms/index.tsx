import { createFileRoute } from "@tanstack/react-router";

import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { AlgorithmCatalogScreen } from "@/features/algorithm-catalog/screens/AlgorithmCatalogScreen";
import type { AlgorithmCategory } from "@/features/algorithm-catalog/types/algorithm";
import type { PuzzleId } from "@/types/puzzle-id";

const PUZZLE_IDS: PuzzleId[] = [
  "2x2x2",
  "3x3x3",
  "4x4x4",
  "5x5x5",
  "6x6x6",
  "7x7x7",
  "megaminx",
  "pyraminx",
  "skewb",
  "clock",
  "square1",
  "fto",
];

function parsePuzzleId(value: unknown): PuzzleId {
  return typeof value === "string" && PUZZLE_IDS.includes(value as PuzzleId)
    ? (value as PuzzleId)
    : "3x3x3";
}

const CATEGORIES_BY_PUZZLE: Partial<Record<PuzzleId, AlgorithmCategory[]>> = {
  "3x3x3": ["F2L", "OLL", "PLL", "COLL", "ZBLL"],
  "2x2x2": ["OLL", "PBL"],
  pyraminx: ["LL"],
  megaminx: ["LL", "OLL", "PLL"],
  "4x4x4": ["EDGES", "PARITY", "OLL", "PLL"],
};

function parseCategory(value: unknown, puzzle: PuzzleId): AlgorithmCategory | undefined {
  const valid = CATEGORIES_BY_PUZZLE[puzzle] ?? ["OLL", "PLL", "COLL", "ZBLL"];
  return valid.includes(value as AlgorithmCategory) ? (value as AlgorithmCategory) : undefined;
}

export const Route = createFileRoute("/_app/algorithms/")({
  validateSearch: (search: Record<string, unknown>) => {
    const puzzle = parsePuzzleId(search.puzzle);
    return { puzzle, category: parseCategory(search.category, puzzle) };
  },
  loaderDeps: ({ search }) => ({ puzzle: search.puzzle, category: search.category }),
  loader: async ({ deps }) =>
    localAlgorithmRepository.list({
      puzzleId: deps.puzzle,
      category: deps.category,
    }),
  component: AlgorithmCatalogRoute,
});

function AlgorithmCatalogRoute() {
  const algorithms = Route.useLoaderData();
  const { category, puzzle } = Route.useSearch();
  return (
    <AlgorithmCatalogScreen algorithms={algorithms} activeCategory={category} puzzleId={puzzle} />
  );
}
