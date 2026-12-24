---
category: game-art
type: task
status: done
created: 2026-12-24
keywords: [bakery, oven, recipe book, riddles, secret bakes, sorting, post van, help, D157]
---

# Soft baking and post, and your own recipe book (D157)

## Goal

The last three jobs drawn soft, and something to discover in the bakery: eight secret bakes to work out from riddles,
which then earn a little every day.

## What was built

- `game/data/bakes.js` and `game/src/engine/recipebook.js`: the bakes, the riddles and the rules.
  `game/src/engine/scenes/recipes.js` runs the go after a shift, the phone app and the morning's money.
- `game/src/ui/bakery.js`, `sorting.js` and `van.js` repainted; `game/src/art/postround.js` is the van's street.
- `game/src/art/baking.js` and `bakestand.js`: the food, the flop, and your stand in the bakery shop.
- The key help at work shows only the keys for the job in hand: with one more line, the full list was taller than the
  screen.

## Notes

- The stand is for show. Its bakes are not products, so shopping lists, stock and old saves are untouched.
- Choices made where the designer did not say: a bake sells one to four a day, the money comes each morning, and a mix
  the bakery already makes (like jam doughnuts) counts as a wrong guess but comes out as that.

Played in a new tab with real keys: a whole shift each of baking, sorting and the van, with a mistake and lunch in each;
all eight secret bakes, each after the last order of a shift; a flop, a raw bake, a mix tried before and a skipped go;
the money in the morning at home and in a hotel; a refresh with the full book. No errors. Each screen draws in under
2 ms. A burnt secret bake is covered by a test and was not played. Looked at as pictures: the van's street once in each
season, among them by day, at sunset and at night. Not looked at: every season at every time of day.
