# The Tideglass Archive

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/RenaLarsy/tideglass-archive-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/RenaLarsy/tideglass-archive-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room escape game in a flooded tide archive, built for make.fun's
"Make the best escape room game" bounty ($100 in USDC).

Rain, a rising river, and three locks in a chain:

1. **The locked desk drawer** — its brass key glints under the floor grate.
2. **The keypad safe** — four digits hide in plain sight on the tide chart,
   readable only through the blue tide lens from the drawer.
3. **The symbol-dial door** — wave, moon, star: the chart, the medal from
   the safe, and the clock the safe's crank wakes up.

Everything is in a single frame: the room, its clue, its keypad and dials,
and an inventory shelf along the bottom. Click objects, hold items from the
inventory (or keys 1–6), type the keypad, turn the dials (Tab + arrows),
and pull the lever. A hint wakes only once the room has stalled.

## Play

Serve the folder statically and open `game/index.html`, or:

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network, no dependencies — plain canvas and WebAudio.

## Layout

- `game/src/data.js` — items, hotspots, symbols, hints, story text
- `game/src/puzzles.js` — the lock chain as a state machine
- `game/src/room.js` — the whole room drawn in one frame
- `game/src/panels.js` — keypad, dial, note, chart and win overlays
- `game/src/audio.js` — synthesized clicks, locks and the door
- `game/src/main.js` — input, frame loop, screenshot presets
- `main.ts` — copies `game/` + `screenshots/` to the output and writes the dossier

MIT licensed. Original idea, art, sounds and names.
