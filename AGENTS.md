# CueCubes — Agent & Developer Conventions

Webapp for learning 3x3 Rubik's-cube algorithms (OLL/PLL, notation) with
interactive 3D visualization. Read these first, in order:

1. `docs/research-library-and-concept.md` — library research & product concept
2. `docs/superpowers/specs/2026-12-11-cuecubes-mvp-design.md` — approved MVP design

Nothing in this file overrides the design doc's scope. If a task conflicts
with either document, stop and ask instead of improvising.

## Golden rules

- **Verify library APIs with Context7 before using them.** During setup and
  before writing code against any library (TanStack Start/Router, cubing.js,
  shadcn/ui, oxlint/oxfmt, Bun), fetch current docs via Context7
  (`npx ctx7@latest library …` then `npx ctx7@latest docs …`). Do not code
  library APIs from memory. Do not use web search for library docs.
- **One small change per commit.** Small, logical Conventional Commits in
  English (see Git below). Never bundle unrelated changes.
- **Work is not done until the quality gate is green** (see Quality gate).
  Report failures honestly; never claim success without running the commands.
- **No WebGL in lists.** Catalog/list pages must not mount 3D viewers.
  Only detail/notation pages mount exactly one cube viewer, lazy-loaded.

## Stack (pinned decisions)

| Concern                   | Choice                                                           | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime & package manager | **Bun** only                                                     | No npm/pnpm/yarn. Commit `bun.lock`; never edit it by hand.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Framework                 | TanStack Start + TanStack Router (file-based routes), TypeScript | SSR for catalog/text routes; cube routes are client-only (see SSR rules).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 3D cube                   | `cubing` npm **0.66.1** (pin exact)                              | License `MPL-2.0 OR GPL-3.0-or-later` — rely on MPL-2.0 only. Pre-1.0: treat all `experimental*` APIs as unstable.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Styling / UI              | Tailwind CSS v4 + shadcn/ui (Base UI primitives)                 | shadcn components live in `src/components/ui/`; prefer wrapping over editing generated components. Primitives come from `@base-ui/react` (config in `components.json`, `style: "base-nova"`); do not add Radix. Layout language follows Scalar's API-reference design — two-layer sidebar (global app nav swapped for a section's local nav with an "All sections" back button; route changes reset to the local layer), two-pane detail pages with a sticky viewer rail, dark-first, monospace notation — built from shadcn/Base UI primitives only; never install `@scalar/*` packages. `AppShell` (`src/components/layout/`) is shared and dumb: the `_app` layout route passes it the current section's local nav node. Add shadcn components one at a time via `shadcn add` when a page needs them, not upfront. Icons: Phosphor (`@phosphor-icons/react`, `iconLibrary: "phosphor"`) only — do not use Lucide or any other icon library. Prefer Phosphor's `weight` prop (`fill` / `duotone`) for transport and category emphasis; default weight is `regular`. Generated code imports `cn` from the `cn` package directly. |
| Client state              | **Zustand**                                                      | Client/UI state only (favorites, mastered, playback/UI prefs). Dataset/server data never lives in Zustand — it comes through the data layer below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Unit tests                | Vitest                                                           | Dataset validation tests are mandatory (see Data).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Lint                      | oxlint                                                           | Config: `.oxlintrc.json` (created via `bunx oxlint --init` at setup).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Format                    | oxfmt                                                            | Config: `.oxfmtrc.json` (created via `bunx oxfmt --init` at setup).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Typecheck                 | Bun native: `bun check --no-script`                              | Reads the same `tsconfig.json` as `tsc`. See the `check`-script trap below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Language                  | All English, i18n-ready                                          | Code, comments, commits, **all repository docs**, and the source locale (`en`). No hardcoded user-visible strings in components — use the message catalog (see i18n).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Agent responses           | Indonesian                                                       | Reply to the user in Bahasa Indonesia. Repository artifacts (docs, code, commits) stay in English regardless.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

**Forbidden fallback tooling:** ESLint, Prettier, Biome, Jest. If a tool is
missing, add the chosen one above; do not substitute.

### Localization policy (hybrid)

