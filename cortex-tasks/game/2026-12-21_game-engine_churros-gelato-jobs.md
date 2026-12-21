---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [jobs abroad, churros, gelato, Spain, Italy, D137]
---

# Jobs abroad, part 2: the churros stall and the gelato cart (D137)

## What was built

- `game/data/jobs.js` `ABROAD_JOBS`:
  - the churros stall in Spain is open, with five things on its menu;
  - the gelato cart in Italy is open, with six;
  - each has a uniform and a sign colour.
- `game/src/engine/scenes/places.js` `openToWork`: the stall and the cart offer their job only
  while open. At night they say they are closed, the same as when you buy food.
- Help covers all three jobs.

## Notes

- **I chose the menus and prices**, from €1.30 to €4.
- **The ice lolly is drawn as a tall thin shape (`candle`)**, because there is no lolly shape.
  The gelato flavours are coloured tubs.
- **Nothing else needed changing.** Part 1 built the café job generically, so these two jobs
  are data plus one spot each.

Play-tested in a new tab with no console errors:

- hired at both, after an interview at each;
- a full shift at each:
  - the churros stall: "Hola", tourists' "Hello", Spanish food, €40 + €5 tips;
  - the gelato cart: "Ciao", gelato and cones, €40 + €5 tips;
- all three jobs held at once;
- closed at night with no job offered.

Tests: `game/tests/workabroad.test.mjs`. All 264 pass.
