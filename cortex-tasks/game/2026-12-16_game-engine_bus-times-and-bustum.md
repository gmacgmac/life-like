---
task_name: Bus Times and the Bustum App
created: 2026-12-16
completed: 2026-12-16
status: completed
categories: [game-engine, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Bus Times and the Bustum App

## Problem Statement

The bus came the moment you pressed Enter. The designer wants buses at different times: two
close together now and then, some late from being stuck in traffic, so you can be early or late
for one. You sit at the stop and wait, and a phone app called Bustum says what is coming (D120).

## Design (agreed)

- Buses every 5 to 15 game minutes, never one pattern; now and then two together; about a third
  stuck in traffic, 3 to 12 minutes late. Each stop has its own timetable for the day.
- At the stop, Enter sits you on the bench; the clock runs until your bus pulls in; you pay £1 as
  you get on. Esc stands up.
- Bustum on the phone: the next three buses from each stop, on time or late; trains coming soon.

## Steps

1. Rules: `game/src/engine/travel.js` (`busTimes`, `nextBuses`, `arrivesAt`, `OFF_THE_BUS`);
   tests in `game/tests/travel.test.mjs`.
2. Sitting and waiting: `game/src/engine/scenes/street.js` (`catchBus`, `updateBus`,
   `drawBusScene`), `game/src/ui/travel.js` (`drawWaiting`, `drawBench`).
3. Bustum: `game/src/ui/home.js` (`PHONE_APPS`, `drawPhone`), `game/src/engine/scenes/home.js`
   (`bustum`).

## Done when

Buses come at their times, late ones say so, you wait sitting down, Bustum shows them, tests
pass, played in a test tab.
