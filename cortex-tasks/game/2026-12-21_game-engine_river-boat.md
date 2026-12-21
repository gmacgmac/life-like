---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [river, boat, race, high street, seaside, D132]
---

# The river boat, with a race (D132)

## Goal

A river under the High Street, between the library and the Town Hotel, with a rowing boat to the
seaside for £2, and back from a jetty by the pier. At the dock: a calm ride or a race. Ducks,
rocks and logs to steer round on the way.

## What was built

- Rules: `game/src/engine/travel.js` (`RIVER`, `riverRide`, `riverStep`, `laneOf`); `boatStep`
  takes its timings as a parameter so the river reuses its paddling.
- Scene: `game/src/engine/scenes/river.js` (`installRiverScene`, `openDock`), states `dock` and
  `river`, installed in `game/src/engine/game.js`.
- Docks: the `River boat` front in `HIGH_FRONTS` (`game/src/engine/street.js`), opened from
  `game/src/engine/scenes/street.js`; the seaside spot and `arrive.river` in
  `game/src/engine/scenes/places.js`.
- Art: `game/src/art/river.js` (`riverFront`, `seaJetty`, `boatSign`), drawn by
  `game/src/art/street.js` and `game/src/art/seaside.js`; the ride by `drawRiverRide` in
  `game/src/ui/travel.js`.
- Save: `snapshot` in `game/src/engine/save.js` saves a ride as the dock you left, fare back.
- Help: `river` and `dock` keys in `game/src/ui/hud.js`.

## Notes

- Refresh mid-ride: saved at the dock you LEFT with the £2 back. The designer had been told
  "you start again at the dock you arrive at"; this was changed because arriving without
  rowing would be a free ride. The designer is to be told.
- Play-testing showed a good paddler (7 strokes a second, steering) finishing in about 11 s, and
  a paddler who hits five obstacles in about 16 s; the rival went from 14 s to 15 s so a clean
  run wins and a bumpy one loses.
- "Quack!" needed `bumped` to remember the last thing hit; `hit` lasts only one frame.
- The street sign posts stood in the river; they now skip the river front.
- Tests: `game/tests/river.test.mjs` (7) and one in `game/tests/save.test.mjs`; all 243 pass.
