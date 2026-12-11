import type { NotationMove } from "../../types/notation-move";

export const NOTATION_MOVES: NotationMove[] = [
  {
    id: "01a263a2-abf9-7090-97d0-781cd8541e4c",
    token: "U",
    puzzleId: "2x2x2",
    name: "Up face",
    description: {
      en: "Turn the top layer clockwise, as viewed from above.",
      id: "Putar layer atas searah jarum jam, dilihat dari atas.",
      jv: "Puteren lapisan ndhuwur searah puteran jam, dideleng saka ndhuwur.",
    },
    order: 1,
  },
  {
    id: "01a263a2-abfa-71b9-b3a4-c3fb4a2ed540",
    token: "D",
    puzzleId: "2x2x2",
    name: "Down face",
    description: {
      en: "Turn the bottom layer clockwise, as viewed from below.",
      id: "Putar layer bawah searah jarum jam, dilihat dari bawah.",
      jv: "Puteren lapisan ngisor searah puteran jam, dideleng saka ngisor.",
    },
    order: 2,
  },
  {
    id: "01a263a2-abfa-7224-85f8-0f3d7c726dee",
    token: "L",
    puzzleId: "2x2x2",
    name: "Left face",
    description: {
      en: "Turn the left layer clockwise, as viewed from the left side.",
      id: "Putar layer kiri searah jarum jam, dilihat dari sisi kiri.",
      jv: "Puteren lapisan kiwa searah puteran jam, dideleng saka sisih kiwa.",
    },
    order: 3,
  },
  {
    id: "01a263a2-abfa-73ae-bb6a-3526b4baa31b",
    token: "R",
    puzzleId: "2x2x2",
    name: "Right face",
    description: {
      en: "Turn the right layer clockwise, as viewed from the right side.",
      id: "Putar layer kanan searah jarum jam, dilihat dari sisi kanan.",
      jv: "Puteren lapisan tengen searah puteran jam, dideleng saka sisih tengen.",
    },
    order: 4,
  },
  {
    id: "01a263a2-abfa-7460-a25a-ae7f7f39c37c",
    token: "F",
    puzzleId: "2x2x2",
    name: "Front face",
    description: {
      en: "Turn the front layer clockwise, as viewed from the front.",
      id: "Putar layer depan searah jarum jam, dilihat dari depan.",
      jv: "Puteren lapisan ngarep searah puteran jam, dideleng saka ngarep.",
    },
    order: 5,
  },
  {
    id: "01a263a2-abfa-75e0-9749-1a6e75f3e402",
    token: "B",
    puzzleId: "2x2x2",
    name: "Back face",
    description: {
      en: "Turn the back layer clockwise, as viewed from behind.",
      id: "Putar layer belakang searah jarum jam, dilihat dari belakang.",
      jv: "Puteren lapisan buri searah puteran jam, dideleng saka buri.",
    },
    order: 6,
  },
  {
    id: "01a263a2-abfa-766b-a703-abaea6ec9680",
    token: "x",
    puzzleId: "2x2x2",
    name: "Rotate whole cube around the R axis",
    description: {
      en: "Rotate the entire cube in the same direction as an R turn.",
      id: "Putar seluruh kubus ke arah yang sama dengan putaran R.",
      jv: "Puteren kabeh kubuse marang arah sing padha karo puteran R.",
    },
    order: 7,
  },
  {
    id: "01a263a2-abfa-7761-9e8a-79ab9dbdff35",
    token: "y",
    puzzleId: "2x2x2",
    name: "Rotate whole cube around the U axis",
    description: {
      en: "Rotate the entire cube in the same direction as a U turn.",
      id: "Putar seluruh kubus ke arah yang sama dengan putaran U.",
      jv: "Puteren kabeh kubuse marang arah sing padha karo puteran U.",
    },
    order: 8,
  },
  {
    id: "01a263a2-abfa-7830-9c7d-fb146f5683b4",
    token: "z",
    puzzleId: "2x2x2",
    name: "Rotate whole cube around the F axis",
    description: {
      en: "Rotate the entire cube in the same direction as an F turn.",
      id: "Putar seluruh kubus ke arah yang sama dengan putaran F.",
      jv: "Puteren kabeh kubuse marang arah sing padha karo puteran F.",
    },
    order: 9,
  },
];
