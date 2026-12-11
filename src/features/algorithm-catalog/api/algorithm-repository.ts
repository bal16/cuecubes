import type { Algorithm, AlgorithmCategory } from "../types/algorithm";
import { isContentPuzzleId, type ContentPuzzleId, type PuzzleId } from "@/types/puzzle-id";

export interface AlgorithmFilter {
  puzzleId?: PuzzleId;
  category?: AlgorithmCategory;
  search?: string;
}

export interface AlgorithmRepository {
  list(filter?: AlgorithmFilter): Promise<Algorithm[]>;
  getBySlug(slug: string): Promise<Algorithm | null>;
  getById(id: string): Promise<Algorithm | null>;
}

type PuzzleDataLoader = () => Promise<Algorithm[]>;

const PUZZLE_LOADERS: Record<ContentPuzzleId, PuzzleDataLoader[]> = {
  "3x3x3": [
    () => import("../data/algorithms/3x3x3-f2l").then((module) => module.ALGORITHMS),
    () => import("../data/algorithms/3x3x3-oll").then((module) => module.ALGORITHMS),
    () => import("../data/algorithms/3x3x3-pll").then((module) => module.ALGORITHMS),
    () => import("../data/algorithms/3x3x3-patterns").then((module) => module.ALGORITHMS),
  ],
  "2x2x2": [
    () => import("../data/algorithms/2x2x2-oll").then((module) => module.ALGORITHMS),
    () => import("../data/algorithms/2x2x2-pbl").then((module) => module.ALGORITHMS),
  ],
  pyraminx: [() => import("../data/algorithms/pyraminx-ll").then((module) => module.ALGORITHMS)],
  megaminx: [
    () => import("../data/algorithms/megaminx-ll").then((module) => module.ALGORITHMS),
    () => import("../data/algorithms/megaminx-oll").then((module) => module.ALGORITHMS),
    () => import("../data/algorithms/megaminx-pll").then((module) => module.ALGORITHMS),
  ],
  "4x4x4": [
    () => import("../data/algorithms/4x4x4-edges").then((module) => module.ALGORITHMS),
    () => import("../data/algorithms/4x4x4-parity").then((module) => module.ALGORITHMS),
    () => import("../data/algorithms/4x4x4-oll").then((module) => module.ALGORITHMS),
    () => import("../data/algorithms/4x4x4-pll").then((module) => module.ALGORITHMS),
  ],
};

async function loadPuzzle(puzzleId: ContentPuzzleId): Promise<Algorithm[]> {
  const parts = await Promise.all(PUZZLE_LOADERS[puzzleId].map((load) => load()));
  return parts.flat();
}

async function loadAll(): Promise<Algorithm[]> {
  const parts = await Promise.all(
    Object.values(PUZZLE_LOADERS)
      .flat()
      .map((load) => load()),
  );
  return parts.flat();
}

function matchesSearch(algorithm: Algorithm, search: string): boolean {
  const needle = search.toLowerCase();
  const haystacks = [algorithm.name, algorithm.slug, ...(algorithm.aliases ?? [])];
  return haystacks.some((text) => text.toLowerCase().includes(needle));
}

export const localAlgorithmRepository: AlgorithmRepository = {
  async list(filter) {
    const source =
      filter?.puzzleId && isContentPuzzleId(filter.puzzleId)
        ? await loadPuzzle(filter.puzzleId)
        : await loadAll();
    return source
      .filter((algorithm) => {
        if (filter?.puzzleId && algorithm.puzzleId !== filter.puzzleId) {
          return false;
        }
        if (filter?.category && algorithm.category !== filter.category) {
          return false;
        }
        if (filter?.search && !matchesSearch(algorithm, filter.search)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order);
  },

  async getBySlug(slug) {
    const puzzleId = slug.split("-")[0];
    const source = isContentPuzzleId(puzzleId) ? await loadPuzzle(puzzleId) : await loadAll();
    return source.find((algorithm) => algorithm.slug === slug) ?? null;
  },

  async getById(id) {
    const source = await loadAll();
    return source.find((algorithm) => algorithm.id === id) ?? null;
  },
};
