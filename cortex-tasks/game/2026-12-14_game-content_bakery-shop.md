---
task_name: The Bakery Shop
created: 2026-12-14
completed: 2026-12-14
status: completed
categories: [game-content, game-art, game-engine]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: The Bakery Shop

## Problem Statement

The bakery stands on the street but its door does nothing. The designer asked for a bakery you
can walk into and buy from (part one; working there is part two, writing your own list is a
later task).

## Agreed with the designer

- Shelves and a till, like the other shops.
- Sells: bread loaves £1.20, rolls (bag of 4) £1.00, croissants 80p, doughnuts 90p, sausage
  rolls £1.10, cupcakes £1.50, pies £2.50, birthday cakes £12.00.
- Going in without a list of your own gives a random bakery list, like every shop now.

## Design (defaults, to check with the designer)

- Four aisles: Bakery (loaves, rolls), Pastries (croissants, doughnuts), Cakes (cupcakes,
  birthday cakes), Savoury (sausage rolls, pies). Each thing comes in flavours, which are the
  lookalikes that make a shelf a challenge.
- Small, like the corner shop; prices as agreed (no posh mark-up); a list of 4.
- Rolls sit in the Bakery aisle, so Waitrose's bakery aisle sells them too.

## Steps

1. Product families and shapes (`game/data/products.js`, `game/src/art/product.js`).
2. The shop (`game/data/shops.js`) and its aisle looks (`game/src/art/shop.js` `AISLE`).
3. The street door (`game/src/engine/street.js` `FRONTS`).
4. Tests; play it in a test tab.

## Done when

The bakery door opens into a bakery with the agreed things at the agreed prices, a random list,
and a till that works; tests pass.
