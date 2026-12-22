---
category: game-art
type: task
status: done
created: 2026-12-22
keywords: [restyle, park, caravan, playground, pond, ducks, seasons, fairy lights, D144]
---

# The park and the caravan, soft and following the seasons (D144)

## Goal

The park where home is matches the soft street, seaside and airport, and changes with the seasons and
the time of day. The rest of the restyle is tracker row N3.

## What was built

- `game/src/art/parkland.js`: the hills and trees behind, the lawn, two ponds, the bandstand, the path.
- `game/src/art/park.js`: the gate, playground, caravan, lamps, children and evening lights.
- `game/src/engine/scenes/home.js` (`drawParkScene`): the park is lit like the street.
- `game/src/art/scenery.js`: `drawHills` and `drawSmoke` are shared with the park.
- `game/src/art/beach.js` (`picnic`): the basket holds bread and fruit; it held painted Easter eggs.

## Notes

Choices made in building, to tell the designer: the ponds, ducks, skaters, bandstand, fairy lights and
the season's thing by the playground are new, and only to look at. The children go home at dark.

Looked at in a new tab with no console errors: all four seasons, day, evening and night, spring rain,
the car beside the caravan, and the caravan after moving out. The phone, going into the caravan and
walking out to the shops still work. Walking takes about 0.8 ms a frame, 2.3 ms at worst. All 297
tests pass.

Not looked at: the electric car plugged in here, and the seaside with the new picnic basket.
Seen, not changed: the parked car and the inside of the caravan still have the old flat look (N3).
