---
task_name: Day and Night, Tiredness and Bedtime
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

# Task: Day and Night, Tiredness and Bedtime

## Problem Statement

You can sleep whenever you like and it is always daylight. The designer wants night to go dark
and make you go to bed, with tiredness as a second bar beside the tummy, and no sleeping in the
day. Suggestions were approved ("Yes, build it").

## Design (approved suggestions; numbers are defaults)

- A clock: each day starts at 8:00 am and runs to 10:00 pm in about 10 minutes of play.
- The sky darkens from 5:30 pm; from 9:00 pm it is night: dark, lamps lit.
- A tiredness bar beside the tummy. It drains through the day. Tired (below 30): you walk
  slower. Empty: too sleepy to work or shop.
- Night: shops, the office and the post office are closed, and nobody is on the street. A
  warning at 9:00 pm, and again at 11:00 pm.
- Bed only from 7:00 pm, or any time you are tired. Sleeping starts the next day at 8:00 am,
  rested.
- Still up at midnight: you fall asleep where you are and wake at home, still a bit tired.
- The time and the tiredness are saved.

## Steps

1. Rules, pure (`game/src/engine/daytime.js`), pinned by tests.
2. The clock and tiredness run in the frame loop; walking speed; midnight
   (`game/src/engine/game.js`). Bedtime and falling asleep (`game/src/engine/scenes/home.js`).
   Closed at night, nobody about (`game/src/engine/scenes/street.js`).
3. Drawing: darkness and lamp light (`game/src/art/night.js`), the clock and the tiredness bar
   (`game/src/ui/home.js` `tummy`).
4. Saved (`game/src/engine/save.js`).

## Done when

The day passes and goes dark, the tiredness bar drains, night closes the street, bed works only
in the evening or when tired, midnight puts you to bed; tests pass; seen in a test tab.
