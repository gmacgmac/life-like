---
category: game-engine
type: task
status: done
created: 2026-12-21
keywords: [E-Loyds, credit card, euros, hotels abroad, D135]
---

# E-Loyds: a euro card for everything abroad (D135)

## Goal

The designer's answer to "what should E-Loyds pay for?" was "everything." E-Loyds is a
second Loyds card, in euros, that pays for anything abroad.

## What was built

- Rules: `game/src/engine/currency.js` (`payEuros`, `E_CARD_LIMIT`).
- Hotel payments: `game/src/engine/hotels.js` (`payKeys`, `walletFor`, `fromWallet`,
  `cardName`, `hotelMoney`; `cardWorks` takes a limit). These pick the purse and card for each
  hotel's country.
- Places abroad (`game/src/engine/scenes/places.js` `spend`): food, rides and the boat come from
  the E-purse first, then E-Loyds. The thanks message says when a card paid.
- Hotels abroad, at the desk and in the Stay Away app: prices in euros, booking and check-out on
  E-Loyds, and room service.
- The Loyds app: shows both cards, each with four pay-back rows.
- Euros now show in the hotel HUD too.
- `ecard` is saved and restored, and reset on a new game.

## Notes

- **I chose the order: E-purse first, then E-Loyds.** Hotels use the card first, like Loyds at
  home.
- **I set the €24 limit** to match £20.
- **The hot chocolate now wakes you up even when E-Loyds pays.** It used to check whether the
  E-purse went down, so a card payment didn't count.
- **The Loyds card names were shortened** in play-testing, so they fit the card.

## Issue noticed, not changed

A new game does not reset `g.card` (what you owe on Loyds) or `g.booking`. This was the same
before this change. Reported to the designer's parent.

Tests: `game/tests/homes.test.mjs` (13) and `game/tests/save.test.mjs`. All 258 pass.
