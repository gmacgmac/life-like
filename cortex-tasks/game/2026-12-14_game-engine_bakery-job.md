---
task_name: The Bakery Job
created: 2026-12-14
completed: 2026-12-14
status: completed
categories: [game-engine, game-content, game-ui, game-art]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: The Bakery Job

## Problem Statement

The bakery says "coming soon" on the job screen. The designer chose C, both: at the bakery door
you work the till or bake (D117).

## Design (agreed)

- The job opens with 3 interview questions; staff pay half price; uniform worn only there: a
  white chef's hat and apron.
- At the door: Enter or T works the till, K bakes, S shops.
- The till is the usual shift, selling bakery things.
- Baking: ten orders, one at a time. Each ticket names a bake. Pick its two ingredients from
  four bowls with keys 1 to 4; a wrong bowl is a mistake. Then the oven heats: Space in the
  golden zone. Too early is raw, too late (or left in) is burnt: a mistake, and that order goes
  in the oven again. Lunch after five, home after ten, pay £30, £20 or £10 by speed.

## Defaults (to tell the designer)

- After raw or burnt, only the oven is done again; the bowls stay in.
- Eight bakes: jam doughnut, chocolate doughnut, croissant, sausage roll, pie, cupcake,
  birthday cake, bread rolls.

## Steps

1. Data: `game/data/jobs.js` (`JOBS` bakery entry), chef hat and apron
   (`game/src/art/parts.js` `BADGE`, `HAT`; `game/src/art/character.js` `characterLayers`).
2. Rules: `game/src/engine/bakery.js` (`BAKES`, `makeOrder`, `addBowl`, `heatAt`, `takeOut`),
   `SHIFTS.bake` in `game/src/engine/office.js`; tests `game/tests/bakery.test.mjs`.
3. The door choice (`game/src/engine/scenes/street.js`) and the shift
   (`game/src/engine/scenes/work.js` `updateBake`).
4. Drawing: `game/src/ui/bakery.js` (`drawBaking`).

## Done when

The bakery job can be got, a till and a baking shift can be worked to the end and paid, tests
pass, and it was played in a test tab.
