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

| Concern | Choice | Notes |
|---|---|---|
| Runtime & package manager | **Bun** only | No npm/pnpm/yarn. Commit `bun.lock`; never edit it by hand. |
| Framework | TanStack Start + TanStack Router (file-based routes), TypeScript | SSR for catalog/text routes; cube routes are client-only (see SSR rules). |
| 3D cube | `cubing` npm **0.66.1** (pin exact) | License `MPL-2.0 OR GPL-3.0-or-later` — rely on MPL-2.0 only. Pre-1.0: treat all `experimental*` APIs as unstable. |
| Styling / UI | Tailwind CSS + shadcn/ui | shadcn components live in `src/components/ui/`; prefer wrapping over editing generated components. |
| Unit tests | Vitest | Dataset validation tests are mandatory (see Data). |
| Lint | oxlint | Config: `.oxlintrc.json` (created via `bunx oxlint --init` at setup). |
| Format | oxfmt | Config: `.oxfmtrc.json` (created via `bunx oxfmt --init` at setup). |
| Typecheck | Bun native: `bun check --no-script` | Reads the same `tsconfig.json` as `tsc`. See the `check`-script trap below. |
| Language | All English, i18n-ready | Code, comments, commits, **all repository docs**, and the source locale (`en`). No hardcoded user-visible strings in components — use the message catalog (see i18n). |
| Agent responses | Indonesian | Reply to the user in Bahasa Indonesia. Repository artifacts (docs, code, commits) stay in English regardless. |

**Forbidden fallback tooling:** ESLint, Prettier, Biome, Jest. If a tool is
missing, add the chosen one above; do not substitute.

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
  repo** (filenames included). Comments explain *why*, not *what*; keep
  them short. Chat replies to the user are in Bahasa Indonesia; that rule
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

## Cubing.js isolation (critical)

`cubing` is pre-1.0 and its `experimental*` surface may break on upgrade.

- All `cubing/*` imports and all `experimental*` attribute/model access
  (`experimental-setup-alg`, `experimental-stickering`,
  `experimentalModel.currentMoveInfo`, `timestampRequest`, …) live in **one**
  wrapper component: `src/components/cube/CubeViewer.tsx`. Nowhere else.
- `CubeViewer` exposes a small typed prop surface (`alg`, `setupAlg`,
  `stickering`, `visualization`, `backView`, `speed`, `onCurrentMove`, …).
  Components consume props, never the raw `<twisty-player>` element API.
- Pin the exact `cubing` version in `package.json`. Upgrading `cubing` is its
  own commit with the visual checklist from the design doc re-run (setup-anchor,
  stickering OLL/PLL, 2D-LL thumbnails, current-move highlight).
- Import `cubing/twisty` dynamically (client-only); never import it in a
  module that list/catalog routes load.

## SSR rules (TanStack Start)

- Cube/viewer routes and any code touching `window`, `localStorage`, WebGL,
  or `twisty-player` must not run during SSR: use `ssr: false` on the route
  or `ssr: 'data-only'` on the component, per current TanStack docs
  (verify via Context7 at setup time).
- Catalog and text content should SSR for SEO/shareability.
- `localStorage` access only in effects/handlers, never during render.

## Data conventions

- Algorithms live in `src/data/algorithms.ts` (or per-category JSON modules):
  `id` (slug, e.g. `oll-21`, `pll-aa`), `name`, `category`, `alg`,
  `setupAlg?`, `recognition`, `fingertricks?`, `mirrorOf?`, `order`.
  Notation entries live in `src/data/notation.ts`.
- Every `alg`/`setupAlg` string **must** be validated in tests by parsing
  with `cubing/alg` (`new Alg(...)`). An invalid dataset entry fails the
  build — this test is the reason Vitest exists in MVP.
- Notation follows WCA/SiGN. Explanatory copy (recognition tips,
  fingertricks) is original writing, not scraped text.

## Repo layout (target)

```
src/
  routes/            # TanStack file-based routes
  components/
    cube/            # CubeViewer wrapper (only place touching cubing.js)
    ui/              # shadcn/ui components (generated; wrap, don't fork)
  data/              # algorithms.ts, notation.ts (+ *.test.ts validators)
  i18n/              # message catalogs; en is the source locale
  lib/               # pure helpers, storage, utils (cn, etc.)
docs/                # research + specs (source of truth, see top)
```

Create directories only when a task needs them; do not pre-scaffold empties.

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
- [ ] Quality gate green: `oxlint`, `oxfmt --check`, `typecheck`, `vitest run`
- [ ] Dataset changes accompanied by passing Alg-validation tests
- [ ] Commit(s) small, Conventional, English
