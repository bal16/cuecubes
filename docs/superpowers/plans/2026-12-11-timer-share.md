# Timer Share Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Share a timer solve as a neo-brutalist canvas image card (9:16, 1:1, 16:9) via the native share sheet, and as a stateless link that shows the recipient the result with a scramble replay.

**Architecture:** Pure helpers first (payload codec, card layout/wrap, capability decision), then a canvas renderer drawing from live CSS variables, then a `ShareButton` (native share when file-sharing works, dropdown-menu fallback otherwise), then `TimerScreen` wiring (result-phase button, history-row icon, `?result=` recipient banner). No backend, no new dependencies.

**Tech Stack:** TypeScript, Canvas 2D, Web Share API, Clipboard API, TanStack Router search params, Base UI dropdown-menu (existing `src/components/ui/dropdown-menu.tsx`), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-11-timer-share-design.md`

## Global Constraints

- Card drawn from live CSS variables (`--background`, `--foreground`, `--card`, `--brand-accent`, `--radius`) via `getComputedStyle`; follows active theme.
- Neo-brutalism: thick ink borders, small radius (`--radius` = 0.375rem base), flat fills only (no gradients/blur/soft shadows), `hatch-behind` 45° offset hatch behind the card, Bricolage Grotesque wordmark, Space Grotesk time, JetBrains Mono scramble/labels. Await `document.fonts.load` for these families/weights before drawing.
- All user-visible strings through `src/i18n/messages.ts` catalog (`en`, `id`, `jv` — every new key in all three). Card date via `Intl.DateTimeFormat(language)`.
- Shared link payload validated with the narrowing style of `isTimerEntry` in `src/features/timer/stores/timer-store.ts`; invalid payloads ignored. Recipient view never writes to `useTimerStore`.
- Feature-folder rules: code under `src/features/timer/` (`utils/`, `components/`); routes stay thin; no new cross-feature imports. Quality gate green per commit; Conventional Commit per task.

## Review Focus

1. Tampered/oversized/non-JSON `?result=` param → silently ignored, timer works normally. Pinned by tests in Task 1.
2. Scramble too long for the card (megaminx) → wraps and shrinks to fit, never overflows the border. Pinned by wrap-helper tests in Task 2.
3. Fonts not yet loaded when drawing → wrong typeface baked into PNG. `document.fonts.load` awaited in Task 2 render step; verified in Task 5 screenshots.
4. Desktop browsers without file-sharing (e.g. desktop Safari/Firefox) → dropdown fallback (download/copy) works, no exception. Branch logic unit-tested in Task 3.
5. Shared link on the recipient's timer → banner is read-only; dismissing clears the param and local solve/stats are untouched. Verified manually in Task 4/5.

---

### Task 1: Share payload codec

**Files:**
- Create: `src/features/timer/utils/share-payload.ts`
- Test: `src/features/timer/utils/share-payload.test.ts`

**Interfaces:**
- Consumes: `TimerEntry`, `isContentPuzzleId` (`@/types/puzzle-id`), `ContentPuzzleId`.
- Produces:
  - `export interface SharePayload { timeMs: number; puzzleId: ContentPuzzleId; scramble: string; createdAt: string }`
  - `export function encodeSharePayload(entry: TimerEntry): string` — base64url of UTF-8 JSON `{t,p,s,d}` keys.
  - `export function decodeSharePayload(value: string): SharePayload | null` — null on any malformation.
  - `export function buildShareUrl(entry: TimerEntry, baseUrl: string): string` — `${baseUrl}?result=${encodeSharePayload(entry)}`.

- [ ] **Step 1: Write the failing test**

Round-trip for a 3×3x3 and a unicode-containing scramble; `decodeSharePayload` returns `null` for: empty string, non-base64 junk, base64 of non-JSON, JSON with wrong types (`timeMs: "fast"`), unknown `puzzleId`, `timeMs <= 0`, missing keys, and a 100k-char scramble string.

- [ ] **Step 2: Run test to verify it fails**

Run: `bunx vitest run src/features/timer/utils/share-payload.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement the codec**

`encodeSharePayload`: `JSON.stringify({t: entry.timeMs, p: entry.puzzleId, s: entry.scramble, d: entry.createdAt})`, UTF-8 bytes via `TextEncoder`, base64url alphabet without padding. `decodeSharePayload`: reverse; validate shape exactly as the test list (reuse the `isRecord` narrowing style from `timer-store.ts`); cap scramble length (e.g. 4096 chars) → null beyond.

- [ ] **Step 4: Run test to verify it passes**

Run: `bunx vitest run src/features/timer/utils/share-payload.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/timer/utils/share-payload.ts src/features/timer/utils/share-payload.test.ts
git commit -m "feat(timer): add share payload codec for result links"
```

### Task 2: Share card renderer

**Files:**
- Create: `src/features/timer/utils/share-card.ts`
- Test: `src/features/timer/utils/share-card.test.ts`

