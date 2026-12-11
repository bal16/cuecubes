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

/**
 * Beginner-friendly pool: every puzzle contributes, but Megaminx only its EO/EP starter
 * cases, and the 4x4 pairing trigger (a setup-dependent slice trigger) never features.
 */
export function isAlgorithmOfDayEligible(candidate: AlgorithmOfDayCandidate): boolean {
  if (candidate.puzzleId === "megaminx") {
    return candidate.slug.includes("-ll-eo-") || candidate.slug.includes("-ll-ep-");
  }
  if (candidate.puzzleId === "4x4x4") {
    return !candidate.slug.includes("trigger");
  }
  return true;
}
