---
task_name: Baz Pays Back His Tab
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

# Task: Baz Pays Back His Tab

## Problem Statement

Baz's habit (D106) puts shopping on his tab, but the tab is not kept, and his goal ("Clear the
notebook") cannot be done. The designer asked for paying back the tab.

## Design (defaults, to check with the designer)

- The notebook behind the corner shop till is kept and saved: what is owed, and how much
  reputation paying all of it back wins.
- Baz starts with £30 on it from his story, worth 30 reputation when cleared.
- Each "put it on my tab" adds the shopping to what is owed and 10 to the reputation it is
  worth, so a tab paid back wins back exactly what it cost (no farming reputation).
- At the corner shop till with an empty trolley, B pays back as much as you can afford. The
  reputation comes back in proportion. Clearing it says the notebook is clear.

## Steps

1. Rules, pure (`game/src/engine/habits.js` `addToTab`, `payTab`), Baz's starting tab
   (`game/data/characters.js` `tab`), saved (`game/src/engine/save.js`, `game/src/engine/game.js`).
2. Paying back at the till, and the prompt (`game/src/engine/scenes/shop.js`).
3. Tests.

## Done when

Baz starts owing £30, putting shopping on the tab adds to it, B at the corner shop till pays it
back for reputation, it survives a reload; tests pass; seen in a test tab.
