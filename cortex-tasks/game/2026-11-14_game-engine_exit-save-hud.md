---
task_name: Exit Flow, Saving And Shop HUD
created: 2026-11-14
completed: 2026-11-14
status: completed
categories: [game-engine, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Exit Flow, Saving And Shop HUD

---

## Problem Statement

Playtesting found the player could not get out of the shop with a trolley: the till sat
5,000px from the door, the door silently refused anyone carrying stock, and the street put
the player 10px from a door that started a brand-new shop. Enter-mashing skipped the
receipt, leaving empty-handed wiped money and stock, and a refresh lost everything. The
designer also asked for a checkout shortcut, key help, and HUD panels that look like real
objects.

---

## Steps

1. Move the tills to the front by the door; the door walks you out if empty, otherwise says
   pay first. Leaving never goes to character select.
2. `C` jumps straight to the till (or out of the door with an empty trolley).
3. Guard the receipt against Enter for a second; spawn on the street clear of the door; going
   back in asks first.
4. Show money held, trolley total and change or overspend at the till and put-back screen.
5. Save the run to browser storage and resume it, in the shop or on the street, after a
   refresh. New game from the select screen.
6. Restyle the list as lined paper, the focus panel as a price tag, the purse as a till receipt.
7. A `?` in the bottom-left that shows the key commands on hover (or `H`).
8. Tests for the pure rules and the save round trip; playtest; log.

---

## Files Involved

| File | Purpose |
|------|---------|
| `game/src/engine/flow.js` | New: pure door, receipt and leaving rules |
| `game/src/engine/save.js` | New: save and restore a run |
| `game/src/engine/game.js` | Wiring: states, keys, save points |
| `game/src/engine/world.js` | Till moved to the front |
| `game/src/engine/input.js` | `C` and `H` keys |
| `game/src/art/season.js` | Entrance props re-spaced around the till |
| `game/src/ui/hud.js` | Paper list, price tag, receipt panel, help, toast |
| `game/src/ui/screens.js` | Money lines on scan, receipt and put-back |
| `game/tests/flow.test.mjs`, `game/tests/save.test.mjs` | New tests |

---

## Constraints

- **DO NOT** reveal right or wrong on the shopping list (design decision D3).
- Saving must fail quietly: the game runs without browser storage.

---

## Success Criteria

- [x] A full trolley at the door can never restart or wipe the run
- [x] Leaving empty-handed keeps money and stock
- [x] Refresh resumes in the shop or on the street with the same money, stock, list and trolley
- [x] `C` reaches the till from anywhere in the shop
- [x] All tests pass (66)
- [x] Task file updated with completion notes

---

## Completion Notes

- Reproduced both reported faults before fixing: three frames of walking left on the street
  then Enter started a new shop; Enter-mashing went scan to street in four presses.
- Found a third while testing the save: people on a reloaded street had no walking speed,
  so their positions became NaN, saved as null, and they vanished. The save now keeps speed
  and repairs a bad position on load; two tests hold it.
- The receipt guard stops an instant skip but a player mashing Enter for over a second
  will still leave. The "walk outside" hint is shown from the start; worth watching in play.
- Shoppers and street people no longer wear the player's own face.
