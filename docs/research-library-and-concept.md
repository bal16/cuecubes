# CueCubes — Library Research & Webapp Concept

Date: 2026-12-11 · Status: initial research, empty repo · No product code yet

## 1. Decision summary

**Recommendation: build the MVP on `cubing` (cubing.js) + `<twisty-player>`,
wrapped in a thin component in the chosen framework.**
Do not build a Rubik's 3D renderer from scratch yet. Custom Three.js is only
a later path if branding/interaction needs outgrow what cubing.js provides
(custom 3D arrows, free color schemes, per-layer highlighting).

Reason: cubing.js already solves the hardest parts — WCA/SiGN notation
parsing, the puzzle model (kpuzzle), layer/wide/slice/whole-cube rotation,
playback, scrambles, and 3D rendering — and it powers official community
sites (Twizzle, the successor to alg.cubing.net).

## 2. Verified facts: cubing.js

Sources: official docs <https://js.cubing.net/cubing/> and
<https://js.cubing.net/cubing/twisty/>, GitHub `cubing/cubing.js`,
`npm view cubing` (checked 2026-12-11).

| Aspect      | Fact                                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| npm package | `cubing`, version `0.66.1` (pre-1.0) — **pin the version**; expect breaking changes in `experimental*` APIs                          |
| License     | `MPL-2.0 OR GPL-3.0-or-later` → rely on MPL-2.0 so closed/commercial use stays safe; do not mix in GPL code                          |
| Size        | ≈ 2.1 MB unpacked including Three.js `^0.170.0` — lazy-load per detail page, never in lists                                          |
| API shape   | Web Component `<twisty-player>` (vanilla-friendly) plus modules `cubing/alg`, `cubing/scramble`, `cubing/twisty`, `cubing/bluetooth` |
| v0 CDN      | `https://cdn.cubing.net/v0/js/cubing/twisty` for prototyping; production should use npm + bundler                                    |

### Relevant built-in features (no need to build them)

- **Playback**: built-in control panel with play/pause/step; speed is adjustable.
- **Full notation**: `R U L D F B r l u d f b M S E x y z`, primed `R'`, double `R2`,
  wide moves, slice moves, rotations — via the `Alg` class (SiGN/WCA), including
  `invert()`, `expand()`, and commutator/conjugate `[R, [U': L']]`.
- **Setup alg for real cases** (key for OLL/PLL/CFOP):
  `experimental-setup-alg="..."` — the cube starts from the case pattern,
  then the algorithm is executed.
- **`experimental-setup-anchor="end"`**: the alg ends in the solved state
  (or the setup pattern) — exactly the pattern an algorithm detail page needs.
- **`experimental-stickering="OLL"`** (and `Cross`): only relevant stickers are
  shown, to present a specific stage's case (e.g. OLL last layer without other layers).
- **2D visualization / `experimental-2D-LL`**: a 2D last-layer view — a candidate
  thumbnail for OLL/PLL lists that is far lighter than dozens of WebGL contexts.
- **Back view**: `back-view="side-by-side" | "top-right" | ...` — see the back
  face without manual orbiting.
- **Official scrambles**: `randomScrambleForEvent("333")` from `cubing/scramble`
  (note: requires a server/localhost origin; does not work on `file://`).
- **Active-move highlighting (experimental JS API)**:
  `experimentalModel.currentMoveInfo` reports the move currently executing →
  highlight the notation token being executed; `experimentalModel.timestampRequest`
  plus the indexer enables per-move seek/step.
  This API is marked as may-change before 1.0 — isolate it in one wrapper.
- **Bluetooth smart cube**: `connectSmartPuzzle()` — a later-phase feature, not MVP.

Minimal example (from the official docs):

```html
<script type="module" src="https://cdn.cubing.net/v0/js/cubing/twisty"></script>
<twisty-player
  alg="R U R' U R U2' R'"
  experimental-setup-anchor="end"
  experimental-stickering="OLL"
  back-view="side-by-side"
  hint-facelets="none"
  background="none"
></twisty-player>
```

### cubing.js risk notes

1. Pre-1.0: everything prefixed `experimental` may change or disappear — wrap
   it in a single `CubeViewer` component and keep a visual/manual checklist
   to re-run on every version upgrade.
2. Custom sticker colors/free color schemes & custom 3D arrows are **not
   proven easy** from the docs — verify in the Phase 0 spike instead of
   promising them in the MVP.
3. `visualization="2D"` only supports a few puzzles so far;
   `experimental-2D-LL` targets 3x3 last layer — verify performance and
   appearance in lists before making it the default thumbnail.

## 3. Alternatives compared

| Option                               | Pros                                                                       | Cons                                                                                                                        | Verdict                                       |
| ------------------------------------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **A. cubing.js TwistyPlayer**        | Everything above; community standard; 2D+3D; scramble & bluetooth included | Pre-1.0, experimental APIs                                                                                                  | **Choose for MVP**                            |
| B. Three.js from scratch             | Full control: lighting, arrows, colors, theme                              | Must build notation parser, kpuzzle, facelet mapping, layer/slice/wide/rotation animation — weeks of work and notation bugs | Later phase if A hits a wall                  |
| C. Three.js + `cubing/kpuzzle` model | Custom renderer, puzzle logic still from cubing.js                         | Still a renderer investment; hooks into experimental cubing.js state                                                        | Middle path if branding requires it           |
| D. 2D SVG only                       | Lightweight, good for a 57-algorithm list                                  | No orbit, no back/bottom views                                                                                              | Use **as list thumbnails**, not as the viewer |
| E. `cubejs` (Kociemba solver)        | Fast 3x3 solver                                                            | Not a visualization; only useful for a "solve my scramble" feature                                                          | Optional late feature                         |
| F. Embed Twizzle/alg.cubing.net      | Zero work                                                                  | No branding/own data, broken UX                                                                                             | Reference/comparison only                     |

