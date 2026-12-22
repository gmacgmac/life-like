---
category: game-engine
type: task
status: done
created: 2026-12-22
keywords: [home, room, big, scroll, decorate, D148]
---

# Really big rooms (D148)

## Goal

The designer bought things for their home and had nowhere to put them: the bed, cupboard, table, cooker,
desk and door filled the one screen the room had.

## What was built

- `game/src/engine/homes.js`: `room`, how long each home's room is, and `roomWidth`.
- `game/src/engine/decor.js`: `keepInRoom` lets a thing go anywhere in the whole room of your home.
- `game/src/engine/scenes/home.js`: `updateHome` moves the screen after you, or after the thing you move.
- `game/src/art/interior.js`: more windows, lamps and flags, as many as the room is long; only what is on
  the screen is painted.
- `game/src/ui/home.js`: the room slides under the card and the words, which stay still.

## Notes

- The new space is past the door, so nothing already put out moves, and bed to door is as near as before.
- The windows in the new part look out past the sun and the moon, so there is only one of each.

Looked at in a new tab with no console errors: the caravan in winter and autumn, mobile homes by the sea,
in Italy and in Spain, by day and evening, walking to both ends, moving a chair from the bed end to the
new part, all twelve things out, the phone, bedtime, and a thing far along still there after a refresh.
A frame took 1.3 ms in the middle and 2.3 ms at the slow end. Not looked at: the mobile homes on the
street and in France, which are the same room in other colours.
