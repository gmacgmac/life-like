# Urban Dash

## Confirmed design

1–6. Race to the finish on a sunny city street, viewed from behind. Solo or vertical split screen with independent cameras. Keep LAN and online play for later.

7–14. Race 24 runners in three lanes. Sprint drains energy, jogging restores it. The playtest changes in 47 replace the original crash and keyboard rules. Cars, buses, trains, roadworks, phone boxes and lamp posts create hazards.

15–22. Select humans, animals, robots or creatures. Buy speed, stamina, recharge, skid, lane change, shield, shoes and power upgrades using pickups and finish prizes. Keep purchased upgrades. Aim for a minute per clean race.

23–30. GO, SPRINT, SKID, JOG, LEFT, RIGHT and DANGER are advice. Runners pass through each other. Slide under raised gates to collect notes. Use gold coins and green notes of varying value. See 47 for controls.

31–39. Show position, time, best, winnings, podium and celebrations. Fly between towers on the menu with rock music. Mix computer skill levels and offer three difficulties, with Extreme added in 58. Increase speed, skill, obstacles, rewards and unlocks over 100 levels in one city. Top three unlocks the next level.

40–42. Automatically save individual nicknames, characters, balances, upgrades, bests and level progress. Either player's unlocked stages are available in split screen.

## Playtest choices

600 metres, a shared race clock, a shield that absorbs hits, automated turbo, four starting runners and four unlocks. Test these choices before tuning. Future goals include character creation and more cities.

## 47. First playtest revisions

Both modes use arrows for Player 1 with Space to jump. Player 2 uses WASD with F to jump. Players can steer and collect money while airborne. A crash never costs money or resets distance. Each runner has three hearts. Unshielded collisions slow the runner for 1.35 seconds and remove one heart. At zero hearts the runner is out for that race. Other runners continue. Retrying restores hearts.

## 51. Character, hazard and audio playtest

The opening camera tracks a runner approaching it. The street stops during setup and shopping so the outfit can be inspected. Characters use rounded trainers, jointed ankles, independent head movement and numbered race bibs. The chase camera sits higher to show road openings.

Holes with striped edges and cones appear on all courses. A runner can change lanes or jump on the JUMP cue. Missing the jump uses the existing shield and heart rules. Music and effects have independent switches on the menu and pause screen. Save these preferences across visits on the same browser.

## 56. Split screen

WASD controls the left runner (P2), who jumps with F or Left Shift. Arrows control the right runner (P1), who jumps with Space or Right Shift. Solo keeps the arrow controls.

## 57. Impact feedback

Let adjacent obstacles travel past each camera. Fade obstacles that would cover the runner independently for each player. An unshielded impact with a solid obstacle triggers a short hop, a bent-knee landing and balancing steps during the slowdown. Keep the existing pit dip. Allow the last hit to play before showing results.

## 58. Extreme and the golden champion

Agreed with the designer on 2026-12-26. "The hard was way too easy for me. Can you make an extreme level where it's extremely hard to win and be first?"

- **Difficulty.** About 5 tries to come first when playing really well. Rivals get a bit faster as the runner buys upgrades, and the upgrades still give an edge.
- **Road.** Extreme has its own courses with closer rows, about twice as many holes and more blocked lanes. There is always a way through. Tall gates cannot be jumped, only skidded under, and there is a short pause after landing before the next jump. Three hearts as before.
- **Sneaky rivals.** They speed up when overtaken, move in front to block (a bump slows the runner but costs no heart) and drop banana skins to jump over.
- **The golden champion.** All gold with a crown, and faster than every other rival. Only a player can beat them.
- **The crown.** "You win the crown and a huge pile of coins", then "the champion tries to win back the crown but you have to keep upgrading yourself". Coming first wins the crown and 500 coins, and the runner wears it in every race. Each time a runner comes first on Extreme the champion returns faster, up to a top speed. Finishing behind the champion, or running out of hearts, loses the crown.

Choices made while building, to test with the designer: 500 coins each time, not only the first; banana skins as the dropped thing; leaving a race from the pause screen does not lose the crown; in split screen each player has their own crown, and the champion races at the speed set by the stronger player.

