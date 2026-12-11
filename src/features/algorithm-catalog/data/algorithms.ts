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

// Provenance and verification notes: docs/data-sources.md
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
