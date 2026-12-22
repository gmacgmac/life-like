---
category: game-art
type: task
status: done
created: 2026-12-22
keywords: [restyle, home, caravan, mobile home, interior, window, bed, night, D144]
---

# Inside your home, soft and cosy (D144)

## Goal

The inside of the caravan and the mobile homes matches the soft outside, and the season shows through
the window. The rest of the restyle is tracker row N3.

## What was built

- `game/src/art/interior.js`: the room, its windows and the view outside, the furniture, the evening
  lamp, the night and the wall clock.
- `game/src/ui/home.js` (`drawHome`): uses the new room; the flat drawings it replaced are gone, with
  the old desk (`game/src/ui/desk.js`) and making table (`game/src/art/homes.js`).
- `game/src/engine/scenes/home.js` (`drawHomeScene`): passes the season and the rain.

## Notes

Choices made in building, to tell the designer: the teddy bear, the bunting, the season's things and a
colour for each home are new, and only to look at. Everything stands where it stood before.

Looked at in a new tab with no console errors: the caravan in summer, autumn and winter, by day, in the
evening and asleep; the dawn; and all five mobile homes. Played: going to bed, waking up, the cupboard,
the kitchen, the desk and going out. Drawing takes about 1 ms a frame, 2.5 ms at worst. All 297 tests pass.

Not looked at: the making table's own panel, and the phone taken out at home.
Seen, not changed: the kitchen, cupboard and desk panels keep the older plain look, and the kitchen
panel covers the cooker, so its glow and steam are hardly seen.
