import { useCallback, useRef, useState, type Dispatch, type SetStateAction } from "react";

import { generateRandomScramble } from "@/components/cube/CubeViewer";
import type { ContentPuzzleId } from "@/types/puzzle-id";

import { generateScramble } from "../utils/scramble";

export interface UseScrambleLoaderResult {
  scramble: string | null;
  loadScramble: (puzzleId: ContentPuzzleId) => Promise<void>;
  setScramble: Dispatch<SetStateAction<string | null>>;
}

export function useScrambleLoader(): UseScrambleLoaderResult {
  const [scramble, setScramble] = useState<string | null>(null);
  const scrambleRequestRef = useRef(0);

  const loadScramble = useCallback(async (puzzleId: ContentPuzzleId) => {
    const requestId = ++scrambleRequestRef.current;
    setScramble(null);
    let nextScramble: string;
    try {
      nextScramble = await generateRandomScramble(puzzleId);
    } catch {
      nextScramble = generateScramble(puzzleId);
    }
    if (scrambleRequestRef.current === requestId) {
      setScramble(nextScramble);
    }
  }, []);

  return { scramble, loadScramble, setScramble };
}
