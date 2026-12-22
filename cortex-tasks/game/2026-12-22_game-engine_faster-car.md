---
category: game-engine
type: task
status: done
created: 2026-12-22
keywords: [car, driving, speed, fines, steering, D147]
---

# A faster car and fairer fines (D147)

## Goal

The designer found driving too hard and very slow, with fines too easy to get.

## What was built

- `game/src/engine/driving.js`: a road of 1800 metres, up to 70 mph, limits of 40, 50 and 60; `slowDown`
  (the warning before a fine) and `lightAhead` (the next light, early); gentler steering.
- `game/src/ui/drive.js`: `warnings`, and the lane signs shown twice.
- `game/src/engine/scenes/drive.js`: a ding when the warning comes up.
- `game/src/ui/hud.js`: `drawToast` takes a height, so a message no longer covers the car.
- `game/tests/driving.test.mjs`: three new tests.

## Notes

- The plan told to the designer was half the wobble. Simulated trips (500 a setting, a driver who sees
  everything late) showed that was not the cause: the old steering moved 2.2 lanes a second, so a slow
  driver overshot and zigzagged. At one lane a second, 0.6 seconds late: wrong place 174 to 0, on the
  grass 326 to 44, compared with half the wobble alone.
- The car still wanders: with no steering it left its lane in 77 of 500 trips.
- A simulated trip with lights averages 36 seconds.

Looked at in new tabs with no console errors: a whole trip by key presses (37 seconds, no fines), the
speeding warning and its fine, green and red lights ahead, the early lane signs, worn tyres sliding
through a red, and the electric car. Not checked: how it feels to a person's hands, and the sound.
