---
task_name: The Bedtime Animation
created: 2026-12-14
completed: 2026-12-14
status: completed
categories: [game-art, game-engine]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: The Bedtime Animation

## Problem Statement

Going to bed jumps straight to "Good morning!". The designer wants to see it: your character
gets into bed, under the covers, head on the pillow, closes their eyes; the room goes dark for
the night, then lighter as morning comes.

## Design (defaults, to check with the designer)

- About seven seconds: by the bed, lie down, covers pulled up, eyes close, the room darkens and
  stays dark a moment with "Z z z", then a warm dawn and full light, then "Good morning!".
- Enter skips to the morning.
- The clock and tummy stand still while you sleep, so a bedtime near midnight is still a proper
  night in bed, not falling asleep where you are.
- Falling asleep outside at midnight stays instant.

## Steps

1. Timing rules: `bedtimeAt` and `BEDTIME` in `game/src/engine/home.js`, tests in
   `game/tests/home.test.mjs`.
2. Closed eyes on the rig (`game/src/art/parts.js` `FACE`, `game/src/art/character.js`
   `characterLayers`, `drawCharacter`).
3. Lying in bed, covers, dark and dawn (`game/src/ui/home.js`).
4. The bed starts it and Enter skips (`game/src/engine/scenes/home.js`); time stands still
   (`game/src/engine/game.js` `passTime`).

## Done when

Going to bed shows the character lying down under the covers, eyes closing, dark, then dawn,
then "Good morning!"; Enter skips; tests pass; seen in a test tab.
