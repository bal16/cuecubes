# CueCubes — Design

Status: living design-system document, consolidated 2026-12-12 from the
implemented UI (`src/styles.css`, `src/components/`, `src/features/`) and the
approved specs. When this file and the code disagree, the code wins — fix
this file in the same commit as the UI change.

Sources of truth, in order: `AGENTS.md` (conventions), the
[MVP design spec](docs/superpowers/specs/2026-12-11-cuecubes-mvp-design.md)
(layout grammar, stack), the
[library research](docs/research-library-and-concept.md) (cubing.js choice),
the [timer share spec](docs/superpowers/specs/2026-12-11-timer-share-design.md)
(share-card skin), and `src/styles.css` (tokens — the only place colors,
fonts, and radii are defined).

## 1. Product intent

CueCubes teaches speedcubing algorithms with interactive 3D playback: a
single 2D arrow diagram cannot show back/bottom faces or layer/slice/wide
turns clearly, so the cube itself is the primary teaching surface.

Content today (all puzzle-aware from day one; `puzzleId` on every entity):

| Puzzle   | Sets                                        |
| -------- | ------------------------------------------- |
| 3x3x3    | F2L (41), OLL (57), PLL (21), Patterns (17) |
| 2x2x2    | OLL (7), PBL (8)                            |
| 4x4x4    | Edges (2), Parity (14), OLL (57), PLL (21)  |
| Megaminx | LL (32), OLL (36), PLL (25)                 |
| Pyraminx | LL (5)                                      |

Plus a WCA/SiGN notation reference per puzzle, a scramble timer with
per-puzzle history/stats, favorites/mastered tracking, and a home learning
path (Notation → F2L → OLL → PLL → other puzzles).

Audiences: beginners learning notation, intermediate CFOP/Roux solvers
memorizing cases, and anyone who wants to paste an algorithm and see it in
3D (the per-case mini-playground on the detail page).

## 2. Design principles

1. **Documentation layout grammar (Scalar-inspired).** A docs-style shell —
   left sidebar, two-layer navigation, content column + sticky viewer rail on
   detail pages — because the content is reference material users scan,
   search, and jump around in. Layout only; never install `@scalar/*`.
2. **Neo-brutalist-lite skin over that grammar.** 2px ink borders, a small
   radius, flat fills, and a hatched offset layer (`hatch-behind`) in place
   of soft shadows. Dense surfaces (sidebar, catalog grid) stay flat; hatch
   marks the interactive/framed elements.
3. **The cube is the hero, lists stay weightless.** Detail/notation/timer
   pages mount exactly one lazy-loaded 3D viewer; list pages mount zero
   WebGL and use generated SVG thumbnails.
4. **Dark-first, light intentional.** `.dark` on `<html>` by default; the
   light theme is a warm cream pastel, not an inverted afterthought.
5. **Monospace for notation, always.** Algorithms, tokens, scrambles, and
   timers are JetBrains Mono so moves align and read as data.
6. **Status is never color alone.** Timer phases pair color with text hints
   and ARIA labels; favorite/mastered pair icons with fill weight + label.
7. **Localized through the catalog (hybrid policy).** UI copy comes from
   the message catalog (`en` source, plus `id` and `jv`), with deliberate
   English exceptions for metadata, proper nouns, acronyms/notation, and
   community terms; see §9 and `AGENTS.md`.

**Dials:** ENERGY 1 / RHYTHM 2 / MOTION 1. Calm documentation energy; a
consistent system with page-type breaks (card grids, two-pane detail,
timer); hover and transition motion only, with the theme wipe as functional
feedback that respects reduced motion. Design Read: a reference and
learning tool for cubers, in a documentation grammar with a
neo-brutalist-lite skin.

## 3. Brand

- **Wordmark:** `Cue` + `Cubes` in `--brand-accent`, set in Bricolage
  Grotesque (`font-brand`, extrabold, tight tracking). Rendered in the
  sidebar header and the mobile top bar; hidden in icon-collapsed sidebar.
