---
task_name: Ten City Areas
created: 2026-12-26
completed:
status: in-progress
categories: [eli-world, eli-engine, eli-gameplay, eli-ui]
type: implementation
model: strong
persona: Lead environment artist on an arcade racer — each place must be named by a stranger from one glance, and the road must stay readable at a sprint.
skills: [cortex-docs]
tracker:
---

# Task: Ten City Areas

## Problem Statement

The ten areas (`districts` in `eli/src/gameplay/race.ts`) are only names: they share one set of
buildings with a small tint. The designer wants ten that "all look different from every single
one", each a City Series with its own surprise. Some surprises are only to look at, some make the
race trickier. The tenth is their own idea, Coin Heaven: "a golden path with literally just coins.
No obstacles and only you running." It has no goal: "just enjoy it".

| | Area | Look | Surprise |
|---|---|---|---|
| 01 | Central | sunny skyscrapers | confetti parade |
| 02 | Midtown | night, neon signs | lights flicker out (trickier) |
| 03 | Harbour | sea, boats, cranes | fog hides what is ahead (trickier) |
| 04 | West End | theatres, glowing signs | fireworks |
| 05 | Market | stalls, stripy covers, flags | fruit rolls across the road (trickier) |
| 06 | Uptown | white houses, gold gates | snow |
| 07 | Parkside | big trees, flowers, lake | hot-air balloons |
| 08 | East Side | brick, painted walls | rain, puddles that slow you, thunder (trickier) |
| 09 | Station | railway arches, tracks | a train zooms past |
| 10 | Coin Heaven | golden path in the clouds | only coins |

## Steps

1. Let each area bring its own blocks, road, sky and surprise. Harbour and Coin Heaven first.
2. The title screen visits a different area each time and shows its number; race setup shows the
   area of the chosen level. A test game with every level open, away from the designer's own save.
3. **STOP**: the designer tries both and says what to change.
4. The other eight areas.

## Constraints

- Coin Heaven has no hazards, rivals or champion, on any difficulty. The crown cannot change hands.
- Extreme stays as hard as it is: play-test every trickier surprise on it.
- Hazards and cues must stay readable in every area.

## Success Criteria

- [x] Harbour and Coin Heaven approved by the designer
- [ ] All ten areas look different, each with its surprise, and approved
- [ ] `npm test` and `npm run build` pass; seen working with one and two players

## Implementation Notes

### Run 1: Harbour, Coin Heaven and the title tour (2026-12-26)
- `eli/src/world/areas.ts` (`areas`, `tour`), `harbour.ts` (`harbour`, `seaFog`), `heaven.ts` (`heaven`);
  `visit` and `weather` in `start.ts`; `arch` in `models.ts`. Areas not built yet are marked `shared`.
- Coin Heaven: `inHeaven` and `coinTrail` in `race.ts`. A race there has only the players in
  `runners`, so nothing may assume 24. A coin may sit between two lanes and be caught from either.
- Fog is only drawn; cues and the race are untouched, so the balance of Extreme does not move.
- Tests: `eli/tests/areas.test.ts`; three older tests now stop at level 90. Seen in a browser: one and
  two players, Harbour on Extreme, about 120 frames a second.
- Trap: a screenshot of the title screen can look empty for a few seconds; the canvas itself is not.
- **Next**: the designer's changes to these two, then the other eight.

### Run 2: the other eight areas (2026-12-26)
- The designer asked for the eight after trying the first two, with no changes to them.
- One file for each area in `eli/src/world/`; `surprises.ts` (`turns`, `Show`), `hazards.ts` (`rollingFruit`,
  `puddle`, `splash`), `letters` in `models.ts` for signs. `shared` and `tour` are gone.
- `race.ts`: `extras` places fruit and puddles, `fruitAt` moves the fruit. They apply to every runner.
- Balance: 120 simulated Extreme races for each setting, with and without them. Wins moved by 5 points or
  less in all but one: a careful runner with level 5 gear in the Market went from 86% to 98%.
- Tests: five more in `eli/tests/areas.test.ts`.
- **Next**: the designer tries all ten and says what to change.