Competitors/references whose patterns are worth studying (not copying):
Twizzle (successor to alg.cubing.net, built on cubing.js), AlgDB (now a
construction page redirecting to CubingGG — a reminder that algorithm
content must be actively maintained), and the Speedsolving wiki
(dataset of 57 OLL / 21 PLL).

## 4. Product concept

### Target users (hypothesis — to confirm)

1. Beginners learning notation (R, Rw, M, x/y/z) — need a looping demo of a single move.
2. Intermediate CFOP/Roux solvers memorizing OLL/PLL — need case recognition + drills.
3. Anyone with a text algorithm — need a playground: paste notation → see it in 3D instantly.

### Information architecture & pages

```
Home ── learning path (Notation → CFOP/Roux → OLL/PLL) + today's drill
Notation (/notation) ── one card per move: looping mini 3D viewer + arrow/layer highlight
Methods (/methods/cfop | /methods/roux) ── stages, key algs per stage
Algorithm Catalog (/algorithms?category=OLL|PLL|COLL|...)
  └─ list: static 2D-LL thumbnails ──click──► Detail
Detail (/algorithms/[id]) ── 1 large 3D viewer:
  play/pause/step, speed slider, active-token highlighting, AUF/mirror buttons,
  camera presets (front/top/right), side-by-side back view,
  automatic setup alg (case shown, alg solves it), fingertricks, prerequisites
Playground (/playground) ── custom notation input (validated via the Alg parser),
  333 scramble button, invert/expand, copyable alg link (?alg=...)
Trainer (/trainer) ── recognition quiz: show a case (setup+stickering),
  answer by naming the alg / picking from options, timer, streak, local history
Favorites & Collections ── localStorage first (favorite, mastered, personal notes),
  JSON export/import; accounts/cloud only when there is real demand
```

### Algorithm data model (one JSON/TS module per set, curated by hand)

```ts
interface Algorithm {
  id: string            // "oll-21", "pll-aa"
  name: string          // "OLL 21", "Aa Permutation"
  category: "OLL"|"PLL"|"COLL"|"ZBLL"|"F2L"|"ROUX"|...
  alg: string           // WCA notation
  setupAlg?: string     // generates the case from solved (for trainer & stickering)
  recognition: string   // how to recognize the case ("fish pattern", etc.)
  fingertricks?: string
  mirror?: string       // mirror algorithm id, if any
  prerequisites?: string[]
  order: number         // suggested learning order
}
```

Initial standardized dataset: 57 CFOP OLL + 21 PLL. Expand gradually
(COLL, ZBLL, Roux LSE/SE, F2L) — do not scrape other sites wholesale;
notation is factual, but write all explanatory/fingertrick text ourselves.

### Performance principles (important)

- Catalog lists: **zero** WebGL — static/build-time or on-demand 2D-LL
  SVG/canvas thumbnails.
- Detail pages: **one** TwistyPlayer; lazy-import the `cubing/twisty`
  module (dynamic import when the page opens / viewer becomes visible).
- Pause/cancel animation when the tab is hidden; respect
  `prefers-reduced-motion` (step-by-step mode without automatic animation).
- Mobile-first: large touch playback controls, finger-orbit camera.

## 5. Phased plan

- **Phase 0 — Verification spike (throwaway, ±1 day):** one page containing
  1 OLL TwistyPlayer (setup-anchor + stickering), 2D-LL thumbnails for a
  10-item list, active-token highlighting via `currentMoveInfo`, and the
  wrapper check in the chosen framework.
  Output: go/no-go decision on continuing vs. switching to path B/C.
- **Phase 1 — MVP:** Notation (12+ looping moves), OLL/PLL Catalog+Detail,
  Playground, localStorage favorites.
- **Phase 2 — Trainer:** recognition quiz with random setup algs, local
  scoring, simple repetition scheduling (missed algs appear more often).
- **Phase 3 — Depth:** full CFOP/Roux methods, custom color schemes (if the
  spike proves feasible), Bluetooth smart cubes, synced accounts.

## 6. Decisions (confirmed by user, 2026-12-11)

1. **MVP focus**: OLL/PLL catalog **and** basic notation learning (options 1 + 4).
2. **Framework**: **TanStack Start** (`@tanstack/react-start`, file-based
   TanStack Router; WebGL routes use `ssr: false` / `ssr: 'data-only'`
   per the official selective-SSR docs).
3. **Language & conventions**: everything English, i18n-ready (source locale
   `en`); docs and code in English, agent responses to the user in
   Indonesian; tooling Bun + Tailwind/shadcn + Vitest/oxlint/oxfmt/`bun check`
   — governed by `AGENTS.md`.
4. **Dataset**: Speedsolving wiki standard (57 OLL + 21 PLL), explanatory
   text written ourselves.

Agreed details live in `docs/superpowers/specs/2026-12-11-cuecubes-mvp-design.md`.

## 7. Sources

- <https://js.cubing.net/cubing/> — alg/twisty/scramble/bluetooth modules
- <https://js.cubing.net/cubing/twisty/> — parameters, stickering, 2D-LL, setup algs
- <https://github.com/cubing/cubing.js> — Twizzle as successor to alg.cubing.net
- `npm view cubing` 0.66.1 — MPL-2.0 OR GPL-3.0-or-later license, three ^0.170.0
- ctx7 `/cubing/cubing.js` — TwistyPlayer & currentMoveInfo documentation
