# Twinlight Atelier — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/gunnnntn/spot-difference-game-bot3/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/gunnnntn/spot-difference-game-bot3/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two paintings hang side by side in the Twinlight Atelier. One of them is
lying. Find every difference before the clock runs out — click either
picture, and a green ring marks the spot on both.

## How to play

- **Mouse / touch:** click a difference on the ORIGINAL or THE TWIN panel.
  Found differences get a popping green marker on both panels; the big
  counter shows how many are still hiding.
- **Keyboard:** arrow keys move the crosshair, Tab switches picture,
  Enter marks a guess, H spends a hint.
- **Wrong guesses** shake the panel and cost 5 seconds. Streaks multiply
  your points, hints (3 per scene) pulse a golden ring near a hiding
  difference, and finishing fast earns a time bonus and up to 3 stars.

## Scenes (rising difficulty)

1. **Dawn Harbor** — 7 friendly differences: a recoloured sun, a vanished
   gull, a dark lighthouse lamp…
2. **Lantern Night Market** — 8 sneakier swaps among stalls, lanterns,
   balloons and one very smug cat.
3. **The Glass Greenhouse** — 10 tiny betrayals: clock hands, a cracked
   pane, a frog that hopped away.

Every picture is painted procedurally on Canvas 2D by one painter per
scene; the right panel flips exactly the listed differences, so the twins
can never drift apart anywhere else. Sound is a tiny WebAudio synth — no
audio files, no libraries, no network.

## Run it

Serve the folder statically and open `game/index.html`:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/game/
```

Screenshot poses (deterministic, mid-game): `game/?shot=1` … `?shot=4`.

## Source layout

- `game/src/config.js` — constants and scene metadata
- `game/src/scenes.js` — procedural painters + difference lists
- `game/src/render.js` — markers, hint pulse, crosshair
- `game/src/input.js` — pure hit-testing (unit-testable)
- `game/src/audio.js` — WebAudio sound effects
- `game/src/main.js` — game state, HUD, timer, keyboard, poses
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json` via `vendor/makefun-game.ts`

Built for make.fun.
