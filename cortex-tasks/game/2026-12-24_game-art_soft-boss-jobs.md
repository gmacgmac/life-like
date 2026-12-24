---
category: game-art
type: task
status: done
created: 2026-12-24
keywords: [shelves, deliveries, training, job office, surprise boxes, treasures, D155]
---

# Soft boss's jobs with surprise boxes (D155)

## Goal

The three jobs you unlock at work and the job office drawn soft, and a reason to look forward to a shift: a box
that sometimes wobbles, with a kind or a cheeky choice inside and a treasure for home to win.

## What was built

- `game/src/art/workroom.js`: the shared soft work room (walls in the shop's colour, lamps, the boss, the shift
  slip). `game/src/ui/stacking.js`, `deliveries.js` and `training.js` are redrawn on it, and the job office has a
  file of its own, `game/src/ui/joboffice.js`.
- `game/data/surprises.js` and `game/src/engine/surprises.js`: the six surprises, their treasures and the rules.
  `game/src/engine/scenes/surprises.js` runs one during a shift.
- `game/src/art/surprises.js` and `treasures.js`: the boxes, the animals and the six treasures. The kitten photo
  is of whoever you are playing as.
- Your collection at home has a third page, Treasures.

## Notes

- A treasure goes straight into the home's saved things the moment it is won, so it needed no new save field.
- The shift's clock stops for the box and for the tidying, so being cheeky costs effort and never pay.
- Shops with three shelves now say "1, 2 or 3"; they used to say 4 as well.

Played in a new tab: all six surprises with both choices, over shelves and deliveries, to the end of each shift
with the usual pay; a box left shut; the tenth mistake while the kitten was loose; a whole training shift; an
interview passed; the till opening as before; all six treasures at home in the evening, and still there after a refresh; the kitten photo
put up and moved with the arrow keys.
Looked at as pictures of one moment: each room in several shops, seasons and times of day. Every room draws in
under 2 ms. Not looked at: every shop in every season, and the other five
treasures moved by hand.
