---
task_name: Walking Home
created: 2026-12-17
completed: 2026-12-17
status: completed
categories: [game-engine]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Walking Home

## Problem Statement

The designer was stuck at the seaside with too little money for the train or an Uber, and the
High Street had the same trap below £1. There must always be a way home: a free walk that
takes ages (D125).

## Steps

1. Rules: `game/src/engine/travel.js` (`WALKS`, `walkClock`, `walkDone`).
2. Footpath signs: `game/src/engine/street.js` (`HIGH_FRONTS`), `game/src/art/street.js`
   (`footpath`), `game/src/art/seaside.js` (`SEASIDE.footpathX`).
3. The walk: `game/src/engine/scenes/street.js` (`walkHome`, `updateWalk`),
   `game/src/engine/scenes/seaside.js`, `game/src/ui/travel.js` (`drawWalkHome`).
4. Saves and midnight: `game/src/engine/save.js` (`snapshot`), `game/src/engine/game.js`
   (`passTime`).

## Done when

With no money you can walk home from both places; it takes a minute from the seaside and
2½ hours of the clock; tests pass; played in a test tab.
