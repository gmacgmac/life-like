---
category: game-art
type: task
status: done
created: 2026-12-22
keywords: [restyle, shops, seasons, easter, halloween, beach, D145]
---

# The shops, soft and dressed for each season (D145)

## Goal

The shops match the soft street, and stop wearing Christmas all year. The designer chose a party for
each season. The rest of the restyle is tracker row N3.

## What was built

- `game/src/art/shop.js`: wallpaper, pillars, lamps, floor, shelves, till and trolley; the till
  close up (`drawTillWall`, `drawCounter`, `drawRegister`).
- `game/src/art/season.js` and `game/src/art/decorations.js`: the four sets of decorations.
- `game/src/art/product.js`: light and shade on every product, wherever it is drawn.
- `game/src/ui/hud.js` (`panel`): round corners on every panel in the game.

## Notes

Choices made in building, to tell the designer:

- What the shops sell has not changed, so the Christmas aisle is there all year.
- The words at the bottom of a shop moved down, so they no longer cover the lowest price labels.

Found by looking and fixed: a long receipt ran off the bottom of its paper.

Looked at in a new tab with no console errors: all four shops, all four seasons between them, both
sides of an aisle, the product card, putting things back, scanning, the receipt and walking out.
Walking the length of Waitrose takes about 2 ms a frame. The other rooms' panels were checked in
the code, not one by one on screen. All 297 tests pass.
