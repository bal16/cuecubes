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

function parseCategory(value: unknown): AlgorithmCategory | undefined {
  return value === "OLL" ||
    value === "PLL" ||
    value === "PBL" ||
    value === "COLL" ||
    value === "ZBLL"
    ? value
    : undefined;
}

export const Route = createFileRoute("/_app/algorithms/")({
  validateSearch: (search: Record<string, unknown>) => ({
    puzzle: parsePuzzleId(search.puzzle),
    category: parseCategory(search.category),
  }),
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
