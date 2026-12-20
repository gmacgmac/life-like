---
task_name: Stay Away Part 2 and the Loyds Card
created: 2026-12-20
completed: 2026-12-20
status: completed
categories: [game-engine, game-art, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Stay Away Part 2 and the Loyds Card

## Problem Statement

The hotel rooms from part 1 (D130) were to look at. The designer chose (D131): stays of several
nights, paid at the end on a credit card tapped on a card machine; a bank app called Loyds to see
what you owe and pay it back, with the card stopping over £20; a kitchen with food from that
country, full again every morning and fuller in the suite, plus your own shopping; a TV with
channels that calms you down; and in the suite a posh table that fills you more, room service,
a garden bench, and a flower a day for your room.

## Steps

1. Rules: `game/src/engine/hotels.js` (`bookRoom` with nights, `stayOver`, `checkOut`, `bill`,
   `cardWorks`, `payBack`, `payCardOrPurse`, `FRIDGE`, `fridgeFor`, `ROOM_SERVICE`,
   `POSH_TABLE_BONUS`, `TV_CALM_PER_SECOND`, `CHANNELS`).
2. Art: `game/src/art/hotel.js` (`ROOM_LAYOUT` with sofa, table and garden; `seatedPerson`,
   `drawPlate`, `drawWaiter`; TV channels, vase, garden bench and flower bed);
   `game/src/ui/travel.js` (`drawListMenu`, `drawCardTap`).
3. Scene: `game/src/engine/scenes/hotel.js` (desk nights, check-out tap, kitchen, sitting, room
   service, flowers, mornings); `game/src/engine/game.js` settles a stay that ended elsewhere.
4. Phone: `game/src/engine/scenes/home.js` (`stayAway` nights, `loyds`), `game/src/ui/home.js`
   (Loyds screen, six apps).
5. Saves: `game/src/engine/save.js` (the whole stay and what you owe).

## Done when

Book two nights in a suite on the phone, eat from the fridge at the posh table, ring room
service, watch TV, sit on the bench, pick a flower, sleep twice, check out with a card tap, and
pay back in Loyds, all played in a test tab; tests pass.
