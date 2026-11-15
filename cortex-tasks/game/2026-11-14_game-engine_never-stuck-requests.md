---
task_name: Second-Hand Shop, Corner Shop And Requests
created: 2026-11-14
completed: 2026-11-14
status: completed
categories: [game-engine, game-content, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Second-Hand Shop, Corner Shop And Requests

---

## Problem Statement

Playtesting found the loop dead-ends. Street buyers only take what was on their own list,
so stock nobody wanted is worthless; a player down to 90p cannot buy anything, because the
cheapest item is £1.10; and nothing gives a reason to shop beyond the list, since reputation
is displayed but never changes. The designer approved three fixes: a second-hand shop that
buys anything, an enterable corner shop that is cheap but cramped, and requests from people
on the street.

---

## Steps

1. Add a corner shop to `SHOPS`: cheaper, narrower, more crowded, fewer aisles. The game
   tracks which shop you are in; saving records it.
2. The street knows which fronts are shops you can enter, and puts you outside the one you
   left. Entering asks first.
3. A second-hand shop on the street buys any stock at about half its normal price, no
   haggling.
4. Requests: two people on the street at a time ask for an exact product for a reward above
   its shop price. Requests show on the paper list; delivering pays and raises reputation.
   The street values everything against the product's normal price, not the shop it came
   from, so buying cheap in the corner shop can pay.
5. Reputation is tracked through the run, shown on the street, and saved.
6. Tests for each rule and the save round trip; play-check; log.

---

## Files Involved

| File | Purpose |
|------|---------|
| `game/data/shops.js` | Corner shop |
| `game/src/engine/requests.js` | New: request rules |
| `game/src/engine/trade.js` | Second-hand offer; street base price |
| `game/src/engine/street.js` | Fronts with doors; requesters |
| `game/src/engine/save.js` | Shop id, requests, reputation |
| `game/src/engine/game.js` | Shop switching, street interactions |
| `game/src/ui/hud.js`, `game/src/ui/screens.js` | Requests on the list; second-hand panel; reputation |
| `game/tests/*.test.mjs` | Tests |

---

## Constraints

- A request matches exactly, like the shopping list (design decision D2).
- **STOP** and tell the user if the corner shop cannot fit three readable aisles.

---

## Success Criteria

- [x] Anything in your stock can be sold somewhere
- [x] With under £1 there is something to buy in the corner shop
- [x] Requests pay more than the item costs, and only for the exact item
- [x] Reputation changes and survives a refresh
- [x] All tests pass (89)
- [x] Task file updated with completion notes

---

## Completion Notes

- Played through in the browser: new game at £20 and reputation -40; two requesters outside;
  the second-hand shop paid £2.50; delivering a request moved money £12.50 to £15.00 and
  reputation -40 to -35; the corner shop opened with water at 83p.
- Requesters were being lost in the crowd, so `nearestPerson` now prefers anyone with a
  request who is in reach.
- A save error seen during testing came from a stale page and a test of mine that put an empty
  item in a list. It still showed a real risk: a save error inside the frame loop froze the
  game. Saving now skips bad entries and can no longer stop the game.
