---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [jobs abroad, café de Paris, greetings, euros, tips, D136]
---

# Jobs abroad, part 1: the Café de Paris (D136)

## Goal

You can get a job at the café in Paris through a short interview there. Then you work shifts
where customers say hello in their language, you serve from a small menu, and you count the
change in euros. You are paid more than at home, plus tips.

## What was built

- Data: `game/data/jobs.js`.
  - `ABROAD_JOBS`: the café is open, with a menu of six. The churros stall and the gelato cart
    are listed, not open yet.
  - `LANGUAGE_QUESTIONS`.
- Rules: `game/src/engine/workabroad.js` (new).
  - Greetings and tips.
  - The interview's money question and language question.
  - The `ABROAD_PAY` table.
- `game/src/engine/office.js`:
  - `shiftPay` and `earlyPay` take a pay table;
  - `shuffled` is exported for reuse.
- The work scene (`game/src/engine/scenes/work.js`):
  - interviews and shifts can be for a job abroad, kept in `g.abroadJobs` beside `g.job`;
  - the shift has a hello step;
  - pay goes to the E-purse;
  - you go back to the place you came from.
- The café spot (`game/src/engine/scenes/places.js` `workHere`): buy, ask for a job (J), or
  work a shift (W).
- Drawing (`game/src/ui/office.js`):
  - the hello bubble and the three words;
  - "Here we say …" when you pick the wrong word;
  - "Merci! Here's a €1.00 tip";
  - euros on the till;
  - tips on the bell panel.
- Saving: your jobs abroad are kept, and a shift abroad is saved outside the café.
- Help entries.

## Notes

Choices made in building, to tell the designer:

- **The interview needs both answers right.** At home, one silly answer is forgiven, but with
  only two questions that would let anyone pass.
- **One customer in four is an English tourist who says "Hello".**
- **The polite-saying step from home is left out abroad**, so a shift has the hello instead.
  This means mistakes abroad are only wrong change.
- **Going home early keeps your tips.**
- **The tip is €1, not £1**, because pay abroad is in euros.
- **Bad habits do not happen on a shift abroad.** Yemi's till money is in pounds.
- **The interview uses the job office room.** A café room of its own could come later (tracker N1).

Play-tested in a new tab with no console errors:

- the café's choice box;
- the interview (€2.50 change from €5, and "Bonjour" means Hello);
- being hired;
- a wrong hello taught with no tip and no mistake;
- a full shift: lunch, a tourist's "Hello", and €40 + €4 tips into the E-purse;
- going back outside the café;
- a save mid-shift lands in France.

Tests: `game/tests/workabroad.test.mjs` (6, new) and `game/tests/save.test.mjs`. All 264 pass.
