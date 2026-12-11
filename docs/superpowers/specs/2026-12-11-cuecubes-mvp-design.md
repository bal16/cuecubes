# CueCubes MVP — Design Doc

Date: 2026-12-11 · Status: APPROVED by the user on 2026-12-11; Phase 0
spike complete (see spike results below). Last updated: 2026-12-11.

## Intent & why

A webapp for learning 3x3 Rubik's-cube algorithms with interactive 3D
visualization, because a single 2D arrow diagram is confusing for
layer/slice/wide moves and cannot show the back or bottom faces.
The user chose two MVP foci at once: **(1) an OLL/PLL catalog** and
**(4) basic notation learning** — notation as the beginner entry point,
the catalog as the main content.

## Current state (2026-12-11)

Done — foundation only, no MVP features yet:

- Git repo initialized (branch `main`, small Conventional Commits);
  research doc, this design doc, and `AGENTS.md` are the source of truth.
- Minimal TanStack Start scaffold with Bun: `@tanstack/react-start` 1.170.1,
  `@tanstack/react-router` 1.171.0, React 19, Vite 8, TypeScript strict,
  `@/` path alias. The app builds and serves a placeholder home page.
- Toolchain per `AGENTS.md`: oxlint, oxfmt, Vitest (one smoke test),
  `bun run typecheck` (`bun check --no-script`); the full quality gate
  (format check + lint + typecheck + tests) is green.
- Tailwind CSS v4 via `@tailwindcss/vite`; shadcn/ui initialized with
  **Base UI** primitives (`components.json`: style `base-nova`, neutral
  base color, CSS variables) — one generated component so far (`Button`
  in `src/components/ui/`). Icons are **Phosphor** (`@phosphor-icons/react`,
  `iconLibrary: "phosphor"`); Lucide was migrated away and removed.
- Feature-based folder structure per `AGENTS.md`: thin files in
  `src/routes/` that only import a screen component from `src/features/`
  (the home route already follows this: `features/home/screens/HomeScreen.tsx`).

Zustand is installed for client state (`zustand` 5.x), with no stores
created yet. The Phase 0 spike has run (see spike results below):
`cubing@0.66.1` is installed (exact pin) and the `CubeViewer` wrapper
exists at `src/components/cube/CubeViewer.tsx`. Not yet built (the MVP
below): all datasets (OLL/PLL/notation), every page beyond the
placeholder home, the i18n message catalog, and localStorage favorites.

## Goals / Non-goals / Anti-goals

MVP goals:

- Catalog of 57 OLL + 21 PLL: lightweight list (2D-LL thumbnails), detail
  views with **one** 3D viewer, case setup algs, OLL stickering,
  playback + step + speed, and highlighting of the currently executing
  notation token.
- Notation pages: one card per move (`R R' R2 Rw M S E x y z`, etc.) with
  a slowly looping mini-viewer and English explanations (i18n catalog,
  see below).
- Local favorites (localStorage); i18n-ready UI with English (`en`) as
  the source locale; other locales (including `id`) only add message
  catalogs — see `AGENTS.md`.

MVP non-goals: recognition trainer/quiz, accounts/cloud sync, Bluetooth
smart cubes, full Roux/CFOP methods, free color schemes, Kociemba solver,
full offline PWA.

Anti-goals (the MVP has failed if any of these happen):

- The catalog list mounts dozens of WebGL instances at once.
- Product code depends on cubing.js `experimental*` APIs in many places.
- The OLL/PLL dataset is raw-scraped without curation/parser validation.

## Constraints (verified)

- `cubing` npm `0.66.1`, license `MPL-2.0 OR GPL-3.0-or-later` → pin the
  version, rely on MPL-2.0.
- cubing.js is pre-1.0; `experimental-*` attributes and `experimentalModel`
  may change.
- cubing bundle ≈ 2.1 MB (includes three) → lazy-load only on pages that
  need 3D.
- `cubing/scramble` needs an http(s)/localhost origin; it does not run
  on `file://`.

## Approaches considered

1. **cubing.js TwistyPlayer directly (CHOSEN)** — WCA/SiGN parser, kpuzzle,
   layer/slice/wide/rotation animation, setup algs, stickering, 2D-LL,
   and scrambles already exist.
   Tradeoff: visual customization is limited by experimental APIs;
   mitigated by a single wrapper component.
2. Three.js + `cubing/kpuzzle` — custom renderer, puzzle logic still from
   cubing.js. Deferred: the renderer investment is not yet proven
   necessary for the MVP.