- **Brand accent:** amber — `oklch(0.52 0.15 68)` in light,
  `oklch(0.78 0.15 80)` in dark (`--brand-accent`, Tailwind `brand-accent`).
  Reserved for the wordmark and the share card; everyday accents stay neutral.
- **Favicon** (`public/favicon.svg`): amber 3-face cube (`#f0b429`,
  `#d97706`, `#92400e`) on warm ink (`#1c1710`), 12-unit corner radius.
- **Voice:** plain, instructional English; short uppercase section labels
  instead of marketing copy. No fake request/response metaphors borrowed
  from API docs.
- **License/attribution footer notes** live on `/about`; the app is not
  affiliated with Scalar or the WCA.

## 4. Foundations

All tokens live in `src/styles.css` (`@theme inline` mapping + `:root` /
`.dark` values, wired into Tailwind v4). shadcn config (`components.json`):
style `base-nova`, neutral base color, CSS variables, Phosphor icons.

### 4.1 Color

Semantic tokens only — components use `bg-background`, `text-muted-foreground`,
`border-foreground/60`, etc., never raw hex/oklch. Cube sticker colors belong
to the cubing.js engine, not to this token set.

| Token               | Light (cream)             | Dark (neutral ink)       |
| ------------------- | ------------------------- | ------------------------ |
| `--background`      | `oklch(0.98 0.02 85)`     | `oklch(0.145 0 0)`       |
| `--foreground`      | `oklch(0.24 0.02 75)`     | `oklch(0.985 0 0)`       |
| `--card` / popover  | `oklch(0.995 0.012 85)`   | `oklch(0.205 0 0)`       |
| `--primary`         | `oklch(0.28 0.02 75)`     | `oklch(0.922 0 0)`       |
| `--secondary/muted` | `oklch(0.94–0.945 … 82)`  | `oklch(0.269 0 0)`       |
| `--accent` (hover)  | `oklch(0.92 0.028 82)`    | `oklch(0.269 0 0)`       |
| `--border`          | `oklch(0.87 0.02 82)`     | `white 10%`              |
| `--input`           | `oklch(0.86 0.02 82)`     | `white 15%`              |
| `--ring` (focus)    | `oklch(0.45 0.03 78)`     | `oklch(0.556 0 0)`       |
| `--brand-accent`    | `oklch(0.52 0.15 68)`     | `oklch(0.78 0.15 80)`    |
| `--destructive`     | `oklch(0.577 0.245 27)`   | `oklch(0.704 0.191 22)`  |
| `--sidebar*`        | cream ramp, mirrors above | dark ramp, mirrors above |

Light-mode hues sit at 75–85 (warm cream/amber family); dark mode is
achromatic. `--chart-1…5` exist for data viz and follow the same split.

### 4.2 Typography

Variable fonts via `@fontsource-variable/*`, imported in `styles.css`;
Inter + Space Grotesk are preloaded in production (`src/routes/__root.tsx`).

| Role    | Font                         | Tailwind       | Used for                                                           |
| ------- | ---------------------------- | -------------- | ------------------------------------------------------------------ |
| Body/UI | Inter Variable               | `font-sans`    | default text, nav, descriptions                                    |
| Display | Space Grotesk Variable       | `font-display` | `h1–h3` (base layer, tight tracking, `text-wrap: balance` on `h1`) |
| Brand   | Bricolage Grotesque Variable | `font-brand`   | wordmark, share-card wordmark                                      |
| Mono    | JetBrains Mono Variable      | `font-mono`    | alg tokens, scrambles, timer digits, `⌘K` kbd hints                |

