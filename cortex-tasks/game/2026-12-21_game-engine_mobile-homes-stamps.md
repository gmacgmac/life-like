---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [home ladder, mobile home, estate agent, homes app, stamps, D133]
---

# Moving up: mobile homes and stamps (D133)

## Goal

Piece 1 of A (the home ladder): two mobile homes to buy, a Homes app to look at them, an estate
agent to buy them, a better life in them (sleep, cupboard), and a making table for stamps to
sell at Waitrose and the post office.

## What was built

- Rules: `game/src/engine/homes.js` (`HOMES`, `buyHome`, `tireMinutes`, `cupboardFull`) and
  `game/src/engine/stamps.js` (`favouriteOn`, `makeStamp`, `stampPrice`, `sellStamp`).
- Scene: `game/src/engine/scenes/homes.js` (`installHomesScene`): the estate agent, going in and
  out, the table, selling. States `estate` and `stampsell`; the table is home mode `table`.
- Places: the `mobile` front on the home street (`buildStreet`), the `Estate agent` in
  `HIGH_FRONTS`, the seaside home at `SEASIDE.homeX`.
- Art: `game/src/art/homes.js`; the mobile home room in `drawHome` (`game/src/ui/home.js`); the
  Homes phone app; `game/src/ui/stamps.js`.
- Save: `home`, `stamps`, `stampSales`; in a mobile home you are saved outside its door.

## Notes

These are choices I made in building, and the designer is to be told:

- **Sleep better** means you tire more slowly all day, because a full night already fills the
  Awake bar.
- **"At work"** means the post office, where stamps belong.
- **The caravan cupboard now holds 20 things.** It had no limit before. Nothing already stored
  is lost.
- **Sideways and back moves are refused.** You cannot swap one mobile home for the other, or go
  back to the caravan.
- **Prices were set so stamps help but do not replace work.** At most about £30 a day, the same
  as a great shift.

Bugs found in play-testing and fixed:

- **Uber's Home stop** still meant the park after you moved.
- **The signposts** stood in front of the mobile home.
- **The making table** was hidden behind the bed.
- **The window** sat under the Tummy box.
- **The street message** showed under the menus.

Still to come:

- Moving abroad, with a moving van, a flight and a job there.
- Drawing your own stamps.
- Story mission 1 on moving (missions are not built).

Tests: `game/tests/homes.test.mjs` (9) and one in `game/tests/save.test.mjs`. All 253 pass.
