---
category: game-art
type: task
status: done
created: 2026-12-24
keywords: [till, calculator, café, churros, gelato, crêpe, lunch room, bell, tips, D156]
---

# Soft tills and cafés, and food you make yourself (D156)

## Goal

The places you serve customers drawn soft, and something to get good at in the jobs abroad: make the food they ask
for, and stop at just the right moment for a bigger tip.

## What was built

- `game/data/specials.js` and `game/src/engine/specials.js`: the three foods and the rules.
  `game/src/engine/scenes/specials.js` runs one during a shift, between the hello and the scanning.
- `game/src/ui/office.js` is split: the till (`till.js`), the calculator (`calculator.js`), the bell (`bell.js`), the
  lunch room (`lunchroom.js`) and the food card (`making.js`) each have a file.
- `game/src/art/food.js`, `cooking.js` and `cafes.js`: the food, the pan, jug and scoop, and the view from each stall.
- The gelato cart's "Cone with sprinkles" is now "Gelato cone", as you choose what goes on top.
- The speech bubble everywhere is soft and rounded.

## Notes

- The view abroad is the place's own drawing at four fifths of its size, so it needed no new pictures.
- That size showed up a thin line in the sand. `sprite` rounded a hair over a whole number up to one more dot, and
  left it empty; `strip` now also lands on whole dots of the screen at any size.

Played in a new tab with real keys: a whole shift at each of the three places abroad (perfect, nearly, messy, wrong
things and spilled), with lunch; a whole till shift at all four shops and the post office; a wrong hello; a short tap;
Esc half way through a pour; going home early; the calculator clicked with the mouse. No errors.
Looked at as pictures of one moment: each place in two or more seasons, by day and in the evening. Each draws in
about 2 ms or less. Not looked at: every place in every season.
