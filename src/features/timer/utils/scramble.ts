import type { ContentPuzzleId } from "@/types/puzzle-id";

export type RandomSource = () => number;

const MODIFIERS = ["", "'", "2"] as const;

interface FaceAxis {
  face: string;
  axis: number;
}

function pick<T>(rng: RandomSource, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)] as T;
}

function randomMoveSequence(
  rng: RandomSource,
  faces: readonly FaceAxis[],
  length: number,
): string[] {
  const moves: string[] = [];
  const picked: FaceAxis[] = [];
  while (picked.length < length) {
    const previous = picked[picked.length - 1];
    const beforePrevious = picked[picked.length - 2];
    const candidates = faces.filter((candidate) => {
      if (previous && candidate.axis === previous.axis) {
        return false;
      }
      if (
        beforePrevious &&
        candidate.axis === beforePrevious.axis &&
        candidate.face === beforePrevious.face
      ) {
        return false;
      }
      return true;
    });
    const face = pick(rng, candidates.length > 0 ? candidates : faces);
    picked.push(face);
    moves.push(`${face.face}${pick(rng, MODIFIERS)}`);
  }
  return moves;
}

function generateThreeByThree(rng: RandomSource): string[] {
  return randomMoveSequence(
    rng,
    [
      { face: "U", axis: 0 },
      { face: "D", axis: 0 },
      { face: "L", axis: 1 },
      { face: "R", axis: 1 },
      { face: "F", axis: 2 },
      { face: "B", axis: 2 },
    ],
    20,
  );
}

function generateTwoByTwo(rng: RandomSource): string[] {
  return randomMoveSequence(
    rng,
    [
      { face: "U", axis: 0 },
      { face: "R", axis: 1 },
      { face: "F", axis: 2 },
    ],
    11,
  );
}

const PYRAMINX_TIPS = ["u", "l", "r", "b"] as const;

function generatePyraminx(rng: RandomSource): string[] {
  const moves = randomMoveSequence(
    rng,
    [
      { face: "R", axis: 0 },
      { face: "L", axis: 0 },
      { face: "U", axis: 1 },
      { face: "B", axis: 1 },
    ],
    8,
  );
  for (const tip of PYRAMINX_TIPS) {
    const modifier = pick(rng, MODIFIERS);
    if (modifier) {
      moves.push(`${tip}${modifier}`);
    }
  }
  return moves;
}

const MEGAMINX_SIDE_FACES = ["R", "D", "L", "F", "B"] as const;
const MEGAMINX_SIDE_MODIFIERS = ["++", "--"] as const;

function generateMegaminx(rng: RandomSource): string[] {
  const moves: string[] = [];
  let previousSideFace = "";
  for (let block = 0; block < 12; block += 1) {
    for (let i = 0; i < 5; i += 1) {
      const candidates = MEGAMINX_SIDE_FACES.filter((face) => face !== previousSideFace);
      const face = pick(rng, candidates);
      previousSideFace = face;
      moves.push(`${face}${pick(rng, MEGAMINX_SIDE_MODIFIERS)}`);
    }
    moves.push(`U${pick(rng, MODIFIERS)}`);
  }
  return moves;
}

const FOUR_BY_FOUR_FACES: readonly FaceAxis[] = [
  { face: "U", axis: 0 },
  { face: "D", axis: 0 },
  { face: "Uw", axis: 0 },
  { face: "Dw", axis: 0 },
  { face: "L", axis: 1 },
  { face: "R", axis: 1 },
  { face: "Lw", axis: 1 },
  { face: "Rw", axis: 1 },
  { face: "F", axis: 2 },
  { face: "B", axis: 2 },
  { face: "Fw", axis: 2 },
  { face: "Bw", axis: 2 },
];

function generateFourByFour(rng: RandomSource): string[] {
  return randomMoveSequence(rng, FOUR_BY_FOUR_FACES, 40);
}

export function generateScramble(
  puzzleId: ContentPuzzleId,
  rng: RandomSource = Math.random,
): string {
  const id: string = puzzleId;
  if (id === "4x4x4") {
    return generateFourByFour(rng).join(" ");
  }
  switch (puzzleId) {
    case "2x2x2":
      return generateTwoByTwo(rng).join(" ");
    case "pyraminx":
      return generatePyraminx(rng).join(" ");
    case "megaminx":
      return generateMegaminx(rng).join(" ");
    default:
      return generateThreeByThree(rng).join(" ");
  }
}
