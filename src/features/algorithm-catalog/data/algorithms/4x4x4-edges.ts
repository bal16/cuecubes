import type { Algorithm } from "../../types/algorithm";

export const ALGORITHMS: Algorithm[] = [
  {
    id: "01a263dd-3e17-7000-ac3b-9b1f434c5732",
    slug: "4x4x4-edges-pairing-trigger",
    puzzleId: "4x4x4",
    name: "Pairing Trigger",
    aliases: ["Slice Trigger"],
    category: "EDGES",
    alg: "Rw U Rw'",
    recognition: {
      en: "Slice trigger for pairing edges: stage both pieces of a dedge in the right slice, then this cycles the inner piece up beside its partner. Mirror with Rw' U' Rw on the left slice.",
      id: "Trigger slice untuk memasangkan edge: siapkan kedua piece sebuah dedge di slice kanan, lalu ini memutar inner piece naik di samping pasangannya. Cerminkan dengan Rw' U' Rw di slice kiri.",
      jv: "Pemicu slice kanggo masangna edge: siapna loro piece sawijining dedge ing slice tengen, banjur iki muter inner piece munggah ing sandhinge pasangane. Tironana nganggo Rw' U' Rw ing slice kiwa.",
    },
    order: 1,
  },
  {
    id: "01a263dd-3e17-7100-b316-82028f8da4c0",
    slug: "4x4x4-edges-flip-inner",
    puzzleId: "4x4x4",
    name: "Flip Inner Edge",
    aliases: ["OLL Parity", "Slice Flip"],
    category: "EDGES",
    alg: "2R' U2 2L F2 2L' F2 2R2 U2 2R U2 2R' U2 F2 2R2 F2",
    stickering: "OLL",
    recognition: {
      en: "Flips the inner edge of a dedge without disturbing the corners. Held on the UF dedge in the 3x3 stage, the same flip is the OLL parity algorithm.",
      id: "Membalik inner edge sebuah dedge tanpa mengganggu corner. Dipegang pada dedge UF di tahap 3x3, flip yang sama adalah algoritma OLL parity.",
      jv: "Mbalik inner edge sawijining dedge tanpa ngganggu corner. Dicekel ing dedge UF ing tahap 3x3, balik sing padha iku algoritma OLL parity.",
    },
    order: 2,
  },
];
