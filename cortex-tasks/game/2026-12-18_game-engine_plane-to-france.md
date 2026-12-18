---
task_name: The Plane to France
created: 2026-12-18
completed: 2026-12-18
status: completed
categories: [game-engine, game-art, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: The Plane to France

## Problem Statement

The designer chose France as the second country (D127): land at the edge of Paris, grassy
plains and lovely views, always sunset like magic, with a bench to rest on and a picnic stall.

## Steps

1. Rules: `game/src/engine/travel.js` (`ABROAD`, `PLACE_OF_STOP.france`, `FRANCE_FOOD`,
   `restOnBench`, `flightFare` for any country abroad, France's own flight times).
2. Art: `game/src/art/france.js` (`drawFrance`); `game/src/art/airport.js` (Gate 2, a wider
   terminal, the departures board).
3. Scene: `game/src/engine/scenes/places.js` (the France place, the bench rest, the sunset
   light in place of night, gates per destination); `game/src/engine/scenes/street.js` (`stopX`).
4. Phone and help: `game/src/engine/scenes/home.js` (Bustum plane routes, Uber abroad),
   `game/src/ui/hud.js`.
5. Saves: `game/src/engine/save.js` (`snapshot`: the ticket on the plane to any country).

## Done when

The trip there and back works from Gate 2, the bench rests you, the stall sells at any hour,
Uber refuses, Bustum shows France, a refresh keeps you in France with the ticket, tests pass,
played in a test tab.
