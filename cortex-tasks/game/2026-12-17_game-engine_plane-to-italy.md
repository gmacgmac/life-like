---
task_name: The Plane to a New Country
created: 2026-12-17
completed: 2026-12-17
status: completed
categories: [game-engine, game-art, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: The Plane to a New Country

## Problem Statement

After the bus and the train (D119, D124), the designer wanted a plane to a new country and left
the choices to me (D126).

## Design (chosen)

- The airport: by train from the High Street (the station asks which line) or by Uber; a
  footpath home. Flights every one to two hours, some late from bad weather; wait at Gate 1.
- A £30 return ticket, so you are never stuck abroad. Saved.
- Italy: gelato £2 (a quarter), pizza £3 (half), a fountain, a church, "Ciao!". Uber cannot cross
  the sea. Bustum gets Bus, Train and Plane tabs.
- The seaside scene became one scene for every place, so the airport and Italy share its code.

## Steps

1. Rules: `game/src/engine/travel.js` (`RIDES.plane`, `PLANE`, `timetable` with a destination,
   `PLACE_OF_STOP`, `buyFood`, `ITALY_FOOD`, `flightFare`, `WALKS.airport`).
2. Places: `game/src/engine/scenes/places.js` (was `seaside.js`), `game/src/art/airport.js`,
   `game/src/art/italy.js`.
3. The plane: `game/src/ui/travel.js` (`drawPlaneComing`, `drawFlight`),
   `game/src/engine/scenes/street.js` (`waitFor`, `chooseTrain`, `updateBus`, `drawBusScene`).
4. Phone, Uber, help: `game/src/engine/scenes/home.js` (`bustum`, `phoneHere`, `updateTaxi`),
   `game/src/ui/home.js` (`TAXI_STOPS`, `drawPhone`), `game/src/ui/hud.js`.
5. Saves: `game/src/engine/save.js` (`snapshot`, `restore`: places, `planeTicket`).

## Done when

The trip there and back works, food fills, Uber refuses in Italy, Bustum shows all three, a
refresh keeps you abroad with the ticket, tests pass, played in a test tab.
