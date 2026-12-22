---
category: game-art
type: task
status: done
created: 2026-12-22
keywords: [characters, people, face, mood, walk, D149]
---

# New people (D149)

## Goal

The designer wanted people as soft as the places, tall and slim, with faces that depend on how they feel
and a walk that is bouncy or gentle to match.

## What was built

- `game/src/engine/mood.js`: your mood from your bars, and a few seconds of glad or cross when your money,
  reputation, Tummy, fines or the boss say something happened. Nothing else has to report an event.
- `game/src/art/pose.js`: every joint for a walk, mood, dance, yawn, or both hands on something.
- `game/src/art/parts.js`, `palette.js`: every top, trouser, shoe, hair, hat and badge redrawn, softer colours.
- `game/src/art/face.js`, `character.js`: the faces, blinking, glancing and yawning, and the painter.
- `game/src/engine/game.js`: `myLook`, you with your mood on your face, used wherever you are drawn.
- Bosses look cross when they tell you off; bumped shoppers and unhappy people on the street do too.
- You hold the trolley's handle and the oars. The screen for choosing who you are is softer.

## Notes

- The mood travels inside the look, so every screen that draws somebody shows it without being told.
- Moods for the crowd are picked last from their number, so nobody in a saved game changed who they are.
- `build` counts for half of what it did: everyone is slim, some a little less so.

Looked at in a new tab with no console errors from the game: choosing, a shop (walking, reaching, a bumped
shopper), the till, the street, home (hungry, yawning, in bed), sorting, baking, an interview, the post
office, the hotel lobby and room, the Big Home Shop, the park, the seaside, the airport, Italy, France,
Spain, swimming, dancing, the merry-go-round, the river race, the boat home, and the counter, stacking,
deliveries and van shifts. A frame took 1.3 ms in the middle on the street. Not looked at: a training shift
and the hotel lift.
