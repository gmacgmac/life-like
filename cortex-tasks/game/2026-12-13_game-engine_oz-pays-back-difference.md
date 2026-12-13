---
task_name: Oz Pays Back the Difference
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

# Task: Oz Pays Back the Difference

## Problem Statement

Oz's goal is "Pay the difference back", but nothing records what his swapped labels saved him.
The designer asked for Oz paying back, the same way Baz pays back his tab (D107).

## Design (defaults, to check with the designer)

- What Oz owes is kept on the same record as Baz's tab: what is owed, and the reputation paying
  it all back wins. It is saved.
- Oz starts owing £30 from his story (two years of cheap weekly shops), worth 30 reputation.
- A swapped label adds the 10 reputation it cost. Buying something with a swapped label adds
  the difference between its real price and what he paid.
- At any shop till with an empty trolley, B pays back as much as he can afford (Baz only at
  the corner shop). Reputation comes back in proportion.
- The characters' starting debt is one field, `owes`, for both.

## Steps

1. `owes` for Baz and Oz (`game/data/characters.js`); where each can pay
   (`game/src/engine/habits.js` `payBackHere`), and what a receipt owes (`differenceOwed`).
2. Shop: mark swapped items with their real price, add the difference at the till, pay back at
   any till (`game/src/engine/scenes/shop.js`).
3. Tests.

## Done when

Oz starts owing £30, buying swapped-label things adds the difference, B at any till pays it back
for reputation, and it is saved; tests pass; seen in a test tab.
