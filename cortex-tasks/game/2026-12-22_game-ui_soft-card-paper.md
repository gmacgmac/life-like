---
category: game-ui
type: task
status: done
created: 2026-12-22
keywords: [restyle, card, hud, paper, prompts, D144]
---

# The top left card and the words at the bottom (D144)

## Goal

Nothing rough or edgy: a card that fades from light pink to minty green, and words on something
rounded and see-through, a little like paper. The second of five steps; the rest are tracker row N3.

## What was built

- `game/src/ui/card.js`: one card for money, stock, reputation, letters and the day, in place of
  two or three boxes; its pictures; and `paper`, the slip every bottom message uses.
- The help panel, the question mark and the "You're outside!" banner match.

## Notes

Choices made in building, to tell the designer:

- Keys to press are drawn as little keys.
- At home the words moved down, so they no longer cover your feet.

Found by looking and fixed: the lunch menu covered the card (the card is on the right there now),
and the help panel's words ran over its edge.

Found and left, in tracker N3: the mobile home in Italy covers the edge of the gelato cart.

Looked at in a new tab with no console errors: the shop, the street by day and night, home, the
park, Italy, the post van, lunch and the job office. All 297 tests pass.
