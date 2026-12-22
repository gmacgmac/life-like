---
category: game-engine
type: task
status: done
created: 2026-12-22
keywords: [car, electric, battery, charger, petrol station, D143]
---

# Your own car, part 3: the electric engine (D143)

## Goal

Something big to save up for that changes how you play: dear to buy, then cheap to run.

## What was built

- Rules in `game/src/engine/driving.js`: `goElectric`, `plugIn`, `chargedBy`, `unplug`,
  `garageChoices`, and the prices. `fuel` is the battery once the car is electric.
- The petrol station sells the engine, and an electric car sees a fast charge there in place of petrol.
- C at your own front door plugs the car in (`plugInCar` in `scenes/drive.js`).
- Your car is drawn parked outside your home, with its charger (`game/src/art/car.js`).
- Saving (`electric`, `pluggedAt`), the Car app, the dashboard and the help.

## Notes

Choices made in building, to tell the designer:

- **"Quite a bit further" is twice as far:** eight drives.
- **Charging takes two hours of the day**, or happens while you sleep. The car stays at home meanwhile.
- **A fast charger at the petrol station, £10.** Without it, a flat battery and the truck would
  leave you at a petrol station with no way to go on.

Found in play-testing and fixed: a running child showed through the parked car's windows, and
the car overlapped the ice cream van at the seaside.

Play-tested in a new tab with no console errors: too poor for the engine, buying it, charging at
the caravan and at both English mobile homes, the car staying home while it charges, a flat
battery, the truck, and the fast charge. Charging overnight is proven by its test, not in the browser.

Tests: three new in `game/tests/driving.test.mjs`, and the save test covers the engine and the
charger. All 295 pass.
