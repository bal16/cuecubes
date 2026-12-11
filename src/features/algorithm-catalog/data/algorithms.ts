import type { Algorithm } from "../types/algorithm";
import { ALGORITHMS as threeByThreeOllAlgorithms } from "./algorithms/3x3x3-oll";
import { ALGORITHMS as threeByThreePllAlgorithms } from "./algorithms/3x3x3-pll";
import { ALGORITHMS as twoByTwoOllAlgorithms } from "./algorithms/2x2x2-oll";
import { ALGORITHMS as twoByTwoPblAlgorithms } from "./algorithms/2x2x2-pbl";
import { ALGORITHMS as pyraminxLlAlgorithms } from "./algorithms/pyraminx-ll";
import { ALGORITHMS as megaminxLlAlgorithms } from "./algorithms/megaminx-ll";
import { ALGORITHMS as fourByFourEdgesAlgorithms } from "./algorithms/4x4x4-edges";
import { ALGORITHMS as fourByFourParityAlgorithms } from "./algorithms/4x4x4-parity";
import { ALGORITHMS as megaminxOllAlgorithms } from "./algorithms/megaminx-oll";
import { ALGORITHMS as megaminxPllAlgorithms } from "./algorithms/megaminx-pll";
import { ALGORITHMS as fourByFourOllAlgorithms } from "./algorithms/4x4x4-oll";
import { ALGORITHMS as fourByFourPllAlgorithms } from "./algorithms/4x4x4-pll";
import { ALGORITHMS as threeByThreeF2lAlgorithms } from "./algorithms/3x3x3-f2l";
import { ALGORITHMS as threeByThreePatternAlgorithms } from "./algorithms/3x3x3-patterns";

/** Bump on shape change. */
export const DATASET_VERSION = 2;

// Source: Speedsolving wiki OLL/PLL and Pyraminx algorithms (accessed 2026-12-11) and OLL/PBL (2x2x2), first-listed alg per case, pre-AUF stripped, repeats expanded; Megaminx last-layer sets (EO/CO/EP/CP) from SpeedCubeDB. Every 2x2x2, Pyraminx and Megaminx alg was verified on the cubing.js kpuzzle to produce its named case effect. (Megaminx CP 8 includes a whole-cube rotation setup; a few Megaminx LL algs rotate uniform pentagon centers, which is invisible.; Megaminx recognition text is derived from each case's orientation/permutation pattern around the last face on the cubing.js kpuzzle. 4x4x4 reduction core algs verified on the cubing.js kpuzzle for their primary edge effect; centers are same-color pieces, so center permutation alone is not a visible effect. Megaminx algs containing whole-cube rotations were rewritten rotation-free by conjugation where the rotation is bracketed (CP 7), or keep a trailing rotation (OLL C, CP 8); the Big Block OLL case whose only published alg needs an x rotation (unplayable in cubing.js) is omitted. 4x4x4 OLL/PLL are mechanical wide-move conversions of the 3x3x3 sets (verified by TwistyPlayer end-state on samples); PLL parity cases with whole-cube rotations are omitted for the same playback reason. F2L (3x3x3) first-listed rotation-free verified alg per case from the Speedsolving wiki F2L page, with whole-cube rotations conjugated away; recognition derived from the case pattern on the cubing.js kpuzzle. 3x3x3 OLL/PLL recognition likewise derived from kpuzzle case patterns (edge orientation shape and corner twists for OLL; permutation cycles for PLL). 3x3x3 Patterns sequences from the KewbzUK pattern guide, descriptions original.)
export const ALGORITHMS: Algorithm[] = [
  ...threeByThreeOllAlgorithms,
  ...threeByThreePllAlgorithms,
  ...twoByTwoOllAlgorithms,
  ...twoByTwoPblAlgorithms,
  ...pyraminxLlAlgorithms,
  ...megaminxLlAlgorithms,
  ...fourByFourEdgesAlgorithms,
  ...fourByFourParityAlgorithms,
  ...megaminxOllAlgorithms,
  ...megaminxPllAlgorithms,
  ...fourByFourOllAlgorithms,
  ...fourByFourPllAlgorithms,
  ...threeByThreeF2lAlgorithms,
  ...threeByThreePatternAlgorithms,
];
