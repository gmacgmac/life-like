---
category: game-content
type: task
status: done
created: 2026-12-26
keywords: [Rae, story missions, memory book, sorry party, Mr Grumble, scooter, Rae's Parcels, own shop, D159]
---

# Rae's story missions, and her own parcel shop (D159)

## Goal

The first real goal in the game: six things to put right, each harder than the last, and a shop of her own at the end.

## What was built

- `game/data/story.js` and `game/src/engine/story.js`: the missions, what people say, and when each can start and end.
  `game/src/engine/scenes/story.js` runs who is waiting, the scenes, the toy shop, the party and the memory book.
- `game/src/ui/story.js` and `game/src/art/story.js`: the actors, hugs, photos, scooter, gold star and party table.
- `game/data/parcels.js`, `game/src/engine/parcels.js`, `game/src/engine/scenes/parcels.js`, `game/src/ui/parcels.js`
  and `game/src/art/parcels.js`: the shop, a round of parcels, and the ride down Rose Street.
- `game/src/art/scenery.js` (`drawLayer`) works while the camera is close, and `game/src/art/face.js` can look sad.
- Found and fixed on the way: the street broke for Dom, who sells fakes, whenever nobody was near him.

## Notes

- Choices made where the designer did not say: what each toy, box and mistake costs; the clues; the neighbour's name;
  what a parcel pays (up to £48 a round, beside £30 for a great shift in a first job); a wrong label or a box too big
  loses the parcel, but a box too small can be tried again; S for the scooter, which works on the streets only.
- The shop front on the High Street stays an empty shop for everybody but Rae.

Played in a new tab with real keys: all six missions, from the first star to the opening, with money and reputation set
by hand to reach the later ones; a wrong toy; a letter kept part way through free post; a wrong pie for Mr Grumble; the
party in the caravan; buying the shop with too little and with enough; rounds with a wrong box, label and door, and one
with everything right; the shop at night; the memory book; Dom's game, which has none of it. A refresh was played in the
present mission; the save in the middle of a round was checked, not reloaded. The party was also
started in a mobile home. No errors in the console.
