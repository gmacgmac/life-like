---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [promotions, manager, deliveries, D139]
---

# Promotions, part 2: checking deliveries (D139)

## Goal

Give Managers their own work: count a delivery against its note and say what is short.

## What was built

- Rules in `game/src/engine/promotion.js`: `makeDelivery`, `rightDeliveryAnswer`,
  `DELIVERY_LINES`, `ALL_HERE`, `SHORT_CHANCE`.
- `SHIFTS.deliveries` in `game/src/engine/office.js`: 6 deliveries, lunch after 3.
- The work scene (`scenes/work.js`): the deliveries shift and `updateDeliveries`.
- The street: the work door lists the step work you have unlocked (A stack, D deliveries).
- Drawing: `game/src/ui/deliveries.js` (new): the lorry, the jumbled boxes on a pallet, the
  delivery note with its four answers; the boss steps aside when you are Boss.
- Help: the D key and the 1 to 4 answers.

## Notes

Choices made in building, to tell the designer:

- **Most deliveries (7 in 10) have one line short**, by 1 or 2. The rest are all there.
- **Each line is a different shape**, so the boxes can be told apart while counting.
- **A wrong answer keeps the same delivery**, so you count it again.
- **The pace is like a van round**: fast under 15 seconds a delivery, slow over 35.

Bugs found in play-testing and fixed:

- **The boxes were too small to count.** They are bigger now, five to a row.
- **The note touched the boss's head.** It moved left.
- **Long names pushed the count off the note.** The count has its own place on the right,
  and long names are shortened.

Play-tested in a new tab with no console errors: D appears for a Manager at Waitrose and
for the Boss at the post office; a wrong answer is a mistake; six right answers end the shift
at Manager pay (£40 for a good shift); as Boss the old boss is gone.

Tests: three new in `game/tests/promotion.test.mjs`. All 273 pass.