3. Three.js from scratch — full control, but parser + model + animation
   from zero; rejected for the MVP due to notation cost/risk without
   early user benefit.
4. 2D SVG only — used solely for list thumbnails, not as the main viewer.

User decisions: framework **TanStack Start**, MVP focus **OLL/PLL catalog +
notation**; UI primitives from **Base UI** (via shadcn), icons from
**Phosphor** (not Lucide).
Development conventions — **Bun + Tailwind CSS v4 + shadcn/ui (Base UI) +
Phosphor + Vitest/oxlint/oxfmt/`bun check`**, everything in English and
i18n-ready, feature-based folders with thin routes — are governed by
`AGENTS.md` (repo root). Agent responses to the user are in Indonesian;
all repository documents and code are in English.

## Decided "how"

### Stack

- TanStack Start (`@tanstack/react-start` 1.170.1) + TanStack Router
  1.171.0 file-based routes, TypeScript (strict), React 19, Vite 8 —
  scaffolded and building (see Current state).
- Tailwind CSS v4 through `@tailwindcss/vite` (plugin order in
  `vite.config.ts`: `tanstackStart()`, `tailwindcss()`, `viteReact()`);
  shadcn/ui with Base UI primitives only (no Radix), Phosphor icons only,
  `cn` imported from the `cn` package in generated components.
- Folder structure and thin-route rule per `AGENTS.md`: route files in
  `src/routes/` only declare the route (with route options) and render a
  feature screen component; screens and feature logic live in
  `src/features/<feature>/`.
- Client/UI state with **Zustand** (installed, no stores yet): favorites,
  mastered flags, and playback/UI preferences only. Dataset/server data
  never lives in a store. Persisted stores use Zustand `persist` with
  versioned keys and migrations (see Local state).
- `cubing` pinned (e.g. `0.66.1`) and imported client-only:
  - Catalog & notation routes: SSR for SEO/text content; viewer loaded
    client-only.
  - Algorithm/notation detail routes that need WebGL: `ssr: false` on
    the route, or the `CubeViewer` component with `ssr: 'data-only'` +
    dynamic import — chosen in the Phase 0 spike based on actual
    hydration behavior.
- Single shared `CubeViewer` wrapper (React) at
  `src/components/cube/CubeViewer.tsx` (shared because notation, catalog,
  and the detail playground all use it): creates/mounts `<twisty-player>`
  via ref/effect, exposes a limited prop surface (`puzzle` — any
  cubing.js `PuzzleID`, default `"3x3x3"` — `alg`, `setupAlg`,
  `stickering`, `visualization`, `backView`, `speed`, `onCurrentMove`),
  and wraps all `experimental*` access in one file. TSX custom intrinsic
  elements are used only inside this wrapper. Built and verified by the
  Phase 0 spike (see spike results below).

### UI direction: Scalar-inspired layout language

Adopted from Scalar's API-reference design (`https://github.com/scalar/scalar`)
as a layout grammar — **not** the `@scalar/api-reference` package, which
renders OpenAPI documents rather than our React pages. Every page uses the
same shell and patterns:

- **App shell**: left sidebar with a docs-style **two-layer** navigation
  (user decision, 2026-12-11): the global layer (Home; Notation;
  Algorithms; Favorites) is replaced by a section's local layer whenever
  the current route belongs to a section that has one (e.g. the notation
  move list), with an "All sections" back button that restores the global
  layer without navigating. Route changes reset the sidebar to the new
  section's local layer. Sections without local nav always show the
  global layer. Collapses to a top bar on mobile. A command-palette
  search (Cmd+K) over algorithms is planned for a later phase.
- **Detail pages (two-pane)**: content column on the left (title, chips,
  recognition, fingertricks, mirror/prev/next), sticky `CubeViewer` rail
  on the right with token bar and playback controls under it — the
  position Scalar reserves for its always-visible sample panel. On mobile
  this stacks (viewer first, no sticky rail).
- **List pages**: catalog and favorites render algorithm cards with
  generated SVG thumbnails in a grid; notation renders move cards with
  large monospace tokens.
- **Home**: learning-path sections/cards (Notation → PLL → OLL) plus an
  algorithm-of-the-day card, inside the same shell.
- **Trainer (Phase 2, the one exception)**: focus mode — sidebar hidden,
  viewer centered, answer area below.
