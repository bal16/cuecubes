# Cubing.js Phase 0 Spike Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Prove or falsify the five spike questions from the design doc with a throwaway page, and record the verdict that gates the MVP build.

**Architecture:** Install pinned `cubing@0.66.1`; build the production `CubeViewer` wrapper (the only file touching `cubing/*`) exactly as the MVP will use it; mount it from a throwaway spike screen behind a thin client-only route. Verify manually in a browser (hydration, playback, thumbnails) plus the normal quality gate; then delete the spike page, keep `CubeViewer`, and record the verdict in the design doc.

**Tech Stack:** TanStack Start (SSR, thin routes), React 19, `cubing@0.66.1` (exact pin), Bun, Vitest/oxlint/oxfmt/`bun check` per `AGENTS.md`.

**Spec:** `docs/superpowers/specs/2026-12-11-cuecubes-mvp-design.md` (Phase 0 spike section)

## Global Constraints

- `cubing` pinned exact at `0.66.1`; all `cubing/*` imports and all `experimental*` access live only in `src/components/cube/CubeViewer.tsx`.
- Spike page is throwaway: delete it after recording the verdict; keep `CubeViewer` only if it works.
- Feature-based folders, thin routes, no barrel files, no cross-feature imports (per `AGENTS.md`).
- Quality gate green before every commit: `oxfmt --check`, `oxlint`, `bun run typecheck`, `vitest run`; small English Conventional Commits.
- Verify cubing.js APIs via Context7 / installed type definitions, never from memory.

## Review Focus

- SSR/hydration: `<twisty-player>` or `cubing/twisty` import leaking into server rendering breaks the page — the spike route must be client-only (`ssr: false`) and the import dynamic.
- Stickering values: an invalid `experimentalStickering` value (e.g. `"PLL"` if unsupported) fails silently or throws — check the installed types before use.
- 2D-LL thumbnails at 10 instances: a jank/freeze or blank canvases means the list-thumbnail strategy falls back to generated SVG.
- `currentMoveInfo` listener lifecycle: listeners must be removed on unmount or the spike page (and later detail pages) leak/double-highlight.
- Speed control: if no programmatic speed property exists, the built-in control-panel speed button is the fallback and the design doc must say so.

---

### Task 1: Install cubing and build the CubeViewer wrapper

**Files:**

- Modify: `package.json`, `bun.lock` (`cubing@0.66.1` exact — done during planning)
- Create: `src/components/cube/CubeViewer.tsx`

**Interfaces:**

- Consumes: `TwistyPlayer` from `cubing/twisty` (dynamic import, client-only); types from the installed package.
- Produces: `CubeViewerProps` — `{ alg: string; setupAlg?: string; setupAnchor?: "start" | "end"; stickering?: string; visualization?: string; backView?: string; speed?: number; className?: string; onCurrentMove?: (move: string | null) => void }` and default/named `CubeViewer` component. `onCurrentMove` receives the executing move's string form (e.g. `"R"`, `"U'"`) or `null`.

- [x] **Step 1: Verify the exact TwistyPlayer API from installed types**

Inspect `node_modules/cubing/dist/types/.../TwistyPlayer.d.ts` (and related prop types) for: constructor config keys, valid `experimentalStickering` values, valid `visualization` values, any speed/tempo property, `experimentalModel.currentMoveInfo` shape, `play()`/`pause()`. Cross-check with Context7 docs (`/cubing/cubing.js`) if types are unclear.

- [x] **Step 2: Implement CubeViewer minimally**

Dynamic-import `cubing/twisty` inside an effect (never top-level), construct `new TwistyPlayer({...})`, append its element to a wrapper div via ref, remove on unmount. Map props to constructor config using only verified key names. If `onCurrentMove` is provided, subscribe via `experimentalModel.currentMoveInfo.addFreshListener`, derive the move string, call the callback only on change, and `removeFreshListener` on cleanup. Apply `speed` only via a verified property; otherwise omit and note it.

- [x] **Step 3: Run the quality gate**

Run: `bunx oxfmt . && bunx oxlint . && bun run typecheck && bunx vitest run`
Expected: all green (component unused for now is fine).

- [x] **Step 4: Commit**

```bash
git add package.json bun.lock src/components/cube/CubeViewer.tsx
git commit -m "feat(cube): add CubeViewer wrapper around TwistyPlayer"
```

### Task 2: Throwaway spike page (OLL + PLL + thumbnails + token highlight)

**Files:**

- Create: `src/features/spike/screens/SpikeScreen.tsx`
- Create: `src/routes/spike.tsx` (thin route, `ssr: false`)

**Interfaces:**

- Consumes: `CubeViewer` + `CubeViewerProps` from Task 1.
- Produces: nothing lasting — evidence for the verdict in Task 3.

- [x] **Step 1: Build the spike screen**

Sections: (1) OLL demo — `alg="R U R' U R U2' R'"`, `setupAnchor="end"`, `stickering="OLL"`, with the alg's tokens rendered above the player and the active token highlighted from `onCurrentMove`; (2) PLL demo — a Ua-permutation alg with `setupAnchor="end"` and stickering only if Step 1 of Task 1 verified a valid PLL value; (3) thumbnail grid — 10 small `CubeViewer`s with `visualization="experimental-2D-LL"` and no controls; (4) speed check — use the verified speed mechanism (prop or control-panel button) and note which.

- [x] **Step 2: Build the app**

Run: `bun run build`
Expected: build succeeds; bundle shows `cubing/twisty` code-split to the spike route chunk only.

- [x] **Step 3: Manual browser verification**

Run `bun run dev`, open `http://localhost:3000/spike`, and check: no hydration errors in console; OLL player shows only last-layer stickers and ends solved; PLL player behaves per its verified stickering support; all 10 thumbnails render without freezing the page; token highlighting tracks playback (and stops when paused at end); speed control visibly changes playback speed. Record pass/fail per item.

- [x] **Step 4: Commit (spike page is throwaway but still committed for the record)**

```bash
git add src/features/spike src/routes/spike.tsx
git commit -m "spike(cube): add throwaway page verifying TwistyPlayer features"
```

### Task 3: Record the verdict and remove the spike page

**Files:**

- Modify: `docs/superpowers/specs/2026-12-11-cuecubes-mvp-design.md`
- Delete: `src/features/spike/`, `src/routes/spike.tsx`

**Interfaces:**

- Consumes: Task 2 evidence.
- Produces: updated design doc (spike results, thumbnail strategy decision, SSR strategy decision) that the MVP plan builds on.

- [x] **Step 1: Write the verdict into the design doc**

Add a "Phase 0 spike results" subsection: per-question (a)–(e) pass/fail with evidence, the chosen thumbnail strategy (2D-LL vs. generated SVG fallback), the chosen detail-route SSR strategy, and any API constraints discovered (e.g. speed only via control panel).

- [x] **Step 2: Delete the spike page and regenerate routes**

Remove `src/features/spike/` and `src/routes/spike.tsx`; run `bun run build` so `routeTree.gen.ts` regenerates without `/spike`.

- [x] **Step 3: Run the quality gate**

Run: `bunx oxfmt --check . && bunx oxlint . && bun run typecheck && bunx vitest run`
Expected: all green.

- [x] **Step 4: Commit**

```bash
git add -A
git commit -m "docs: record Phase 0 spike verdict and remove spike page"
```
