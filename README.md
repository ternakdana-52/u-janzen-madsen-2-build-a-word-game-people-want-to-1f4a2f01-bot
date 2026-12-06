# Wordforge

[![Wordforge](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ternakdana-52/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-bot/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ternakdana-52/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-bot/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Wordforge** — forge two word pieces into one real compound word, before the clock runs out.

## The game

A rack of 8 word pieces. Pick two: if they make a real compound word, you forge it and score. **Order matters** — SUN + FLOWER = SUNFLOWER, but FLOWER + SUN is not a word. The twist is **the chain**: a forge that shares a piece with your last forge links on, and each link multiplies the next word's points. Hot tiles (orange glow) double a forge. Wrong pairs cost 1 spark — lose all 3 and the round ends. 90 seconds on the clock; every 5 forges you level up and a new tile burns hot. Decoys that forge into nothing clog the rack, so spotting the live pairs is half the game.

## How to play

- **Click** two tiles, or use **keys 1–8** to pick tiles, **arrow keys** to move the focus cursor, **Enter** to pick the focused tile.
- **Space** starts / restarts, **P** or **Esc** pauses.
- No install, no network: open `game/index.html` in a desktop browser, or serve `game/` with any static server (`node serve.ts` → http://localhost:8080).

## Structure

- `game/index.html` — page shell (canvas + status line)
- `game/src/main.js` — boot, the fixed-step loop, screens, `?shot=` staging
- `game/src/world.js` — the rules: rack, forges, chains, sparks, timer, levels
- `game/src/words.js` — the forge book: ~130 compound words + decoys
- `game/src/render.js` — everything painted on the canvas
- `game/src/input.js` — keyboard + mouse, read as actions
- `game/src/shots.js` — screenshot scenes (autopilot plays the real rules)
- `game/src/config.js` — tuning numbers and colours
- `game/src/random.js` — seeded RNG (same seed, same game)
- `main.ts` — hands the game in: copies `game/` + `screenshots/`, writes `dossier.json`

Built for the [make.fun best word game bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

Play with referral code `jkfvcdnf` on [make.fun](https://make.fun/r/jkfvcdnf).