UI copy is localized through the message catalog (`en` source, plus `id`
and `jv`), and no user-visible string is hardcoded in components. Within a
localized string, mixing by category is deliberate policy, not an oversight:

- **Stay English on purpose:** proper nouns (algorithm names and aliases,
  puzzle names and IDs), acronyms and notation tokens (OLL, PLL, F2L, PBL),
  community terms inside `id`/`jv` prose (edge, corner, scramble, layer,
  solved, mastered, playback, timer), language endonyms, and all page
  titles and SEO/social metadata (`SITE_TITLE`, `SITE_DESCRIPTION`, route
  `head` titles/descriptions). Metadata stays English in every locale; do
  not build cookie-based localized metadata for it.
- **Localize:** full sentences (instructions, errors, empty/loading
  states), common UI words with natural equivalents (for example Algoritma,
  Favorit, Notasi, Mode gelap), and accessible names (for example Putar,
  Jeda, Gerakan sebelumnya).
- **Javanese:** light ngoko with accepted Indonesian/English loanwords.
  Do not force pure krama or invented pure-Javanese technical terms.
- Consistency within one language setting is the goal. Mixing inside a
  single sentence (for example an English number phrase left inside an
  Indonesian sentence) is a defect; mixing by the categories above is the
  policy. When in doubt, keep the term the speedcubing community actually
  uses.

## Commands

```sh
bun install                 # install deps (only package manager allowed)
bun run dev                 # dev server
bun run build               # production build
bunx oxlint .               # lint
bunx oxfmt .                # format (write)
bunx oxfmt --check .        # format check (CI)
bun check --no-script       # typecheck (native Bun, no tsc needed)
bunx vitest run             # unit tests
```

### The `bun check` trap

If `package.json` defines a script named `check`, bare `bun check` runs that
script instead of typechecking. Therefore:

- The typecheck script must be named `typecheck`: `"typecheck": "bun check --no-script"`.
- Agents run `bun run typecheck`, never bare `bun check` when a `check` script exists.
- Keep `tsc` only if `.d.ts` generation is ever needed; `bun check` only checks.

## Quality gate (before claiming any task done)

Run all of these and show the output:

```sh
bunx oxlint .
bunx oxfmt --check .
bun run typecheck
bunx vitest run
```

Any failure = task not done. Fix the cause; do not suppress lint rules,
skip tests, or add `@ts-ignore`/`as any` to get green.

## Code conventions

- TypeScript everywhere; strict mode on. No `any`, no `@ts-ignore` without a
  comment explaining why and a tracking issue/follow-up.
- English identifiers, comments, commit messages, and **all docs in this
  repo** (filenames included). Comments are rare and one logical line
  (may wrap at ~80 cols): only a non-obvious _why_, a unit/format, or
  provenance — never a restatement
  of the name, type, or behavior next to it. If a name does not explain
  itself, rename it instead of commenting it. Chat replies to the user
  are in Bahasa Indonesia; that rule
  never changes the language of anything committed to the repo.
- Small focused modules. Pure logic (dataset validation, Alg parsing helpers,
  storage) must be testable without React or the DOM.
- Paths: use the `@/` alias for `src/` imports; no deep relative `../../` chains.
- No hardcoded user-visible strings in components. All UI text goes through
  the i18n message catalog with `en` as the source locale (see i18n below),
  so adding `id` later is a catalog change, not a refactor.
- Accessibility is a requirement, not polish: interactive targets ≥ 44px,
  keyboard-operable playback controls, visible focus states, status never
  conveyed by color alone, and `prefers-reduced-motion` disables autoplay.

## Naming conventions

Names are English, descriptive, and never abbreviated cryptically
(`algorithmId`, not `algID` / `a`). No Hungarian notation (`userName`, not
`strUserName`); no underscores inside identifiers except in constants and
the framework-mandated route files below.

