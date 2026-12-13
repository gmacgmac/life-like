---
task_name: Marla Pays Back the Vitamin Money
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

# Task: Marla Pays Back the Vitamin Money

## Problem Statement

Marla's habit (D106) sells "magic vitamins" (really sugar) for £4, but nothing records it, and
her story (capsules sold to eleven thousand followers) has nothing to put right. The designer
asked for Marla paying back, the same way as Baz, Oz, Yemi and Nella (D107 to D111). While
checking Kit's tag, a wrong message turned up: B at a front already tagged says "Stand at a
shop door", though you are at one.

## Design (defaults, to check with the designer)

- What Marla owes is on the same saved record: "the vitamin money".
- She starts owing £30 from her story, worth 30 reputation.
- Each vitamin sale adds the £4 and the 10 reputation it cost.
- At any shop till with an empty trolley, B pays back what she can afford, reputation in
  proportion. All paid: "Everyone has their vitamin money back!"
- Kit, B at a front he already tagged: "You already tagged this front. Find one without your tag".

## Steps

1. `owes` for Marla (`game/data/characters.js`); her words in `DEBTS` (`game/src/engine/habits.js`).
2. Add the price when she sells (`game/src/engine/scenes/street.js` `streetHabit`).
3. The tag message (`streetHabit`).
4. Tests.

## Done when

Marla starts owing £30, a sale adds £4, B at any till pays it back for reputation; Kit gets the
right message at a tagged front; tests pass; both seen in a test tab.
