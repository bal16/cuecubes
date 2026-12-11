import type { NotationMove } from "../types/notation-move";
import { NOTATION_MOVES as threeByThreeNotation } from "./notation/3x3x3";
import { NOTATION_MOVES as twoByTwoNotation } from "./notation/2x2x2";
import { NOTATION_MOVES as pyraminxNotation } from "./notation/pyraminx";
import { NOTATION_MOVES as megaminxNotation } from "./notation/megaminx";
import { NOTATION_MOVES as fourByFourNotation } from "./notation/4x4x4";

/** Bump on shape change. */
export const DATASET_VERSION = 2;

// Base tokens only; modifiers appended by users: none = clockwise, ' = counter-clockwise, 2 = double.
export const NOTATION_MOVES: NotationMove[] = [
  ...threeByThreeNotation,
  ...twoByTwoNotation,
  ...pyraminxNotation,
  ...megaminxNotation,
  ...fourByFourNotation,
];