**Interfaces:**
- Consumes: `TimerEntry`, `formatTime` (`./format-time`), `Language` (`@/i18n/messages`).
- Produces:
  - `export const SHARE_ASPECTS = { story: { width: 1080, height: 1920 }, square: { width: 1080, height: 1080 }, landscape: { width: 1920, height: 1080 } } as const`
  - `export type ShareAspect = keyof typeof SHARE_ASPECTS`
  - `export interface ShareCardStats { bestMs: number | null; ao5Ms: number | null; isBest: boolean }`
  - `export function wrapScrambleLines(scramble: string, maxCharsPerLine: number): string[]` (pure)
  - `export function renderShareCard(entry: TimerEntry, aspect: ShareAspect, stats: ShareCardStats, language: Language): Promise<Blob>`

- [ ] **Step 1: Write the failing test**

`wrapScrambleLines` cases: short scramble = 1 line; megaminx-length scramble wraps at the exact limit without splitting a move token; `SHARE_ASPECTS` values equal the spec numbers; aspect keys are exactly `story|square|landscape`.

- [ ] **Step 2: Run test to verify it fails**

Run: `bunx vitest run src/features/timer/utils/share-card.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement the renderer**

Await `document.fonts.load` for Bricolage Grotesque 700, Space Grotesk 700, JetBrains Mono 400/700 (families as named in `src/styles.css` `--font-*`). Read tokens from `getComputedStyle(document.documentElement)`: `--background`, `--foreground`, `--card`, `--brand-accent`, `--radius`; fallbacks = light-theme values from `styles.css` if a var is empty. Draw at 2× the CSS-pixel proportions of the app (border 2px@16-base → scale factor = width/1080-based layout unit defined once): paper background; full-bleed hatch panel offset behind the card (45° lines, 35% foreground, matching `hatch-behind`); card panel with thick foreground border and radius scaled from `--radius`; puzzle chip (flat `--brand-accent` block, ink border, uppercase mono); time in Space Grotesk bold dominant; stats line (Best/Ao5 via `formatTime`) and PB badge when `stats.isBest`; scramble in JetBrains Mono via `wrapScrambleLines`, shrinking font size until it fits the card; date via `Intl.DateTimeFormat(language, { dateStyle: "medium" })`; CueCubes wordmark bottom. Layout per aspect: story = vertical stack, time centered upper-middle; square = centered stack; landscape = time left, stats/scramble right column. Return PNG via `canvas.toBlob`.

- [ ] **Step 4: Run test to verify it passes + quality gate**

Run: `bunx vitest run src/features/timer/utils/share-card.test.ts && bunx oxlint src/features/timer/utils/share-card.ts && bunx oxfmt --check src/features/timer/utils/share-card.ts`
Expected: PASS, no lint/format findings.

- [ ] **Step 5: Commit**

```bash
git add src/features/timer/utils/share-card.ts src/features/timer/utils/share-card.test.ts
git commit -m "feat(timer): render neo-brutalist share card in three aspect ratios"
```

### Task 3: Share actions + ShareButton component

**Files:**
- Create: `src/features/timer/utils/share-actions.ts`
- Create: `src/features/timer/components/ShareButton.tsx`
- Test: `src/features/timer/utils/share-actions.test.ts`
- Modify: `src/i18n/messages.ts` (new `timer.share*` keys in `en`, `id`, `jv`)

**Interfaces:**
- Consumes: Task 1 `buildShareUrl`; Task 2 `renderShareCard`, `ShareAspect`, `ShareCardStats`; `TimerEntry`; `formatTime`; dropdown-menu primitives (`@/components/ui/dropdown-menu`); `useSettingsStore` language.
- Produces:
  - `export type ShareOutcome = "shared" | "downloaded" | "copied-link" | "copied-text" | "cancelled" | "failed"`
  - `export function canShareFiles(nav: Navigator, file: File): boolean`
  - `export function buildShareText(entry: TimerEntry, stats: ShareCardStats, language: Language): string` — one-line text: puzzle, formatted time, Ao5 when present, URL appended by caller.
  - `export async function shareResult(entry: TimerEntry, aspect: ShareAspect, stats: ShareCardStats, language: Language): Promise<ShareOutcome>` — renders card, tries `navigator.share({ files, text, url })` when `canShareFiles`, else downloads PNG named `cuecubes-{puzzleId}-{timeMs}.png`.
  - `ShareButton` component: props `{ entry: TimerEntry; stats: ShareCardStats; variant?: "button" | "icon" }`. Primary click = `shareResult` with last-used/default aspect `square`; dropdown offers story/square/landscape download-or-share, Copy link, Copy text; transient copied confirmation via existing text state.

- [ ] **Step 1: Write the failing test**

`canShareFiles` with fake navigators (canShare true/false/throws, missing share); `buildShareText` includes formatted time, puzzle, Ao5 only when `ao5Ms` non-null, and PB marker only when `isBest`.

- [ ] **Step 2: Run test to verify it fails**

Run: `bunx vitest run src/features/timer/utils/share-actions.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement actions + component + i18n keys**