| Thing                               | Convention                                                | Examples                                                          |
| ----------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------- |
| Variables & parameters              | `camelCase`                                               | `setupAlg`, `currentMove`, `speed`                                |
| Boolean variables                   | `is` / `has` / `can` / `should` / `must` prefix           | `isMastered`, `hasSetupAlg`, `canStepForward`                     |
| Functions & methods                 | `camelCase`, verb-first                                   | `parseAlgorithm()`, `validateNotation()`, `formatSpeed()`         |
| Event handler functions             | `handle` + event                                          | `handlePlayClick`, `handleSpeedChange`                            |
| Event handler props (callbacks)     | `on` + event                                              | `onPlay`, `onCurrentMove`, `onSpeedChange`                        |
| Hooks                               | `camelCase` starting with `use`                           | `useFavorites`, `usePlaybackSpeed`                                |
| React components                    | `PascalCase` nouns                                        | `CubeViewer`, `AlgorithmCard`, `NotationGrid`                     |
| Component props types               | Component name + `Props`                                  | `CubeViewerProps`, `AlgorithmCardProps`                           |
| Classes                             | `PascalCase` nouns, no `I` prefix                         | `AlgParser`, `FavoritesStore` (only when a class is truly needed) |
| Types & interfaces                  | `PascalCase`, descriptive                                 | `Algorithm`, `NotationMove`, `AlgorithmCategory`                  |
| Generic type parameters             | Single capital, semantic when clear                       | `T`, `TItem`, `TKey` (never `Type`, `Obj`)                        |
| Constants (module-level, enum-like) | `UPPER_SNAKE_CASE`                                        | `MAX_FAVORITES`, `STORAGE_KEYS`, `OLL_COUNT`                      |
| Enum-like value sets                | `const` object + union type (no TS `enum`)                | `const Category = { Oll: "OLL", Pll: "PLL" } as const`            |
| Object keys that mirror constants   | `UPPER_SNAKE_CASE`                                        | `STORAGE_KEYS.FAVORITES`                                          |
| Environment variables               | `UPPER_SNAKE_CASE`, `VITE_` prefix when exposed to client | `VITE_APP_TITLE`                                                  |

### Files & directories

| Thing                     | Convention                                          | Examples                                                                            |
| ------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Component files           | `PascalCase.tsx`, filename = component name         | `CubeViewer.tsx`, `AlgorithmCard.tsx`                                               |
| Hook files                | `kebab-case.ts` starting with `use-`                | `use-favorites.ts`, `use-playback-speed.ts`                                         |
| Utility / lib files       | `kebab-case.ts`                                     | `storage.ts`, `alg-validation.ts`                                                   |
| Data files                | `kebab-case.ts`, plural where collecting items      | `algorithms.ts`, `notation.ts`                                                      |
| Test files                | Colocated: source name + `.test.ts(x)`              | `alg-validation.test.ts`                                                            |
| Route files (TanStack)    | `kebab-case` segments; framework files stay literal | `routes/algorithms.$id.tsx`, `routes/notation.$move.tsx`, `__root.tsx`, `index.tsx` |
| Other directories         | `kebab-case`                                        | `components/cube/`, `components/ui/`, `data/`, `i18n/`, `lib/`                      |
| CSS files & CSS variables | `kebab-case`                                        | `globals.css`, `--color-surface`                                                    |
| Docs                      | `kebab-case.md`                                     | `research-library-and-concept.md`                                                   |

### Keys, values & misc

- **i18n message keys**: dot-separated `camelCase`, namespaced by feature —
  `catalog.filters.searchPlaceholder`, `viewer.controls.play`.
- **localStorage keys**: `cuecubes:<kebab-feature>:v<n>` —
  `cuecubes:favorites:v1`, `cuecubes:mastered:v1`.
- **Entity IDs**: UUIDv7 strings (database primary keys). **Slugs**:
  `` `${puzzleId}-${slug}` `` — `3x3x3-oll-21`, `3x3x3-pll-aa`,
  `2x2x2-oll-4`. **Notation tokens**: the move itself — `r`, `rw`, `m`.
- **Acronyms are treated as one word** in camel/PascalCase:
  `algorithmId` (not `algorithmID`), `CubeViewer`, `apiUrl`.
  All-caps acronyms survive only inside `UPPER_SNAKE_CASE` constants
  (`OLL_COUNT`) and well-known initialisms in display names.
- **Magic numbers/strings** get named constants (`UPPER_SNAKE_CASE`);
  do not sprinkle bare literals (`0.5`, `"OLL"`) through components.