Font reasons: Inter is the neutral UI text face, chosen for legibility at
`text-sm` in dense navigation and catalog text without a display character
competing with the notation. Space Grotesk is the display face for
headings, its geometric, blocky letterforms echoing the cube geometry and
ink-border shapes of the skin without becoming a novelty face. JetBrains
Mono carries every notation string so moves align (principle 5 above);
Bricolage Grotesque is reserved for the wordmark (section 3).

Observed type scale: page `h1` `text-3xl font-semibold`; section labels
`text-xs font-medium uppercase tracking-wider text-muted-foreground`; body
`text-sm`–base with `leading-relaxed` (prose on detail pages `leading-7`);
algorithm display `font-mono text-xl`; notation hero token `font-mono text-6xl`;
timer pad `font-mono text-6xl sm:text-7xl font-bold`.

### 4.3 Radius, borders, hatch

- `--radius: 0.375rem`; derived scale `sm ×0.6`, `md ×0.8`, `lg ×1`,
  `xl ×1.4`, `2xl ×1.8`, `3xl ×2.2`. In practice: buttons `rounded-lg`,
  cards/timer pad/chips frames `rounded-xl`/`rounded-md`.
- Borders are the identity: cards `border-2 border-foreground/60`, primary
  buttons and framed viewers `border-2 border-foreground/70`, chips/tabs
  `border-2 border-foreground/60` at rest, `border-foreground/70` when active.
- `hatch-behind` (`@utility` in `styles.css`): a 45° repeating hatch
  (2px lines every 7px, foreground at 35%) offset 6px down-right behind the
  element, with a clipped corner notch. `hatch-behind-hover` fades it in over
  150ms on hover/focus-within. Sidebar menu items reuse the same hatch as a
  right-edge tab on hover/focus/active. `hatch-backdrop` (28% + 2px blur) is
  for overlays/plates.
- **Rule:** hatch = "this is interactive or framed". Dense lists (catalog
  grid, sidebar) get hatch on hover only or not at all; the detail/timer
  viewer frame and primary buttons always carry it.

### 4.4 Spacing & layout grid

- Page container: `mx-auto w-full max-w-6xl px-4` with `py-10` (detail
  pages `py-8`); vertical rhythm via `gap-3/4/5/6/10` stacks.
- Two-pane detail grid: `lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]`
  (notation detail: `24rem` rail), `gap-8`; the viewer rail is
  `lg:sticky lg:top-6 lg:self-start`. Below `lg` it stacks to one column
  (content first, viewer after).
- Catalog grid: `sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`; notation
  list `sm:2 lg:3`; home card rows `sm:2 lg:4`.
- Thin scrollbars (8px, `border` thumb) and sidebar edge fade masks
  (24px gradients via `data-fade`) are part of the shell, defined in
  `styles.css`.

### 4.5 Iconography

Phosphor (`@phosphor-icons/react`) only — no Lucide, no emoji icons.
Default weight `regular`; `fill`/`bold` carry active state
(`StarIcon fill` = favorited, `CheckIcon bold` = mastered). Standard
mappings: Home `House`, Notation `TextAa`, Algorithms `SquaresFour`,
Timer `Timer`, Favorites `Heart`, About `Info`, search `MagnifyingGlass`;
transport: restart `ArrowCounterClockwise`, prev/next `SkipBack/SkipForward`,
play/pause `Play/Pause`, fullscreen `CornersOut`. Puzzle glyphs: 2x2 `Cube`,
Pyraminx `Triangle`, Megaminx `Pentagon`, 4x4 `GridFour`, F2L `Stack`.

### 4.6 Motion

- Small and functional: 150ms hatch/opacity fades, `transition-colors` on
  cards/links, catalog card lift (`hover:-translate-y-1`).
- Theme switch: diagonal view-transition wipe (500ms, `steps(14)`; to-light
  from left, to-dark from right) in `AppShell` + `styles.css` keyframes.
- `prefers-reduced-motion`: theme wipe disabled, catalog lift disabled.
  Autoplay defaults to **off** (settings store) and is user-toggled; the
  cube never autoplays silently.
