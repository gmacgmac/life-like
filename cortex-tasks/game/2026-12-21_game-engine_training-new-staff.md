---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [promotions, boss, training, helper, D140]
---

# Promotions, part 3: training new staff (D140)

## Goal

Give the Boss their own work: train a new worker by spotting their mistakes and teaching the
right way. A trained worker becomes a helper who can work a shift for you.

## What was built

- Rules: `game/src/engine/training.js` (new): `planMistakes`, `makeStep`, `afterTraining`,
  `helperPay`, `helperFree`, `traineeOf`.
- `SHIFTS.train` in `game/src/engine/office.js`.
- The work scene (`scenes/work.js`): the training shift (`newTrainCustomer`, `trainStep`,
  `nextTrainStep`, `updateTrain`), the trained news and bonus at home time, and
  `helperShift`.
- The street: N (train) and R (helper) at the work door.
- Drawing: `game/src/ui/training.js` (new); the home-time bell tells training news.
- Saving: training shifts, which worker, helpers and the helper's day.
- The Wallet app shows training and helpers for a Boss; the line shrinks to fit.
- The confirm box grows to fit its keys.
- Help: N, R, Space and 1 2 3 for training.

## Notes

Choices made in building, to tell the designer:

- **The helper key is R (rest), not H.** H already pins the help everywhere.
- **The door words are shorter** (A stack, D deliveries, N train, R helper) so they all fit.
- **Each step gives you 3 seconds** to stop the new worker.
- **Stopping them when they were right** moves on, and counts as your mistake.
- **Every finished training shift counts**, lazy or not. Going home early does not.
- **The new workers are the town's other people** in turn, never you.
- **A helper's shift takes no game time.** It pays half a good shift at your step (£25 as
  Boss), once a day.
- **Helpers stay if you drop a step.** Training needs you to be Boss.

Bugs found in play-testing and fixed:

- **"All scanned" showed the things still before the till.** Scanned things now go past the
  till, and a forgotten one stays behind.
- **Your telling-off bubble was cut off** at the right edge.
- **H for the helper also pinned the help.** It is R now.
- **The help lines and the post office door keys ran past their boxes.**
- **The phone's job line was too long.**

Play-tested in a new tab:

- N starts training with Dom at Waitrose;
- a false stop, a missed mistake and the tip choices all work;
- the third shift trains Dom: £50 pay plus the £50 bonus, and a helper;
- R pays £25 once a day, and Nella is the next new worker;
- the post office door fits all its keys, and the phone line fits.

The one console error came from the test script putting the game on a street that had not
been built, not from the game.

Tests: `game/tests/training.test.mjs` (5, new) and `game/tests/save.test.mjs`. All 278 pass.
