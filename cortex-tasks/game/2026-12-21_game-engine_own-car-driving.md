---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [car, driving, lanes, traffic lights, fines, van round, D141]
---

# Your own car, part 1: getting it and driving (D141)

## Goal

Earn a car from the post office and drive it anywhere with a road. Driving is a skill: lanes,
lights, speed limits, and the right lane for where you want to go.

## What was built

- Rules: `game/src/engine/driving.js` (new): `makeRoute`, `startDrive`, `driveStep`,
  `lightAt`, `limitAt`, `gotCar`, `laneOf`, `offRoad`, `CAR_STOPS`, `FINE`.
- The drive scene: `game/src/engine/scenes/drive.js` (new), installed in `game.js`. Fines
  come from your purse, and the rest goes on your Loyds card. Arrival uses the same spots
  as the bus, the train and the Uber.
- The phone: a My car app (`carApp` in `scenes/home.js`, drawn in `ui/home.js`). It counts
  your van rounds, lists where you can go, and keeps your fines. The home screen's rows
  shrink to fit eight apps.
- Work: finished van rounds are counted, and the fifth gives the car on the home-time bell.
- Drawing: `game/src/ui/drive.js` (new): the road from above, the lights, the speed signs,
  the blue lane sign, the lane names painted on the road, and the dashboard.
- Saving: the car, your van rounds and your fines. A drive is saved where it set off from.
- Help: a drive section.

## Notes

Choices made in building, to tell the designer:

- **The road goes up the screen, seen from above**, so the lanes show.
- **About half a minute a drive**, up to 50 mph.
- **The car wanders**, faster when you go faster, so you keep steering.
- **The grass slows you to 12 mph.**
- **Amber is not a fine.** Only red is.
- **Speeding is forgiven** up to 3 mph over for a second and a half. One fine a zone.
- **Fines the purse can't cover go on the Loyds card.**
- **The Car app lists your fines.** There is no separate messages app.
- **Esc parks** and puts you back where you set off.
- **Only finished van rounds count.** Going home early does not.
- **The car is free to drive for now.** Petrol and tyres come in part 2.

Bugs found in play-testing and fixed:

- **The dashboard covered the roadside speed signs.** It moved to the right-hand grass.
- **A careful drive was fined for slowing into a 30 a moment too late.** That is now
  forgiven, as above.

Play-tested in a new tab with no console errors:

- the fifth van round gives the car on the bell;
- holding ↑ the whole way earns speeding and red-light fines;
- a careful drive stops at a red and arrives at the seaside;
- the wrong lane goes home instead of the airport;
- the High Street and your street arrivals work;
- the phone shows eight apps and the "no car yet" count;
- the car and fines survive a reload.

Tests: `game/tests/driving.test.mjs` (8, new) and `game/tests/save.test.mjs`. All 287 pass.

Next: part 2 (petrol, worn tyres, the garage, breaking down), then part 3 (the electric
engine), then Sainsbury's (tracker N1).
