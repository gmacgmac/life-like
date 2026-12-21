---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [car, petrol, tyres, breakdown, petrol station, D142]
---

# Your own car, part 2: petrol, tyres and breaking down (D142)

## Goal

Make the car something to look after: petrol runs out, tyres wear, and neglect leaves you
stuck by the road.

## What was built

- Rules in `game/src/engine/driving.js`:
  - `NEW_CAR`, `PETROL_PRICE`, `TRUCK_PRICE`, `TRUCK_MINUTES`, `WORN`;
  - `tyresWorn`, `busyDay`, `tyrePrice`, `flatChance`;
  - `driveStep` now uses petrol, wears the tyres, brakes weaker on worn tyres, and can leave
    you stuck (`stuck: 'petrol' | 'tyre'`);
  - `makeRoute` picks where a worn tyre goes flat;
  - `CAR_STOPS` gains the petrol station.
- The drive scene (`scenes/drive.js`):
  - the breakdown truck (£20 from your purse, the rest on your card, and an hour);
  - the petrol station (`openGarage`, `updateGarage`), with "Drive on" opening the Car app
    from there;
  - the car is kept the moment you are stuck, so a refresh cannot fill the tank back up.
- Drawing (`ui/drive.js`):
  - the petrol and tyre gauges on the dashboard;
  - the "stuck" panel, and a flat tyre drawn on the car;
  - the petrol station: the garage, the pumps, your car and the menu (`drawGarage`).
- The phone:
  - the Car app shows your petrol and tyres;
  - its rows are slimmer, to fit six places;
  - the phone opens at the petrol station.
- The car is now `{ fuel, tyres }`. A new car is full, on new tyres. Saved and restored; an
  older save's car comes back full.
- Help: the petrol station, and the truck.

## Notes

Choices made in building, to tell the designer:

- **The breakdown truck costs £20 and an hour**, and takes you to the petrol station.
- **Worn means under 30% left, after ten drives.** Worn brakes have a third of their grip.
- **A flat can happen once tyres are worn:** a 25% chance a drive, up to 85% when bald.
- **Busy or quiet is the same all day**, picked by the day.
- **Petrol and tyres are paid from the purse.** You can't buy them without the money; only
  fines and the truck go on the card.
- **The petrol station is a place in the car's list.** You can also land there by the wrong
  lane.

Bugs found in play-testing and fixed:

- **"Worn tyres!" poked out below the dashboard.** The dashboard is now taller.

Play-tested in a new tab with no console errors:

- running dry leaves you stuck, and the truck takes £20 and an hour to the petrol station;
- filling up is £15, and "already full" shows when it is;
- tyres are £20 on a quiet day;
- "Drive on" sets off from the petrol station;
- bald tyres go flat and leave you stuck, with the flat drawn.

Sliding through a red on worn tyres is proven by its test, not in the browser.

Tests: five new in `game/tests/driving.test.mjs`, and the save test now covers petrol and
tyres. All 292 pass.
