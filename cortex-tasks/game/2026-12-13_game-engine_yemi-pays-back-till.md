---
task_name: Yemi Pays Back the Till Money
created: 2026-12-13
completed: 2026-12-13
status: completed
categories: [game-engine, game-content]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Yemi Pays Back the Till Money

## Problem Statement

Yemi's habit (D106) slips £10 from the till at home time, but nothing records it, and her story
(she "borrowed" the chemist's till float) has nothing to put right. The designer asked for Yemi
paying back, the same way as Baz (D107) and Oz (D108).

## Design (defaults, to check with the designer)

- What Yemi owes is on the same saved record as Baz's tab and Oz's difference.
- She starts owing £30 from her story, worth 30 reputation.
- Each £10 she slips out without being caught adds £10 owed and the 10 reputation it cost.
  Caught, she got no money, so nothing is added.
- At any shop till with an empty trolley, B pays back what she can afford, reputation in
  proportion. All paid: "Every penny of the till money is paid back!"
- The words for each debt (its name, and what clearing it says) live in one table.

## Steps

1. `owes` for Yemi (`game/data/characters.js`); a `DEBTS` table of words
   (`game/src/engine/habits.js`), used by the shop's prompt and messages
   (`game/src/engine/scenes/shop.js`).
2. Add to the debt when the till money is taken (`game/src/engine/scenes/work.js` `shiftHabit`).
3. Tests.

## Done when

Yemi starts owing £30, taking till money adds to it, B at any till pays it back for reputation;
tests pass; seen in a test tab.
