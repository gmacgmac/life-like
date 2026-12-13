---
task_name: Lunch Bell And Staff Cafeteria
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

# Task: Lunch Bell And Staff Cafeteria

## Problem Statement

At work the lunch bell is only words on a panel ("Ding! Lunch time!"), and lunch itself is a
line of text. The designer asked (2026-12-13) for a real bell, and for a cafeteria you go to
at lunch, get some food, have a 15-minute break, then go straight back to work.

Agreed defaults: lunch is free (the boss pays), and you can skip it, but then your tummy does
not fill.

## Steps

1. A bell sound made with the oscillator (`game/src/engine/audio.js` `bellRing`), rung for the
   lunch and home bells, and a gold bell drawn swinging on the bell panel
   (`game/src/ui/office.js` `bellPanel`).
2. The lunch menu (`game/data/jobs.js` `LUNCH_MENU`), each food filling the tummy by its own
   amount.
3. Lunch rules, pure (`game/src/engine/office.js`): the break is 15 game minutes over
   `LUNCH_SECONDS` real seconds (`lunchMinutesLeft`); eating fills the tummy, never past full
   (`eatLunch`).
4. After the lunch bell, the shift goes to the cafeteria (`game/src/engine/scenes/work.js`
   `updateWork`): choose food or "back to work"; when the clock runs out you are back at the
   till. Break time does not count towards the shift's speed for pay.
5. Draw the cafeteria: serving counter, the foods, tables, a wall clock counting down, the
   tummy bar (`game/src/ui/office.js` `drawLunch`).
6. Co-workers eating at the tables, chatting once you have eaten (asked for mid-build;
   `game/src/ui/office.js` `DINERS`, `CHATTER`).
7. Tests for the clock and for eating.

## Done when

At lunch the bell rings and swings, you eat in the cafeteria, and the shift carries on after
the clock runs out; all tests pass; seen in the browser.