- Global keybindings: `Space` toggles cube play/pause (except while typing
  or on a focused control; disabled on the timer where Space arms/stops),
  `Ctrl/⌘K` opens the command palette, timer pad uses hold-Space/Enter.

## 5. App shell & navigation

`AppShell` (`src/components/layout/`, dumb/shared) is mounted by the `_app`
layout route, which passes the current section's local nav node.

- **Sidebar (desktop):** collapsible to icons. Header: wordmark, search
  button (`border-2`, hatch on hover, `⌘K` kbd hint in mono 10px), puzzle
  switcher. Footer: language selector, **Dark mode** switch, **Autoplay**
  switch (labels with icons, switches right-aligned).
- **Two-layer nav:** the global layer (Home, Notation, Algorithms, Timer,
  Favorites, About) is replaced by a section's local layer on its routes —
  Algorithms shows categories (F2L/OLL/PLL/…) as collapsibles with counts
  and algorithm sub-items; Notation shows its move list. An **All sections**
  back row restores the global layer without navigating; a route change
  always resets to the new section's local layer.
- **Mobile:** `h-14` top bar (`border-b`) with sidebar trigger + wordmark;
  the sidebar becomes a sheet.
- **Command palette:** `⌘K`/`Ctrl+K` anywhere; lazy-loaded on first open
  (cmdk), searches algorithms.
- **Active puzzle is global state** (`cuecubes:settings:v1`): the switcher,
  `?puzzle=` URL param, and detail slugs all keep it in sync; Notation and
  Algorithms links carry it.

## 6. Components

Primitives are shadcn/ui on **Base UI** (`components.json`: `base-nova`),
living in `src/components/ui/` (button, card, sidebar, dialog, sheet,
dropdown-menu, command, tooltip, switch, slider, input, input-group,
textarea, separator, collapsible, skeleton, toast). Prefer wrapping over
editing generated components — the existing skins (primary-button hatch,
card 2px border) are the sanctioned exceptions. Add new primitives one at a
time via `shadcn add` when a page needs them.

Key patterns:

- **Button:** `default` = hatch-behind + `border-2 border-foreground/70` +
  `bg-primary`; `outline`, `secondary`, `ghost`, `destructive`, `link` for
  the rest. Screens enforce `min-h-11` on touch-critical actions (tabs,
  prev/next, variant/speed groups, favorite toggles).
- **Card:** `rounded-xl border-2 border-foreground/60 bg-card`; linked cards
  add `hover:bg-accent` and sit inside an `hatch-behind-hover` wrapper with a
  `focus-visible:ring-3 ring-ring/50` link.
- **Chips/tabs:** `border-2 … uppercase text-xs tracking-wider`; active tab
  `border-foreground/70 bg-muted`, inactive muted text.
- **Inputs:** `border-2 border-foreground/60`; search inputs add a leading
  Phosphor icon at `left-2.5` with `pl-8`. Mono where the content is notation.
- **FavoriteButton:** ghost icon button, `min-h-11 min-w-11`, star
  `fill` when active, `aria-pressed`; on catalog cards it overlays top-right
  with `bg-background/60 backdrop-blur` and stops propagation.
- **MasteredToggleButton:** `default` variant + bold check + "Mastered"
  when active, `outline` + regular check + "Mark mastered" otherwise.
- **SpeedSelector:** segmented `0.5x / 1x / 2x` group (`aria-pressed`,
  `min-h-11`, active = default button skin).
- **CubeViewer** (`src/components/cube/CubeViewer.tsx`) — the only component
  that touches `cubing/twisty`/`experimental*` APIs. Typed prop surface:
  `puzzle` (any cubing `PuzzleID`, default `3x3x3`), `alg`, `setupAlg`,
  `setupAnchor`, `stickering`, `visualization`, `backView`, `speed`,
  `showControls`, `keyboardTogglePlay`, `onCurrentMove`, `seekRequest`.
  Own controls row: restart, previous/next move, play/pause, scrub slider,
  fullscreen. Loads errors render as `role="alert"` destructive text.
