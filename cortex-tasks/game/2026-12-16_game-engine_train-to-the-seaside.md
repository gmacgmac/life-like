---
task_name: The Train to the Seaside
created: 2026-12-16
completed: 2026-12-16
status: completed
categories: [game-engine, game-art, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: The Train to the Seaside

## Problem Statement

Part two of getting about (D119): a train from the High Street to the seaside, with a beach, a
pier, an ice cream van and a station back (D124).

## Design (agreed)

- Station on the High Street. Trains every 20 to 40 game minutes, some held up by signal
  problems. Sit on the platform bench, pay £3 as you get on, ride through fields to the sea.
- Seaside: sand and sea, the pier, the ice cream van (£1.50, a quarter of your tummy), the
  station back, people strolling. No requests there. Uber works from it.
- Bustum shows trains (← → to switch). A refresh at the seaside keeps you there.

## Steps

1. Rules: `game/src/engine/travel.js` (`RIDES`, `timetable`, `trainTimes`, `TRAIN`,
   `buyIceCream`).
2. Station: `game/src/engine/street.js` (`HIGH_FRONTS`), `game/src/art/street.js` (`station`).
3. Waiting and riding for both: `game/src/engine/scenes/street.js` (`waitFor`, `updateBus`,
   `drawBusScene`), `game/src/ui/travel.js` (`drawTrainComing`, `drawTrainRide`, `drawSeated`,
   `drawWalker`).
4. Seaside: `game/src/art/seaside.js`, `game/src/engine/scenes/seaside.js`; phone, help and
   midnight in `scenes/home.js`, `ui/hud.js`, `engine/game.js`.
5. Bustum trains: `scenes/home.js` (`bustum`), `ui/home.js` (`drawPhone`).
6. Saves: `game/src/engine/save.js` (`snapshot`), `game/src/engine/game.js` (`resume`).

## Done when

The trip there and back works at its times, the ice cream fills a quarter, Bustum lists trains,
a refresh keeps you at the seaside, tests pass, played in a test tab.
