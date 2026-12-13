---
task_name: Nella Pays Back Her Bills
created: 2026-12-14
completed: 2026-12-14
status: completed
categories: [game-engine, game-content]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Nella Pays Back Her Bills

## Problem Statement

Nella's habit (D106) rides the taxi without paying, but nothing records it, and her story (a
salon that owed every supplier in town) has nothing to put right. The designer asked for Nella
paying back, the same way as Baz, Oz and Yemi (D107 to D109).

## Design (defaults, to check with the designer)

- What Nella owes is on the same saved record as the others: "your bills".
- She starts owing £30 from her story (the salon's suppliers), worth 30 reputation.
- Each taxi ride she skips adds the £4 fare and the 10 reputation it cost.
- At any shop till with an empty trolley, B pays back what she can afford, reputation in
  proportion. All paid: "Every bill is paid!"

## Steps

1. `owes` for Nella (`game/data/characters.js`); her words in `DEBTS`
   (`game/src/engine/habits.js`).
2. Add the fare when she skips it (`game/src/engine/scenes/home.js` `updatePhone`).
3. Tests.

## Done when

Nella starts owing £30, a skipped fare adds £4, B at any till pays it back for reputation;
tests pass; seen in a test tab.
