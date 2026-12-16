---
task_name: The Bus and the High Street
created: 2026-12-16
completed: 2026-12-16
status: completed
categories: [game-engine, game-content, game-art]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: The Bus and the High Street

## Problem Statement

The taxi only goes between the shops and home, which are next door to each other. The designer
wants buses and trains to new places (D119). Part one is the bus: £1 each way to a second
street, the High Street, where Sainsbury's will open next. Part two (the train to the seaside)
is a separate task.

## Design (agreed)

- A bus stop with a shelter and a sign on your street, with people waiting. Enter, wait a few
  seconds for the bus to drive in, hop on. £1 each way.
- The High Street: a row of shop fronts, Sainsbury's "Opening soon" (others closed for now),
  people with requests, and a bus stop home.
- The taxi stays as it is: £4 between the shops and home.

## Defaults (to tell the designer)

- No park gate on the High Street: home is by bus, or the taxi from the phone.
- The High Street has its own two requests; letters to post are only on your own street.
- Enter skips the wait and the ride.

## Steps

1. Streets: `game/src/engine/street.js` (`buildStreet` with a street id, `HIGH_FRONTS`),
   requests per street (`game/src/engine/requests.js` `topUpRequests`), letters only at home.
2. Travel rules: `game/src/engine/travel.js` (`BUS_FARE`, `busAt`); tests
   `game/tests/travel.test.mjs`.
3. Catching it: `game/src/engine/scenes/street.js` (bus stop door, `goByBus`, `updateBus`,
   `arriveStreet` always lands on your own street).
4. Saved: `game/src/engine/save.js` (`streetId`, a bus saved where it was going).
5. Drawing: `game/src/art/street.js` (bus stop, "Opening soon"), the bus coming and the ride.

## Done when

You can catch the bus both ways, the High Street has Sainsbury's opening soon and people with
requests, a refresh on the High Street keeps you there, tests pass, played in a test tab.
