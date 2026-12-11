# Spike Results — TwistyPlayer Firefox Rendering Matrix

Run: 2026-12-11. Browser: **Mozilla Firefox 161.0.1** (system `/usr/bin/firefox`).
Screenshots: `docs/spikes/results/`.

## Deviations from the prompt text (explicit)

1. **Bun instead of npm for installs** (operator instruction): scaffolding used
   `npm create vite@latest … -- --template vanilla-ts`; all dependency installs
   used Bun (`bun install`, `bun add cubing@0.66.1`, `bun add -d tailwindcss
   @tailwindcss/vite`). `cubing` is pinned exactly `0.66.1` in A and B.
2. **Scaffold `main.ts`/`style.css` neutralized**: the Vite 9 starter renders a
   hero page and ships ~200 lines of starter CSS. To keep "one page, one
   player, nothing else" (shared rules), A loads no starter code at all
   (inline module script importing `cubing/twisty` in `index.html`), B's
   `src/style.css` contains only `@import "tailwindcss";` and its `main.ts`
   only imports that stylesheet, C/D `main.ts` is `export {};`.
3. **Verification harness**: Selenium (via `uv run --with selenium`) driving
   headless Firefox, window 1280×900, `time.sleep(10)` after `get`, then
   `save_screenshot`. Console/JS errors captured via WebDriver BiDi
   (`enable_bidi`, `script.add_console_message_handler` /
   `add_javascript_error_handler`) — Selenium 4.55 removed `get_log`, and
   4.23's `get_log("browser")` returns "HTTP method not allowed" on Firefox.
   Harness script: `/tmp/opencode/ff_spike.py`.

## As-prompted matrix (with `display:block`): ALL BLANK

Each app served by its Vite dev server (`bun run dev --port 531x --host
127.0.0.1`), Firefox headless, 10 s wait, screenshot. In every case the
element was defined and upgraded, had the correct 600×400 rect, WebGL2 was
available, `visibilityState: "visible"`, and there were **no console errors**
(only Vite's `[vite] connecting...` / `[vite] connected.` debug lines):

| Variant                             | Loader              | Tailwind               | Result                               | Screenshot             |
| ----------------------------------- | ------------------- | ---------------------- | ------------------------------------ | ---------------------- |
| A `spike-vite-npm-plain` (:5311)    | npm `cubing/twisty` | none                   | **blank** (no cube, no controls)     | `results/A-prompt.png` |
| B `spike-vite-npm-tailwind` (:5312) | npm                 | v4 `@tailwindcss/vite` | **blank** (h1 visible, player blank) | `results/B-prompt.png` |
| C `spike-cdn-plain` (:5313)         | CDN                 | none                   | **blank**                            | `results/C-prompt.png` |
| D `spike-cdn-tailwind` (:5314)      | CDN                 | v4 browser build       | **blank** (h1 visible, player blank) | `results/D-prompt.png` |

State probe (all four): `{"defined": true, "upgraded": "TwistyPlayer"` (A/B)
or `"ae"` (C/D, minified CDN build), `rect 600×400`, `webgl2: true}`.
Bidi log entries per variant: exactly the two Vite debug lines, nothing else.

C was additionally served by a plain static server (`uv run python -m
http.server`, port 5323): still blank, plus one harness artifact verbatim:
`Script from "http://127.0.0.1:5323/src/main.ts" was blocked because of a
disallowed MIME type ("video/mp2t").` (the empty `main.ts` served raw).
C in headed Firefox (DISPLAY=:0, Selenium, 10 s) was likewise blank.

## Harness validity control

The blank results were **not** trusted at face value. The pre-existing known
good page `/tmp/opencode/twisty-test.html` (CDN script + declarative player,
no `<head>`, player style `width: 600px; height: 400px`) renders cube +
control bar under the identical harness (`results/control-known-good-file.png`).
Bisection from that known-good page, one change at a time:

- - trailing `<script type="module" src="/src/main.ts">` → still renders.
- - `display: block` in the player inline style (both compact and spaced
    spellings) → **completely blank, zero console errors**.

## Sensitivity run (only change: remove `display: block`)

Same four apps, same servers, player style changed to
`width: 600px; height: 400px` only. **All four render** (cube + TwistyPlayer
control bar visible):

| Variant | Result   | Screenshot                       |
| ------- | -------- | -------------------------------- |
| A       | rendered | `results/A-no-display-block.png` |
| B       | rendered | `results/B-no-display-block.png` |
| C       | rendered | `results/C-no-display-block.png` |
| D       | rendered | `results/D-no-display-block.png` |

Transient errors logged during the A and D sensitivity runs (screenshot still
rendered; repeated 10× each, verbatim):

- A: `TypeError: error loading dynamically imported module:
  http://127.0.0.1:5311/node_modules/.vite/deps/twisty-dynamic-3d-HSYJR5CM-Cfl56Ryy.js?v=eb4fca4a`
- D: `TypeError: error loading dynamically imported module:
  https://cdn.cubing.net/v0/js/chunks/twisty-dynamic-3d-HSYJR5CM-HVCKN2NR.js`

App files on disk were restored to the as-prompted form
(`width: 600px; height: 400px; display: block`) after the sensitivity run.

## Files created

Per variant under `docs/spikes/` (Vite vanilla-ts scaffold): `index.html`
(edited as above), `package.json`, `bun.lock`, `tsconfig.json`,
`public/favicon.svg`, `public/icons.svg`, `src/{main.ts,style.css,counter.ts}`
(starter leftovers, unreferenced except B), plus B only: `vite.config.ts`
(`tailwindcss()` plugin). `node_modules/` present but git-ignored.
Results: `docs/spikes/results/*.png` (9 screenshots).

## Commands run (core)

```sh
npm create vite@latest spike-vite-npm-plain -- --template vanilla-ts   # ×4
bun install && bun add cubing@0.66.1                                    # A
bun install && bun add cubing@0.66.1 && bun add -d tailwindcss @tailwindcss/vite  # B
bun install                                                             # C, D
bun run dev --port 5311 --host 127.0.0.1                                # ×4 (:5311–5314)
uv run --with selenium python /tmp/opencode/ff_spike.py <url> <shot.png>
```

## Interpretation

None of the prompt's four branches match. Loader (npm vs CDN) and Tailwind
(app build vs browser build vs absent) make **no difference** in either run.
The trigger in this matrix is the prompt-mandated inline `display: block` on
`<twisty-player>` itself: with it, Firefox 161.0.1 renders nothing (no cube,
no controls, no console error); without it, all four variants render.
