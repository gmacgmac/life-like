---
task_name: The Plane to Spain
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

# Task: The Plane to Spain

## Problem Statement

The designer asked for Spain (D128): a sunny beach with palm trees and a town square on one
long road (France had felt too short, with little to do), with swimming, sandcastles, churros,
paella, oranges, flamenco to dance to, and a £1-a-night hotel to stay over.

## Steps

1. Rules: `game/src/engine/travel.js` (`SPAIN_FOOD`, `passAWhile`, `swimInSea`, `doneToday`,
   `markDone`, `hotelCheck`, `HOTEL_PRICE`, Spain's own flight times).
2. Art: `game/src/art/spain.js` (`drawSpain`), `game/src/art/airport.js` (Gate 3),
   `game/src/art/character.js` (`poseAngles`: dancing), `game/src/ui/travel.js`
   (`drawSwimmer`, `drawHotelNight`).
3. Scene: `game/src/engine/scenes/places.js` (Spain's spots, timed activities, the hotel state),
   `game/src/engine/scenes/home.js` (`startDay` shared by bed and hotel; Bustum's six routes),
   `game/src/engine/game.js` (the clock stands still in the hotel).
4. Saves: `game/src/engine/save.js` (`PLACE`: the hotel saves as Spain).

## Done when

There and back from Gate 3; swim, sandcastles, churros, paella, oranges, dancing and the hotel
all work; you wake in Spain on the next day; tests pass; played in a test tab.
