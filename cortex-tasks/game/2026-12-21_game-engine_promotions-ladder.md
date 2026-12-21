---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [promotions, supervisor, manager, boss, stacking shelves, D138]
---

# Promotions, part 1: the ladder and stacking shelves (D138)

## Goal

Good shifts at your job at home move you up from Staff to Supervisor, Manager and Boss. Each
step pays more, looks smarter and unlocks new work. Lazy shifts can drop you back down.

## What was built

- Rules: `game/src/engine/promotion.js` (new).
  - `RANKS`, `payFor`, `toNext`, `afterShift`, `canDo`.
  - The stacking rules: `makeShelves`, `makeStackItem`, `rightShelf`.
- `SHIFTS.stack` in `game/src/engine/office.js`.
- The work scene:
  - pay by step;
  - the home-time bell says when you go up or down a step;
  - the stacking shift.
- The street: your work door offers A (stack shelves) from Supervisor up.
- `game.js`: `uniformLook` adds your step's look; a saved step is checked on resume.
- Art:
  - `RANK_STAR` and `RANK_COLOUR` in `game/src/art/parts.js`, drawn by `character.js`;
  - the Boss look is a black jacket with a tie.
- Drawing:
  - `game/src/ui/stacking.js` (new);
  - the boss and bodyguard step aside when you are Boss (till, sorting, bakery, stacking);
  - your step shows in the till header;
  - the Wallet app shows your job, step and the shifts still to go.
- Saving: your step, the good shifts at it, and the lazy run.

## Notes

Choices I made in building, to tell the designer:

- **A good shift is any shift that is not lazy.** Going home early does not count.
- **A lazy shift does not undo good ones.** It only adds to the lazy run.
- **The promotion counts from the next shift.** The shift that earns it is paid at the old step.
- **Jobs abroad have no promotions.**
- **When you are Boss, a telling-off is shown over your own head.**
- **The stack key is A**, because S, T, K, V and P are already used at work doors.

Bugs found in play-testing and fixed:

- **The trolley item said "undefined".** Shop things are named from their family.
- **The score box covered the boss.** It now sits along the floor.
- **The star was tiny and under the arm.** It is now bigger and on the other side of the chest.
- **The silver star was hard to see.** It is now darker.

Play-tested in a new tab with no console errors:

- the 5th good shift promotes you to Supervisor, shown on the bell;
- A appears at the door and stacking works, with a wrong shelf a mistake and things showing on
  their shelves;
- the stars and suit are drawn for each step;
- as Boss the boss is gone, and a fourth lazy shift drops you to Manager on £40;
- the phone line shows your step.

Tests: `game/tests/promotion.test.mjs` (6, new) and `game/tests/save.test.mjs`. All 270 pass.
