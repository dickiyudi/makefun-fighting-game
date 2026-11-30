[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/dickiyudi/makefun-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/dickiyudi/makefun-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Ember Clash

A complete two-player fighting game, built for the make.fun bounty
"Make the best two-player fighting game". Two fighters share one screen
in a volcano dojo at dusk: **ROKA**, the stocky fire fighter in
orange-red with flame horns, against **NIXA**, the slender ice fighter
in blue-white with an ice crown.

## The fight

- Health bars, a 60-second round timer, and a best-of-3 match.
- Punch, kick, block, and jump — with hit-stop, screen shake, fire and
  ice hit particles, and WebAudio sound effects for punches, kicks,
  blocks, and KOs.
- A full flow: title screen, ROUND / FIGHT callouts, between-round
  breaks, a winner screen, and rematch with R.
- The arena: a setting sun, lava glow, flickering torches, and drifting
  embers.

## How to play

Open `game/index.html` in desktop Chrome, or run the included server
and open http://localhost:8080:

```sh
node serve.ts
```

Press Enter (or click) to start the match.

## Controls

Player 1 — ROKA (left side):

- `A` / `D` — move
- `W` — jump
- `S` — block
- `F` — punch
- `G` — kick

Player 2 — NIXA (right side):

- `Left` / `Right` — move
- `Up` — jump
- `Down` — block
- `K` — punch
- `L` — kick

## Files

- `game/` — the game itself: `index.html`, `game/src/` (world, fighters,
  arena, particles, render, input, audio, config, main, shots).
- `main.ts` — entrypoint: builds the dossier and screenshots.
- `serve.ts` — static server for local play.
- `shots.json` — staged screenshot scenes (title, fight, block, KO).
- `screenshots/` — the four staged screenshots.
- `vendor/makefun-game.ts` — make.fun game helper (from the bounty kit).

## License

MIT — see `LICENSE`.
