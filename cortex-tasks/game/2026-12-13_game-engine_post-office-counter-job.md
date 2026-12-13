---
task_name: Post Office Job, Part 1 - The Counter
created: 2026-12-13
completed: 2026-12-13
status: completed
categories: [game-engine, game-content, game-art, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Post Office Job, Part 1 - The Counter

## Problem Statement

The post office is listed on the office job screen as "coming soon", so the player cannot work
there. The designer decided (2026-12-13) that the post office job has three parts, built one
at a time: serving at the counter, sorting letters, and driving a little red van to deliver to
houses. This task is the counter only.

## Steps

1. Open the post office job in `game/data/jobs.js` (`JOBS`): three interview questions, a red
   uniform with a letter badge (`game/src/art/parts.js` `BADGE.letter`). It has no shop, so it
   names a counter instead: `counter: 'post'`.
2. Add what the counter sells (`POST_COUNTER`): stamps, envelopes, postcards, parcel postage,
   drawn with new `stamp` and `envelope` shapes in `game/src/art/product.js` (`SHAPES`).
3. The shift uses the counter's items at their own prices when the job has a counter, and
   otherwise the shop as before (`game/src/engine/office.js` `workPlace`, used by
   `game/src/engine/scenes/work.js` `startShift`). The hiring message drops the staff
   discount for a counter job (`game/src/ui/office.js`).
4. At the post office door on the street, a post office worker chooses: Enter to work a
   shift, P to post letters (`game/src/engine/scenes/street.js`).
5. Tests: only jobs with a shop or a counter are open; a post office customer only buys
   counter items at counter prices.

## Out of scope

Sorting letters and the van (parts 2 and 3).

## Done when

The post office job can be applied for, the interview passed, and a counter shift worked and
paid, in the browser; all tests pass.
