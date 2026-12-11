import type { ContentPuzzleId } from "@/types/puzzle-id";

import type { Algorithm } from "../types/algorithm";

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, " ")
    .trim()
    .replace(/\s+/gu, " ");
}

function compact(text: string): string {
  return normalize(text).replaceAll(" ", "");
}

export function scoreAlgorithm(
  algorithm: Algorithm,
  query: string,
  activePuzzle: ContentPuzzleId,
): number {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) {
    return 0;
  }
  const compactQuery = compact(query);
  const name = normalize(algorithm.name);
  let score = 0;

  if (name === normalizedQuery) {
    score = Math.max(score, 100);
  }
  if (compact(algorithm.name) === compactQuery) {
    score = Math.max(score, 95);
  }
  if (name.startsWith(normalizedQuery)) {
    score = Math.max(score, 80);
  }
  if (name.includes(normalizedQuery)) {
    score = Math.max(score, 70);
  }

  for (const alias of algorithm.aliases ?? []) {
    const normalizedAlias = normalize(alias);
    if (normalizedAlias === normalizedQuery) {
      score = Math.max(score, 90);
    } else if (normalizedAlias.startsWith(normalizedQuery)) {
      score = Math.max(score, 75);
    } else if (normalizedAlias.includes(normalizedQuery)) {
      score = Math.max(score, 65);
    }
  }

  const slug = normalize(algorithm.slug);
  if (slug.includes(normalizedQuery) || compact(algorithm.slug).includes(compactQuery)) {
    score = Math.max(score, 60);
  }

  if (compactQuery.length >= 2 && compact(algorithm.alg).includes(compactQuery)) {
    score = Math.max(score, 50);
  }

  const haystack = [
    name,
    slug,
    normalize(algorithm.category),
    normalize(algorithm.puzzleId),
    ...(algorithm.aliases ?? []).map(normalize),
  ].join(" ");
  if (normalizedQuery.split(" ").every((token) => haystack.includes(token))) {
    score = Math.max(score, 40);
  }

  if (score > 0 && algorithm.puzzleId === activePuzzle) {
    score += 5;
  }
  return score;
}

export function searchAlgorithms(
  algorithms: readonly Algorithm[],
  query: string,
  activePuzzle: ContentPuzzleId,
  limit = 20,
): Algorithm[] {
  if (!normalize(query)) {
    return [];
  }
  return algorithms
    .map((algorithm) => ({ algorithm, score: scoreAlgorithm(algorithm, query, activePuzzle) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.algorithm.name.localeCompare(b.algorithm.name))
    .slice(0, limit)
    .map((entry) => entry.algorithm);
}