Keys (all three languages): `timer.shareLabel`, `timer.shareResult` (`Share {time}`), `timer.shareStory`, `timer.shareSquare`, `timer.shareLandscape`, `timer.copyLink`, `timer.copyText`, `timer.linkCopied`, `timer.textCopied`, `timer.shareFailed`. `shareResult` builds the link with `buildShareUrl(entry, \`${window.location.origin}/timer\`)`, catches `AbortError` → `"cancelled"`, other errors → `"failed"` (component shows `timer.shareFailed`). Clipboard writes use `navigator.clipboard.writeText` with try/catch → `"failed"`. Download path creates/revokes an object URL anchor. Component uses `DropdownMenu` with `Share2Icon`/`DownloadIcon`/`LinkIcon`/`TextAaIcon` (Phosphor), `aria-label` from catalog, ≥44px targets.

- [ ] **Step 4: Run tests + typecheck**

Run: `bunx vitest run src/features/timer/utils/share-actions.test.ts && bun run typecheck`
Expected: PASS, no type errors.

- [ ] **Step 5: Commit**

```bash
git add src/features/timer/utils/share-actions.ts src/features/timer/utils/share-actions.test.ts src/features/timer/components/ShareButton.tsx src/i18n/messages.ts
git commit -m "feat(timer): add share button with native share and download fallbacks"
```

### Task 4: TimerScreen wiring + recipient banner

**Files:**
- Modify: `src/features/timer/screens/TimerScreen.tsx`
- Modify: `src/routes/_app/timer.tsx` (thin: `validateSearch` only)

**Interfaces:**
- Consumes: Tasks 1–3 (`decodeSharePayload`, `ShareButton`, `ShareCardStats`); existing `stats` computation and `puzzleEntries` in `TimerScreen`.
- Produces: `TimerScreen` accepts optional prop `sharedResultParam?: string`; route passes the validated `result` search value. No other screen changes.

- [ ] **Step 1: Route search validation**

In `src/routes/_app/timer.tsx` add `validateSearch: (search: Record<string, unknown>): { result?: string } => ({ result: typeof search.result === "string" ? search.result : undefined })` (pattern from `src/routes/_app/notation/$move.tsx`) and pass `Route.useSearch().result` into `TimerScreen`. No logic in the route beyond this.

- [ ] **Step 2: Result-phase + history share buttons in TimerScreen**

Compute `latestEntry = puzzleEntries[puzzleEntries.length - 1]` and `shareStatsFor(entry)` (`bestMs`/`ao5Ms` from existing `times`, `isBest` = entry.timeMs equals best). Render `<ShareButton variant="button">` beside "New scramble" only in `phase === "result"` with a latest entry; render `<ShareButton variant="icon">` in each history row beside the delete button. Stats passed are for the entry's own puzzle (history rows are already puzzle-filtered).

- [ ] **Step 3: Recipient banner**

`const sharedResult = sharedResultParam ? decodeSharePayload(sharedResultParam) : null` (memoized). When non-null and not dismissed, render a banner above the timer grid: formatted time, puzzle, date, full scramble, and `<CubeViewer puzzle alg={scramble} setupAnchor="end" showControls={false} keyboardTogglePlay={false} speed={10} className="h-80 w-full" />`. Dismiss button clears local state and removes the param via router navigation replace (`useNavigate` to `/timer` with empty search, following existing screen patterns). Invalid/missing param → no banner, timer unchanged.

- [ ] **Step 4: Verify typecheck + tests**

Run: `bun run typecheck && bunx vitest run`
Expected: PASS (all suites).

- [ ] **Step 5: Commit**

```bash
git add src/features/timer/screens/TimerScreen.tsx src/routes/_app/timer.tsx
git commit -m "feat(timer): wire share buttons and shared-result banner"
```

### Task 5: Visual verification + quality gate

**Files:**
- No code changes expected; fixes found here go into the owning task's commit as a follow-up fix commit.

- [ ] **Step 1: Render all three aspects and inspect**

Run dev server (`bun run dev --port 5316 --host 127.0.0.1`), record a solve, then screenshot the downloaded PNGs (story/square/landscape) in light and dark theme. Check: hatch panel, thick borders, typefaces actually applied, scramble fits (including a megaminx entry if available), no overflow, PB badge correct.

- [ ] **Step 2: Verify flows**

Native share path where available; desktop dropdown download/copy paths; open a generated `?result=` link in a fresh profile and confirm banner + replay show, local history/stats unchanged, dismiss clears the param.

- [ ] **Step 3: Full quality gate**

Run: `bunx oxlint . && bunx oxfmt --check . && bun run typecheck && bunx vitest run`
Expected: all green; show output.