- **Exported functions**: `export function name(...)` declarations.
  Local callbacks and helpers inside a component/file may use arrow
  functions (`const handleX = () => {}`).
- **Git branches**: `<type>/<kebab-english-summary>` —
  `feat/oll-catalog-list`, `fix/viewer-pause-on-hidden`.
- One default export per route file only (TanStack convention); all other
  modules use **named exports** so renames are refactor-safe.

## Cubing.js isolation (critical)

`cubing` is pre-1.0 and its `experimental*` surface may break on upgrade.

- All `cubing/twisty` imports and all `experimental*` attribute/model access
  (`experimental-setup-alg`, `experimental-stickering`,
  `experimentalModel.currentMoveInfo`, `timestampRequest`, …) live in **one**
  wrapper component: `src/components/cube/CubeViewer.tsx`. Nowhere else.
  The one exception is the stable `cubing/alg` parser (`Alg`), which data
  validation code and tests may import to parse/validate notation strings.
  A second narrow exception is the catalog thumbnail renderer
  (`src/components/algorithm-thumbnail/`), which may dynamically import
  `cubing/puzzles` + `ExperimentalSVGAnimator` client-only to draw static
  SVG thumbnails from patterns — never in list-page SSR.
- `CubeViewer` exposes a small typed prop surface (`puzzle`, `alg`,
  `setupAlg`, `stickering`, `visualization`, `backView`, `speed`,
  `onCurrentMove`, …). `puzzle` accepts any cubing.js `PuzzleID`
  (`"3x3x3"`, `"2x2x2"`, `"4x4x4"`, …) and defaults to `"3x3x3"`; the
  wrapper is puzzle-agnostic even though MVP content starts at 3x3.
  Components consume props, never the raw `<twisty-player>` element API.
- Pin the exact `cubing` version in `package.json`. Upgrading `cubing` is its
  own commit with the visual checklist from the design doc re-run (setup-anchor,
  stickering OLL/PLL, current-move highlight, tempoScale).
- Import `cubing/twisty` dynamically (client-only) inside `CubeViewer`;
  never import it in a module that list/catalog routes load, and never
  load it from a CDN. **Never set `display: block` on
  `<twisty-player>`** (inline style or utility class): that single
  property blanks all rendering in Firefox, while Chromium renders fine
  either way (bisected 2026-12-11, `docs/spikes/firefox-render-results.md`;
  loader npm-vs-CDN and Tailwind were exonerated). A Vite `?url` asset of
  the package entry also breaks chunk resolution in production previews.

## SSR rules (TanStack Start)

- Cube/viewer routes and any code touching `window`, `localStorage`, WebGL,
  or `twisty-player` must not run during SSR: use `ssr: false` on the route
  or `ssr: 'data-only'` on the component, per current TanStack docs
  (verify via Context7 at setup time).
- Catalog and text content should SSR for SEO/shareability.
- `localStorage` access only in effects/handlers, never during render.

## State management (Zustand)

Zustand is the only client-state library. It holds **client/UI state
only**: favorites, mastered flags, playback/UI preferences, ephemeral UI
state. Dataset and server data never go into a store — they are read
through the feature's data layer (`api/` hooks over a repository).

- One store per feature in `src/features/<feature>/stores/<feature>-store.ts`
  (exported hook `use<Feature>Store`, e.g. `useFavoritesStore`); a store in
  `src/stores/` only when the state is truly app-wide. Split a growing
  store into slices inside the same file instead of adding more stores.
- Components subscribe with **selector functions**
  (`useFavoritesStore((s) => s.favoriteIds)`), never the whole store, so
  unrelated components do not re-render.
- Persisted stores use Zustand's `persist` middleware with
  `createJSONStorage(() => localStorage)`, a versioned `name`
  (`cuecubes:<feature>:v<n>`, matching the localStorage key convention),
  an explicit `version`, and a `migrate` function that narrows `unknown`
  persisted state (no `any`). Bump `version` and write a migration for
  every persisted shape change; never break existing user data silently.
- Persisted stores are client-only modules: import them lazily from
  client components/effects, never during SSR rendering (see SSR rules).
  Stores must be safe to create on the server (default state only).
- Store logic (actions/reducers of state transitions) stays pure and
  unit-testable in Vitest without React.

