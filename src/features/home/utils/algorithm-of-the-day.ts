import type { PuzzleId } from "@/types/puzzle-id";

export function pickAlgorithmOfDay<T>(items: readonly T[], date: Date): T {
  const key = date.toISOString().slice(0, 10);
  let hash = 0;
  for (const ch of key) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return items[hash % items.length];
}

interface AlgorithmOfDayCandidate {
  puzzleId: PuzzleId;
  slug: string;
}

/** Beginner-friendly pool: every puzzle contributes, but Megaminx only its EO/EP starter cases. */
export function isAlgorithmOfDayEligible(candidate: AlgorithmOfDayCandidate): boolean {
  if (candidate.puzzleId !== "megaminx") {
    return true;
  }
  return candidate.slug.includes("-ll-eo-") || candidate.slug.includes("-ll-ep-");
}
