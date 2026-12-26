---
category: game-engine
type: tracker
status: active          # active | paused | archived
created: 2026-12-20
last_updated: 2026-12-24
scope: Open items for the life game and Eli
keywords: [life game, eli, designer, open items]
---

# Kids games — Tracker

> **A list of open items.** A row is a note, not an instruction. This file is live state only. The history of what landed is the
> task files under `cortex-tasks/` plus the git history. Decisions, architecture and detail
> belong elsewhere. Keep it short — aim for under ~250 lines.

---

## How this file works

1. **The owner decides what is worked, and when.** Work that is taken on goes into a Cortex
   task, one item at a time or similar items batched, or into a trivial change.
2. **On completion, delete the row** and its detail block. Never strike through or mark done.
3. **A row is removed when a completed task references it** (the task's `tracker:` field), when
   a trivial change fixed it, or when the owner says it is settled. The
   commit that acts on a row names its ID: that commit is the record.
4. **A dropped item** (duplicate, won't do, no longer matters) is deleted, and the commit that
   deletes it says why: `Dropped {ID}: {reason}`.
5. **IDs are stable and never reused.** The prefix is the bucket the item started in; an item that
   moves bucket keeps its ID. Cross-reference by ID and title. For the next free number, check
   the deleted rows too: `git log -p -- <this file>`.
6. **New items land in the bucket that matches**, not at the bottom.
7. **A problem found outside the current task, or a question nobody was there to answer, becomes a row**: the problem and an example. Add a
   solution if known — "unknown" is a valid answer.
8. **A workaround is recorded when it is taken**, with how it ends.

| Bucket | Prefix | Means |
|---|---|---|
| **Near Term** | N | Bites soon in real use |
| **Medium Term** | M | Real debt with a known shape; costs more the longer it waits |
| **Long Term** | L | Needs something else to exist first, or is a bet |
| **Parked** | — | Waiting on a gate: a decision made elsewhere. Keeps its original ID |

---

## Status — 2026-12-24

Last task audit: none yet

Moving up has begun (D133, D134): mobile homes in England and abroad, stamps and euros are
built. Promotions have begun (D138). Promotions are built (D138 to D140) and the car drives, with petrol, tyres and an electric engine (D141 to D143). The restyle has begun: the street has its soft look and seasons, and the card, the words, the signs, the shops, the seaside, the airport, the park and the inside of your home are done (D144, D145). You can decorate your home for cosy stars (D146) in really big rooms (D148), and the car is faster and fairer (D147). The people are new: tall, slim and soft, with moods (D149). Italy, Spain and France are soft, in four seasons, with postcards to collect and a golden ticket for all twelve (D150 to D152). The rides are soft, with a spotting book to fill and a fox cub to win (D153). The hotels are soft, with a pool, and a diving board that can win you a free night (D154). The boss's jobs and the job office are soft, with surprise boxes that win treasures for home (D155). The tills, the cafés abroad and the staff lunch room are soft, and abroad you make the food for a bigger tip (D156). The bakery kitchen, letter sorting and the post van are soft, with a recipe book of eight secret bakes that the bakery sells for you (D157). Sainsbury's is open, with a clothes corner, clothes for the weather and a job dressing the customers (D158). Rae's six story missions are built, with a memory book and her own parcel shop to run (D159). Next: ask the designer (N1, N3).

---

## NEAR TERM

| ID | Item | Why | Source |
|---|---|---|---|
| N1 | Build the rest of the agreed goal | **Problem:** the home ladder's first step is built in England and abroad (D133, D134), with a job in each country abroad (D136, D137), promotions with all three kinds of new work (D138, D139, D140), and your own car with driving, petrol, tyres and an electric engine (D141, D142, D143); Rae's story missions and her shop (D159) are built too; the flats and up, and the other characters' missions, are not. `AGENTS.md` still says the goal is "not built yet", and names that heading in the design doc; saying "partly built" in both needs the owner's yes. **Next:** plan the flats, or Dom's or Nella's missions, with the designer first. Drawing your own stamps comes later. **To check with the designer:** the interviews abroad happen in the job office room; a room of their own could come later | Old log, 2026-11-15; parent, 2026-12-20; designer, 2026-12-21 (D133, D134, D136, D137, D138, D139, D140, D141, D142), 2026-12-22 (D143) |
| N2 | Choose the rest of the story missions | **Problem:** only Baz's missions 1 to 3 are agreed; his 4 to 6 and the other six characters' are not. **Solution:** one character at a time with the designer | Old log, 2026-11-15 |
| N3 | Finish the soft restyle (D144) | **Problem:** every place the designer listed has the new look (the last were the bakery kitchen, letter sorting and the post van, D157). A few cards still look older beside them: posting a letter at the post office, the phone, the "Go into the shop?" question, the good morning card, and the till slip on the right in a shop. The list desk and the stamp table at home were not looked at. **Next:** offer these to the designer as one small round; nothing is agreed yet | Designer, 2026-12-22 (D144); found while building D157, 2026-12-24 |

## MEDIUM TERM

| ID | Item | Why | Source |
|---|---|---|---|
| M1 | Check three office defaults with the designer | Wrong change is retried rather than the customer leaving; being fired loses that day's pay; good work does not raise reputation yet. Built as defaults, never ratified | Old log, 2026-11-15 |
| M2 | Check the home defaults with the designer | Taxi £4, walking home free, cooking uses the cupboard first; the price and moons of each thing in the Big Home Shop, one of each, and the shop's name (D146). Built as defaults, never ratified | Old log, 2026-11-15 |

## LONG TERM

| ID | Item | Why | Source |
|---|---|---|---|
| L1 | The pharmacy counter | Talk to a pharmacist at the back of Superdrug and pre-order medicines (`game/docs/game-design-vision.md` § Still to come) | Old log, 2026-11-14 |
| L2 | The car and the car park | Last of the agreed travel order; the bus, train, plane and boat are built | Old log, 2026-11-15 |

## PARKED

| ID | Item | Waiting on | Source |
|---|---|---|---|
| L3 | Decorating the caravan (furniture shop, phone orders, morning delivery) | The parent's go-ahead: it was put on hold so the goal and the fun come first | Old log, 2026-11-15 |
| L4 | A named makeup brand section | The designer confirming the brand's name | Old log, 2026-11-14 |
