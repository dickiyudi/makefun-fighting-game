[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/dickiyudi/makefun-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/dickiyudi/makefun-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

# Ember Clash — a two-player fighting game

**ROKA, the Ember Ronin, vs NIXA, the Storm Heron** — a best-of-3 fighting game
under the ember gate. Two fighters on one screen, health bars, a 60-second
round timer, and a round that ends with a winner.

Built for the [make.fun bounty "Make the best two-player fighting game"](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
Original characters, art and sounds — everything is drawn and synthesized in
code; the game ships no image or audio files and makes no network requests.

## Screenshots

1. Title screen — `screenshots/1-title.jpg`
2. Mid-fight, ROKA's kick landing on NIXA — `screenshots/2-fight.jpg`
3. NIXA blocking ROKA's punch — `screenshots/3-block.jpg`
4. Match end, ROKA wins — `screenshots/4-ko.jpg`

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` from any static server.

## Controls

| | Player 1 — ROKA | Player 2 — NIXA |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (hold) | ↓ (hold) |
| Punch | F — fast, short reach | K — fast, short reach |
| Kick | G — slow, long reach, heavy | L — slow, long reach, heavy |
| Start / rematch | Enter / R (or click the button) | |

## The match-up

- **Punch**: quick (4-frame startup), 82 px reach, 6 damage — your poke and punish tool.
- **Kick**: slow (9-frame startup), 118 px reach, 11 damage — your spacing tool, but whiff it and you eat a punch.
- **Block** (hold): cuts any hit to 1 damage and stops the knockback, but you cannot attack or walk while guarding.
- Hits freeze the action for a few frames (hitstop), sparks fly, and a kick shakes the screen. A KO drops your rival flat and the round banner names the winner.
- First to 2 rounds takes the match. If the timer hits zero, the fighter with more health takes the round.

## Layout

- `game/index.html` — page shell and canvas
- `game/style.css` — page chrome
- `game/src/config.js` — tuning, moves and fighter identities
- `game/src/input.js` — keyboard and mouse state
- `game/src/fighter.js` — fighter physics, attacks, blocking and hurt states
- `game/src/combat.js` — hit resolution, sparks and particles
- `game/src/render.js` — arena, fighters, HUD, titles and banners
- `game/src/audio.js` — synthesized sound effects (WebAudio, no files)
- `game/src/game.js` — match state machine: rounds, timer, hitstop, shake
- `game/src/main.js` — boot and frame loop
- `main.ts` — entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun's dossier library (kit copy, unchanged)

## License

MIT — see [LICENSE](LICENSE).
