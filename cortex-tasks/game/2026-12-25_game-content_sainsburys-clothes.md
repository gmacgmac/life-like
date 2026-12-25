---
category: game-content
type: task
status: done
created: 2026-12-25
keywords: [Sainsbury's, clothes corner, wardrobe, weather, changing room, dress the customers, uniform, D158]
---

# Sainsbury's, with clothes for the weather and customers to dress (D158)

## Goal

The last place in the designer's order: a shop worth the bus ride, something to save up for that changes how long
you stay awake, and a job that is about reading what people say.

## What was built

- The shop itself is data (`game/data/shops.js`), with room past the tills for the clothes corner.
- `game/data/clothes.js` and `game/src/engine/clothes.js`: the twelve pieces and what the weather makes of them.
  `game/src/engine/scenes/clothes.js` runs the changing room and the wardrobe.
- `game/data/trips.js` and `game/src/engine/dressing.js`: where customers are going and the rules of the shift;
  `game/src/ui/dressing.js` draws it.
- The bakery and Sainsbury's share one work-door question (`SPECIAL` in `game/src/engine/scenes/street.js`).

## Notes

- Rooms at home are 160 longer, so the wardrobe takes none of the space for decorating.
- Choices made where the designer did not say: the prices; the season next door is only OK; the scarf counts as the
  hat; one mistake for an outfit, however many pieces are silly; tricky trips only after lunch.

Played in a new tab with real keys: the bus there and back; buying whole winter and summer outfits; the wardrobe in the
caravan; the interview; a whole dressing shift with a mistake, lunch and pay; a refresh in the middle of a shift, which
puts you back on the High Street; staff half price on clothes; clothes too dear once the trolley is paid for; the Boss
dressing customers. The till, shelves, deliveries and training were opened at Sainsbury's, not played through. No
errors, and the dressing screen draws in under 1 ms. The clothes corner was seen in all four seasons, and the wardrobe
opened at night in a mobile home. At a hotel pool the swimming clothes take over, so nobody shivers or sweats there for
what they left on the side: checked in the code, not played.
