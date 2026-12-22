# The Tideglass Archive

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/RenaLarsy/tideglass-archive-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/RenaLarsy/tideglass-archive-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room escape game in a flooded tide archive, built for make.fun's
"Make the best escape room game" bounty ($100 in USDC).

Rain, a rising river, and three locks in a chain — each lock's prize is the
next lock's key, and the water climbs the floorboards while you work:

1. **The locked desk drawer** — its brass key glints under the floor grate,
   reachable only with the magnet hidden under the rug. Inside: a blue tide
   lens and a torn note.
2. **The keypad safe** — four digits hide in plain sight on the tide chart,
   readable only through the lens. Inside: a winding crank and a moon medal.
3. **The symbol-dial door** — wave, moon, star: the chart, the medal from
   the safe, and the clock the safe's crank wakes up. Three dials, six
   symbols each — 216 combinations, one story.

Everything is in a single frame: the room, its clue, its keypad and dials,
the rising tide, and an inventory shelf along the bottom. Click objects —
or play keyboard-only: **Tab** walks the twelve hotspots with a gold
outline and name plaque, **Enter** uses the focused one, keys **1–6** hold
inventory items (numbered on their slots), the keypad takes typed digits,
and the dials turn with Tab + arrows before Enter pulls the lever. A hint
wakes only once the room has stalled. Press **J** for the keeper's journal,
which logs every discovery in order. The HUD lock chain lights the current
lock gold and finished ones green, the tide meter reads as a percentage,
and every lock wears its name plaque above the flood line — the door's
header says where its symbols are learned (chart → medal → clock), never
what they are.

## Depth, counted honestly

- **3 locks** in one chain: drawer → keypad safe → dial door
- **6 inventory items**: magnet, brass key, tide lens, torn note, crank, moon medal
- **12 room hotspots**: window, astrolabe, chart, clock, shelves, door, safe,
  desk, grate, rug, lamp, crates — the brass astrolabe is optional lore off
  the lock chain ("the room reads in the order it teaches you"), and Miso the
  keeper's cat sits out the flood on the tea crates, tail swaying
- **5 hidden tide shells** glinting in the props (window sill, ledgers,
  desk papers, tea crate, puddle) — optional, but they lift your grade
- **8 hints**, one per stage, each waking only after a 20-second stall
- **9 objectives** narrating the chain from shut door to morning air
- **6 dial symbols** (wave, moon, star, shell, sun, key) = **216 combinations**
- **Rising water**: the flood sheet over the floorboards climbs with elapsed
  time and with each lock that falls, foam bubbles riding its surface; the
  HUD tide meter tracks it, moonlight shafts pool from the rain window, and
  the objective bar names the lock you are on (LOCK 1 · DRAWER, then 2, then 3)
- **Sunrise ending**: escaping opens onto a dawn band — sun over the river
  hills, birds up, the three dial symbols riding in the sky above your grade

## Escape grades

Scored from 100: −1 per 15 seconds past 3:00, −1 per move past 18,
−8 per hint, +4 per tide shell found.

| Grade | Score | A typical escape |
|-------|-------|------------------|
| **S** | 92+ | brisk, hint-free, most shells in pocket |
| **A** | 78–91 | clean run, a shell or two missed |
| **B** | 60–77 | out, but the tide got its licks in |
| **C** | under 60 | escaped — the archive nearly kept you |

## Play

Serve the folder statically and open `game/index.html`, or:

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network, no dependencies — plain canvas and WebAudio.

## Layout

- `game/src/data.js` — items, hotspots, shells, symbols, hints, journal text
- `game/src/puzzles.js` — the lock chain, tide level and escape grade
- `game/src/room.js` — the whole room in one frame, rising water included
- `game/src/panels.js` — keypad, dial, note, chart, journal and win overlays
- `game/src/audio.js` — synthesized clicks, locks, shell chimes and the door
- `game/src/main.js` — input, frame loop, screenshot presets
- `main.ts` — copies `game/` + `screenshots/` to the output and writes the dossier

MIT licensed. Original idea, art, sounds and names.
