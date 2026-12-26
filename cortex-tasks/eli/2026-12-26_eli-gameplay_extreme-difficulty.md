---
task_name: Extreme Difficulty And The Golden Champion
created: 2026-12-26
completed:
status: in-progress
categories: [eli-gameplay, eli-characters, eli-world, eli-ui, eli-engine]
type: implementation
model: strong
persona: Senior gameplay programmer on arcade racers — a hard race must be lost to your own mistakes, never to a road with no way through.
skills: [cortex-docs]
tracker:
---

# Task: Extreme Difficulty And The Golden Champion

## Problem Statement

Hard only adds a little rival speed and runs the same course as Easy, while shop upgrades nearly
double a runner's pace, so Hard is far too easy. The designer wants a fourth difficulty, Extreme.
Agreed with the designer on 2026-12-26, one question at a time; their words are in
`eli/docs/game-vision.md` § 58.

## What was agreed

- Super fast rivals, a trickier road, three hearts as before.
- Rivals speed up when overtaken, block the way (a bump slows you) and drop things to jump over.
- One boss: a golden champion with a crown who has never lost.
- About 5 tries to come first when playing really well.
- Upgrades still give an edge, though rivals get a bit faster with them too.
- Coming first wins the crown and a huge pile of coins. The champion comes back faster to win it
  back. Lose to them and they take the crown.

## Steps

1. `eli/src/gameplay/race.ts`: Extreme course; rival pace from the player's possible pace;
   surging, blocking, dropping; the champion; crown, prize and separate best times.
2. `eli/src/characters/runner.ts`, `eli/src/world/models.ts`: the golden champion, the crown, the
   dropped banana skin. `eli/src/engine/core/start.ts`: draw them, with drops moving into place.
3. `eli/src/ui/App.svelte`: the Extreme choice, crown status, champion gap, results, old saves.
4. Tune with simulated races; keep the simulation test in `eli/tests/`.
5. Play-test on its own port, so the designer's save is untouched. Settle the docs.

## Constraints

- **DO NOT** change Easy, Medium or Hard: same courses, speeds and best times.
- **DO NOT** break existing saves: a profile from before Extreme must still load.
- Every Extreme course keeps a way through on all 100 levels.

## Success Criteria

- [ ] A bot that plays really well comes first in about 1 race in 5, with no upgrades and with all
- [ ] All 100 Extreme courses can be finished without a crash
- [ ] Crown won, kept and lost correctly, and saved
- [ ] `npm test` and `npm run build` pass; seen working in a browser

## References

- `eli/docs/game-vision.md`, `eli/docs/architecture.md`

## Implementation Notes

_To be completed after execution._
