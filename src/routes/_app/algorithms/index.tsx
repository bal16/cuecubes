import { createFileRoute, redirect } from "@tanstack/react-router";

import { localAlgorithmRepository } from "@/features/algorithm-catalog/api/algorithm-repository";
import { AlgorithmCatalogScreen } from "@/features/algorithm-catalog/screens/AlgorithmCatalogScreen";
import type { AlgorithmCategory } from "@/features/algorithm-catalog/types/algorithm";
import { isIndexedPuzzleHub } from "@/lib/indexing";
import { buildPageMetadata } from "@/lib/page-metadata";
import { isContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

const CATEGORIES_BY_PUZZLE: Partial<Record<PuzzleId, AlgorithmCategory[]>> = {
  "3x3x3": ["F2L", "OLL", "PLL", "PATTERNS", "COLL", "ZBLL"],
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
  validateSearch: (
    search: Record<string, unknown>,
  ): { puzzle?: PuzzleId; category?: AlgorithmCategory } => {
    const puzzle = isContentPuzzleId(search.puzzle) ? search.puzzle : undefined;
    return { puzzle, category: parseCategory(search.category, puzzle ?? "3x3x3") };
  },
  loaderDeps: ({ search }) => ({ puzzle: search.puzzle, category: search.category }),
  loader: async ({ deps }) => {
    if (!deps.puzzle) {
      throw redirect({
        to: "/algorithms",
        search: { puzzle: "3x3x3", category: deps.category },
      });
    }
    return localAlgorithmRepository.list({
      puzzleId: deps.puzzle,
      category: deps.category,
    });
  },
  head: ({ match }) => {
    const puzzle = match.search.puzzle ?? "3x3x3";
    const category = match.search.category;
    const title = category ? `${category} algorithms (${puzzle})` : `Algorithms (${puzzle})`;
    const description = category
      ? `Browse ${category} algorithms for ${puzzle} with pattern thumbnails and interactive 3D playback.`
      : `Browse algorithms for ${puzzle} with pattern thumbnails and interactive 3D playback.`;
    const path = category
      ? `/algorithms?puzzle=${puzzle}&category=${category}`
      : `/algorithms?puzzle=${puzzle}`;
    return buildPageMetadata({
      title,
      description,
      path,
      noindex: category !== undefined || !isIndexedPuzzleHub(puzzle),
    });
  },
  component: AlgorithmCatalogRoute,
});

function AlgorithmCatalogRoute() {
  const algorithms = Route.useLoaderData();
  const { category, puzzle: puzzleParam } = Route.useSearch();
  const puzzle = puzzleParam ?? "3x3x3";
  return (
    <AlgorithmCatalogScreen algorithms={algorithms} activeCategory={category} puzzleId={puzzle} />
  );
}
