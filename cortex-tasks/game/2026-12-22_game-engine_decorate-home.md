---
category: game-engine
type: task
status: done
created: 2026-12-22
keywords: [home, furniture, decorate, shop, phone, cosy stars, D146]
---

# Decorate your home (D146)

## Goal

Something to save up for and a collection to finish: things for your home that you choose, buy, wait
for, and put anywhere, and that change how you play by making the Awake bar last longer.

## What was built

- `game/data/furniture.js`: the twelve things, their prices and their cosy points.
- `game/src/engine/decor.js`: the rules, with `game/tests/decor.test.mjs`.
- `game/src/engine/scenes/homeshop.js`: the shop, its phone app, and decorating at home.
- `game/src/art/furniture.js` and `game/src/art/homeshop.js`: the things and the shop, in the soft look.
- `game/src/ui/decor.js`: the page of cards with your stars, and the app.
- A front on the High Street whose windows show the furniture, the starry quilt on the bed, and the
  van's news in the morning, at home and in a hotel.

## Notes

Choices made in building, to tell the designer:

- One of each thing, so it is a collection. All twelve cost £343.
- Small moons on each thing; three moons make a star. Stars on the cards looked like the big ones.
- The music player plays a tune of our own.
- A new front moves the shops after it along the High Street, so an old save made there may wake up
  in front of a different shop.

Found by looking and fixed: price tags behind people's heads; the lamp, the lights and the TV put out
by the room's evening dimming; the lamp hidden by the bed when you lie down.

Looked at in a new tab with no console errors: the shop front, all three rooms, buying in the shop and
on the phone, being short of money, the van in the morning, moving and putting away, all twelve things
out by day, in the evening and at night, mobile homes by the sea and in Italy, the van's message in a hotel, a refresh, the shop shut at night,
and midnight in the shop. With three stars you tired 15% more slowly. About 1 ms a frame. All 307 tests pass.

Not looked at: things in the mobile homes on the street, in France and in Spain, which are the same room in
other colours. The sounds were not listened to.
