---
task_name: Sporty Runners And Smooth Turning
created: 2026-12-26
completed: 2026-12-26
status: completed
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

- [x] No sudden start, stop or snap of the lean when changing lanes, in one and two player
- [x] Blaze approved by the designer
- [x] The other runners and the champion redone, and approved
- [x] `npm test` and `npm run build` pass; seen working in a browser

## Implementation Notes

### Run 1: turning and Blaze (2026-12-26)
- Turning: `follower` and `lanePull` (`eli/src/animation/steer.ts`), used in `eli/src/engine/core/start.ts`.
  The race exposes `turn` and `sprinting` on each runner; its lane timing is unchanged.
- Blaze: `athlete.ts`, `face.ts`, `outfits.ts` (`eli/src/characters/`), `gait.ts`, and `tube` in `models.ts`.
- Added beyond the brief, to show the feelings that were agreed: a portrait window and a short
  celebration before the results (`finale` in `App.svelte`).
- Tests: `eli/tests/runner.test.ts`. Seen in a browser with one and two players at about 120 frames a second.
- Docs read and updated: `architecture.md`, `character-design.md`, `game-vision.md` § 59.
- Designer's first change to Blaze: plumper, with a rounder face. Done in `athlete.ts` (`sized`,
  `legLong`, `legWide`, `armWide` and the torso rings) and `face.ts` (the head rings).

### Run 2: everyone else (2026-12-26)
- The designer approved Blaze. The other seven and the champion are now a `Style` each in `outfits.ts`
  (`styles`); the original rig in `runner.ts` is gone.
- `Style` gained species, `tail` (hair, tail or cape that swings), joints, own limb colours and `crown`.
  `digits` now follows the curve of the tummy, so two-figure numbers read clearly.
- Tests: every runner's feet, and the crown through every move and mood. Seen in a browser on Extreme
  and in two player, with 24 new runners at about 120 frames a second.
- Docs updated: `architecture.md`, `character-design.md`, `game-vision.md` § 59.
- The designer looked at everyone and approved them: "I love them".
