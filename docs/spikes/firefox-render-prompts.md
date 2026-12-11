# Spike Prompts — TwistyPlayer Firefox Rendering Matrix

Purpose: isolate why `<twisty-player>` renders in Firefox on Twizzle and on a
minimal CDN page, but not inside our TanStack Start app. Four minimal apps,
one variable changed at a time: module loader (npm bundle vs CDN) × Tailwind
(present vs absent).

Shared rules for every variant:

- One page, one player, nothing else. No router, no framework, no extra
  components. The app's whole job is proving the cube renders in Firefox.
- Declarative element in the HTML, present at parse time, fixed pixel size
  inline on the element itself: `style="width:600px;height:400px;display:block"`.
- `alg="R U R' U R U2' R'"`.
- No wrapper div sizing the player with percentages.
- After creating the app, verify in Firefox (report version): start the dev
  server, open the page, wait 10 seconds, screenshot. Pass = cube and the
  player's own control bar both visible. Report any console errors verbatim.
- Report: files created, exact commands run, screenshot result (rendered /
  blank), browser version. Do not fix anything beyond the prompt — if it does
  not render, stop and report; that is the data point.

## Prompt A — Vite + npm cubing, no Tailwind

```text
Create a minimal Vite vanilla/TypeScript app in a new folder named
"spike-vite-npm-plain". No CSS framework, no Tailwind, no UI library.

1. Scaffold: npm create vite@latest spike-vite-npm-plain -- --template vanilla-ts
2. Install the npm package pinned exactly: npm install cubing@0.66.1
3. In index.html, add a module script that imports "cubing/twisty" for its
   side effect, and a declarative player element present at parse time:
   <twisty-player alg="R U R' U R U2' R'"
     style="width:600px;height:400px;display:block"></twisty-player>
   Body background: #222 via a plain <style> tag. No other styling.
4. Do not create the player from JavaScript constructors; the declarative
   element plus the side-effect import is the whole integration.
5. Verify in Firefox (note the version): run the dev server, open the page,
   wait 10 seconds, take a screenshot. Pass = the 3D cube and TwistyPlayer's
   own control bar are both visible. Report the result, any console errors
   verbatim, and the files you created. If it does not render, stop and
   report — do not debug beyond this.
```

## Prompt B — Vite + npm cubing, with Tailwind

```text
Create a minimal Vite vanilla/TypeScript app in a new folder named
"spike-vite-npm-tailwind". Tailwind CSS v4 only; no UI library, no framework.

1. Scaffold: npm create vite@latest spike-vite-npm-tailwind -- --template vanilla-ts
2. Install: npm install cubing@0.66.1
   Install Tailwind v4: npm install -D tailwindcss @tailwindcss/vite
   Register tailwindcss() in vite.config.ts plugins.
   Add `@import "tailwindcss";` as the first line of src/style.css and import
   that stylesheet from main.ts.
3. In index.html, add a module script that imports "cubing/twisty" for its
   side effect, and a declarative player element present at parse time:
   <twisty-player alg="R U R' U R U2' R'"
     style="width:600px;height:400px;display:block"></twisty-player>
   The element keeps its fixed inline pixel size; do not size it with
   Tailwind percentage classes.
4. Use Tailwind classes only on the page around the player, e.g.
   <body class="min-h-screen bg-neutral-900 p-4"> and an <h1> with Tailwind
   classes. No wrapper div sizing the player.
5. Verify in Firefox (note the version): run the dev server, open the page,
   wait 10 seconds, take a screenshot. Pass = the 3D cube and TwistyPlayer's
   own control bar are both visible. Report the result, any console errors
   verbatim, and the files you created. If it does not render, stop and
   report — do not debug beyond this.
```

## Prompt C — CDN, no Tailwind

```text
Create a minimal Vite vanilla/TypeScript app (or a single static folder
served by any static server) in a new folder named "spike-cdn-plain".
No npm cubing package, no CSS framework, no Tailwind.

1. Scaffold: npm create vite@latest spike-cdn-plain -- --template vanilla-ts
   (the Vite app is only a static host; its own main.ts stays empty/default)
2. Do NOT install cubing from npm. In index.html, load the player from the
   official CDN bundle:
   <script type="module" src="https://cdn.cubing.net/v0/js/cubing/twisty"></script>
   Place this script before the player element in the body.
3. Add the declarative player element present at parse time:
   <twisty-player alg="R U R' U R U2' R'"
     style="width:600px;height:400px;display:block"></twisty-player>
   Body background: #222 via a plain <style> tag. No other styling.
4. Verify in Firefox (note the version): serve the app, open the page, wait
   10 seconds, take a screenshot. Pass = the 3D cube and TwistyPlayer's own
   control bar are both visible. Report the result, any console errors
   verbatim, and the files you created. If it does not render, stop and
   report — do not debug beyond this.
```

## Prompt D — CDN, with Tailwind

```text
Create a minimal Vite vanilla/TypeScript app in a new folder named
"spike-cdn-tailwind". Tailwind CSS v4 via the browser build; no npm cubing
package, no UI library.

1. Scaffold: npm create vite@latest spike-cdn-tailwind -- --template vanilla-ts
2. Do NOT install cubing from npm. In index.html load both official scripts:
   <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
   <script type="module" src="https://cdn.cubing.net/v0/js/cubing/twisty"></script>
   Place both before the player element in the body.
3. Add the declarative player element present at parse time:
   <twisty-player alg="R U R' U R U2' R'"
     style="width:600px;height:400px;display:block"></twisty-player>
   The element keeps its fixed inline pixel size; do not size it with
   Tailwind percentage classes.
4. Use Tailwind classes only on the page around the player, e.g.
   <body class="min-h-screen bg-neutral-900 p-4"> and an <h1> with Tailwind
   classes. No wrapper div sizing the player.
5. Verify in Firefox (note the version): run the dev server, open the page,
   wait 10 seconds, take a screenshot. Pass = the 3D cube and TwistyPlayer's
   own control bar are both visible. Report the result, any console errors
   verbatim, and the files you created. If it does not render, stop and
   report — do not debug beyond this.
```

## How to read the matrix

- A renders, B blank → Tailwind(app build) or our utility classes are involved.
- A/B blank, C/D render → npm bundle path is the problem; CDN is the fix.
- C renders, D blank → Tailwind browser build interacts; bisect its CSS.
- All render → the trigger is something else in our app (SSR streaming /
  hydration node moves); next spike varies insertion timing, not loaders.
