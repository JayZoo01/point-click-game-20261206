[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/JayZoo01/point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/JayZoo01/point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Emberwick

You are Wren, the new keeper of Emberwick Lighthouse, on your first night
— and the great lamp is dark. Out in the storm, the ship *Merryweather*
is waiting for a light that isn't there. An old sailor named Bram waits
by the cottage with the only advice that matters. Find the key, open the
tower, and give the sea its star back before midnight.

## The core idea

**Every puzzle is a sentence in the story, not a combination.** You don't
combine everything with everything: Bram tells you where the key sleeps,
the key opens the tower, the oil feeds the lamp, the matches wake it.
Bram remembers what you've done — his lines change after each step — and
Wren walks to what you click, so every answer arrives with her footsteps.

## How to play

- **Look** — move the mouse over the scene: hotspots shimmer gold, and a
  label beside the cursor says what will answer back.
- **Talk** — click Bram. He remembers the night so far and points you on.
- **Search** — click the doormat, the window, the shelf, the cabinet.
- **Carry** — click an object in the inventory strip (or press 1–3) to
  select it, then click where it belongs: the key on the tower door and
  the cabinet, the oil on the lamp, the matches on the lit wick.
- **Walk** — click anywhere on the path and Wren strolls there.
- **Keys** — Tab wanders the hotspots, Enter uses the one under the
  cursor, Esc closes a line, R starts another night after the win, M mutes.

## Running it

Serve `game/` with any static server and open `index.html` in a desktop
browser — the game makes no network requests and needs no build step:

```
node serve.ts
```

then open http://localhost:8080

## Screenshot modes

For taking screenshots, the game accepts `?shot=cover` (the cliff at
dusk, Bram talking, key and oil in the strip), `?shot=talk`, `?shot=lamp`
(inside the tower, matches in hand) or `?shot=win` (the morning after).
Each stages a fixed, reachable state of the real game with a frozen
clock, so every frame is a real render of the game's own code.

## Files

- `game/index.html` — the page, a 1280×720 canvas and nothing else
- `game/src/config.js` — canvas size, palette, layout of the bars
- `game/src/random.js` — seeded random helpers for a stable sky
- `game/src/art.js` — the painted scenes: cliff at dusk, lamp room
- `game/src/character.js` — Wren, Bram, and the gull
- `game/src/hotspots.js` — what answers back, and how it shows it
- `game/src/dialogue.js` — the dialogue bar
- `game/src/inventory.js` — the inventory strip
- `game/src/puzzle.js` — the story's five steps, Bram's memory, the win
- `game/src/audio.js` — synthesized WebAudio chimes, no audio files
- `game/src/render.js` — the frame: scene, people, bars, title, win
- `game/src/shots.js` — deterministic screenshot staging
- `game/src/input.js` — mouse and keyboard, in game coordinates
- `game/src/main.js` — entry point: canvas setup, loop, screenshot mode
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
