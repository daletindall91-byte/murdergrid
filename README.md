# MurderGrid – Infinite Murder Mysteries

A browser murder-mystery logic game. Every case is generated on the spot: a new
floorplan, furniture, cast, hidden solution and set of written clues, proven by
an independent solver to have **exactly one solution** that can be reached by
pure deduction. Nothing is hand-written per case, and no AI service is called.

## How a case works

* The map is a grid divided by walls into named areas.
* Each person stands on exactly one square; **no two people share a row or a
  column**; nobody stands on solid furniture (seats, beds, horses, rugs… can be
  occupied).
* Each person has written evidence ("She was beside a window and north of
  Arthur"). The Chief Inspector's notes may count people in an area.
* **The victim was alone in an area with exactly one other person – the murderer.**

Clue vocabulary (also shown in-game under *How to play*): *beside* = orthogonally
adjacent (diagonals never count; walls don't block it); *north/south/east/west
of* = anywhere in that direction, any column/row; *exactly k rows north*;
*diagonally next to*; *corner of their area* = walls on a horizontal and a
vertical side; *edge* = outermost row or column; *alone in their area*;
*same area / not the same area*; *sitting in / riding / lying on* an object;
*the only person on* a kind of object; *in an empty square*.

## Features

* Unlimited free play, 5 difficulties (Beginner 4–5 people … Expert 12–16 with
  empty rows), 15 settings, daily case (same for everyone, by local date),
  shareable case codes (`#case-M4-1A2B3C` links).
* Tap-to-place, drag & drop (mouse/touch/pen), cross-outs (mode, long-press or
  right-click), pencil candidates, row/column/area highlighting, undo/redo,
  pinch/wheel zoom and pan, full keyboard control.
* Three-stage hints computed by the solving engine from the player's board;
  optional mistake checking and assistance shading; accusation feedback that
  never reveals the murderer; guided tutorial for Beginner.
* Cinematic reveal, step-by-step explanation of the solution, XP and ranks
  (Rookie → Master Detective), 18 achievements, streaks, history and statistics.
* Autosave/resume, synthesised sound effects and per-setting ambient music,
  accessibility options (OpenDyslexic, larger text, high contrast, reduced
  motion; never colour-only identification), installable PWA with offline play.

## Architecture

| Module | Path |
|---|---|
| Seeded RNG | `src/engine/rng.ts` |
| Layout (BSP rooms, merges, jitter) | `src/engine/layout.ts` |
| Furnishing & windows | `src/engine/furnish.ts`, `src/engine/catalog.ts` |
| Themes (15 settings: rooms, casts, names, stories, music) | `src/engine/themes.ts` |
| Cast & portraits data | `src/engine/cast.ts` |
| Puzzle generator | `src/engine/generator.ts` |
| Board model & rule checks | `src/engine/model.ts` |
| Independent exact solver (bitset CSP, forward checking, arc consistency, MRV) | `src/engine/solver.ts` |
| Human-style deducer + difficulty evaluator (5 technique levels, plain-English steps) | `src/engine/deducer.ts` |
| Hint engine & case explanation | `src/engine/hints.ts` |
| Generation worker | `src/engine/worker.ts`, `src/state/gen.ts` |
| Artwork (SVG floors, ~77 objects, procedural portraits, board renderer) | `src/art/*`, `src/ui/Board.tsx` |
| Game state (zustand, undo/redo, autosave) | `src/state/game.ts` |
| Save & progression | `src/state/progress.ts`, `src/state/storage.ts` |
| Audio (Web Audio synthesis) | `src/audio/audio.ts` |
| UI | `src/ui/*` |

Generation is deterministic: `(difficulty, setting, seed, engine version)` →
the same case on every device, which is what case codes encode.

## Run locally

```bash
npm install
npm run dev        # development server
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
npm test           # unit tests (vitest)
npm run typecheck  # TypeScript
npm run validate   # generate & verify 10,000 puzzles; writes VALIDATION.md
```

`npm run validate` accepts `WORKERS=n` to parallelise.

## Deploy

`dist/` is a fully static site with relative paths, so it can be hosted
anywhere:

* **Netlify / Cloudflare Pages / Vercel**: build command `npm run build`,
  output directory `dist`.
* **GitHub Pages**: push `dist/` to a `gh-pages` branch (or use an action that
  runs `npm ci && npm run build` and uploads `dist`).
* **Any web server / S3 bucket**: upload the contents of `dist/`.

Serve over HTTPS for the service worker (offline play and "Add to Home
Screen"). No server-side code, accounts or API keys are needed.

## Artwork note

All artwork is original vector art drawn in code (SVG): floors, furniture,
scenery and the procedural character portraits. No image-generation tool was
used. The renderer maps object kinds to drawing functions in
`src/art/objects.tsx`, so any kind can be swapped for a bitmap/WebP asset later
by returning an `<image>` element of the same footprint.

## Hosting on Render

`render.yaml` sets MurderGrid up as a free Render static site.

1. Sign in at https://dashboard.render.com (GitHub sign-in is easiest).
2. Choose **New → Blueprint** and connect this repository. If it isn't listed, use **Configure account** to give Render access to it.
3. Click **Apply**. Render runs `npm ci && npm run build` and serves `dist/`.

The site appears at `https://murdergrid.onrender.com` (or a similar name if that one is taken). Every push to `main` redeploys automatically. Offline play and "Add to Home Screen" work there, because it's a normal HTTPS site.
