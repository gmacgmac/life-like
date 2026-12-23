---
category: game-art
type: task
status: done
created: 2026-12-23
keywords: [spain, seasons, postcards, beach, collection, D151]
---

# Soft Spain, with its own postcards (D151)

## Goal

The second place abroad to go soft, with seasons in its own way, four postcards to collect, and a space
of its own for the mobile home.

## What was built

- `game/src/art/spain.js`, `spaincoast.js`, `spainhouses.js`: the beach, the sea and the white town, painted
  for each season. The layout moved: the ids of the sandcastles and orange trees stayed, for saved games.
- `game/src/art/abroad.js`: the light strings, speech bubbles and postcard stand every country shares.
- `aeroporto` and `airportWindows` in `italyhouses.js`: one little airport, in each country's colours.
- `drawSea` in `coast.js` takes the far land to paint, so Spain has its own hills.
- `game/data/postcards.js`, `game/src/art/postcards.js`: Spain's four cards and their pictures (`PLACES`).
- `game/src/ui/postcards.js`, `game/src/ui/decor.js`: a phone page for each country, and eight cards with flags.
- The windows of the mobile home in Spain look out on its own coast and seasons.

## Notes

- France needs its cards in `POSTCARDS`, its name in `COUNTRIES`, a `cardSpot` and a picture in `PLACES`. The
  page of your things holds twelve cards, so France fills it.
- The airport's window light washed out the gate sign at night, in Italy too: only the side panes light now.
- No lights hang between the lamps on each side of the postcard stand, as they would cross its sign.

Looked at in a new tab: Spain in all four seasons, by day and in the evening or at night; buying all four cards, one
of them on E-Loyds; the gold frames; the phone's two pages; hanging Spain's and Italy's cards, and a refresh,
after which they hung in the same places; swimming, a sandcastle, dancing, churros, paella, an orange, the
hotel lobby, the first customer of a churros shift and the flight home; Italy, the seaside in winter and
France. No errors from the game. A frame took about 1 ms in the middle. Not looked at: a whole churros shift,
sleeping at Hotel Sol, and the flight there.
