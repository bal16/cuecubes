import { ALGORITHMS } from "../data/algorithms";
import type { Algorithm, AlgorithmCategory } from "../types/algorithm";
import type { PuzzleId } from "@/types/puzzle-id";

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

function matchesSearch(algorithm: Algorithm, search: string): boolean {
  const needle = search.toLowerCase();
  const haystacks = [algorithm.name, algorithm.slug, ...(algorithm.aliases ?? [])];
  return haystacks.some((text) => text.toLowerCase().includes(needle));
}

export const localAlgorithmRepository: AlgorithmRepository = {
  async list(filter) {
    return ALGORITHMS.filter((algorithm) => {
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
    }).sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order);
  },

  async getBySlug(slug) {
    return ALGORITHMS.find((algorithm) => algorithm.slug === slug) ?? null;
  },

  async getById(id) {
    return ALGORITHMS.find((algorithm) => algorithm.id === id) ?? null;
  },
};
