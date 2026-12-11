# CueCubes

**English** | [Bahasa Indonesia](README.id.md)

**Learn Rubik's-cube algorithms with interactive 3D playback.**

[![License: Noncommercial](https://img.shields.io/badge/License-Noncommercial-blueviolet?style=flat-square)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square)](#)
[![Powered by cubing.js](https://img.shields.io/badge/Powered%20by-cubing.js%200.66.1-orange?style=flat-square)](#technology-stack)

CueCubes is a web app for learning speedcubing algorithms across multiple
puzzles. Browse algorithm catalogs with a generated pattern thumbnail for
every case, study each case on an interactive 3D cube, master the
notation, and train with a built-in timer and scrambles generated in your
browser.

## Highlights

- **Algorithm catalogs** for 3x3x3 (F2L, OLL, PLL, Patterns), 2x2x2
  (Ortega/PBL), Pyraminx and Megaminx (last-layer sets), and 4x4x4
  (Edges, Parity, OLL, PLL), each with generated pattern thumbnails,
  search, and category filtering.
- **Interactive 3D detail pages** (powered by cubing.js): step through an
  algorithm move by move, click any token to jump to that move, adjust
  playback speed, and try custom algorithms in the playground.
- **Notation reference** in WCA/SiGN notation: every turn symbol, slice,
  and rotation explained on the 3D cube.
- **Timer with standard scrambles**: hold-to-arm start (keyboard or touch),
  random-state scrambles where supported, per-puzzle best / Ao5 / Ao12
  statistics, and a persistent solve history. Scrambles always follow the
  currently selected puzzle.
- **Favorites and mastered tracking**, persisted locally.
- **Documentation-style interface**: Scalar-inspired documentation layout
  (two-layer sidebar, sticky viewer rail), dark-first design with a cream
  pastel light mode, English, Indonesian, and Javanese descriptions and
  hints, and keyboard-operable controls.
- **Home learning path** from notation through F2L, OLL, and PLL, plus an
  algorithm of the day.

## Technology stack

| Concern                   | Choice                                                                                                                                                                                   |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime & package manager | [Bun](https://bun.sh)                                                                                                                                                                    |
| Framework                 | [TanStack Start](https://tanstack.com/start) + TanStack Router (file-based routes, SSR for catalog/text pages, client-only 3D)                                                           |
| UI                        | React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui on Base UI primitives, Phosphor icons                                                                                          |
| **3D cube engine**        | **[cubing.js](https://github.com/cubing/cubing.js) 0.66.1**: TwistyPlayer visualization, `cubing/alg` parsing/validation, and worker-backed random-state scrambles via `cubing/scramble` |
| Client state              | Zustand (preferences, favorites, timer history)                                                                                                                                          |
| Tooling                   | Vite, Vitest, oxlint, oxfmt, Bun native typechecking                                                                                                                                     |

The catalog, notation, and detail pages mount at most one lazy-loaded cube
viewer; list pages draw lightweight generated SVG thumbnails instead, so
browsing stays fast and WebGL-free.

## Getting started

Prerequisites: [Bun](https://bun.sh) (the project's only package manager).

```sh
bun install     # install dependencies
bun run dev     # start the dev server on http://localhost:3000
bun run build   # production build
bun run preview # preview the production build
```

### Quality gate

```sh
bunx oxlint .          # lint
bunx oxfmt --check .   # format check
bun run typecheck      # typecheck (Bun native)
bunx vitest run        # tests, including dataset validation
```

Every algorithm and scramble string in the datasets is parsed with
`cubing/alg` in tests, so an invalid notation entry fails the build.

## Project structure

```
src/
  routes/        Thin TanStack route files (render feature screens)
  features/      Feature modules (catalog, notation, timer, home, favorites)
  components/    Shared UI: cube/ (CubeViewer), ui/ (shadcn), layout/, thumbnails
  stores/        App-wide persisted client state
  i18n/          Message catalogs (en source, id and jv translations)
  types/         Shared domain types
docs/            Research notes and the approved design specification
```

Domain data is stored as plain, CMS-ready records (UUIDv7 ids, stable
slugs, explicit ordering) behind repository interfaces, so the local
datasets can later be swapped for a CMS or database without touching
components.

## Browser support

Developed and verified on current Chrome/Chromium and Firefox. The 3D
viewer is rendered through cubing.js; note that Firefox requires care with
`<twisty-player>` display styles, which the viewer wrapper handles.

## License

Released under the [PolyForm Noncommercial License 1.0.0](LICENSE):
personal, research, educational, and other noncommercial use is permitted;
commercial use is not permitted without prior written permission from the
copyright holders.

This project is powered by [cubing.js](https://github.com/cubing/cubing.js),
which is dual-licensed under MPL-2.0 or GPL-3.0-or-later; CueCubes relies on
the MPL-2.0 terms for its use of cubing.js. Layout inspiration comes from
Scalar's API reference design. CueCubes is not affiliated with Scalar or
the WCA.
