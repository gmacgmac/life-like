---
category: game-art
type: task
status: done
created: 2026-12-22
keywords: [restyle, seaside, sea, pier, lighthouse, beach, seasons, mobile home, D144]
---

# The seaside, soft and following the seasons (D144)

## Goal

The seaside matches the soft street and shops, and changes with the seasons and the time of day.
The rest of the restyle is tracker row N3.

## What was built

- `game/src/art/coast.js`: the sea, cliffs and lighthouse, sand and the pier with its big wheel.
- `game/src/art/beach.js`: beach huts, and what is on the sand in each season.
- `game/src/art/seaside.js`: the promenade, railings, ice cream van, gulls and people.
- `game/src/art/homes.js` (`mobileHome`) and `game/src/art/france.js` (`boat`): softened, so they look
  the same wherever they stand.
- `game/src/engine/scenes/places.js`: a place with `soft` is lit like the street. The other places
  can switch over by adding it.

## Notes

Choices made in building, to tell the designer: the lighthouse, the big wheel, the beach huts and
the seasonal beach things are new, and only to look at. Two people stroll in winter and after dark
instead of four.

Looked at in a new tab with no console errors: all four seasons, noon, sunset and night; the mobile
home for sale and owned with the car beside it; the mobile home on the winter street, in France, in
Spain and in the Homes app; the boat on the river and in France. Italy was not looked at. Walking the
promenade takes about 1 ms a frame, 3.5 ms at worst. All 297 tests pass.

Seen, not changed: the river ride and the car still have the old flat look (N3).
