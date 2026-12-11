# Timer Share — Design

## Intent

Let a user share a solve result (single time and/or its puzzle stats) outside
the app: as an image for social feeds/stories and as a link that replays the
result for the recipient. No account, no server storage.

## Goals

- One Share entry point on the timer screen: on the latest result, and per
  entry in solve history.
- Image card in three sizes: story 9:16 (1080×1920), square 1:1 (1080×1080),
  landscape 16:9 (1920×1080).
- Stateless link: result data encoded in the timer URL; opening it shows the
  shared result with a scramble replay, without touching local timer data.
- On mobile, one tap opens the native share sheet with the image file, text,
  and link (WhatsApp, X, Telegram, Instagram, …).

## Non-goals

- No backend, accounts, or stored share pages.
- No cube visual on the card in v1 (typographic card); a scramble thumbnail
  is a possible later addition.
- No per-platform intent URLs beyond the native share sheet and copy actions.

## Constraints

- The card must look like the app: neo-brutalism design system. Drawn on
  canvas from the live CSS variables (`--background`, `--foreground`,
  `--card`, `--brand-accent`, `--radius`) read via `getComputedStyle`, so the
  card follows the active light/dark theme. Thick ink borders
  (`border-foreground/70` convention), small radius, flat fills only (no
  gradients/blur/soft shadows), the `hatch-behind` 45° offset hatch panel
  behind the card, Bricolage Grotesque wordmark, Space Grotesk for the time,
  JetBrains Mono for scramble and uppercase tracked labels. Fonts are awaited
  via `document.fonts.load` before drawing.
- All user-visible strings through the i18n message catalog (`timer.*` keys);
  card date formatted with `Intl.DateTimeFormat` for the active language.
- Timer stays local-first: a shared link must never write into the
  recipient's `useTimerStore`.

## Approaches considered

1. **Text only** (`navigator.share`/clipboard): cheapest, but plain and
   weak for social. Rejected as the sole mechanism; kept as fallback text.
2. **Canvas image card + native share**: hand-drawn canvas (no new
   dependency), deterministic at three aspect ratios, fonts already loaded
   by the app. **Chosen**, combined with fallback download/copy actions.
3. **Stateless link only** (base64url params): verifiable and cheap, but a
   bare link pasted into chats looks poor and recipients must open the app.
   **Chosen as a complement**, not the sole mechanism.

Alternatives for rendering the card (DOM rasterization libraries, SVG
`foreignObject`) were rejected: extra dependency / font-embedding and
tainting pitfalls, against the app's minimal-dependency posture.

## Decided parts

- Share payload (link): `{ timeMs, puzzleId, scramble, createdAt }`
  base64url-encoded (unicode-safe) in a `?result=` param on the timer route.
  Validated on read with the same narrowing style as `isTimerEntry`
  (`isContentPuzzleId`, finite positive `timeMs`, string scramble/date);
  invalid payloads are ignored.
- Recipient view: dismissible banner/card at the top of the timer screen
  showing time, puzzle, date, full scramble, and a `CubeViewer` replay
  (`showControls={false}`, `keyboardTogglePlay={false}`, fast speed like the
  timer's own viewer). Dismissing clears the param (history replace).
- Card contents: puzzle chip, time (dominant), scramble (mono, wrapped),
  stats line when available (Best / Ao5 for that puzzle at share time),
  date, CueCubes wordmark. PB badge when the entry is the puzzle best.
- Share flow: `navigator.canShare({ files })` → share file + text + link.
  Otherwise (desktop / unsupported): menu with Download PNG (9:16, 1:1,
  16:9), Copy link, Copy text. Clipboard failures surface a brief inline
  confirmation/error via existing UI patterns.
- Entry points: Share button in the result phase area (latest entry) and a
  share icon button per history row, beside delete.

## Left to the builder

- Exact card layout metrics per aspect (hierarchy reflows; story gets the
  most whitespace).
- Module placement inside `src/features/timer/` (`utils/share-*`, components
  alongside `TimerScreen`), following the feature folder conventions.
- Tests: payload encode/decode round-trip and validation rejects, card
  renderer smoke test (dimensions per aspect), share-flow branching.