- **AlgorithmThumbnail:** per-puzzle strategy registry; cube-family puzzles
  render a generated SVG (kpuzzle pattern + `ExperimentalSVGAnimator`,
  stickering mask when valid), generated only near the viewport
  (IntersectionObserver, 300px margin). Puzzles without a strategy fall back
  to the algorithm name in mono. Thumbnails are derived, never stored in data.

## 7. Page patterns

All screens are feature components under `src/features/<feature>/screens/`;
route files in `src/routes/` stay thin. Every page uses the same container
and the same `h1` + muted subtitle header block.

| Route             | Pattern                                                         |
| ----------------- | --------------------------------------------------------------- |
| `/`               | Hero (`h1` + muted lede), section-label card rows (§7.1)        |
| `/notation`       | Move-card grid; token is the hero (`font-mono text-3xl`)        |
| `/notation/$move` | Two-pane: token/name/description left, viewer rail right (§7.2) |
| `/algorithms`     | Category tabs + search, thumbnail card grid (§7.3)              |
| `/algorithms/$id` | Two-pane detail with token-synced playback (§7.4)               |
| `/timer`          | Scramble card + giant pad left, framed viewer rail right (§7.5) |
| `/favorites`      | Compact rows with favorite/mastered toggles; empty state        |
| `/about`          | `max-w-3xl` prose sections, icon feature list                   |
| 404               | Centered hatch panel, display `404`, Home/Timer actions         |

### 7.1 Home

Sections (in order): hero → **Learning path** (Notation, F2L, OLL, PLL) →
**More puzzles** (2x2x2, Pyraminx, Megaminx, 4x4x4) → **Algorithm of the
day** (thumbnail panel `aspect-[4/3]` on `bg-muted/40`, puzzle eyebrow, name,
aliases, mono alg, primary "Open algorithm") → **Timer** link row →
**Your favorites** link row (count from store, empty-state copy). Cards:
icon `size-6`, title `text-lg`, description muted `text-sm`, full height
per row. Learning path cards carry a mono step number (`01` to `04`) above
the title; puzzle cards carry none.

### 7.2 Notation detail

Back link (`min-h-11`, muted → foreground on hover). Left: token in
`font-mono text-6xl`, name `h1`, puzzle eyebrow, description, selected alg
in mono `text-lg`, variant explanation. Variant switcher (plain / `'` / `2`)
is a `min-h-11` mono button group under the viewer; `SpeedSelector` below it.

### 7.3 Algorithm catalog

Header with count subtitle (`catalog.subtitle`). Toolbar row: category tabs
(links carrying `?puzzle=&category=`) left, search input right
(`min-w-52 sm:max-w-xs`, filters name/slug/aliases client-side; empty state
is a single muted line). Cards: thumbnail `aspect-[4/3]` on `bg-muted/40 p-3`,
then name, alias-or-category muted line, category eyebrow. Whole card is a
link with hover lift + hatch; favorite toggle overlays the thumbnail.

### 7.4 Algorithm detail

Breadcrumb (`Algorithms / Category / Name`, muted, current page foreground).
Chips row (puzzle, category) with mastered/favorite toggles pushed right.
Algorithm shown as clickable mono tokens (`text-xl`): clicking a token seeks
playback to that move; the executing token is index-highlighted
(`bg-primary text-primary-foreground`, `aria-pressed` mirrors it) — never
color-only, since the screen-reader label carries the full algorithm.
Below: hint line, **Recognition** and **Fingertricks** sections (uppercase
label + `leading-7` localized prose), mirror-case link, **Playground**
(mono input + primary Apply; validation errors as `role="alert"`;
reset-to-case ghost button), prev/next nav links (`min-h-11`, bordered,
hatch on hover) pinned to the bottom of the column. Right rail: hatch frame
(`border-2 border-foreground/70 bg-background p-2`) around a `h-80`
`CubeViewer`, then `SpeedSelector` and an "Active move:" readout.

