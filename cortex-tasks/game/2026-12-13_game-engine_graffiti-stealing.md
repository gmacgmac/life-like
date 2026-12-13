---
task_name: Graffiti And Stealing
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

# Task: Graffiti And Stealing

## Problem Statement

The designer decided (D103) that anyone can do bad things that lose reputation: graffiti on
walls (-5) and stealing from shops (-15). Rae's own habit (keeping letters) is already in.

## Steps

1. Rules, pure, in `game/src/engine/reputation.js`:
   - `canSprayAt(street, tags, x)`: only on a shop wall, clear of its door and of other tags.
   - `spray(tags, x, name, random)`: a new tag with the character's name in a spray colour.
   - `steal({ stock, reputation, bag }, random)`: one in three times staff catch you and take
     it all back; otherwise it all becomes your stock at no cost. Reputation drops either way.
   - `loseReputation(reputation, n)`: never below -100.
2. Street: G sprays a tag on the wall you are standing at (`game/src/engine/scenes/street.js`),
   drawn on the shopfront (`game/src/art/street.js` `drawStreet`). Tags are saved
   (`game/src/engine/save.js`) and cleaned off each new day.
3. Shop: at the door with a full trolley, S sneaks out without paying
   (`game/src/engine/scenes/shop.js`), with the prompt saying so.
4. Tests for each rule, and for tags being saved.

## Done when

You can spray your name on a wall and steal from a shop, both cost reputation, stealing can
be caught; all tests pass; seen in a test tab.