## Data conventions (CMS/database-ready datasets)

- Algorithms live in `src/features/algorithm-catalog/data/algorithms.ts`
  (or per-category JSON modules in the same folder): `id` (UUIDv7),
  `slug`, `puzzleId`, `name`, `category`, `alg`, `setupAlg?`,
  `stickering?`, `recognition`, `fingertricks?`, `mirrorOf?`, `order`.
  Notation entries live in `src/features/notation/data/notation.ts` and
  also carry a `puzzleId` (MVP content is 3x3x3; the field exists from
  day one so a second puzzle never needs a schema migration).
- **Puzzle-aware from day one**: every dataset entity carries `puzzleId`
  (a cubing.js `PuzzleID` such as `"3x3x3"`). Entity `slug`s are globally
  unique and derived as `` `${puzzleId}-${slug}` `` (e.g. `3x3x3-oll-21`,
  `2x2x2-oll-4`), so detail URLs and cross-references (`mirrorOf`,
  `prerequisites`) never collide across puzzles. `stickering` is optional
  and must be a value valid for that entity's puzzle.
- **Thumbnails are derived, never stored**: list thumbnails are generated
  from algorithm data (alg/setupAlg/pattern) by a per-puzzle strategy
  registry in the catalog feature (`src/components/algorithm-thumbnail/`),
  keyed by `puzzleId`. The spike proved small 2D-LL players render blank,
  so the 3x3 strategy is a self-generated SVG; other puzzles register
  their own strategy (or an explicit fallback) instead of hardcoding 3x3
  logic into components. Dataset objects never contain rendered SVG/HTML.
- Every `alg`/`setupAlg` string **must** be validated in tests by parsing
  with `cubing/alg` (`new Alg(...)`). An invalid dataset entry fails the
  build — this test is the reason Vitest exists in MVP.
- Notation follows WCA/SiGN. Explanatory copy (recognition tips,
  fingertricks) is original writing, not scraped text.

### Dataset objects must be portable (local data today, CMS/DB tomorrow)

Domain objects are designed as if they already came from a CMS or a
database table — swapping the local dataset for an API/DB later changes
only the repository implementation, never components or types:

- **Plain serializable data only**: strings, numbers, booleans, `null`,
  arrays, and nested plain objects. No class instances, functions,
  `Date`, `Map`/`Set`, React components, or icon references in domain
  types. Timestamps are ISO strings; absent values are `null`/omitted
  optional fields, never `undefined` sentinels.
- **Stable identity**: every entity has an `id` that is a UUIDv7
  (RFC 9562, time-ordered) generated once at curation time and stored
  literally in the dataset — it becomes the CMS/database primary key
  unchanged. It never changes and is never an array index. A separate
  human-readable `slug` (`` `${puzzleId}-${slug}` ``, e.g. `3x3x3-oll-21`)
  is unique and used for URLs. Relations reference **slugs** (`mirrorOf`,
  `prerequisites: string[]`), never nested copies of other entities.
- **Explicit ordering**: list order comes from the `order` field, never
  from file/array position.
- **Schema-versioned**: each dataset module exports its version
  (`DATASET_VERSION`); a shape change bumps it and updates the schema
  and tests in the same commit.
- **Validated at the boundary**: raw dataset entries are parsed/validated
  into domain types (schema check + `Alg` parse) before use; tests run
  the same validation, so a future CMS/DB payload is checked identically.
- **No UI concerns in data**: no Tailwind classes, colors, or layout
  hints in domain objects. Presentation derives from fields such as
  `category` in components.
- **Repository pattern**: components and screens never import raw dataset
  modules. They call the feature's `api/` hooks, which wrap a repository
  interface (`getById`, `list`, `search` …) implemented today by the
  local dataset and tomorrow by a CMS/DB client. Repository methods are
  async-shaped (`Promise<…>`) from day one, even while data is local
  and synchronous under the hood.

## Folder structure (feature-based)