- **Theme**: dark-first (`.dark` on `<html>` by default, already applied
  in `__root.tsx`); light remains possible since the shadcn token set
  defines both. Visual vocabulary: small uppercase section labels,
  monospace notation, small radius — no fake request/response metaphors.
  Skin (user decision, 2026-12-11): neo-brutalist-lite over the Scalar
  layout grammar above — layout/structure unchanged, but frames, cards,
  and primary buttons carry 2px borders and a hatch (arsiran) offset
  layer in place of solid hard shadows; dense lists (sidebar, catalog
  grid) stay flat and hatch appears only on interactive elements.

### Pages & routes (MVP)

- `/` — home learning path: start from Notation → PLL → OLL; an
  "algorithm of the day" card; favorites access. (Currently only a
  placeholder `HomeScreen` exists; the learning path is not built.)
- `/notation` and `/notation/$move` — move list + looping detail
  (minimal control panel, hint-facelets none), explanations, and a
  "see it in an algorithm" button linking to the mini-playground on
  the detail page.
- `/algorithms` — catalog; `?puzzle=3x3x3&category=OLL|PLL` query
  (default puzzle `3x3x3`); the list uses generated SVG thumbnails from
  the per-puzzle strategy registry with **no** WebGL; text filter and
  favorite/mastered status.
- `/algorithms/$id` — detail (two-pane, Scalar-inspired; `$id` is the
  algorithm slug): one large CubeViewer (`setup-anchor=end`,
  stickering per category where supported), play/pause/step controls,
  speed slider, notation tokens highlighted in sync (`currentMoveInfo`),
  AUF/camera-preset buttons, side-by-side back view,
  recognition tips + fingertricks (self-written copy), mirror algorithm
  when available, custom-alg input (mini-playground: validated via
  `Alg`, error position shown).
- `/favorites` — localStorage-backed list; mark mastered; JSON export.

(The `/trainer` stream is deliberately Phase 2, reusing the same data:
shuffled `setupAlg` + stickering as questions.)

### Data

- `src/features/algorithm-catalog/data/algorithms.ts` (or per-category
  JSON modules in the same folder): 57 OLL + 21 PLL (all `3x3x3` for the
  MVP) with fields
  `id` (UUIDv7 primary key), `slug`, `puzzleId`, `name`, `category`,
  `alg`, `setupAlg?`, `stickering?`, `recognition`, `fingertricks?`,
  `mirrorOf?`, `order`.
  `setupAlg` is optional; when empty the detail uses `setup-anchor=end` only.
- `src/features/notation/data/notation.ts`: basic + wide/slice/rotation
  moves: English name, meaning, single-move alg, combined examples.
- **Puzzle-aware from day one** (user decision, 2026-12-11): MVP content
  is 3x3x3, but every entity carries `puzzleId` and a UUIDv7 `id`
  (database/CMS primary key) plus a human `slug`
  `` `${puzzleId}-${slug}` `` (e.g. `3x3x3-oll-21`) used for URLs and
  cross-references, the catalog route
  filters with `?puzzle=3x3x3` (default), `CubeViewer` accepts any
  cubing.js `PuzzleID`, and list thumbnails come from a per-puzzle
  strategy registry (`features/algorithm-catalog/thumbnails/`) — the
  3x3 strategy is a self-generated SVG per the spike verdict, other
  puzzles register their own strategy or an explicit fallback. Adding
  e.g. 2x2x2 later then means new data + a thumbnail strategy, not a
  schema or architecture change.
- Every `alg` is validated at build/test time with the `cubing/alg`
  parser (`new Alg(...)`) — an invalid dataset entry fails the test build.
- Notation source: Speedsolving wiki standard (notation facts);
  explanatory copy is written by us.
- Datasets are **CMS/database-ready by design** (full rules in
  `AGENTS.md` → Data conventions): domain objects are plain serializable
  data with stable slug ids, id-based relations, an explicit `order`
  field, and a per-dataset `DATASET_VERSION`; raw entries are validated
  into domain types at the boundary. Screens/components never import raw
  dataset modules — they call the feature's `api/` hooks over a
  repository interface (`getById`/`list`/`search`, async-shaped from
  day one). Swapping the local dataset for a CMS/DB client later changes
  only the repository implementation, not components or types.

### Performance & accessibility

- Dynamic-import `cubing/twisty` only when the viewer first
  mounts/becomes visible.
- Pause/dispose the viewer on unmount; list pages never mount WebGL.
- Playback controls ≥ 44px touch targets; pointer/touch orbit provided
  by the player itself.
- Respect `prefers-reduced-motion`: no autoplay, step mode.
- Sticker/status color is never the only indicator (text labels on cases).

### Local state

