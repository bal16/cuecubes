import type { NotationMove } from "../types/notation-move";

/** Schema version of this dataset; bump on any shape change. */
export const DATASET_VERSION = 1;

/**
 * Base notation moves for 3x3x3 (WCA notation). Each entry is the base
 * token without modifiers: append nothing for clockwise, `'` for
 * counter-clockwise, and `2` for a double turn (e.g. `R`, `R'`, `R2`).
 * IDs are UUIDv7s generated once at curation time and stored literally.
 */
export const NOTATION_MOVES: NotationMove[] = [
  {
    id: "01a2626c-1898-7226-8c53-d3df2be14ccd",
    token: "U",
    puzzleId: "3x3x3",
    name: "Up face",
    description: "Turn the top layer clockwise, as viewed from above.",
    order: 1,
  },
  {
    id: "01a2626c-1898-7226-8c53-d483424ff810",
    token: "D",
    puzzleId: "3x3x3",
    name: "Down face",
    description: "Turn the bottom layer clockwise, as viewed from below.",
    order: 2,
  },
  {
    id: "01a2626c-1898-7226-8c53-db652abe83c5",
    token: "L",
    puzzleId: "3x3x3",
    name: "Left face",
    description: "Turn the left layer clockwise, as viewed from the left side.",
    order: 3,
  },
  {
    id: "01a2626c-1898-7226-8c53-dfde2f47d296",
    token: "R",
    puzzleId: "3x3x3",
    name: "Right face",
    description: "Turn the right layer clockwise, as viewed from the right side.",
    order: 4,
  },
  {
    id: "01a2626c-1898-7226-8c53-e016b5e1c0f6",
    token: "F",
    puzzleId: "3x3x3",
    name: "Front face",
    description: "Turn the front layer clockwise, as viewed from the front.",
    order: 5,
  },
  {
    id: "01a2626c-1898-7226-8c53-e663ebf79762",
    token: "B",
    puzzleId: "3x3x3",
    name: "Back face",
    description: "Turn the back layer clockwise, as viewed from behind.",
    order: 6,
  },
  {
    id: "01a2626c-1898-7226-8c53-ebe6a439fa25",
    token: "u",
    puzzleId: "3x3x3",
    name: "Up (wide)",
    description: "Turn the top two layers together in the same direction as U.",
    order: 7,
  },
  {
    id: "01a2626c-1898-7226-8c53-ed12e49535cb",
    token: "d",
    puzzleId: "3x3x3",
    name: "Down (wide)",
    description: "Turn the bottom two layers together in the same direction as D.",
    order: 8,
  },
  {
    id: "01a2626c-1898-7226-8c53-f3140d259f89",
    token: "l",
    puzzleId: "3x3x3",
    name: "Left (wide)",
    description: "Turn the left two layers together in the same direction as L.",
    order: 9,
  },
  {
    id: "01a2626c-1898-7226-8c53-f475de1ea364",
    token: "r",
    puzzleId: "3x3x3",
    name: "Right (wide)",
    description: "Turn the right two layers together in the same direction as R.",
    order: 10,
  },
  {
    id: "01a2626c-1898-7226-8c53-fa5725289fb8",
    token: "f",
    puzzleId: "3x3x3",
    name: "Front (wide)",
    description: "Turn the front two layers together in the same direction as F.",
    order: 11,
  },
  {
    id: "01a2626c-1898-7226-8c53-fdd91c74ebc7",
    token: "b",
    puzzleId: "3x3x3",
    name: "Back (wide)",
    description: "Turn the back two layers together in the same direction as B.",
    order: 12,
  },
  {
    id: "01a2626c-1898-7226-8c54-037a2c680507",
    token: "M",
    puzzleId: "3x3x3",
    name: "Middle slice (vertical, following L)",
    description: "Turn the middle vertical slice in the same direction as L.",
    order: 13,
  },
  {
    id: "01a2626c-1898-7226-8c54-04832cc159d3",
    token: "S",
    puzzleId: "3x3x3",
    name: "Standing slice (middle, following F)",
    description:
      "Turn the middle horizontal slice that stands upright, in the same direction as F.",
    order: 14,
  },
  {
    id: "01a2626c-1898-7226-8c54-09bb5e0e0d62",
    token: "E",
    puzzleId: "3x3x3",
    name: "Equatorial slice (middle, following D)",
    description: "Turn the middle horizontal slice around the equator, in the same direction as D.",
    order: 15,
  },
  {
    id: "01a2626c-1898-7226-8c54-0f6cb3743502",
    token: "x",
    puzzleId: "3x3x3",
    name: "Rotate whole cube around the R axis",
    description: "Rotate the entire cube in the same direction as an R turn.",
    order: 16,
  },
  {
    id: "01a2626c-1898-7226-8c54-13db28542595",
    token: "y",
    puzzleId: "3x3x3",
    name: "Rotate whole cube around the U axis",
    description: "Rotate the entire cube in the same direction as a U turn.",
    order: 17,
  },
  {
    id: "01a2626c-1898-7226-8c54-14d2d0a0b046",
    token: "z",
    puzzleId: "3x3x3",
    name: "Rotate whole cube around the F axis",
    description: "Rotate the entire cube in the same direction as an F turn.",
    order: 18,
  },
];
