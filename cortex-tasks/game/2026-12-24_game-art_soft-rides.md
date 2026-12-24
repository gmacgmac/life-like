---
category: game-art
type: task
status: done
created: 2026-12-24
keywords: [rides, bus, train, plane, boats, spotting, fox, pet, D153]
---

# Soft rides, the spotting book and the fox cub (D153)

## Goal

Every ride in the soft look, following the season and the time of day, with twelve special things to
spot on the way and a fox cub at home for finding them all.

## What was built

- `game/src/ui/rides.js`, `game/src/ui/boats.js`: the seven rides. They took over the ride drawing from
  `ui/travel.js` and `ui/home.js`.
- `game/src/art/ridescape.js`, `game/src/art/vehicles.js`: the land that goes by, and the bus, train and Uber.
- `game/data/sightings.js`, `game/src/engine/spotting.js`: the twelve things and the rules of spotting them.
- `game/src/engine/fox.js`, `game/src/art/fox.js`, `game/src/art/sightings.js`: the fox cub, and the pictures.
- `game/src/engine/scenes/spotting.js`, `game/src/ui/spotting.js`: the lookout, the phone's book and the moment
  the fox follows you home.
- Longer rides in `game/src/engine/travel.js`; the book is saved in `game/src/engine/save.js`.

## Notes

- `drawFaded` and `drawLayer` in `scenery.js` share one offscreen layer, so one must never be used inside the other.
- The fox is worked out from the full book, like the golden ticket from the postcards.
- An older bug found and put right in `game.js`: the first frame after a page load could have a time step a hair
  below nothing, which broke that one frame.

Looked at in a new tab, as pictures of one moment: every ride by day, a spread of seasons and nights, and all
twelve things. Played from start to end: an Uber, a bus, a train, a plane to Spain, a walk home and the boat from
France, spotting something on each; a wrong press, a miss, and Enter to arrive early. Also the phone's book, the
twelfth thing and the fox's moment, a refresh after it, and the fox at home: stroked, trotting and asleep, in the
caravan and in the mobile homes by the sea and in Spain. A frame of the train at night took about half a
millisecond. No errors from the new code. Not looked at: every ride in every season, a whole river race to
the finish, and finding all twelve by riding alone (the test does that; here eleven were put in the book by hand).
