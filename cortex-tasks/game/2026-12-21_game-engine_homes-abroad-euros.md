---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [moving abroad, euros, E-purse, moving van, money shop, D134]
---

# Moving abroad, part 1: homes abroad, the van and euros (D134)

## Goal

Every home can be in England or abroad. The van brings your things. Pounds and euros live in
two purses, with swapping on the phone (a fee) or at the airport (free). Abroad, things cost
euros.

## What was built

- Rules:
  - `game/src/engine/currency.js` (`EURO_RATE`, `SWAP_FEE`, `SWAPS`, `swapMoney`).
  - `game/src/engine/homes.js` (`VAN`, `moveCost`, `isAbroad`, and the three homes abroad).
- Places: `game/src/engine/scenes/places.js`.
  - A mobile home is placed in every place that has one, from `HOMES`.
  - Prices abroad come from the E-purse.
  - The airport money shop.
- The phone (`game/src/engine/scenes/home.js` `swapIn`, `game/src/ui/home.js`).
  - The Wallet app shows both purses and swaps money.
  - The Homes app lists all five homes.
  - Uber will not cross the sea to a home abroad.
- The estate agent shows what moving costs, van included.
- Euros show in the HUD.
- Euros are saved.
- The price signs abroad now show €.

## Notes

These are choices I made in building, and the designer is to be told:

- **£1 = €1.20.**
- **Swaps come in steps of £5, £10 and £20.**
- **Plane tickets and hotels stay in pounds.** You buy them from England.
- **Moving a mobile home costs the van and any difference in price.** The designer asked to be
  able to move abroad. This replaces D133's "you only move up" with "you never move down".
- **Prices abroad kept their numbers but are now in euros.** For example, gelato was £2 and is
  now €2.

Bugs found in play-testing and fixed:

- **The money shop was hidden** behind the terminal.
- **The Italy home covered the pizzeria.**
- **The signs abroad still said £.**

Not done:

- **E-Loyds is not built** (tracker N4). Nothing abroad uses a card yet, so its job needs the
  designer's choice.
- **Jobs abroad** are part 2.

Tests: `game/tests/homes.test.mjs` (11) and `game/tests/save.test.mjs`. All 256 pass.
