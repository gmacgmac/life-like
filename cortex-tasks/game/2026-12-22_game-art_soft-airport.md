---
category: game-art
type: task
status: done
created: 2026-12-22
keywords: [restyle, airport, planes, runway, terminal, seasons, balloons, rainbow, D144]
---

# The airport, soft and following the seasons (D144)

## Goal

The airport matches the soft street and seaside, and changes with the seasons and the time of day.
The rest of the restyle is tracker row N3.

## What was built

- `game/src/art/airfield.js`: the field, runway, tower, hangar, planes and what each season brings.
- `game/src/art/airport.js`: the terminal, money shop, fence, travellers and evening lights.
- `game/src/art/street.js`: `pavement` and `drawCars` are shared with the airport.
- `game/src/ui/travel.js` (`drawPlaneComing`): the plane has wheels and takes the light of the day.

## Notes

Choices made in building, to tell the designer: the balloons, geese, snow plough, rainbow, luggage
train, passing cars and the money shop's seller are new, and only to look at.

Looked at in a new tab with no console errors: all four seasons, noon, sunset and night; spring rain;
waiting at Gate 1, the plane coming and taking off; and the street, whose pavement and cars are now
shared. Walking takes about 1 ms a frame, 3.6 ms at worst. All 297 tests pass.

Seen, not changed: the flight itself has the new plane in the old flat sky (N3, the rides).
