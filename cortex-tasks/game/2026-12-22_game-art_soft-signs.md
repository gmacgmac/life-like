---
category: game-art
type: task
status: done
created: 2026-12-22
keywords: [restyle, signs, airport, departures, ribbon, D144]
---

# The signs (D144)

## Goal

No more "very very hard corners" on the signs, starting with the airport. The third of five steps;
the rest are tracker row N3.

## What was built

- `game/src/art/sign.js`: one shared look for painted signs (`signBoard`, `noticeBoard`), the
  airport's departures board (`departures`) and the Christmas ribbons (`ribbon`).
- Every sign at the airport, seaside, park, Italy, France, Spain, the shops, the hotels, the lift,
  the homes for sale, the road and the petrol station uses it.

## Notes

Choices made in building, to tell the designer:

- The airport's name is bigger and stands on the roof; the gate signs hang from the roof.
- Each lane of the road has its own blue sign.

Found by looking and fixed: the park's sign floated in the air (it has two posts now), and the
shop's posters touched the aisle signs.

Left as they are: the shelf price labels, because their words matter to the game; and the signs
inside the bus and the office, which go with those rooms in the next step.

Looked at in a new tab with no console errors: the airport, seaside, park, Italy, France, Spain, the
shop and checkout, the hotel lobby and lift, the road and the petrol station. All 297 tests pass.