Adapted from [bulletproof-react](https://github.com/alan2207/bulletproof-react)
to TanStack Start: most code lives in `src/features/<feature>/`, and route
files stay **thin** — they only declare the route and render a screen
component imported from a feature. Create directories only when a task
needs them; do not pre-scaffold empties or unused subfolders.

```
src/
  routes/                  # THIN TanStack route files only (see below)
  features/                # feature modules; each owns its screens & logic
    algorithm-catalog/     #   screens/, components/, hooks/, data/, types/, utils/, stores/, api/
    notation/              #   screens/, components/, data/, ...
    trainer/               #   (Phase 2)
    favorites/             #   (Phase 2)
    home/                  #   screens/HomeScreen.tsx
  components/              # shared components used by 2+ features
    cube/                  #   CubeViewer wrapper (only place touching cubing.js)
    ui/                    #   shadcn/ui components (generated; wrap, don't fork)
    layout/                #   shared layout (header/nav/footer shells)
  hooks/                   # shared hooks used by 2+ features
  lib/                     # preconfigured reusable helpers & storage
                           #   (note: cn comes from the `cn` package)
  types/                   # types shared across the whole app (rare)
  config/                  # app-wide config & validated env access
  i18n/                    # message catalogs; en is the source locale
  testing/                 # test utilities, factories, mocks
  router.tsx               # TanStack router setup (framework entry)
docs/                      # research + specs (source of truth, see top)
```

### Routes are thin

A file in `src/routes/` contains only: `createFileRoute(...)` with route
options (`loader`, `head`, `ssr`, validated search params) and
`component: <Something>Screen` imported from a feature. No JSX markup, no
state, no data logic in route files. `__root.tsx` is the framework-mandated
exception (root document/head), and route files _may_ compose components
from multiple features when a page genuinely combines them — composition
only, never logic.

### Inside a feature

One folder per feature (`kebab-case`), containing only the subfolders it
actually needs: `screens/` (one `<Name>Screen.tsx` per route-level page),
`components/`, `hooks/`, `api/` (server functions & data fetching for the
feature), `data/` (datasets + their `*.test.ts` validators), `types/`,
`utils/`, `stores/` (feature-local state). Feature types and helpers stay
inside the feature; promote code to shared folders only when a second
feature needs it.

### Dependency rules (unidirectional)

Code flows one way: **shared → features → routes**. Enforced by review
(and by lint rules when tooling supports them):

- Shared folders (`components/`, `hooks/`, `lib/`, `types/`, `config/`,
  `i18n/`) never import from `features/` or `routes/`.
- A feature may import shared folders and **its own** files only — never a
  sibling feature (`features/notation` must not import from
  `features/algorithm-catalog`). If two features need the same thing,
  promote it to shared instead of importing across.
- Features never import from `routes/` or `router.tsx`.
- Route files may import features (their screens) and shared folders.
- **No barrel files** (`index.ts` re-exports): import the exact file
  (`@/features/notation/screens/NotationScreen`) so Vite tree-shaking and
  bundle splitting stay predictable. Generated/framework files such as
  `routeTree.gen.ts` are the only exception.
- Global stores live in `src/stores/` only when state is truly app-wide;
  anything feature-specific stays in that feature's `stores/`.

## Git conventions

- Conventional Commits, in English, **small**: one logical change per commit.
  Examples: `feat(catalog): add OLL/PLL list with 2D-LL thumbnails`,
  `fix(viewer): pause playback when tab hidden`, `test(data): validate alg notation`.
- Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `style`.
- Scope is the area touched (`catalog`, `viewer`, `notation`, `data`, `i18n`).
- Never commit generated output, `node_modules`, or a hand-edited `bun.lock`.
- Format/lint fixes belong in their own commit when they touch many files.

## Definition of done (checklist)

- [ ] Change matches the design doc scope (or the doc was updated first)
- [ ] Library APIs used were verified via Context7 in this session
- [ ] `experimental*` cubing APIs touched only inside `CubeViewer`
- [ ] No new hardcoded UI strings (i18n catalog used)
- [ ] All new names follow the Naming conventions section
- [ ] New code sits in the right feature/shared folder; routes stay thin; no cross-feature or barrel imports
- [ ] Quality gate green: `oxlint`, `oxfmt --check`, `typecheck`, `vitest run`
- [ ] Dataset changes accompanied by passing Alg-validation tests
- [ ] Commit(s) small, Conventional, English
