---
task_name: Sporty Runners And Smooth Turning
created: 2026-12-26
completed:
status: in-progress
categories: [eli-characters, eli-engine, eli-gameplay, eli-ui]
type: implementation
model: strong
persona: Lead character artist and animator on a sports game — a runner must read as an athlete from behind, at speed, in one glance.
skills: [cortex-docs]
tracker:
---

# Task: Sporty Runners And Smooth Turning

## Problem Statement

The designer wants turning left and right to be smoother and the runners to look better. Agreed one
question at a time on 2026-12-26: smoother bodies, better faces, cooler outfits and better running,
in a "sporty and cool" look: taller and slimmer, like real athletes.

## Steps

1. Turning: ease the drawn runner and camera between lanes. The race's own lane timing stays as it
   is, so the balance of Extreme does not move.
2. Blaze first: new body, face with feelings, kit, hair and running. The designer looks at Blaze.
3. After their yes: the other seven runners and the golden champion, each with their own style.
   Animals stay animals, robots stay robots, and the crown fits everyone.

## Constraints

- **DO NOT** change when a lane change counts in `eli/src/gameplay/race.ts`.
- **STOP** after Blaze until the designer has said what to change.

## Success Criteria

- [ ] No sudden start, stop or snap of the lean when changing lanes, in one and two player
- [ ] Blaze approved by the designer
- [ ] The other runners and the champion redone, and approved
- [ ] `npm test` and `npm run build` pass; seen working in a browser

## Implementation Notes

_To be completed after execution._
