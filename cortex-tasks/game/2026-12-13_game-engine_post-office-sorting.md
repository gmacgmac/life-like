---
task_name: Post Office Job, Part 2 - Sorting Letters
created: 2026-12-13
completed: 2026-12-13
status: completed
categories: [game-engine, game-content, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Post Office Job, Part 2 - Sorting Letters

## Problem Statement

The post office job has three parts (D100); the counter is built. This is the second: sorting
letters into the right places, with a paper saying where each letter goes.

## Design (defaults, to check with the designer)

- At the post office door a worker chooses: Enter for the counter, S for sorting, P to post
  their own letters.
- A sorting shift is 10 letters. Each one is read and dropped into one of four sacks with keys
  1-4: Round here (no town), Yorkshire (Leeds, York, Hull, Ripon), Rest of England (Bath,
  Derby, Ely, Wells), Abroad (any country). A guide paper on the wall says which is which.
- A wrong sack is a mistake, the same as at the till: the boss tells you off and ten in the
  job loses it. You try the same letter again.
- The lunch bell rings after 5 letters (the same cafeteria), and home time after 10.
- Pay is the same £30 / £20 / £10, judged at a sorting pace (fast is about 6 seconds a letter).
  Going home early pays half.

## Steps

1. Sacks and sorting letters, pure (`game/src/engine/post.js` `SORT_SACKS`, `sackFor`,
   `makeSortLetter`).
2. Pace and bells for any kind of shift (`game/src/engine/office.js` `shiftPay`, `bellAfter`,
   `earlyPay`, `SHIFTS`).
3. The confirm box takes more than one extra key (`game/src/engine/game.js` `updateConfirm`).
4. The sorting shift (`game/src/engine/scenes/work.js` `startShift`, `updateSort`) and its
   screen (`game/src/ui/sorting.js` `drawSorting`).
5. Tests.

## Done when

A post office worker can work a sorting shift, sort ten letters with lunch in the middle, and
be paid; all tests pass; seen in a test tab.
