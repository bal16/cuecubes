# Dataset sources and verification notes

Provenance for the curated algorithm datasets in
`src/features/algorithm-catalog/data/algorithms/`.

## Sources

- Speedsolving wiki: 3x3x3 OLL/PLL and F2L, Pyraminx algorithms (accessed
  2026-12-11), and 2x2x2 OLL/PBL.
- SpeedCubeDB: Megaminx last-layer sets (EO/CO/EP/CP).
- KewbzUK pattern guide: 3x3x3 patterns. Sequence descriptions are original
  writing.

Selection rule: the first-listed algorithm per case, pre-AUF stripped,
repeats expanded.

## Verification

Every 2x2x2, Pyraminx, and Megaminx algorithm was verified on the cubing.js
kpuzzle to produce its named case effect:

- Megaminx CP 8 includes a whole-cube rotation setup.
- A few Megaminx last-layer algorithms rotate uniform pentagon centers,
  which is invisible.
- Megaminx algorithms containing whole-cube rotations were rewritten
  rotation-free by conjugation where the rotation is bracketed (CP 7), or
  keep a trailing rotation (OLL C, CP 8).
- The Big Block OLL case, whose only published algorithm needs an `x`
  rotation (unplayable in cubing.js), is omitted.

The 4x4x4 reduction core algorithms were verified on the cubing.js kpuzzle
for their primary edge effect; centers are same-color pieces, so center
permutation alone is not a visible effect.

4x4x4 OLL/PLL are mechanical wide-move conversions of the 3x3x3 sets
(verified by TwistyPlayer end-state on samples); PLL parity cases with
whole-cube rotations are omitted for the same playback reason.

F2L (3x3x3): first-listed rotation-free verified algorithm per case from the
Speedsolving wiki F2L page, with whole-cube rotations conjugated away.

## Recognition text derivation

Recognition copy is derived from each case's pattern on the cubing.js
kpuzzle, not copied from the sources:

- Megaminx: orientation/permutation pattern around the last face.
- F2L: case pattern (corner/edge placement and orientation).
- 3x3x3 OLL: edge orientation shape and corner twists.
- 3x3x3 PLL: permutation cycles.
