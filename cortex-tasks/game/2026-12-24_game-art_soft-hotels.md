---
category: game-art
type: task
status: done
created: 2026-12-24
keywords: [hotels, lobby, lift, bedrooms, pool, diving, free night, D154]
---

# Soft hotels with a pool and a diving board (D154)

## Goal

All five hotels soft inside, each in its own style and following the season, with a pool to dive in and a
free night to win for a perfect 10.

## What was built

- `game/src/art/hotelstyle.js`, `lobby.js`, `hotelroom.js`, `outlook.js`, `pool.js` (all in `game/src/art/`): the five
  styles, the lobby and lift, the bedrooms, what is outside, and the pools. They took over from `art/hotel.js`, which
  keeps the layout and the outside.
- `game/src/engine/diving.js`: the dive, the judges, the three dives a day and the free night. `game/src/ui/diving.js`: the cards.
- `game/src/engine/scenes/hotel.js`: the lift asks where to, and the pool is a new state, `pool`.
- `game/src/engine/hotels.js` takes free nights off the bill; `game/src/engine/save.js` keeps the dives and free nights.
- New poses for diving (tuck, stretch, crouch) in `game/src/art/pose.js`.

## Notes

- Straightening up was first so quick that a belly flop hardly ever happened. It is slower now: late is a flop, and
  a perfect 10 still has about a fifth of a second to let go in.
- The diving bounce, the dive count and the prize are plain rules in one file, so the tests play whole dives.

Looked at in a new tab, as pictures of one moment: each lobby and each suite by day and by night, in a spread of seasons;
each pool by day and by night (at Lumière always sunset), in a spread of seasons; the lift; a simple room with someone asleep, and a TV room.
Played: checking in, the lift to the pool and to the room, a perfect 10, good dives, a cannonball and a belly flop;
the fourth dive refused; a night won off the bill, and money back on a paid stay abroad; a second 10 on the
same day winning nothing more; the pool shutting, also in the middle of a dive; a refresh keeping the free
night and the dives; checking out with something to pay, already paid, and all won; sleeping, the TV, the garden bench,
a flower, the fridge, room service and the posh table. It ran at the screen's full 120 frames a second. Two bugs were
found and put right: the pool drew nothing the first time it was opened, and the desk broke when every night was won.
Not looked at: every room in every season, and a whole week's stay with a free night won each day.
