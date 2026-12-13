---
task_name: Post Office Job, Part 3 - The Red Van
created: 2026-12-13
completed: 2026-12-13
status: completed
categories: [game-engine, game-art, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Post Office Job, Part 3 - The Red Van

## Problem Statement

The last part of the post office job (D100): a little red post van you drive to deliver to
houses.

## Design (defaults, to check with the designer)

- At the post office door a worker chooses V for a van round, beside the counter (Enter),
  sorting (S) and posting their own letters (P).
- A round is one street of twelve little houses, numbered 1 to 12, each a different colour
  with its number on the door. You have six deliveries, one at a time, shown on a clipboard.
- Left and right drive the van along the street. Stop outside the right house and press Space
  to deliver. The wrong house is a mistake, the same as at the till.
- Lunch after three deliveries (the same cafeteria), home after six. The same pay, at a
  driving pace (fast is about 12 seconds a delivery).

## Steps

1. Round rules, pure (`game/src/engine/van.js`): `makeRound`, `houseAt`, `deliver`, `drive`;
   the van pace in `SHIFTS` (`game/src/engine/office.js`).
2. The van shift (`game/src/engine/scenes/work.js` `startShift`, `updateVan`) and the door
   choice (`game/src/engine/scenes/street.js`).
3. Drawing: the road, the houses and the van (`game/src/ui/van.js` `drawVanRound`).
4. Tests.

## Done when

A post office worker can drive a round, deliver six parcels with lunch in the middle, and be
paid; all tests pass; seen in a test tab.