### 7.5 Timer

Title + puzzle chip. Left column: **Scramble** card (uppercase label, mono
`text-lg` scramble, `break-all`), the `TimerPad`, a polite live-region hint
that narrates the phase ("Hold to arm…", recorded time, generating-next),
then actions (primary "New scramble" `min-h-11`, Share on result). Right
rail: hatch-framed viewer playing the scramble at `10x` with controls hidden
(`showControls={false}`), or a centered muted "Loading cube…" placeholder
while the scramble generates. Below the grid: stats row (Best / Ao5 / Ao12 /
Solves) and the newest-first solve history (per-entry delete + share).

`TimerPad` is the loudest element in the app: full-width `py-8 rounded-xl`
hatch panel, mono `6xl/7xl` digits. States: arming = destructive border/text,
armed = solid primary fill, running = `aria-pressed`. Hold-to-arm works by
pointer (hold + release) and keyboard (hold Space, Enter = instant start).

**Share card** (timer spec): typographic canvas card at 9:16 / 1:1 / 16:9,
drawn from the live CSS variables + loaded fonts (Bricolage wordmark, Space
Grotesk time, JetBrains Mono scramble/labels, hatch panel behind) so it
matches the active theme; plus a stateless `?result=` link that replays the
result for the recipient without writing to their local history.

## 8. Cube visualization rules

- Exactly **one** `CubeViewer` per detail/notation/timer page, lazy-imported
  (`cubing/twisty` dynamic import inside the wrapper, `ssr: false` routes);
  list pages never mount WebGL — thumbnails are SVG (§6).
- Detail playback uses `setupAnchor="end"` (case shown first, alg solves it;
  Patterns category uses `"start"`), category `stickering` where the puzzle
  supports it, and the wrapper's default `hintFacelets: "none"`.
- **Never set `display: block` on `<twisty-player>`** — it blanks rendering
  in Firefox (bisected; see `AGENTS.md`). Sizing goes through the host div.
- Scrambles come from `cubing/scramble` random-state generation per puzzle
  event (`333/222/444/pyram/minx`), client-only (needs an http(s) origin).
- Token highlighting is index-accurate (`currentMoveInfo` + indexer midpoint
  lookup in the wrapper) — identical tokens do not all light up.

## 9. Content, i18n & data presentation

- Message catalog `src/i18n/messages.ts`: languages `en` (source), `id`,
  `jv`; keys are dot-namespaced camelCase (`catalog.searchPlaceholder`,
  `timer.hintArmed`). Components render `t(language, key)` /
  `formatMessage(...)`; dataset prose (recognition, fingertricks, notation
  descriptions) uses `LocalizedText` (`en` required, others partial).
- Rule: **no hardcoded user-visible strings in components.** Copy goes
  through the catalog. By design, page metadata stays English and community
  terms (edge, corner, scramble, layer, solved, mastered) stay English in
  `id`/`jv` prose; see the hybrid localization policy in `AGENTS.md`.
- Notation follows WCA/SiGN; explanatory copy is original writing.
- Datasets are plain serializable records (UUIDv7 `id`, slug
  `` `${puzzleId}-…` `` used in URLs, `order` for list order) behind
  repository interfaces — presentation derives everything else (chips from
  `puzzleId`/`category`, thumbnails from `alg`/`stickering`). Every `alg`
  string is parser-validated in tests (`cubing/alg`).
- Dates/counts use locale-aware formatting via the active language where
  applicable (`Intl.DateTimeFormat` on the share card).

## 10. Accessibility checklist

- Interactive targets ≥ 44px (`min-h-11`/`min-w-11` enforced on
  touch-critical controls; see known gap in §12 for cube transport icons).
