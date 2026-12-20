---
task_name: A Bigger France and the Boat Home
created: 2026-12-20
completed: 2026-12-20
status: completed
categories: [game-engine, game-art, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: A Bigger France and the Boat Home

## Problem Statement

France felt like a small road with little to do (D129). The designer chose a lavender field
whose flowers sell for money, a boat you paddle home to the seaside, Paris with a merry-go-round,
a café and a bakery, and the Eiffel Tower to go up. Also: the plane flew backwards.

## Steps

1. Rules: `game/src/engine/travel.js` (`LAVENDER`, `pickLavender`, `sellLavender`, `BOAT`,
   `boatStep`, `PARIS_PRICES`, `pay`, `FRANCE_FOOD.hotChocolate`, `painAuChocolat`).
2. Art: `game/src/art/france.js` (`walkersAt`, lavender, river and bridge, `boat`, the city,
   `drawCarouselRide`, the tower, `drawParisView`), `game/src/ui/travel.js` (`drawBoatRide`;
   `drawFlight` nose first), `game/src/art/airport.js` (take-off tilt).
3. Scene: `game/src/engine/scenes/places.js` (France's spots, `extraSpot` selling, the `boat`
   state, landing at the seaside's pier).
4. Saves: `game/src/engine/save.js` (`PLACE`: the boat saves as the seaside).

## Done when

Pick and sell lavender, ride the merry-go-round, buy hot chocolate and a pain au chocolat, see
Paris from the tower, and paddle home to the seaside, all played in a test tab; tests pass.
