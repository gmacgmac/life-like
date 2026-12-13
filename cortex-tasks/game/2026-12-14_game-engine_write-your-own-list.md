---
task_name: Write Your Own Shopping List
created: 2026-12-14
completed: 2026-12-14
status: completed
categories: [game-engine, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Write Your Own Shopping List

## Problem Statement

Every shop hands you a random list. The designer wants to plan at home: write your own list at
the caravan and take it shopping, for every shop.

## Agreed with the designer

- A desk in the caravan. Choose a shop, then pick from pictures of what it sells.
- Aisle buttons to narrow it, and typing to narrow it further ("hair", then "black").
- Up to 8 things on a list.
- You carry up to 2 lists in your hands, List A and List B.
- At a shop door you choose List A, List B, or no list (the random one, as now).
- The receipt checks you got what was on your list.

## Design (defaults, to check with the designer)

- At the desk you first choose List A or B; writing on one that is for another shop starts it
  afresh; the same shop carries on where you left off. X clears the list.
- Enter ticks or unticks a thing. Up from the top row of pictures reaches the aisle buttons,
  where left and right change aisle.
- A list goes into the shop with you and is used up there; the other stays in your hand.
- A list for a shop that sells none of it, or an empty one, is refused at the door.
- A list used in a shop that does not sell some of its things: those are dropped from this trip,
  and you are told how many.
- At your own workplace, "shop" offers the same choice.
- Your lists are saved.

## Steps

1. List rules: `game/src/engine/lists.js` (`MAX_ITEMS`, `pickable`, `toggleItem`,
   `listForShop`), tests in `game/tests/lists.test.mjs`.
2. The desk spot (`game/src/engine/home.js` `HOME_SPOTS`) and its screen
   (`game/src/ui/desk.js`), driven from `game/src/engine/scenes/home.js` `updateHome`.
3. Choosing a list at a shop door (`game/src/engine/scenes/street.js`), starting the shop with
   it (`game/src/engine/scenes/shop.js` `startRun`), used up after paying.
4. Save the lists and the own list of a trip in progress (`game/src/engine/save.js`).

## Done when

A list written at the desk can be taken to its shop and checked by the receipt; two lists can be
carried; no list still gives the random one; tests pass; played in a test tab.
