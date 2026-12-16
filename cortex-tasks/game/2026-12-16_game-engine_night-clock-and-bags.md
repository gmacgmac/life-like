---
task_name: The Night Clock and Shopping Bags
created: 2026-12-16
completed: 2026-12-16
status: completed
categories: [game-engine, game-art]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: The Night Clock and Shopping Bags

## Problem Statement

The night was over in seven seconds and there was no clock at home (D122). Outside you still
pushed the shop's trolley, where a shopper would carry bags (D123).

## Steps

1. Night: `game/src/engine/home.js` (`BEDTIME`, `nightClock`), `game/src/ui/home.js`
   (`wallClock`, `drawHome`), bed time kept in `game/src/engine/scenes/home.js` (`goToBed`).
2. Bags: `game/src/engine/street.js` (`shoppingBags`, `BAG_HOLDS`), `game/src/art/character.js`
   (`handPoints`), `game/src/art/effects.js` (`drawShoppingBag`), drawn in
   `game/src/engine/scenes/street.js`.
3. Tests: `game/tests/home.test.mjs`, `game/tests/street.test.mjs`.

## Done when

The clock shows the time and runs to 8:00 am over about three minutes, Enter skips; bags fill
and split into two; tests pass; seen in a test tab.
