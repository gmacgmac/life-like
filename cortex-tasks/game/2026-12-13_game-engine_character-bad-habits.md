---
task_name: Every Character's Own Bad Habit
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

# Task: Every Character's Own Bad Habit

## Problem Statement

D103 gave Rae her habit (keeping letters). The designer approved one habit from each other
character's story. Each loses reputation; the risky ones can get you caught, which loses more.

## Design (approved list; keys and numbers are defaults)

One key, **B**, does your bad habit wherever it applies, and the prompt says so.

| Who | Where | What happens |
|---|---|---|
| Dom | Street, next to someone who wants something | Sells them a fake of it at its normal price |
| Nella | Phone taxi | Rides without paying the fare |
| Baz | Corner shop till, trolley up to £10 | Puts it on his tab: walks out with it unpaid |
| Yemi | Home bell after a till or counter shift | Takes £10 from the till; caught one time in three (a mistake, no money) |
| Kit | At a shop door on the street | Tags the shop front, not just a wall |
| Marla | Street, next to anyone | Sells "magic vitamins" (sugar) for £4, once each |
| Tev | Home bell after a van round | Drops a secret box, no questions, for £15 |
| Prim | At an offer shelf in a shop | Grabs every one left |
| Oz | At a shelf in a shop | Swaps the label, so it costs a fifth; caught one time in three |

Each costs 10 reputation; caught costs 5 more.

## Steps

1. Rules, pure (`game/src/engine/habits.js`), and each character's `habit`
   (`game/data/characters.js`).
2. Shop (Oz, Prim, Baz), street (Dom, Marla, Kit), work bell (Yemi, Tev), phone (Nella).
3. Shop-front tags drawn and saved (`game/src/art/street.js`, `game/src/engine/save.js`).
4. Tests; see each in a test tab.

## Done when

Every character but Rae has one habit, each reachable with B where it applies; tests pass;
each seen in a test tab.
