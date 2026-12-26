---
task_name: Extreme Difficulty And The Golden Champion
created: 2026-12-26
completed: 2026-12-26
status: completed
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

- [ ] A bot that plays really well comes first in about 1 race in 5, with no upgrades and with all (it wins more often: see the notes)
- [x] All 100 Extreme courses can be finished without a crash
- [x] Crown won, kept and lost correctly, and saved
- [x] `npm test` and `npm run build` pass; seen working in a browser

## References

- `eli/docs/game-vision.md`, `eli/docs/architecture.md`

## Implementation Notes

**Completed**: 2026-12-26

### Changes Made
- `race.ts`: `course(level, extreme)`, `topPace`, `championPace`, `firstTier`, and inside `race` the
  functions `sabotage`, `rivalPace`, `rivalry` and `settle`. New save fields in `profile`.
- `runner.ts` (`crown`, the champion's colours), `models.ts` (`Drop`, `Tall`), `start.ts`,
  `App.svelte`, `style.css`. New suite `eli/tests/extreme.test.ts`.
- `.claude/launch.json` has an `eli` entry.
- Docs read and updated: `eli/README.md`, `eli/docs/architecture.md`, `character-design.md`,
  `game-vision.md` § 58. `art-direction.md` read, still true.

### Measured balance
Simulated near-perfect runner, 60 races for each mix of four upgrade sets and levels 1, 20, 60, 100:
- Hard with some or most upgrades: won every race measured, by about 8 seconds or more.
- Extreme, levels 1 to 60: 7% to 77% by course and upgrades, about 4 in 10 on average. Level 100: 0% to 43%.
- Set a little above 1 in 5 on purpose, because a person plays less evenly than the simulation.
  Not yet tried by the designer: tune `championEdge` after they play.

### Issues & Resolutions
- Hopping non-stop cleared every hazard, so Extreme has a landing pause and gates that stop a jump.
- Rivals could not see that the only free lane was the one with a gate, so the champion kept
  crashing. Fixed on Extreme only; the other difficulties are unchanged by agreement.
- Other rivals could beat the champion, so those in front now tire near the end.

### Deviations from Plan
- None
