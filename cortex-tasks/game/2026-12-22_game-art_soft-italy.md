---
category: game-art
type: task
status: done
created: 2026-12-22
keywords: [italy, seasons, postcards, collection, D150]
---

# Soft Italy, with season postcards (D150)

## Goal

The designer wanted the places abroad as soft as home, changing with the seasons in their own way, and a
reason to come back in each one: a postcard to collect.

## What was built

- `game/src/art/italy.js`: the square, the cart, the stand, the fountain, the Christmas tree and its lights,
  the washing, pigeons and a scooter. It is longer (2960), so the mobile home has a space of its own.
- `game/src/art/italyhouses.js`, `italyhills.js`: the buildings and the hills, painted for each season.
- `game/src/engine/seasons.js`, `game/src/art/scenery.js`: `mild`, a winter with no snow, for the warm countries.
- `game/data/postcards.js`, `game/src/engine/postcards.js`: the four cards and the rules of collecting.
- `game/src/art/postcards.js`, `game/src/ui/postcards.js`: the pictures, the gold frame, the stand and the phone page.
- `game/src/engine/decor.js`, `game/src/engine/scenes/homeshop.js`, `game/src/ui/decor.js`: a postcard is a wall
  thing like any other, on a second page of your things.
- The windows of the mobile home in Italy look out on its own hills and seasons.

## Notes

- Spain only needs its cards in `POSTCARDS`, its name in `COUNTRIES`, a `cardSpot`, a picture in
  `drawPostcard` and `mild: true`. The page of your things holds twelve cards. The phone page fits one
  country, so it needs a way to turn to the next. The words that name Italy in `game/src/ui/decor.js` and
  `ITALIA` on the card will need the country's own.
- Lit windows are laid over everything behind the people, so one behind the tree or the cart shone through
  it: `FRONT` in `italy.js` keeps those dark.

Looked at in a new tab: Italy in all four seasons by day, and in the evening or at night in each; buying all four
cards, with too little money and on E-Loyds; the gold frames; hanging them; the phone; a refresh, after which
they hung in the same places; the gelato cart's question; the seaside in winter and France, unchanged. No errors
from the game. A frame took 1.0 ms in the middle. Not looked at: a gelato shift, the flight there, and going to bed
with the cards up. Spain opened with no error, but was not looked at.
