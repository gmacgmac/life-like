---
task_name: Stay Away Hotels, Part 1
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

# Task: Stay Away Hotels, Part 1

## Problem Statement

The designer wants to stay the night anywhere when there's no money for the ride home (D130):
a hotel at the seaside, on the High Street and in every country, booked on a phone app called
Stay Away or at the front desk, with a lobby that shows how busy it is, a tiny lift and three
kinds of room. Part 1 is the hotels, the app, the lobby, the lift and sleeping; part 2 makes the
kitchen, the TV and the suite's extras usable.

## Steps

1. Rules: `game/src/engine/hotels.js` (`HOTELS`, `ROOMS`, `guestsAt`, `isBusy`, `roomPrice`,
   `bookRoom`, `bookedHere`); Spain's old `hotelCheck` retired.
2. Art: `game/src/art/hotel.js` (`hotelFront`, `drawLobby`, `drawLiftRide`, `drawRoom`); hotel
   fronts in the seaside, Italy, Paris (France now 4640 long, the tower moved along) and the High
   Street; `game/src/ui/travel.js` (`drawRoomMenu`).
3. Scene: `game/src/engine/scenes/hotel.js` (lobby, lift, room, the night); doors in
   `game/src/engine/scenes/places.js` and `game/src/engine/scenes/street.js`.
4. Phone: `game/src/ui/home.js` (`PHONE_APPS`, the Stay Away screen), `game/src/engine/scenes/home.js`
   (`stayAway`).
5. Saves: `game/src/engine/save.js` (in a hotel you are saved outside its door, with your room).

## Done when

Book at a desk and on the phone, check in, ride the lift, sleep in a room and wake rested, and
leave, all played in a test tab; tests pass.
