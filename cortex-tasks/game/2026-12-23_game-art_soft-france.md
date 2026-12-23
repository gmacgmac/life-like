---
category: game-art
type: task
status: done
created: 2026-12-23
keywords: [france, sunset, seasons, postcards, golden ticket, flights, D152]
---

# Soft France, four sunsets and the golden ticket (D152)

## Goal

The last place abroad to go soft. It stays at sunset for ever, with a different sunset each season, and
collecting all twelve postcards wins something that changes how you play.

## What was built

- `game/src/art/france.js`, `franceland.js`, `parishouses.js`, `carousel.js`, `parisview.js`: the road into
  Paris and the view from the tower, painted for each season. The road is 5040 long.
- `game/src/art/sunset.js`: the four sunsets, shared by the road, the tower and the mobile home's windows.
- `game/data/postcards.js`, `game/src/art/postcards.js`: France's four cards, and its stand by the tower.
- `hasGoldenTicket` and `flightFare`: the ticket is worked out from the cards, so the saved game has not
  changed. `goldenticket.js` and `drawTicketWon`: the ticket, and the moment you win it.
- `game/src/art/night.js` and `darkness` are deleted: France was the last place that used the dark sheet.

## Notes

- The page of your things holds twelve cards and is now full: a fifth country would need a third page.
- `drawSeated`'s bench is painted soft, and every place where you wait uses it.
- The café's question box, the waiting box, the hotel lobby and the boat ride still have the old look (N3).

Looked at in a new tab: the road in all four seasons, not every part in every season; the tower view in all four;
the bench, the merry-go-round, picking and selling lavender, the stall, the bakery and the café; buying all four
cards and winning the ticket with the twelfth; the phone's page before and after; flying from France and to Spain
with an empty purse; a refresh, after which the twelve cards and the ticket were still there; hanging France's
cards; the home windows in autumn by day and in winter at night; the seaside, Italy, Spain, the airport and the
caravan. No errors from the game. A frame took about 1 ms in the middle. Not looked at: a café shift, a night at
the hotel, and the whole boat ride home.