- Zustand stores, one per feature (`src/features/<feature>/stores/`),
  subscribed via selector functions (see `AGENTS.md` → State management).
  Favorites/mastered live in the app-global store
  (`src/stores/favorites-store.ts`) because the catalog, detail, and
  favorites pages all use them; the settings store (autoplay) sits beside
  it. Both persist with `skipHydration` + explicit rehydrate on mount.
- Favorites/mastered persist through Zustand `persist` +
  `createJSONStorage(() => localStorage)` with versioned names
  (`cuecubes:favorites:v1`, `cuecubes:mastered:v1`), an explicit
  `version`, and a `migrate` function for shape changes. Persisted
  stores are client-only modules, never imported during SSR rendering.

## Phase 0 spike (before the full MVP, throwaway)

One page proving: (a) CubeViewer in TanStack Start without hydration
errors, (b) `experimental-stickering="OLL"` + `setup-anchor=end` for
1 OLL & 1 PLL, (c) 2D-LL thumbnails for a 10-item list and their cost,
(d) token highlighting via `currentMoveInfo`, (e) playback speed.
If (b)/(c) fail → fallback: detail without stickering (setup-anchor
only) and self-generated 2D SVG thumbnails.

### Phase 0 spike results (2026-12-11, verified in Brave via dev server)

Environment: `cubing@0.66.1`, wrapper at `src/components/cube/CubeViewer.tsx`,
throwaway `/spike` route (`ssr: false`), checked in a real browser.

- **(a) CubeViewer in TanStack Start — PASS.** Lazy `import("cubing/twisty")`
  inside the wrapper; route-level `ssr: false`; no hydration errors. Build
  code-splits cubing into separate chunks (`twisty` ≈183 kB / 49.5 kB gzip,
  `twisty-dynamic-3d` ≈504 kB / 130 kB gzip) loaded only on cube pages.
  **Decision: detail/notation routes use `ssr: false`.**
- **(b) Stickering + setup-anchor — PASS.** `experimentalStickering` accepts
  `"OLL"`, `"PLL"`, `"COLL"`, `"ZBLL"`, `"F2L"`, `"Cross"`, `"CMLL"`, etc.
  (verified in the installed package). With `setupAnchor="end"` the OLL and
  PLL demos showed the case pattern on the last layer and finished solved.
- **(c) 2D-LL thumbnails — PARTIAL.** `visualization="experimental-2D-LL"`
  renders at the player's native 384×256, but renders **blank** when the
  player is CSS-sized smaller (`w-full h-full` at 160×112). 12 simultaneous
  players did not freeze the page. **Decision: catalog thumbnails will be
  self-generated SVG** (from cube state via `cubing/kpuzzle`/pattern data,
  exact renderer TBD in the MVP plan), **not** small 2D-LL players.
- **(d) Token highlighting — PASS with caveat.** Subscribe via
  `experimentalModel.currentMoveInfo.addFreshListener` (remove with
  `removeFreshListener` on unmount); the executing move's string
  (`move.toString()`) tracked playback live. Caveat: highlighting **by move
  string** lights up every identical token (both `R`s). Index-accurate
  highlighting can use `CurrentMoveInfo.patternIndex`; expose it from
  `CubeViewer` only if the MVP needs per-occurrence highlighting.
- **(e) Playback speed — PASS.** `tempoScale` in config and the
  `player.tempoScale` setter both work (verified: reads back `2` after
  setting 2x). The built-in control panel (play/pause, step, scrub) works
  as-is. `player.play()`/`pause()`/`jumpToStart()`/`jumpToEnd()` also exist.
- **Extra findings baked into `CubeViewer`:** default `hintFacelets: "none"`
  (the floating ghost facelets clutter the cube; use `backView` instead),
  and the host must size the player via `[&>twisty-player]:w-full/h-full`
  using a plain string join — the `cn()`/tailwind-merge helper silently
  drops those arbitrary-variant classes as conflicts.

## Remaining builder decisions

- Hosting strategy (fully static vs. Start server) per deployment target.
- The exact SVG thumbnail renderer (from cube pattern state), chosen in
  the MVP implementation plan — the spike ruled out small 2D-LL players.
- i18n catalog implementation, chosen when the first real UI strings
  land (source locale `en`; no library is installed for this yet).

Decided by the spike: detail routes use `ssr: false`; playback speed via
`tempoScale`; token highlighting via `currentMoveInfo`.

Tooling is already settled and installed per `AGENTS.md` (Bun, oxlint/
oxfmt, `bun check --no-script`, Vitest, Tailwind v4, shadcn/Base UI,
Phosphor); verify library APIs via Context7 before using them.