### First playtest of Extreme

The designer found it too hard: the champion was too fast, and jumping felt wrong. The champion is now slower. A jump pressed just before landing is remembered and happens as soon as it can, and the pause after landing is shorter. The SKID! cue comes sooner on Extreme, one tap lasts until the gate has passed, and DON'T JUMP! warns of a tall gate ahead. Rivals no longer drop a banana skin or start to block just before a gate, where the jump they invite would be a crash.

## 59. Smooth turning and sporty runners

Agreed with the designer on 2026-12-26. "If you go left or if you go right, I think we could make that a bit more smooth." For the runners they chose smoother bodies, better faces, cooler outfits and better running, with a "sporty and cool" look. Blaze comes first, for the designer to check before the others change.

Choices made while building, to test with the designer: a small window by the energy bar shows the runner's face, because the runner faces away from the camera in a race; at the finish the runner turns round to celebrate, or catch their breath, for a moment before the results.

After seeing the first Blaze, the designer said he "didn't look quite right" and asked for him to be "a bit more plump", with a rounder face. He now has a round tummy, chunkier arms and legs, shorter legs and a bigger, rounder head. This replaces the slim athlete shape for the runners that follow.

The designer then said yes to the plumper Blaze, so the other seven runners and the golden champion got the same body and faces, each with their own style (`character-design.md`). Hair, tails and the champion's cape swing as they run.

## 60. Ten city areas

Agreed with the designer on 2026-12-26. "Make ten areas all look different from every single one." Each area of ten levels is its own City Series, 01 to 10, with a surprise. They chose surprises over new things to dodge, with "a bit of both": some only to look at, some that make the race trickier.

| | Area | Look | Surprise |
|---|---|---|---|
| 01 | Central | sunny skyscrapers | confetti parade |
| 02 | Midtown | night, neon signs | lights flicker out (trickier) |
| 03 | Harbour | sea, boats, cranes | fog (trickier) |
| 04 | West End | theatres, glowing signs | fireworks |
| 05 | Market | stalls, stripy covers, flags | fruit rolls across the road (trickier) |
| 06 | Uptown | white houses, gold gates | snow |
| 07 | Parkside | big trees, flowers, lake | hot-air balloons |
| 08 | East Side | brick, painted walls | rain, puddles and thunder (trickier) |
| 09 | Station | railway arches, tracks | a train zooms past |
| 10 | Coin Heaven | golden path in the clouds | only coins |

Coin Heaven is the designer's own idea: "a golden path with literally just coins. No obstacles and only you running." Asked what to aim for there, they chose to "just enjoy it", so it has no goal. There are no rivals, hazards or champion on any difficulty, so the crown cannot change hands.

The title screen visits a different area each time and shows its number. The designer tried Harbour and Coin Heaven first and then asked for the other eight.

Choices made while building, to test with the designer: fruit makes a runner wobble and puddles slow them, but neither costs a heart; the champion and rivals slip and splash too, so Extreme is as hard as before; a jump clears both; a short message and a sound start each surprise; lights and lightning only ever flash slowly.

## 61. Upgrades up to level 10

Agreed with the designer on 2026-12-26. "Once the other people play against me, and I'm fully maxed, the other people can just beat me when I'm maxed." Upgrades stopped at 5 while the golden champion kept getting faster, so a maxed runner had nothing left to buy. Asked how Extreme should feel with everything bought, they chose "win if I race well".

- **Levels.** All nine upgrades go up to 10 (maxGear). Prices keep rising by 25 coins a level: 150 for level 6, 250 for level 10, and 9,000 for all the new ones.
- **Size.** Levels 6 to 10 each count a third as much as the first five, so the runner gets faster but can still be steered.
- **Mistakes matter.** Every shield saves a heart, but from the sixth hit in a race the runner also wobbles. In simulated races against the fastest champion, a runner with everything wins almost always with up to 6 crashes, about two times in three with 8, and seldom with 11.
- **Time to react.** Above the top speed of a level 5 runner, warnings appear from further away, so a faster runner gets the same time to react. Nothing changes for runners at level 5 or below, and the champion is as fast for them as before.