- Visible focus everywhere: `focus-visible:ring-3 ring-ring/50` on links,
  cards, the timer pad, and the token buttons; `outline-ring/50` base.
- Keyboard-operable: playback (Space, slider), timer (hold Space / Enter),
  palette (`⌘K`), variant/speed groups are real buttons with `aria-pressed`.
- Status never by color alone: timer phase text + `aria-live` hints,
  favorite/mastered fill-weight icons with labels, destructive errors as
  text with `role="alert"`.
- `prefers-reduced-motion` disables the theme wipe and hover lift; autoplay
  is off until the user enables it in the shell footer.

## 11. Responsive behavior

- `< md`: sidebar collapses to a sheet behind the `h-14` top bar; page
  padding stays `px-4`; grids collapse to 1–2 columns; two-pane pages stack
  (content first, viewer rail below — sticky rail is `lg` only).
- `sm`: 2-column grids, timer digits grow, catalog search sits inline with tabs.
- `lg`: two-pane detail grid with sticky rail; `xl`: catalog reaches 4 columns.
- The timer pad and cube controls stay usable one-handed: pad is `touch-none`
  full-width, viewer orbit is pointer/touch on the canvas itself.

## 12. Implementation map & known gaps

Where the design lives in code:

| Concern                                  | File(s)                                                           |
| ---------------------------------------- | ----------------------------------------------------------------- |
| Tokens, fonts, hatch, motion, scrollbars | `src/styles.css`                                                  |
| shadcn config                            | `components.json` (`base-nova`, neutral, Phosphor)                |
| Primitives                               | `src/components/ui/`                                              |
| Shell/nav/theme                          | `src/components/layout/AppShell.tsx`, `src/routes/_app.tsx`       |
| Cube viewer                              | `src/components/cube/CubeViewer.tsx` (+ `SpeedSelector.tsx`)      |
| Thumbnails                               | `src/components/algorithm-thumbnail/AlgorithmThumbnail.tsx`       |
| Screens                                  | `src/features/*/screens/` (routes stay thin)                      |
| i18n                                     | `src/i18n/messages.ts` (`en`/`id`/`jv`)                           |
| Client state                             | `src/stores/settings-store.ts`, `favorites-store.ts`, timer store |

Known gaps (documented, not hidden):

1. `CubeViewer` transport icon buttons are `size-8` (32px) — below the 44px
   target the rest of the UI enforces. Fix when touching the wrapper.
2. Hardcoded English literals remain in several screens (§9); migrate to the
   catalog opportunistically.
3. Notation detail's viewer is not hatch-framed (detail/timer rails are);
   align when next touched.
4. `prefers-reduced-motion` currently gates the theme wipe and catalog lift;
   it does not yet force autoplay off for users who enabled it.
5. Phase-2 trainer (recognition quiz, focus mode with hidden sidebar) is
   designed in the spec but not built; there is no standalone playground
   route — the playground lives on the algorithm detail page.

## 13. Do / Don't

- **Do** style with semantic tokens and the hatch utilities; keep new flags
  in the token set (`styles.css`), not ad-hoc hex in components.
- **Do** add components one at a time (`shadcn add`), wrap primitives, and
  keep `experimental*` cubing access inside `CubeViewer` only.
- **Do** route all new copy through `src/i18n/messages.ts` and mark state
  with icon weight + text, not color alone.
- **Don't** mount WebGL in lists, import `cubing/twisty` outside the wrapper
  (thumbnail SVG generation is the one sanctioned exception), or set
  `display: block` on `<twisty-player>`.
- **Don't** add Radix, Lucide/other icon sets, `@scalar/*` packages, or
  soft-shadow/gradient styling — the flat ink-border + hatch language is the
  identity.
- **Don't** ship a UI change without updating this file when tokens, shell,
  or page patterns move.
