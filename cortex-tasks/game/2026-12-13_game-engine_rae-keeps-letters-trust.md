---
task_name: Rae Keeps Letters, And Trust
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

# Task: Rae Keeps Letters, And Trust

## Problem Statement

Reputation only ever goes up, so nothing tempts a character back to what gave them a bad name.
The designer decided (2026-12-13) that characters can do bad things that lose reputation, each
character with their own habit from their story, and that people stop trusting you when your
reputation is very low. This task is Rae's habit and the trust rule. Graffiti and stealing come
after.

## Steps

1. Rae has a habit (`game/data/characters.js` `CHARACTERS`, `habit: 'keepLetters'`).
2. Keeping a letter, pure (`game/src/engine/post.js` `keepLetter`, `LETTER_INSIDES`): the letter
   is gone, what is inside is yours (a little money, or nothing), and reputation drops by
   `REPUTATION_FOR_KEEPING`, never below -100.
3. Trust, pure (`game/src/engine/post.js` `trustsYou`): below `TRUST_BELOW` (-75, under every
   character's starting reputation) nobody gives you a letter.
4. At the post office, Rae can press K on the letter list to keep the chosen one; a screen shows
   what was inside (`game/src/engine/scenes/post.js`, `game/src/ui/post.js`).
5. On the street, someone with a letter refuses if they do not trust you, and says so
   (`game/src/engine/scenes/street.js` `takeLetter`, `speechFor`).
6. Tests for keeping and for trust.

## Done when

Rae can keep a letter and loses reputation for it; at very low reputation nobody hands over a
letter; all tests pass; seen in the browser.
