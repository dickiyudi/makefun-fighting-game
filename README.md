# Ember Clash — Two-Player Fighting Game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/dickiyudi/makefun-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/dickiyudi/makefun-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Ember Clash** is an original two-player fighting game for one keyboard and
one screen, fought in a volcano dojo at dusk — v3 adds the special meter and
its fireball / ice blast, combo counters and floating damage numbers on top
of the v2 feel (hit-stop, screen shake, sparks, seven synthesized sounds).
**ROKA** — big, orange-red, flame horns — faces **NIXA** — slim, ice blue
and white, ice crown — over a glowing lava pool while torches flicker and
embers drift up.

## How a match works

Best of 3, first to 2 rounds. Each round runs on a 60-second timer; a fighter
with no health left is K.O.'d, and if the timer runs out the fighter with more
health takes the round. Every round opens with a zooming **ROUND 1 / 2 / 3**
banner and a **FIGHT!** call, and the match ends on a winner screen with a
rematch on **R**.

## Controls

| | Player 1 — ROKA | Player 2 — NIXA |
| --- | --- | --- |
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Punch | F | K |
| Kick | G | L |
| **Special** | **H** | **;** |

**Enter** starts, **R** rematches. Clicking also starts.

## Depth: meter, specials and combos

- Every punch that lands fills the special meter by 20, every kick by 30.
  A blocked hit fills nothing — reading your opponent pays.
- At 100 the meter flashes **READY**. Spend it on a special: ROKA's
  **Fireball** (damage 18, rolling flame, screen flash) or NIXA's faster
  **Ice Blast** (damage 14, and the hit slows the opponent for 0.8 seconds).
  The meter empties when the special is used.
- Hits landed within 1.2 seconds of each other build a combo — **x2 COMBO!**,
  **x3 COMBO!** — shown above the attacker, and every hit pops a floating
  damage number at the point of impact, coloured by the move.

## Feel

Hit-stop freezes the action for ~70 ms on every clean hit, hits shake the
screen, sparks burst in the attacker's colours, blocks flash pale blue, and
seven WebAudio sounds (punch, kick, block, jump, fireball, ice blast, bell)
are synthesized live — no audio files, no network, the game runs fully
offline from its own files.

## Files

- `game/index.html` + `game/styles.css` — the page
- `game/src/config.js` — constants and the seeded random source
- `game/src/fighters.js` — ROKA and NIXA: move data and silhouettes
- `game/src/arena.js` — the volcano dojo at dusk
- `game/src/input.js` — two-player keyboard input
- `game/src/particles.js` — sparks, embers, block flashes, damage numbers
- `game/src/world.js` — combat, meter, specials, timer, rounds
- `game/src/render.js` — everything painted on the canvas
- `game/src/audio.js` — the seven synthesized sounds
- `game/src/shots.js` — the deterministic screenshot scenes
- `game/src/main.js` — boot and the fixed-step loop
- `main.ts` — the hand-in program; `serve.ts` — the local static server

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

Deterministic screenshot scenes: `?shot=title|fight|block|ko&seed=7`.

## License

MIT — see `LICENSE`.
