---
category: game-content
last_updated: 2026-12-13
status: draft
scope: The agreed vision, mechanics and chapter plan for the shopping/life game
keywords: [game, design, shopping, life-sim, chapters]
---

# Game Design Vision

## Overview

A side-on 2D life game. You start poor with a bad reputation, shop for an exact list in
shops of differing difficulty, trade what you got wrong, furnish a home, and work your way
up. It has no ending — there is always a better shop, a bigger house, a larger business.

This document is a **design record**, not a description of built code. It states decisions
taken in the design interview, so it makes no claims about symbols and carries no test
obligations. Mechanism blocks with `Where` / `Proven by` are added per feature as it lands.

## Context

The design came from interviewing the young designer who owns the idea. Their prior tool is
Scratch. Decisions below are theirs unless marked `[author]`; where a decision was a choice
between options they picked, the reasoning they gave is kept, because it is the reason the
mechanic works.

## Decisions

| # | Decision | Reason given |
|---|---|---|
| D1 | **Side-on camera**, not isometric or top-down | In a real shop the shelves are beside you — you turn and reach, you do not walk through an invisible wall |
| D2 | Shopping list must match **exactly** | Name, flavour, size and pack count all count |
| D3 | **No right/wrong feedback until the till** | The till is the reveal |
| D4 | Items scan **one at a time** at the till | It is how a real till feels, and it is suspenseful |
| D5 | **Wrong items are not a punishment** — you keep them and trade them later | Nothing is really "wrong", it is just wrong for this list |
| D6 | **Difficulty belongs to the shop, not to a level number** | A posh shop is roomy and clear; a corner shop is cramped and crammed |
| D7 | Posh shop = easy but expensive. Corner shop = cheap but hard | Creates a real choice every trip |
| D8 | **Where you live sets travel cost and prices** | Living next to the corner shop means no fares; living near the posh shop means paying to travel |
| D9 | Housing starts as a **shed / mobile home** and is furnished and relocated with money | You pay a moving truck when you move up |
| D10 | **Local loyalty rewards** — shop daily at your corner shop and the staff know you: a free product each week, gifts at Christmas, Easter and your birthday | Rewards living local |
| D11 | **10 preset characters, each with a story, all starting with a bad reputation** | Starting rough is what makes climbing worth it; reputation is repaired through play |
| D12 | Plus a **custom creator** — face, hair, skin, body, age, outfit | Chose both options A and C |
| D13 | **Outfits cost nothing** | — |
| D14 | **Pets allowed; pets do not shop** | "Would you see a dog shopping for eggs, milk and bread? I don't think so" |
| D15 | A game day is about **30 real minutes** | Long enough to do things, short enough that a day passes while you play |
| D16 | Characters eventually **speak aloud**, not in speech bubbles | The designer wants to hear them |
| D17 | Progression is **endless** — new shops, new products, eventually owning factories | — |
| D18 | **You can only leave with what you can pay for.** Over budget at the till, the cashier makes you choose what goes back | Settles the open question below; the painful case is when the only thing dear enough was an item you got right |
| D19 | **You can push past shoppers, and they push back** | "We are fighting for stuff." Being stuck behind someone with no way through was not difficulty, it was a wall |
| D20 | **Click a product within reach to take it**, and the character visibly reaches for it | Pointing at what you want is faster than walking the hand along the shelf |
| D21 | **Items are seen landing in the trolley**, and the trolley shows what is in it | You could not see what you had picked up |
| D22 | **Seasonal dressing and seasonal stock** — Christmas first | A real shop at Christmas is covered in it, and there are things on the shelves you only get then |
| D23 | **A key to shove**, not only a click | "They can hit us, but we can't hit them." Shoving must work while walking |
| D24 | **Arms are jointed and a fixed length**, and shelving is built to human scale | The stretching arm looked wrong; the fix was the shelving, which was taller than the shopper and therefore unreachable |
| D26 | **Seven sections**, makeup at the front, pharmacy at the back | How a chemist is actually laid out |
| D27 | **Shelving on both sides of every aisle**; Shift turns you round | "You're in the middle of the aisles and you have to turn left to look one way and turn right to look the other way" |
| D28 | **Brighter, with chandeliers** | It must never be so bleak you cannot see the products |
| D29 | **You can fight back and still get through** — shoving is faster, patience is longer, and a shopper who has just shoved you backs off | "We can still get past them without them trying to hit us all the time" |
| D48 | **The tills are by the door**, as in a real shop | The till used to be 5,000px from the door, which is why the player could not get out |
| D49 | **C goes straight to the till** from anywhere, or out of the door with an empty trolley | "Once I've got my stuff, I should be able to just go" |
| D50 | **The door never restarts the game.** Empty trolley: you walk out to the street. Full trolley: you are told to pay | It used to send an empty-handed player to character select, wiping the run |
| D51 | **A refresh puts you back where you were**, in the shop or on the street | "If we've exited and we're on the street, it should know that we're on the street" |
| D52 | **The panels look like the real thing**: the list is lined paper, the hand's panel is a shelf price tag, the trolley is a till receipt | "It looks a little bit too flat and boring" |
| D53 | **A ? in the corner shows the keys** on hover, or pinned with H | — |
| D54 | **The street measures everything against the shop's normal price**, never against what you paid | Paying over the odds for the last one should be able to lose you money |
| D55 | **The asking price starts lower**, so a keen buyer says yes within three tries | Buyers used to walk off before you could reach their price |
| D56 | **Everyone starts with £20** | "I'm not earning quite enough money" |
| D57 | **N starts a new game**, after asking | With saving on, there was otherwise no way to start over |
| D58 | **A glowing circle marks who you would be talking to** on the street | "I don't even know which person it's being offered to" |
| D59 | **Everyone shows what they are after**; the person next to you says it in words | "Is there one specific person that is interested? Do I have to try different people?" |
| D60 | **The selling box stars what this person would buy** and opens on one of them | "Not interested" with no way to tell why |
| D61 | **A second-hand shop buys anything**, at half its normal price, no haggling | "I should be able to sell anything that I have" |
| D62 | **The corner shop opens**: a quarter cheaper, three aisles, crowded, full of lookalikes | "Something that's kind of like cheap corner"; and with 90p nothing in Superdrug was affordable |
| D63 | **The street values things at their normal price, whichever shop they came from** | So buying cheap in the corner shop and selling on the street can make money |
| D64 | **Requests**: two people at a time ask for one exact thing for a reward, shown in red on your list | A reason to go shopping beyond your own list |
| D65 | **Reputation changes**: delivering a request raises it, and it is shown on the street | It was only ever displayed on the first screen |
| D66 | **Everyone in the crowd is a different person**, made from a number they carry, so they look the same after a refresh | The crowd was full of copies of the ten playable characters |
| D67 | **The street looks lived in**: upstairs flats, awnings, window displays, OPEN signs, signposts to every shop, cars going past | "Make it look a little bit more lifelike" |
| D68 | **An office tower on the street**: very tall, glass, with a lift. You go in to get a job | "A really long, tall building. It has an elevator in it"; with no money and no stock the player was stuck |
| D69 | **A job screen** lists Superdrug, the corner shop, Waitrose, Sainsbury's, the bakery and the post office. Only places that exist yet are open | "Type on the screen... I would like to work in the corner shop or in Waitrose" |
| D70 | **An interview**: an interviewer at a table asks questions and you choose an answer. Superdrug asks two, the corner shop three. One silly answer is forgiven; fail and you can try again | "They question me"; Superdrug "sending out offers" means less questioning |
| D71 | **You play the job.** The till first, then stacking shelves, then selling | "You play the job... and get paid at the end" |
| D72 | **Staff pay half price** in the shop they work in | "They can still shop, but they just have to pay half of the price" |
| D73 | **The uniform is worn only at your workplace**. Superdrug's is a white t-shirt with a little tablet box on it | "Only when you're in the place that you work at" |
| D74 | **At the till you scan each thing, choose what to say, and give the right change**. One of three lines is polite; the others are mistakes | "You can only choose one of the things that it gives" |
| D75 | **The boss tells you off for each mistake; ten mistakes in a job and you lose it**. The boss is smart and gets quite angry, and has a bodyguard who carries the suitcases | "About ten mistakes and you lose the job" |
| D76 | **A mini calculator at the till**: number keys, Q times, W add, E take away, Enter equals, Backspace clears. A key on top says which is which, and the buttons can be clicked | "Make sure that there's a little key at the top... in case I forget" |
| D77 | **A work day is five customers**: a bell for lunch after two, a bell for home after five | "After two people it's lunch, then after three you go home" |
| D78 | **Pay is £10, £20 or £30** for lazy, a good pace, or really well (fast with no mistakes at all) | "Fast with hardly any mistakes and not making any mistakes at all basically" |
| D79 | **Waitrose will be a new shop, three times the size of Superdrug** (not built yet) | "Waitrose is three times bigger than Superdrug, not Superdrug made three times bigger" |
| D80 | **The post office opens for posting letters.** Working there as a job comes later | Chosen next, ahead of the bakery |
| D81 | **People on the street hand you a letter, with the address already on its sticker** | "I'm really bad at coming up with addresses" |
| D82 | **You buy a 50p stamp at the counter and press 1 to stick it on** | "That probably costs about 50p" |
| D83 | **Pay depends on how far it goes**: £2 nearby (the postie walks it), £6 or £7 by van, £10 to another country | "The van has to drive for quite a while" |
| D84 | **You copy the address by typing it. Two tries**: the second wrong one loses the letter, with no pay, and its owner is cross and bonks you, but **reputation is not lost** | "People work really hard to get the reputation" |
| D85 | **Each letter posted raises reputation by 5** | "Can we make the reputation go up quicker" |
| D86 | **Bringing someone what they asked for raises reputation by 10**, up from 5 | The same: reputation was too slow |
| D87 | **Next come the home, the phone and the taxi together**, then the car, car park and airport | The taxi needs a home to take you to |
| D88 | **Waitrose opens**: posh and easy, three times the size of Superdrug, and it **sells food**. Its shopping list is a food list. You can get a job there; the uniform has a big green W | "Waitrose is three times bigger than Superdrug" |
| D89 | **Home is a caravan on its own in the middle of a playground park**, through a gate at the end of the street. Inside: a bed, a cupboard for your things, a cooker. **A phone (P)** has a taxi (£4), a wallet and your things | "In the middle of a park where kids play" |
| D90 | **You get hungry.** A tummy bar empties over about ten minutes; hungry, you walk slowly, so you have to buy food | "Otherwise what's the point of the game" |
| D91 | **Sleeping starts a new day**: you wake a bit hungrier, and new people want things | Days were on the Still to come list |
| D92 | **Dinners**: spaghetti (pasta + sauce), cheese sandwich (bread + cheese), beans on toast (bread + beans). Any kind of pasta or bread will do | "Make like spaghetti" |
| D93 | **The goal is a home ladder and your own shop.** Nine homes, each a celebration: caravan, mobile home, small flat, bigger flat, posh flat, your very own home, dream house, mansion, mansion dream house (the top) | The game had no goal or ending |
| D94 | **Home prices**: mobile home £150, small flat £300, bigger flat £400, posh flat £550, your own home £800, dream house £1,500, mansion £2,500, mansion dream house £4,000 | The designer's prices, adjusting mine |
| D95 | **Your own shop costs £1,000** and opens only once you own your very own home. The shop then earns towards the last three homes | "You need to buy your houses before a shop comes a possibility" |
| D96 | **Earning grows as you climb**: promotions (cashier, supervisor, manager: £30, £60, £100 for a great day), better pay for requests and letters as reputation rises, and small help from each home (a bigger cupboard, a comfier bed) | £3,200 to reach the shop was about 107 great days at £30 |
| D97 | **A promotion comes after five good days**, any days at a good pace or better. A lazy day does not count, but does not wipe the others | Fair, and you always know how close you are |
| D98 | **You can open any kind of shop**; your character's own is marked recommended and has a special story ending (Nella a nail salon, Dom a real trainer shop, Rae a parcel delivery shop) | "You can still choose any, but the recommended one is for your character" |
| D99 | **Six story missions per character**: one on each move to the mobile home, small flat, bigger flat, posh flat and your own home, and a grand finale when the shop opens. Each gives +20 reputation and a story scene | "We need more missions"; six "sounds perfect" |
| D100 | **The post office job has three parts, built one at a time: serving at the counter (stamps, envelopes, parcels), sorting letters into the right places, and driving a little red post van to deliver to houses.** The counter comes first | "You sort the letters into the right places and you serve people at the counters, you sell them stamps", and "a little red post van" |
| D101 | **A real bell rings for lunch and home time**, and **lunch is in a staff cafeteria**: choose some food, have a 15-minute break, then go straight back to work. Lunch is free and fills the tummy; you can skip it. Co-workers eat there with you | "There needs to be like a cafeteria", "15 minutes for a lunch break", "why don't you actually make a bell", "other people in the cafeteria with you" |
| D102 | **Going home early pays half** of what the day so far would earn. Before the first customer there is nothing to pay for | "If you go home early, you only get half of the pay that you normally get" |
| D103 | **Characters can do bad things that lose reputation**, each with their own habit from their story, plus graffiti and stealing for anyone. **Rae can keep a letter instead of posting it** (-10 reputation, and whatever is inside is hers). **Below -75 reputation nobody trusts you with a letter**; that is under every starting reputation, so only more bad things lose trust | "You can do bad things... whatever your character was bad", "they wouldn't really trust you to send their letters safely" |
| D104 | **Sorting letters is a post office shift** chosen at the door (S). Ten letters, each dropped into one of four sacks by its address, with a guide on the wall: round here, Yorkshire, rest of England, abroad. A wrong sack is a mistake. Lunch after five, home after ten, the same pay at a sorting pace | "You sort the letters into the right places" |
| D105 | **The post van is a post office shift** chosen at the door (V). One street of twelve numbered houses; drive the red van along it with the arrows, stop at the right front door and press Space. Six deliveries, lunch after three; the wrong house is a mistake; paid at a driving pace | "There needs to be like this little red post van and you have to deliver it to little houses" |
| D106 | **Every character has a bad habit from their own story**, done with B wherever it applies and shown on the choose-a-character screen. Each costs 10 reputation; the risky ones (Yemi's till, Oz's labels) are caught one time in three, which costs 5 more | "Yes, all nine" (to the list of nine habits) |
| D107 | **Baz can pay back his tab.** The corner shop notebook is kept and saved; Baz starts owing £30 from his story. B at the corner shop till with an empty trolley pays back what you can afford, and reputation comes back in proportion. A new tab is worth exactly the reputation it cost, so paying it back cannot farm reputation; clearing the old £30 is worth 30 | "Now do paying back the tab" |
| D108 | **Oz can pay back the difference**, the same way as Baz's tab and on the same record. He starts owing £30 from his story. A swapped label adds the 10 reputation it cost; buying the thing adds the difference between its real price and what he paid. B at any shop till with an empty trolley pays back what he can afford, reputation in proportion | "Now do Oz paying back" |
| D109 | **Yemi can pay back the till money**, on the same record as Baz and Oz. She starts owing £30 from her story; each £10 she slips out unseen adds £10 and the 10 reputation it cost (caught, she got nothing, so nothing is added). B at any shop till with an empty trolley pays back what she can afford, reputation in proportion | "Now do Yemi paying back" |
| D110 | **Day and night, and being tired.** A clock runs each day from 8:00 am; it gets dark in the evening and is night from 9:00 pm, when the shops shut and the street empties. A tiredness bar sits beside the tummy: tired, you walk slower; empty, you are too sleepy to shop or work. Bed only from 7:00 pm or when tired; still up at midnight, you fall asleep where you are and wake at home a bit tired | "When it's night it should go dark and you have to go to bed", "Yes, build it" |
| D111 | **Nella can pay back her bills**, on the same record as Baz, Oz and Yemi. She starts owing £30 from her story (the salon's suppliers); each taxi fare she skips adds the £4 and the 10 reputation it cost. At any shop till with an empty trolley, B pays back what she can afford, reputation in proportion | "Now do Nella paying back" |
| D112 | **Marla can pay back the vitamin money**, on the same record as the others. She starts owing £30 from her story (eleven thousand followers sold sugar); each "magic vitamins" sale adds the £4 and the 10 reputation it cost. At any shop till with an empty trolley, B pays back what she can afford, reputation in proportion | "Now do Marla paying back" |
| D113 | **The bakery opens** as a shop with shelves and a till, like the others. It sells bread loaves £1.20, rolls (4) £1.00, croissants 80p, doughnuts 90p, sausage rolls £1.10, cupcakes £1.50, pies £2.50 and birthday cakes £12.00, each in flavours. Without a list of your own you get a random bakery list. Working there comes next | "Build the bakery shop", "Shelves like other shops", "Those prices are good" |
| D114 | **Write your own shopping list** at a desk in the caravan, for any shop: choose the shop, narrow by aisle buttons and by typing, tick up to 8 things from pictures. You carry up to two lists, List A and List B; at a shop door you choose List A, List B or a random list as before, and the receipt checks your list | "Write your own list... take your list with you to the shops", "Every shop", "B, keep both", "Pick from pictures", "Carry two lists", "Aisle buttons or type to search", "8 is good" |
| D115 | **Breakfasts, lunches, dinners and snacks.** The cooker becomes a kitchen you search ("jam doughnut", "cheese sandwich"). Ten breakfasts, ten lunches and ten dinners each fill half your tummy; a snack you have (doughnut, croissant, cupcake, sausage roll, apple, banana, a slice of birthday cake) fills a quarter. You wake up a quarter full. Waitrose sells fifteen new foods: cereal £1.80, porridge oats £1.20, eggs £1.80, yoghurt 96p, jam £1.50, flour 90p, ham £1.80, tuna £1.20, potatoes £1.50, peas £1.20, fish fingers £2.40, sausages £2.40, pizza £3.00, chicken £4.20, rice £1.20 | "I had a jam doughnut but I couldn't eat it", "A snack fills one quarter... a dinner fills half", "Ten different options", "A quarter full", "Those prices are good" |
| D116 | **Going to bed is something you see.** Your character lies down on the bed, the covers come up, their eyes close, and the room goes dark with stars and a moon in the window and "Z z z"; then a sunrise in the window and warm light, then "Good morning!". About three minutes since D122; Enter skips | "You should see your character going to bed, getting under the covers, putting their head on the pillow and closing their eyes", "It goes lighter when it's closer to morning" |
| D117 | **The bakery job: the till or baking.** At the bakery door, Enter or T works the till, K bakes, S shops at half price. Baking is ten orders: the ticket names a bake, put its two ingredients in from four bowls (1 to 4) using the recipe board, then press Space when the oven's heat is in the golden zone. A wrong bowl, raw or burnt is a mistake, and raw or burnt goes back in the oven. Lunch after five, home after ten. The uniform is a white chef's hat and apron | "C, both", "Yes, that's good" |
| D118 | **Shopping on your own list comes home with you.** A list you wrote at the desk is your own shopping, so everything you pay for goes in your hands, ready to cook, eat or put away; the receipt says how many came home. A random list is still someone else's shopping, and only the extras are kept | A parent playing found the list shopping vanished before dinner; "Yes, keep them" |
| D119 | **Buses and trains to new places; a plane to a new country after.** The bus (£1 each way) goes from a stop on your street to the High Street, where Sainsbury's will open; the train (£3) will go to the seaside. You press Enter at the stop, the bus pulls in, you ride and get off at the other street's stop. The High Street has its own people asking for things. The taxi stays £4 between the shops and home | "Shouldn't you be able to get the train or the bus too?", "B, new places", "Bus street, train sea", "Yes, plane after", "Yes, the new street is good" |
| D120 | **Buses come at different times, and Bustum tells you when.** Buses come every 5 to 15 minutes, never one pattern, now and then two together; about a third are stuck in traffic and late. At the stop you sit on the bench and wait; you can be early or just in time. A phone app called Bustum shows the next buses from each stop, on time or late | "A bus comes in different minutes... they can be delayed, they can be stuck in traffic", "An app called Bustum", "You can take a seat and then you're literally waiting" |
| D121 | **The taxi app is called Uber**, like the real ride app (Uber Eats is the food one). It still costs £4 between the shops and home | "Instead of you calling the taxi app taxi... that's basically what a real Uber app is called", "Yes, Uber" |
| D122 | **The night lasts about three minutes, and a clock on the caravan wall shows the time.** The clock is always there; at night it glows, and its hands go round from when you went to bed to 8:00 am. It gets lighter in the last half minute. Enter still skips | "You would wake up in three seconds... make the night longer, three minutes", "Maybe we should have a clock in the house" |
| D123 | **Outside you carry shopping bags, not the trolley.** One bag in your hand until it has six things, then a bag in each hand, shared out; the things poke out of the top as they fill. Inside shops you still push the trolley | "Shouldn't it be a bag?", "Yes, bags" |
| D124 | **The train to the seaside.** A station on the High Street; trains every 20 to 40 minutes, some held up by signal problems; you sit on the platform bench and pay £3 as you get on. The ride goes from town through fields to the sea. The seaside has the sand and the sea, a pier with an arch, an ice cream van (£1.50, fills a quarter of your tummy; closed at night) and its own station back. People out for the day stroll by; nobody asks for things there. Bustum shows trains too. Uber works from the seaside | "Bus street, train sea", "Yes, that's good" (the seaside), "Now do the train to the seaside" |
| D125 | **You can always walk home, but it takes ages.** A footpath sign at the end of the seaside and at the end of the High Street. Free; about a minute from the seaside while two and a half hours go by (half a minute on the clock from the High Street), getting hungrier and sleepier; Enter does not skip it. You arrive by your street's bus stop. Midnight on the way, you fall asleep as anywhere | "I didn't have enough money to get a train home... another way home... it takes ages to walk home", "Just the walk" |
| D126 | **The plane to Italy.** The airport is reached by train from the High Street (the station asks: seaside or airport) or by Uber (£4), and has a footpath home. Flights every one to two hours, some late from bad weather; you wait at Gate 1. A £30 return: paid going out, free coming home, so you cannot be stuck abroad. Italy is a sunny square: gelato (£2, a quarter of your tummy), a pizzeria (£3 a slice, half), a fountain to make a wish, a church bell, people saying "Ciao!". Uber cannot cross the sea. Bustum has Bus, Train and Plane tabs. Chosen by me: Italy (where Dom's real trainers come from), the prices, the return ticket | "Do the plane to a new country", "Now you can do what you want to do" |
| D127 | **The plane to France.** Gate 2 at the airport flies to France, on the same £30 return as Italy. You land at the edge of Paris, where it is always sunset, like magic: grassy plains, the Eiffel Tower and the city small on the horizon, the sun low behind them. A bench to sit and watch the sunset (half an hour goes by, you wake up a little), and a picnic stall that never shuts: a croissant (£2, a quarter of your tummy) or a baguette (£3, half). Uber cannot cross the sea. Spain stays "soon" | "We'll do France first", "Land in Paris, near the end of Paris... grassy plains and midnight sunsets and lovely views", "Always sunset like magic", "A, B and C" |
| D128 | **The plane to Spain, a long road.** Gate 3 at the airport, the same £30 return. Spain is twice as long as France, after the feedback that France was a small road with little to do: a beach end (palm trees, umbrellas, a churros stall at £2 for a quarter of your tummy, three spots to build a sandcastle that stays all day, a swim that wakes you up and makes you hungry) and, through an arch, a town square (white houses, five orange trees that each give one free orange a day, a café with paella at £4 for three quarters, flamenco dancers you can dance with). Sunny by day, dark at night. A hotel at £1 a night: from 7 pm or when worn out, you sleep there and wake in Spain the next morning, fully rested | "Now do Spain", "A sunny beach with palm trees... A and B... make the road really long", "All of them", "A hotel where it costs a pound to stay there for a night" |
| D129 | **A bigger France, and the boat home.** France becomes a long road into Paris, still always sunset: after the plains, a lavender field (pick up to five bunches; each person walking by buys one a day for £1, so you can earn your way home), a river under a stone bridge with a boat to the seaside in England (£7; it drifts across in about forty seconds, and pressing ← and → in turn paddles it there in about twelve), then Paris: a merry-go-round (£1 a ride), a café (hot chocolate £2: a quarter of your tummy and a little more awake), a bakery (pain au chocolat £2), and the Eiffel Tower a stand with a postcard for the season (€1, D152), and the Eiffel Tower (€2 for the lift to see all of Paris). Nothing here shuts. The sunset and the road change with the season., to see all of Paris from the top). Taking the boat home ends the plane ticket. Also: planes fly nose first | "In France it was such a small road and you couldn't do anything", "A, B, C and D... all of them", "Sell flowers to make money to get home", "Paddle the boat and go back to the seaside, but it costs money", "C. Both", "In the middle of five and ten", "The plane went backwards" |
| D130 | **Stay Away: a hotel everywhere.** A hotel at the seaside (Seaview Hotel), on the High Street (Town Hotel), in Italy (Hotel Roma), in Paris (Hôtel Lumière) and in Spain (Hotel Sol, which was £1 a night), so you can always stay the night when you can't afford the ride home. Book a room for tonight on the new Stay Away phone app or at the front desk; check in at the desk for your key; the tiny lift takes you up. Rooms: simple (bed and kitchen) £1 at home, £2 abroad; TV room (adds a TV) £2 / £3; suite (adds a garden, a posh dinner table and a chandelier, posher than your house) £4 / £6; a pound more when the hotel is busy (four guests or more; more come in the evening), when the porters hurry about. Sleep from 7 pm or when worn out; you wake in the room the next morning, fully rested, and the room is no longer yours. Part 1: the kitchen, the TV and the suite's extras are to look at; using them comes in part 2 | "On the phone you can book a hotel... this app called Stay Away", "Every country gets a hotel, including at home", "Cheaper at home, more abroad... depends on how many customers", "Every room has a bed and a kitchen", "A suite... a garden, a very posh dinner table, a chandelier", "The people working there are hurrying around", "Both" |
| D131 | **Stay Away part 2, and the Loyds card.** Book one to seven nights; the room is yours all stay. You pay at the end: on the last morning check out at the front desk, where your Loyds card comes out of your purse and taps the little card machine (walk out, or never come back, and it goes on the card anyway). The Loyds phone app shows what you owe and pays it back, £5 or all of it; owe more than £20 and the card stops until you pay some back, and then a stay is paid from your purse when you book. The kitchen: a fridge of food from that country, full again every morning, fuller in the suite, and anything from your shopping. The TV: sit on the sofa, pick a channel (cartoons, the news, nature), and it calms you down, so the Awake bar goes down, ready for bed. The suite: eat at the posh table and it fills you more; ring for room service (£5 on the card, fills you right up); sit on the garden bench in the sunshine (Awake goes up a little); pick one flower a day for the vase in your room, but not while sat on the bench | "Every day it fills up again... plan how many days you're staying", "You pay at the end on your credit card", "It's called Loyds... you take your credit card out of your purse and you scan it on this mini machine", "Both", "Your Awake bar goes down instead because it's calming you down", "Both a fancy dinner and a room service", "You cannot pick a flower whilst you're sitting on the bench" |
| D132 | **The river boat, with a race.** A river runs under the High Street, between the library and the Town Hotel: a stone bridge, a dock, and a rowing boat to the seaside for £2; at the seaside a little jetty by the pier takes you back. At the dock you choose a calm ride or a race. On the river, ← and → in turn paddle and ↑ ↓ steer round ducks, rocks and logs; bump one and you stop and slow right down for a second ("Quack!"). Drifting takes about thirty seconds, paddling well about ten. In a race another boat takes fifteen: beat it and you get your £2 back. Refresh mid-ride and you are back at the dock you left, with the £2 | "The bridge in the river with a boat to the seaside", "£2 and you can paddle faster", "Yes. A." (both ways), "I think I can choose all of them except D" (a calm ride, things to steer round, and a race) |
| D133 | **Moving up: the first step from the caravan.** The game is built in the order A, B, C: moving up the home ladder, then promotions, then the designer's own ideas. First, two mobile homes: one on your street by the park gate (£150, close to work) and one at the seaside (£200, you sleep even better, but work is a £3 train ride). A Homes app on the phone shows the homes for sale with pictures and what is coming next; you buy at a new estate agent on the High Street. A mobile home is better than the caravan: you sleep better, so the Awake bar runs down more slowly (a fifth slower on the street, a third by the sea); the cupboard holds 40 things, not 20; and a making table to design stamps: pick a picture, a colour and a border. A plain stamp takes 20 minutes and sells for £1, a fancy gold one an hour and £2.50; each day people love one picture, and it sells for double. Waitrose and the post office each buy three a day (M at their doors). Moving abroad, with a moving van, a flight and a new job there, comes next; drawing your own stamps comes later | "A, B and then C", "A bigger cupboard of fridge, you sleep better... there's a little table where you can make things and you can sell it in Waitrose. You can sell stamps at work", "An estate agent, like a new shop on the high street... there's also an app... there'll be some home pictures there", "You can choose where you have your house, so you could move to Spain, you could move to France", "Get a new job in that country", "Go ahead, start with piece one", "Either on the street or by the seaside", "That sounds perfect", "Both pick and mix first and drawing later", "Both. Favorite cheats day and fancy ones take longer" |
| D134 | **Moving abroad, part 1: homes abroad, the van and euros.** Every home can be in England or abroad: there is now a mobile home in Italy, France and Spain too (£150 each). The moving van brings your things: £10 within England, £40 to or from abroad; you fly yourself, on the usual £30 return. A mobile home can be moved for just the van and any difference in price; you never move down. Two purses on the phone: your purse (pounds) and your E-purse (euros), at £1 = €1.20. Swap in the Wallet app any time for a 50p fee, or free at the money shop at the airport. Abroad, everything is paid in euros from the E-purse (food, rides, the boat home, lavender sales); plane tickets and hotels stay in pounds. Part 2 is the jobs abroad (the café in Paris, the churros stall, a gelato shop), paid in euros, with customers greeting you in their language | "Every home can be located in England or abroad", "Jobs at the face is already there, like the cafe", "Both" (euros and a new language), "Cheap and fair to move it. 10 pounds to move to England and 40 to move abroad. That's the flight for you, which is 30", "You have two different purses on an app on your phone. One purse is just purse and the other purse is E-Pars. And then on the Lloyds there's E-Loids", "Both the app with the fee and the airport free", "Pick from three ones like Bonjour, Hola or Ciao and Hello" |
| D135 | **E-Loyds pays for everything abroad.** A second Loyds card, in euros. Abroad, food, rides and the boat home come out of the E-purse first; when it runs short, E-Loyds pays. Hotels abroad are now in euros (€2, €3 and €6 a night) and go on E-Loyds, as hotels in England go on Loyds. E-Loyds stops working once you owe more than €24 (the same as Loyds' £20); you pay it back from your E-purse in the Loyds app, which shows both cards. Replaces D134's "hotels stay in pounds" | "everything." (asked what E-Loyds should pay for: food abroad on credit, or hotels abroad in euros) |
| D136 | **Jobs abroad, part 1: the Café de Paris.** You ask for a job at the café itself (Enter, then J) and have a short interview: one money question in euros and one language question. Then W works a shift: five customers, each saying hello in their own language (Bonjour, or "Hello" from an English tourist); pick the right word from three for a €1 tip, or the customer teaches you the word, with no tip. Then serve from a menu of six and count the change in euros. Pay is €20, €30 or €40, more than at home because it is harder, into the E-purse. A job abroad is kept apart from your job at home, so you can have both. Part 2 is the churros stall in Spain and the gelato cart in Italy | "B, have a short interview there first. Like the job offers at home", "a mix of money questions and language questions", "The customer teaches you the right word but you get no tip", "just the words bonjour hola and ciao and hello", "More than home because it's harder. So like 20, 30 or 40 plus a one pound tip" (made €1, as pay abroad is in euros), "Small menu of like five to six things", "Just go ahead, start building it" |
| D137 | **Jobs abroad, part 2: the churros stall and the gelato cart.** The same job as the Café de Paris, in Spain and Italy. Customers say "Hola" or "Ciao" (or a tourist's "Hello"). The churros stall sells churros, chocolate dip, orange juice, paella and an ice lolly; the gelato cart sells five flavours of gelato and a cone with sprinkles. Like their food, the stall and the cart shut at night, and offer no job then | "Yes, build them" |
| D138 | **Promotions at work, part 1: the ladder and stacking shelves.** At your job at home, good shifts (any that are not lazy) move you up: 5 to Supervisor, 10 more to Manager, 15 more to Boss. Each step pays £10 more a shift (Boss: £40, £50 or £60), wears something smarter (a silver star, a gold star, then a suit and tie) and unlocks new work: Supervisors stack shelves, Managers check deliveries, the Boss trains new staff. Four lazy shifts in a row drop you a step; losing the job starts you again as Staff. The boss tells you at home time; as Boss, the old boss and the bodyguard step aside. Part 2 is checking deliveries, part 3 training new staff | "Mmm, letter A" (enough good shifts), "You can get like A, B and C. It's like all of them really" (more pay, a title and uniform, new work), "Three steps", "No, I wouldn't change any of them, they're perfectly fine" (the new work), "10 pound more in each set", "5, 10, then 15, so it gets harder", "After four lazy shifts in a row" |
| D139 | **Promotions, part 2: checking deliveries.** Managers and up can check deliveries (D at the work door). The lorry brings boxes in a jumble; the delivery note lists three things and how many were ordered. Press the number of the line that is short, or 4 if everything is here. A wrong answer is a mistake and you count again. Six deliveries a shift, lunch after three | "Yes, build it" (to building checking deliveries next, as agreed in D138) |
| D140 | **Promotions, part 3: training new staff.** The Boss can train a new worker (N at the work door). The new worker serves five customers at the till, each in three steps (scanning, a word, the change); stop a wrong step with Space, then pick the right tip from three. A wrong stop, a missed mistake or a wrong tip is your mistake. They make 3, then 2, then 1 mistake a shift. After three training shifts they are trained: a £50 bonus, they become your helper, and a new worker arrives. A helper works one shift a day for you at half pay (R at the work door) | "Both" (spotting mistakes and giving the right tip), "Yes, they get better each shift", "Both, then a new worker arrives" (a bonus and a helper), "Three shifts, so it's quick", "Half pay since you're resting", "Yeah, go ahead. Start building it." |
| D141 | **Your own car, part 1: getting it and driving.** The post office gives you a car for free after five van rounds. The My car app on the phone drives you anywhere with a road (your street, the High Street, the seaside, the airport, home; never over the sea). Driving is seen from above on three lanes: keep the car balanced in its lane, keep to the speed limit, stop at red lights. Speeding and red lights are £10 fines, sent as a message to your phone. A blue sign says where each lane goes; the wrong lane takes you to the wrong place. Part 2: petrol, worn tyres (£25 on a busy day, £20 on a quiet one) and breaking down. Part 3: a £300 electric engine, charged at home for £3, that goes further | "Hopefully we go a car, your own car to drive around first and then Sainsbury's after", "The post office van round gives you the car", "Five rounds, so it takes a little while", "Both" (drive anywhere fast, and new places), "you have to keep the balance between the right and the left and you have to get in the right lanes and you have to stop at the red lights", "if you're in the wrong lane you just go to the wrong place", "You get a fine of ten pounds", "the car can get you anywhere that doesn't involve going over water", "Yeah, go ahead and start building it." |
| D142 | **Your own car, part 2: petrol, tyres and breaking down.** A full tank lasts four drives and costs £15 at the petrol station; tyres wear out after ten drives, and new ones cost £25 on a busy day or £20 on a quiet one. Worn tyres brake badly, so you can slide through a red light and be fined, and they can go flat. Running out of petrol or a flat tyre leaves you stuck: the breakdown truck takes you to the petrol station for £20 and an hour of your day. The petrol station is a place the car drives to | "It's hard to drive and it can break down and car uses a petrol", "It wears out after lots of driving and you need to replace tires otherwise it's most likely to break down or it will just slip through a red light and then you'll just get a fine", "Maybe new tires should be a little bit lower", "if those are people who bought them maybe 25 or maybe if barely anyone's bought them that day 20", "Yes, build it" |
| D143 | **Your own car, part 3: the electric engine.** £300 at the petrol station turns your petrol car electric. A full battery goes twice as far as a tank (eight drives). You plug it in at a charger outside your front door for £3; it fills over two hours, or while you sleep, and the car stays at home while it is charging. The petrol station has a fast charger: £10, full at once | "You start with petrol and then you move to electric if you pay for an electric engine", "You just go home and you have to put it on charge", "it's also cheaper to fill", "It's like outside the front door and you just need to plug it into charges. And it goes a bit, quite a bit further before it needs filling", "Yes, build it" |
| D144 | **The look goes soft, like Bluey, and the seasons turn.** The scenery is soft and rounded, with texture, depth and glowing light: snowy and cosy in winter, blossom in spring, sunny and bright in summer, falling leaves in autumn. Each season lasts four days. The street is first; the panels and words, the signs, the other places and then the characters follow, one at a time. For the scenery this takes the place of D40's flat colour with no shading, and D33's snow now comes in winter; the characters keep D40 until they are planned | "The one I fancied was bluey because it was soft and it was beautiful", "Can you do like everything in Bluey's style? In winter, it would be snowy and cosy. In the summer, it would be sunny and bright", "it changes a different season as the days go by", "Yeah, go ahead start with the street for now" |
| D145 | **The shops go soft, and dress up for a party each season.** Winter keeps Christmas. Spring is Easter, with a big bunny and a basket of painted eggs; summer is a beach party, with a palm tree and a smiley sun; autumn is a friendly Halloween, with pumpkins and a smiley ghost. Only what a shop wears changes: what it sells stays the same | Chose "Parties" over nature or a bit of both; "Yes, the shops" |
| D146 | **Decorate your home, for cosy stars.** The Big Home Shop, a really big shop on the High Street, and an app on the phone sell the same twelve things at the same prices (£5 to £80): comfy things, fun things and pretty things. The van brings them the next morning, whichever way they are bought. You put each one anywhere you like in your room, and can move it or put it away. Everything you put out makes home cosier and earns stars, and each star means the Awake bar goes down more slowly: up to three in the caravan and five in a mobile home | Chose "Cosy stars" over things you use or just for looking at; "A new like a shop on the road, like a home shop, it's a really big shop though. And you can also order things on your phone too", "Both the same", "Put it anywhere", "Comfy things, Fun things, Pretty things", "Yes, build it" |
| D147 | **A faster car on a longer road, with fairer fines.** The road is four times longer and goes by more than twice as fast for the same speed on the dial, with limits of 40, 50 and 60, so a trip still takes about half a minute but feels quick. Going too fast is a big "Slow down!" first, and a fine only if you carry on for four and a half seconds, at most one a trip (it was one a zone after a second and a half). The steering is gentle, the car wanders half as much, each traffic light is told about before you can see it, and the lane signs come twice. A red light is still £10, and petrol and tyres last as many drives as before | "when you're trying to drive it, it's too hard and you go super slow. If we make the road longer, the car can go faster, quicker, and you don't get a fine so easily", "Yes, build it" |
| D148 | **Really big rooms, with empty space to fill.** The room at home goes on past the front door: twice as long as the screen in the caravan and three times in a mobile home. The new part has only a floor, a wall, windows and lamps; the bed, the kitchen, the desk and the door stay where they were. The screen follows you, or the thing you are moving. From outside a home looks as small as before | "I realised my room was too small to put anything else in it. So can you solve that problem for me? Making the rooms are like really big and there's like empty space that you can just fill up", "Yes, build it" |
| D149 | **New people: tall, slim and soft, with faces and walks that show how they feel.** Everyone in the game has the new look and keeps their own hair, skin and clothes. You look happy when your Tummy and Awake bar are fine, extra happy for a few seconds after something good (being paid, eating, being trusted more), sleepy with droopy eyes and yawns, hungry with a hand on your tummy, and cross for a few seconds after something bad (a fine, losing reputation, the boss telling you off). Happy people bounce as they walk; everyone else goes gently. Other people have moods too: most are happy, a few sleepy or grumpy. In our own style, not a copy of anybody else's characters. Replaces the body and face in D40 | "I chose the tall and soft and then I do like the faces that you've given them but they all look so fat", "I like the happy one like depends on how you're feeling", "Yes, just like that", "Bouncy or gentle, depending on your mood", "Yes, build it" |
| D150 | **Soft Italy, with season postcards to collect.** The first place abroad to go soft, and it follows the seasons in its own way: twinkly lights and a Christmas tree by the fountain in winter, with a dusting of snow only on the far mountains; blossom and full balconies in spring; sunflowers and washing on the lines in summer; golden hills, grapes and pumpkins in autumn. The square is longer, so the mobile home no longer stands over the gelato cart. A stand sells one postcard, €1, only the one for the season it is; miss it and you wait for that season to come round. They hang on your wall anywhere, each makes home a bit cosier, and all four turn to shiny gold frames. The phone shows the ones you have and the ones still to find. Spain and then France come next, each with four of its own | "Yes, their own way" (the seasons abroad), "Yes, postcards", "Yes, build it" |
| D151 | **Soft Spain, with four postcards of its own.** Spain follows the seasons in its own way: a cosy beach in winter with no snow, fairy lights wound round the palm trees and a campfire on the sand; kites, a picnic and white blossom on the orange trees in spring; umbrellas, beach balls and a sparkly sea in summer; big waves with surfers, golden light and paper lanterns in the square in autumn. The mobile home has a space of its own, away from the palm trees and the lifeguard tower. The postcard stand is in the square by the café and works as in Italy (D150): €1, one for the season it is, four to collect for gold frames. The phone has a page for each country. France comes next | "Yes, plan Spain", "Buy them" (rather than win them in a flamenco dancing game), "Yes, build it" |
| D152 | **Soft France, always at sunset, and the golden plane ticket.** Everywhere in France is redrawn soft, and the sunset that never ends (D127) is a different one each season: pink and purple with snow, a Christmas market and lights on the Eiffel Tower in winter; peach with pink blossom along the river in spring; big and golden with bright lavender and hot air balloons in summer; deep orange and red with leaves drifting past the tower in autumn. The windows of the mobile home there show the same sunsets. The postcard stand is near the tower and works as in Italy (D150). All 12 postcards, in any order, win the golden plane ticket: every flight is free for ever. The van still costs money and planes can still be late. The rooms you work and ride in come next | "Yes, plan France", "Golden plane ticket" (what to win for all 12), "Yes, build it" |
| D153 | **Soft rides, the spotting book, and a fox cub.** The bus, the train, the plane, the Uber, the long walk home, the river boat and the boat from France are redrawn soft: they follow the season and the time of day, and what goes by fits where you are going. The bus and the Uber ride for about 8 seconds, the train 11 and the plane 12; Enter still gets you there sooner. Special things go past on some rides, and Space while one is there puts it in the spotting book, a new app on the phone. A miss comes back another day, and a wrong press costs nothing. All 12 win a fox cub that lives in your home, wherever home is, and you can stroke it. Prices, timetables, late buses, paddling, racing and driving your own car are as they were. The hotels and then the work rooms come next | "Rides first", "Spot things", "A pet at home", "Yes, build it" |
| D154 | **Soft hotels, with a pool and a diving board.** The lobby, the lift and the bedrooms of all five hotels are redrawn soft, each in its own style: Seaview blue and white with shells, the Town Hotel cosy with a fireplace, Hotel Roma warm stone and arches, Hôtel Lumière pink and gold, Hotel Sol white with bright tiles. The windows show the season and the time of day, and the lobbies change with the season. Every hotel has a pool, free for guests with their key and open until nine at night; the lift asks where to. On the diving board, press Space as the board dips, three times, to go up high; hold Space to somersault; let go in time to go in straight, or it is a belly flop. Three judges mark the bounce, the somersaults and the splash, and the mark out of 10 is their average. Three dives a day, ten minutes and a bit of tummy each. A perfect 10 makes that night free, once a day: off the bill, or money back if you have paid. Prices, booking, the cards, the fridge, room service, the TV, the garden and sleeping are as they were | "Yes, plan hotels", "A swimming pool", "Diving board", "A free night", "Yes, build it" |
| D155 | **The boss's jobs go soft, with surprise boxes.** Stacking shelves, checking deliveries, training new staff and the job office are redrawn soft: a bright shop aisle in the shop's own colour, a yard with a big lorry and the real season and light, a cosy till with a new worker who starts nervous and ends proud, and a waiting room with a sofa, plants and a big desk. On some shifts of shelves or deliveries (never more than one a shift) a box wobbles; Space opens it. Inside is a lost animal (a kitten, a duckling), a silly mix-up (100 rubber ducks, a teddy as big as you) or a thank you present (chocolates, flowers). The kind choice wins a treasure for your home; the cheeky one gives £5 or £10, a full tummy, or an animal that knocks things over for you to tidy, and that surprise can come again. Pay, mistakes, promotions, helpers, lunch and the interview questions are as they were | "Yes, plan work rooms", "The boss's jobs", "Surprise boxes", "A lost animal", "Silly mix-ups", "A thank you present", "Treasures for home", "Yes, build it" |
| D156 | **The tills and cafés go soft, and abroad you make the food.** The shop tills, the post office counter, the Café de Paris, the churros stall, the gelato cart and the staff lunch room are redrawn soft, with a round-buttoned calculator and a soft card for the bell. Abroad you look out from under your own awning at the place itself, in its season. Each customer there wants one special thing: pick what goes in it (two fillings for a crêpe, a topping for churros, two flavours and a topping for gelato), then hold Space to pour, dip or scoop and let go at the dotted line. Perfect is a €2 tip, nearly is €1, and messy or the wrong things is no tip, but they still eat it and it is never a mistake. The clock stops while you make it. Hellos, change, pay, mistakes, lunch and interviews are as they were | "Yes, plan them", "Make the food", "A mix of both", "Yes, build it" |
| D157 | **Soft baking and post, and your own recipe book.** The bakery kitchen (a warm wall, a glowing oven, four big bowls, shelves that fill up as you bake), letter sorting (soft sacks, a wall of letters, a pretty envelope) and the post van (a round red van on a street of twelve little houses, in the real season and light) are redrawn soft. After each baking shift you get one go at a secret bake: pick one of eight riddles, choose the two things to mix, bake it and take it out golden. Right, and it goes in your recipe book; wrong is a funny flop, and that riddle gets a better clue next time. Raw or burnt just goes back in, a mix you have tried before does not cost your go, and you can skip it. The bakery sells every bake you have found from a stand with your name on it, and each morning you get 50p for each one sold, even if you work somewhere else. The orders, letters, round, pay, mistakes, lunch and earning the car are as they were | "Yes, plan them", "Your own recipes", "The bakery sells it", "Follow clues", "Yes, build it" |
| D158 | **Sainsbury's, with a clothes corner, clothes for the weather, and a job dressing the customers.** Sainsbury's opens on the High Street: big, soft and orange, cheaper than Waitrose, but you travel to it. Past the tills is a clothes corner with twelve pieces, a hat, a top and shoes for each season, £5 to £18. You try them on in a changing room with a mirror, keep them for good, and change at a wardrobe at home. They show everywhere except at work. Clothes that suit the season keep you awake longer, all three most; the wrong ones make you shiver or too hot, and you tire sooner; your own clothes are just OK. The job is got at the job office like the others, in an orange uniform, with the till, the boss's jobs, and one of its own: ten customers say where they are going, you pick a hat, a top and shoes, and they come out of the changing room in them. A silly outfit is a mistake, and you try again. Trips after lunch mix two seasons | "Yes, plan Sainsbury's", "A clothes corner", "Right for the weather", "Dress the customers", "Yes, build it" |
| D159 | **Rae's story missions, and her own parcel shop.** The first character's six missions are built, for Rae. Somebody with a gold star comes to find her on the street once people trust her enough, so kind things bring the next one closer and keeping letters or stealing pushes it away; it no longer takes a new home (this changes D95 and D99 for her). People act each one out like a cartoon, with speech bubbles, hugs and happy tears, and a photo goes in a memory book on the phone. The present (at -30 reputation), five letters for free (0), the lost scooter (50), the angry neighbour's three exact things (75), the sorry party in her own room (90), and the opening of Rae's Parcels (100). The shop costs £1,000 and she runs it herself: the smallest box, the exact label, the right door on her scooter. No boss and no firing; quick pays more, and a parcel that goes wrong is not paid. She keeps the scooter to ride on the streets. Everybody else's story is still to come | "Story missions", "Rae", "When people trust you", "You run it", "Like a cartoon", "Yes, build it" |
| D42 | The game is called **Life**, and it is one game, not two: you go to the shops in real life, where you both work a list and spot a bargain | The designer's correction to an earlier framing of mine |
| D43 | **Every shopper has their own shopping list.** The crowd is the market, and the crowd is the clock — dawdle and they take your items | Demand has to come from somewhere real |
| D44 | **You see what people take, never how much money they have** | "If you saw how much money they had you wouldn't sell to the rich people — they just want it cheaper" |
| D45 | **Staff restock the specials.** A **red price** is a special; a **blue price** has gone up | The shop wants specials gone, so they never run out; scarce things do |
| D46 | **The till refuses more than two of anything** | "If somebody's taken all of the stuff that I need, that'd be a bit unfair" |
| D47 | **The receipt separates what the list cost from what the trading stock cost** | Stage two needs a cost basis to trade against |
| D39 | **Prices rise as stock runs down** — the last one costs most | Scarcity is what makes a crowd racing you for something expensive as well as annoying. It also sets up selling and trading on the street |
| D40 | (people replaced by D149) **The look follows Toca Boca's direction**: flat bright colour, no outlines, no gradient shading, big round heads, bodies wide at the shoulders tapering to the waist, a face of two or three marks | Asked for by name. The direction only — the characters are our own |
| D41 | **Three shelves, not four** | Four put the top shelf above head height, which is why the arm had to stretch |
| D34 | **One product per variant** — no size choice, no multipacks | "There's only one ruby red lipstick. It doesn't matter how much the quantity is on the inside." The exactness that matters is the name |
| D35 | **Arms are straight** — a limb lifts from the shoulder and comes back down, with no elbow | "It doesn't even need to have a bendy part of the arm, just straight up, straight back down and attached to the shoulder" |
| D36 | **You see the whack** when you shove someone | "You should be able to see the arm whacking them" |
| D37 | **Click a product out of reach to read about it** | "You can read about the product, get information" |
| D38 | **You may leave the shop only with an empty basket** | You pay before you walk out |
| D31 | **The room's own walls are painted**, a different colour behind every section and a shade apart on each side | "I didn't mean the shelving walls, I meant the walls you see all around" |
| D32 | **Shelf labels and the list always say the whole name** | "It says Midnight and Coral and it doesn't say the full name" — and the whole game is reading the name exactly |
| D33 | **Snow on the ground and in the air** | — |
| D30 | **A proper entrance** — doors, an inflatable Santa, a dressed tree with presents, Merry Christmas banners | — |
| D25 | **Everything moves and everything casts a shadow** — walk cycles, breathing, lit ceiling panels, light pooling on the floor, a tinted backboard per aisle | The shop read as dull because nothing moved and everything was one colour |

## Chapters

Each chapter must be fun on its own before the next begins. Nothing from the interview is
dropped; it is ordered.

| Chapter | Content |
|---|---|
| 1 | Character select (10 presets) → one Superdrug, easy difficulty → exact shopping list → shelves high and low → shoppers blocking the aisle → budget → till scan → receipt |
| 2 | Home (shed/mobile home), furnishing it, and travel priced by distance (walk, bus, taxi, train, plane, helicopter) |
| 3 | Trading — approach a shopper and ask for a swap |
| 4 | Family and friends, controllable, with real spoken voices |
| 5 | Fun fair — rides, games, and a stall to sell surplus stock |
| 6+ | Illness and hospital, cooking and washing, parties, seasonal updates (Christmas, Halloween, Easter), businesses and factories |

### Chapter 1 scope boundary

In scope: character select, one shop interior, list generation, shelf browsing, crowd
obstruction, money, till scan, receipt, surplus kept in the bag.

Deliberately out of scope: home, travel, trading, voices, day clock, reputation, pets.

## Shop difficulty model

Difficulty is data on a shop, per D6. The axes a shop sets:

| Axis | Easy (posh) | Hard (corner shop) |
|---|---|---|
| Aisle width | Wide — easy to pass | Narrow — you squeeze |
| Label size | Large | Small |
| Shoppers | Few | Many |
| Decoy density | Few lookalikes per shelf | Many near-identical variants |
| Price multiplier | High | Low |
| Travel cost from home | Usually high | Usually low |

## Technology

- **Plain HTML, CSS and JavaScript ES modules. No build step, no framework.** It opens by
  running one static server command; arrow keys work natively; it runs on a computer and an
  iPad.
- **Canvas 2D** for rendering, with art authored as SVG path strings drawn through `Path2D`.
  This keeps art editable as readable path data while rendering through one canvas.
- **All art is code** (`[author]`, ratified): no raster assets. Every draw goes through a
  single sprite boundary so raster art can replace code art later without touching game logic.
- **Content is data** — shops, products, lists, prices and character presets live in
  `game/data/` as plain files, so adding a product or a shop is a data edit, not a code change.
- Spoken dialogue in Chapter 4 uses the browser's built-in speech synthesis.

## Chapter 1 mechanisms

Each claim below names the symbol that implements it and the test that holds it. Drawing is
not tested; it is checked by looking at it, and is marked as such.

### Exact match

**Property** — an item satisfies a list line only when variant, size and pack all match.
**Where** — `game/src/engine/catalogue.js` (`expandFamily`, which builds the identity) and
`game/src/engine/list.js` (`buildReceipt`).
**Proven by** — `game/tests/list.test.mjs` (`an exact match is correct and a lookalike from
the same family is not`).

### The receipt names the near miss

**Property** — a failed line shows the same-family item that was grabbed instead, so the
receipt can say what should have been taken.
**Where** — `game/src/engine/list.js` (`buildReceipt`, second claim pass).
**Proven by** — `game/tests/list.test.mjs` (`a correct item is never spent on another line
when a lookalike is also in the bag`).

### Wrong items are kept, not lost

**Property** — anything not matching a line exactly becomes surplus the player keeps.
**Where** — `game/src/engine/list.js` (`buildReceipt`).
**Proven by** — `game/tests/list.test.mjs` (`a wrong item is kept as surplus rather than
lost`, `a lookalike adopted onto a line is still kept as tradeable surplus`).

### The till cannot overdraw

**Property** — an item that would take the player past their money is left at the till.
**Where** — `game/src/engine/list.js` (`buildReceipt`).
**Proven by** — `game/tests/list.test.mjs` (`an item that would overdraw the budget is left
at the till, not charged`).

### Every list is completable

**Property** — a list is always the shop's list size and always affordable, even for the
poorest character.
**Where** — `game/src/engine/list.js` (`generateList`).
**Proven by** — `game/tests/list.test.mjs` (`a list reaches the shop’s list size on the
smallest starting budget`).

### Difficulty is data on the shop

**Property** — price, slot width, label size, crowd size and decoy rate are shop fields, not
level numbers (D6).
**Where** — `game/data/shops.js` (`SHOPS`).
**Proven by** — `game/tests/catalogue.test.mjs` (`a shop multiplier changes the shelf price`).
**Not covered** — `slotWidth`, `labelScale`, `shopperCount` and `decoyChance` change only how
the shop feels; no test holds them.

### You can always get past a shopper

**Property** — leaning on a shopper moves both of you; after about a second they shove you
back, but the net movement is still forward, so the aisle is never impassable (D19).
**Where** — `game/src/engine/crowd.js` (`pushPast`, `nudge`).
**Proven by** — `game/tests/crowd.test.mjs` (`leaning on someone still gets you past them,
which is the point`, `pushing for too long gets you shoved back and staggered`).

### A shopper's grab takes time and is visible

**Property** — a shopper reaching for a slot takes about a second and removes exactly one
item, and never takes from an empty slot, so you can see someone going for the last one and
try to beat them to it.
**Where** — `game/src/engine/crowd.js` (`updateShoppers`).
**Proven by** — `game/tests/crowd.test.mjs` (`a shopper reaching for a slot takes exactly
one item when the reach completes`, `a shopper never takes from an empty slot`).

### Seasonal stock is data

**Property** — a product family marked with a season is stocked only when the shop is
running that season, so a Christmas update adds products without touching shop code (D22).
**Where** — `game/data/products.js` (`FAMILIES`), `game/src/engine/catalogue.js`
(`catalogueFor`).
**Not covered** — no test; the seasonal filter is checked by looking at the shelves.

### An arm cannot stretch

**Property** — a reaching arm is one straight limb of fixed length that lifts from the
shoulder, with no elbow (D35). It reaches as far as it reaches; the body rises on its toes for
a high shelf.
**Where** — `game/src/art/effects.js` (`drawReachArm`),
`game/src/art/character.js` (`ARM_REACH`, `shoulderPoint`).
**Not covered** — no test; geometry judged by eye.

### Everything on a shelf is within reach

**Property** — shelving stands just above head height, so all three levels can be reached
from the floor (D24).
**Where** — `game/src/engine/world.js` (`LAYOUT`).
**Not covered** — no test; a change to `LAYOUT` or `ARM_REACH` can break it silently.

### Leaving never loses the run

**Property** — at the door an empty trolley walks out to the street and a full one is told to
pay; leaving with nothing bought keeps money and stock exactly; the receipt ignores keys for a
moment so it cannot be skipped unread; the street puts you clear of the shop door.
**Where** — `game/src/engine/flow.js` (`doorAction`, `leaveShop`, `canLeaveReceipt`,
`streetSpawnX`), `game/src/engine/scenes/shop.js` (`useDoor`, `walkOutside`).
**Proven by** — `game/tests/flow.test.mjs` (all seven).

### A refresh resumes the run

**Property** — a run is saved every moment and on leaving the page, and rebuilt from the
seed it was made from with what has changed laid over it: shelves, shoppers, trolley, stock,
money, and the street with its people. Saving fails quietly where the browser refuses it.
**Where** — `game/src/engine/save.js` (`snapshot`, `restore`, `writeSave`, `readSave`).
**Proven by** — `game/tests/save.test.mjs` (all nine).
**Not covered** — a shopper or person mid-reach resumes standing, not mid-reach.

### What the street will pay

**Property** — interest is strongest for someone who missed out in the shop, weaker for
someone still looking, and nil otherwise. Every ceiling is measured against the shop's normal
price, never what you paid (D54). Nobody pays more than they have. An offer at or under
their ceiling sells; above it costs patience, and three refusals end the conversation.
**Where** — `game/src/engine/trade.js` (`interestIn`, `reservePrice`, `offerOutcome`,
`streetBase`, `sellTo`), `game/src/engine/street.js` (`peopleOutside`).
**Proven by** — `game/tests/trade.test.mjs` (`the street prices against the shop's normal
price, so overpaying can lose money`, and the interest and ceiling tests).

### Nothing you carry is worthless

**Property** — the second-hand shop buys any item for half its normal price, always more than
nothing and always less than someone who wants it would pay.
**Where** — `game/src/engine/trade.js` (`secondhandOffer`, `SECONDHAND_RATE`).
**Proven by** — `game/tests/trade.test.mjs` (`the second-hand shop buys anything, for something
but less than a keen buyer`).

### The corner shop is cheap enough to start again from

**Property** — everything in the corner shop is cheaper than in Superdrug, and its cheapest
thing costs under a pound; the street values it at its normal price.
**Where** — `game/data/shops.js` (`SHOPS`), `game/src/engine/trade.js` (`streetBase`).
**Proven by** — `game/tests/world.test.mjs` (`with under a pound there is still something to buy
in the corner shop`, `the corner shop is cheaper than Superdrug for the same thing`),
`game/tests/trade.test.mjs` (`something bought cheap in the corner shop is worth its normal
price on the street`).

### Your own shopping lists

**Property** — the desk shows each thing a shop sells once, by aisle, narrowed by every word
typed; a list holds up to eight things, each once, and ticking again takes it off; you carry
two, and writing for the same shop carries on while another shop starts afresh; in a shop a
list keeps only what that shop sells and says how many it does not; the lists in your hands are
saved, and a trip on your own list comes back on it. Leaving the till on your own list takes
everything you paid for home; on a random list only the extras.
**Where** — `game/src/engine/flow.js` (`leaveShop`), `game/src/engine/lists.js` (`MAX_ITEMS`, `pickable`, `aislesOf`, `startWriting`,
`toggleItem`, `listForShop`), `game/src/engine/home.js` (`HOME_SPOTS`),
`game/src/engine/scenes/home.js` (`updateDesk`), `game/src/ui/desk.js` (`drawDesk`),
`game/src/engine/scenes/street.js` (`shopWith`, `shopWithList`),
`game/src/engine/scenes/shop.js` (`startRun`), `game/src/engine/save.js` (`snapshot`, `restore`).
**Proven by** — `game/tests/flow.test.mjs` (`a list you wrote yourself comes home with you; a
random list is someone else's shopping`), `game/tests/lists.test.mjs` (all four), `game/tests/save.test.mjs` (`the lists
in your hands are saved, a trip on your own list comes back on it, and bad lists are dropped`).

Choices I made where the designer did not say, to check with them: a list goes into the shop
with you and is used up there, while the other stays in your hand; a list for a shop that sells
none of it, or an empty one, is turned away at the door; things a shop does not sell are left
off for that trip and you are told how many; X at the desk tears a list up; at your own
workplace, "shop" offers the same choice.

### The bakery

**Property** — the bakery sells loaves, rolls, croissants, doughnuts, sausage rolls, cupcakes,
pies and birthday cakes at the agreed prices, each in more than one flavour, so every shelf has
lookalikes; its door is on the street and you come out of it.
**Where** — `game/data/products.js` (`FAMILIES`), `game/data/shops.js` (`SHOPS`, `bakery`),
`game/src/engine/street.js` (`FRONTS`), `game/src/art/product.js` (`roll`, `croissant`,
`doughnut`, `cupcake`, `cake`, `sausageroll`, `pie`), `game/src/art/shop.js` (`AISLE`).
**Proven by** — `game/tests/catalogue.test.mjs` (`the bakery sells the agreed things at the
agreed prices, each in flavours`), `game/tests/street.test.mjs` (`the street has a door into
each shop, the second-hand shop, the office, the post office and the park`, `you come out of the
door of the shop you went into`).

Choices I made where the designer did not say, to check with them: four aisles (Bakery,
Pastries, Cakes, Savoury); small like the corner shop with a list of four; rolls sit in the
bread aisle, so Waitrose sells them too. As in every shop, the last few on a shelf cost more.

### Requests

**Property** — at most two requests at once, never two for the same thing, each paying more
than its shop price; only the exact item is accepted, and delivering pays, takes the item,
raises reputation and ends the request. Someone with a request is the person you talk to when
they are in reach.
**Where** — `game/src/engine/requests.js` (`topUpRequests`, `requestReward`, `deliver`),
`game/src/engine/street.js` (`placeRequesters`, `nearestPerson`).
**Proven by** — `game/tests/requests.test.mjs` (all six), `game/tests/street.test.mjs`
(`someone with a request is the one you talk to when they are in reach`).

### You can read the street

**Property** — each person's most-wanted thing is what they missed out on, else what they are
still looking for; the person next to you says it aloud, and the selling box marks which of
your stock they would buy and opens on one of them.
**Where** — `game/src/engine/trade.js` (`wantedItem`, `wantLine`, `buyableFrom`).
**Proven by** — `game/tests/trade.test.mjs` (`what a person most wants is what they missed out
on, before what they are still after`, `a person says what they want, and someone who wants
nothing says so`, `the selling box knows which of your stock this person would buy`).

### A keen buyer says yes within three tries

**Property** — the asking price opens above anything a browser would pay, but low enough that
anyone who missed out agrees within their three tries if the player comes down one step at a
time. A step is about a twentieth of the price, never under 10p (D55).
**Where** — `game/src/engine/trade.js` (`suggestedAsk`, `OPENING_MARKUP`, `priceStep`).
**Proven by** — `game/tests/trade.test.mjs` (`anyone who missed out says yes within three
tries, coming down a step at a time`, `the opening price is more than someone only browsing
will ever pay`).

### Profit is measured against what you actually paid

**Property** — profit on a sale is the sale price less the price paid in the shop, so
overpaying for a scarce item can lose money.
**Where** — `game/src/engine/trade.js` (`profitOn`).
**Proven by** — `game/tests/trade.test.mjs` (`profit is measured against what the shop
charged, not the usual price`).

### The crowd is the market

**Property** — every shopper carries their own list, some of it overlapping the player's;
demand for a product is the number of shoppers who still want it, and falls as they get it.
**Where** — `game/src/engine/world.js` (`giveShoppersLists`, `demandFor`),
`game/src/engine/crowd.js` (`nextWanted`, `updateShoppers`).
**Proven by** — `game/tests/world.test.mjs` (`every shopper carries their own list, and
some of it is the player's`, `demand counts the shoppers who still want a thing, and drops
when they get it`).

### Red is a special, blue has gone up

**Property** — a price below the usual one is a special and prints red; a price pushed above
it by scarcity prints blue. Staff keep the specials restocked, so they stay cheap.
**Where** — `game/src/engine/world.js` (`priceState`, `livePrice`, `pickSpecials`),
`game/src/engine/crowd.js` (`updateStaff`).
**Proven by** — `game/tests/world.test.mjs` (`a special is cheaper than usual and shows red;
scarcity shows blue`).

### Two per customer

**Property** — the till will not sell more than the shop's limit of any one product; the
rest is refused and named on the receipt.
**Where** — `game/src/engine/list.js` (`buildReceipt`), `game/data/shops.js`
(`maxPerCustomer`).
**Proven by** — `game/tests/world.test.mjs` (`the till refuses more than the shop allows of
any one thing`).

### What you pay is what the label said

**Property** — a product gets dearer as its stock falls, up to the scarcity premium when it
sells out; but the price is fixed at the moment you pick it up, so the till never reprices
your trolley behind your back (D39).
**Where** — `game/src/engine/world.js` (`scarcityOf`, `livePrice`),
`game/src/engine/scenes/shop.js` (`takeFrom`), `game/src/engine/list.js` (`buildReceipt`).
**Proven by** — `game/tests/world.test.mjs` (`a product gets dearer as the shelves empty,
and costs most when it is the last one`, `you pay what the label said when you picked it
up, not what it costs later`).

### A limb never detaches from its body

**Property** — one place works out where every shoulder, elbow, hand, hip, knee and foot is, and
both the drawing and anything carried read it, so a shoe goes with its leg and a bag with its hand.
No arm or leg gets longer in any walk, mood, dance or yawn.
**Where** — `game/src/art/pose.js` (`jointsOf`, `poseAngles`), `game/src/art/character.js`
(`drawCharacter`, `handPoints`).
**Proven by** — `game/tests/mood.test.mjs` (`no arm or leg ever stretches, whatever you are
doing`); the drawing is checked on `game/rig.html`, which draws every character across the walk
cycle, both reaches and every mood.

### Your face and your walk show how you feel

**Property** — your mood comes from your Tummy and Awake bar, except for a few seconds after
something good or bad, and it shows wherever you are drawn (D149). Opening a save or starting a
game is not a feeling. Happy people bounce; sleepy, hungry and cross ones walk gently. A hand
goes to a hungry tummy only when standing still with empty hands. The crowd's moods are part of
who they are, so they are the same after a refresh.
**Where** — `game/src/engine/mood.js` (`moodOf`, `stepFeelings`, `whatHappened`,
`FEELING_SECONDS`), `game/src/engine/game.js` (`myLook`), `game/src/art/pose.js` (`gaitOf`),
`game/src/art/face.js` (`drawFace`), `game/src/art/looks.js` (`lookFromSeed`).
**Proven by** — `game/tests/mood.test.mjs`; the faces are judged by eye.

### A name is never cut short

**Property** — a shelf label shrinks its type and then wraps onto two lines rather than
truncating, and the shopping list wraps instead of clipping. "Midnight…" is useless when
Midnight Blue and Midnight Plum are both on the shelf (D32).
**Where** — `game/src/art/shop.js` (`fitName`), `game/src/ui/hud.js` (`wrapLines`).
**Not covered** — no test; checked by reading the shelf.

### Both sides of an aisle are real

**Property** — every aisle carries a full set of shelving on each side, both stocked, and the
hand and the pointer only find stock on the side being faced (D27).
**Where** — `game/src/engine/world.js` (`SIDES`, `buildWorld`, `slotUnderHand`,
`slotAtPoint`).
**Proven by** — `game/tests/world.test.mjs` (`every aisle is stocked on both sides`, `the
hand only finds stock on the side you are facing`, `clicking a point finds the slot on the
side you are facing`).

### A list is always findable

**Property** — every item on the list is stocked somewhere in the shop with at least one in
stock at the start.
**Where** — `game/src/engine/world.js` (`stockShelves`).
**Proven by** — `game/tests/world.test.mjs` (`every item on the list is somewhere in the
shop`).

### No product takes over a shelf

**Property** — filler stock is spread, so no single product occupies more than a third of a
bay side. A small decoy pool used to fill an entire aisle with one repeated box.
**Where** — `game/src/engine/world.js` (`stockShelves`).
**Proven by** — `game/tests/list.test.mjs` (`no single product is allowed to take over a
shelf`).

### The hand follows the body

**Property** — the slot the player can take from is the column they are standing at, on the
level they have chosen; walking scans the shelf and there is no aiming control.
**Where** — `game/src/engine/world.js` (`slotUnderHand`).
**Not covered** — no test; checked by playing.

## The office

You walk into the tower, choose a job on the screen, and an interviewer asks you questions.
Pass, and you work there: go to that shop's door and choose to work a shift or go shopping.
At the post office door you choose to work a shift at the counter or post your letters.

| | |
|---|---|
| **Open jobs** | Superdrug (2 questions), the corner shop, Waitrose, the bakery, Sainsbury's and the post office (3 each) |
| **Dressing the customers** | At the Sainsbury's work door, C starts a shift in the clothes corner (D158). Ten people, one at a time, say where they are going. 1 to 4 picks a hat or scarf, then a top, then shoes; Backspace puts the last one back. The curtain shuts and they come out in it. Wrong, and they look silly, it is a mistake, and you pick only the silly pieces again. Lunch after five; the trips after it mix two seasons, like a sunny but muddy farm. Pay is £30, £20 or £10, where fast is about 10 seconds a customer and slow over 24. The time in the changing room does not count |
| **Baking** | At the bakery door, K starts a baking shift. Ten orders: the ticket names one of eight bakes; the recipe board shows each bake's two ingredients. Press 1 to 4 to put them in from four bowls (two are wrong). Then the oven heats over five seconds: Space in the golden zone. Too early is raw, too late or left in is burnt; the bowls stay in and it goes back in the oven. Lunch after five orders, home after ten. Pay is £30, £20 or £10, where fast is about 8 seconds an order and slow over 18. Enter or T at the door works the till instead, selling bakery things |
| **Your secret bakes** | After the home bell of a baking shift, your recipe book opens for one go (D157). ↑ ↓ chooses a riddle, Enter tries it; arrows and Enter pick two of twelve things from the pantry; Space takes it out of the oven when it is golden. Esc goes home without a go. The Recipe book app on your phone shows what you have found and the clues so far |
| **The post van** | At the post office door, V starts a van round on one street of twelve little houses, each with its number on the door. The clipboard shows six deliveries in order. ← → drive the red van; stop outside the right door (its number lights up) and press Space. The wrong house is a mistake; Space between houses just says to stop at a door. Lunch after three deliveries, home after six. Pay is £30, £20 or £10, where fast is about 12 seconds a delivery and slow over 30 |
| **Sorting letters** | At the post office door, S starts a sorting shift. Ten letters, one at a time: read the address and press 1 to 4 for its sack, using the guide on the wall (1 round here, no town; 2 Yorkshire: Leeds, York, Hull, Ripon; 3 rest of England: Bath, Derby, Ely, Wells; 4 abroad). A wrong sack is a mistake and the same letter comes back. Lunch after five letters, home after ten. Pay is £30, £20 or £10 as at the till, but fast means about 6 seconds a letter and slow over 15 |
| **The post office counter** | The same shift as a till, but customers buy stamps, books of stamps, envelopes, padded envelopes, postcards and parcel postage at the counter's own prices. The uniform is red with a letter badge. There is no staff discount, as there is nothing on shelves to buy |
| **A shift** | Five customers. Each one: scan everything (Space), say something (1, 2 or 3), work out the change on the calculator and give it (Space). Abroad, say hello back first, then make the food they ask for (D156) |
| **Lunch** | A gold bell swings and rings ding-ding. In the staff lunch room, choose a free cheese sandwich, tomato soup, jacket potato or apple to fill your tummy, or go straight back. A wall clock counts down 15 minutes (45 seconds of play), then you are back at the till. Co-workers eat and chat at the tables. The break does not count towards the shift's speed |
| **Mistakes** | Being rude, or wrong change. Wrong change means you try again with the same customer. Mistakes add up over the whole job, not one day |
| **Going home early** | Esc, and you get half of what the day so far would pay, judged on the customers served. Nothing if you have not served anyone yet |
| **Fired** | On the tenth mistake: the shift stops and there is no pay that day |
| **Not saved part-way** | A refresh during a shift or an interview puts you back on the street (abroad, outside the café); the job and its mistakes are kept |
| **Promotions** | At your job at home, every shift that is not lazy counts: 5 make you a Supervisor, 10 more a Manager, 15 more the Boss (D138). Each step pays £10 more a shift and shows on your uniform: a silver star, a gold star, then a suit and tie. Supervisors and up can stack shelves (A at the work door): the shelves are four of the shop's aisles (the post office's by kind), and 1 to 4 puts the thing on the trolley on its shelf; a wrong shelf is a mistake. Ten things, lunch after five, the pace of sorting. Four lazy shifts in a row drop a step. The boss tells you on the home-time bell; as Boss, the old boss and the bodyguard are not there. The Wallet app shows your step and the good shifts still to go. Managers and up can check deliveries (D at the work door, D139): the lorry's boxes come in a jumble and the delivery note lists three things and how many were ordered; 1 to 3 says which line is short, 4 that everything is here. A wrong answer is a mistake, and you count the same delivery again. Six deliveries, lunch after three. The Boss can train new staff (N at the work door, D140): the new worker serves at the till in three steps a customer, and you stop a wrong one with Space and pick the right tip from three; a wrong stop, a missed mistake or a wrong tip is your mistake. They make 3, 2, then 1 mistake a shift; after three shifts you get a £50 bonus, they become a helper who works one shift a day for you at half pay (R at the work door), and a new worker arrives. The Wallet app shows training and helpers |
| **Jobs abroad** | At the Café de Paris, the churros stall in Spain or the gelato cart in Italy (D137): Enter, then J to ask for a job; the stall and the cart only while they are open. The interview is one money question in euros and one language question, and both must be right. Hired, Enter then W works a shift: each customer says hello first (Bonjour, Hola or Ciao, or Hello from an English tourist one time in four); the right word back from three earns a €1 tip, a wrong one is taught to you with no tip and no telling off. No polite-saying step; each menu is five or six things from €1.20 to €4. Pay is €20, €30 or €40 plus tips, into the E-purse; going home early keeps your tips. Mistakes and firing work as at home, counted for that job alone. Your job at home is kept, and you can hold all three jobs abroad After the hello you make the food they ask for (D156): a tip of €2 for perfect or €1 for nearly |

Choices I made where the designer did not say, to check with them: wrong change is tried again rather
than the customer leaving; a raw or burnt bake keeps its bowls and only goes back in the oven; being fired loses that day's pay; good work does not change
reputation yet.

### The calculator works like a pocket one

**Property** — a number, an operation, a number, equals; a second operation finishes the
first; clear starts again; a second decimal point is ignored.
**Where** — `game/src/engine/calculator.js` (`press`, `calcValue`).
**Proven by** — `game/tests/office.test.mjs` (the three calculator tests).

### Getting the job

**Property** — Superdrug asks fewer questions than the corner shop and every question has a
good answer; one silly answer passes, two fail; only jobs with a shop or a counter to work
at are open.
**Where** — `game/src/engine/office.js` (`pickQuestions`, `interviewPassed`, `hire`),
`game/data/jobs.js` (`JOBS`, `QUESTIONS`, `POST_COUNTER`).
**Proven by** — `game/tests/office.test.mjs` (`superdrug asks fewer interview questions than
the corner shop`, `one silly interview answer is forgiven, two fail`, `only jobs with a shop or a counter to
work at are open`).

### Promotions (D138)

**Property** — the ladder is Staff, Supervisor, Manager and Boss after 5, 10 and 15 good shifts,
and nothing is above Boss; each step pays £10 more, up to £60; four lazy shifts in a row drop a
step, three are forgiven, a good one starts the run again, and Staff goes no lower; stacking is
unlocked at Supervisor and stays unlocked above; a shop's shelves are four of its aisles and
each thing has exactly one right shelf; the post office's things are shelved by kind; your step
is saved with your job; checking deliveries is unlocked at Manager; a delivery note has three
lines of different shapes, each ordered 2 to 5, and either one line is short or everything is
there (D139); a new worker makes 3, 2, then 1 mistake over their three training shifts;
each step's tip has exactly one right choice of three; three shifts train them for a £50 bonus
and a helper; a helper works once a day for half a good shift's pay at your step; the new
worker is never you, and each is someone new (D140).
**Where** — `game/src/engine/promotion.js` (`RANKS`, `LAZY_TO_DROP`, `payFor`, `toNext`,
`afterShift`, `canDo`, `makeShelves`, `makeStackItem`, `rightShelf`, `makeDelivery`,
`rightDeliveryAnswer`), `game/src/engine/training.js` (`planMistakes`, `makeStep`,
`afterTraining`, `helperPay`, `helperFree`, `traineeOf`), `game/src/engine/office.js`
(`SHIFTS`), `game/src/engine/scenes/work.js` (`installWorkScene`), `game/src/ui/stacking.js`
(`drawStacking`), `game/src/ui/deliveries.js` (`drawDeliveries`), `game/src/ui/training.js` (`drawTraining`), `game/src/art/parts.js` (`RANK_STAR`).
**Proven by** — `game/tests/promotion.test.mjs` (all nine), `game/tests/training.test.mjs` (all five), and `your job, its mistakes, your step up
the ladder and your training are saved, and a shift is never resumed half way` in `game/tests/save.test.mjs`.

### Surprise boxes at work (D155)

**Rule** — a shift of stacking shelves or checking deliveries has a surprise about six times in ten, one at
most, after the first thing and before the last. Only surprises whose treasure you do not have yet come, each as
likely as the others; once you have all six treasures there are no more. Space opens the box; leave it and it is
gone at the end of the shift. The kind choice wins its treasure, which is yours at once, in the box at home. The
cheeky choice says what you get before you choose: £10, £10 or £5, a full tummy, or an animal that makes a mess of
3 more things to stack or 1 more delivery to check. The shift's clock stops while the box is open and while you
tidy, so a surprise never lowers your pay; a wrong shelf while tidying is still a mistake. A refresh during a
shift loses the box but never a treasure.
**Where** — `game/data/surprises.js` (`SURPRISES`, `TREASURES`), `game/src/engine/surprises.js` (`planSurprise`,
`choose`, `SURPRISE_CHANCE`, `MESS`), `game/src/engine/scenes/surprises.js` (`installSurprises`),
`game/src/engine/decor.js` (`thingOf`), `game/src/ui/surprises.js` (`drawBoxAtWork`, `drawSurpriseCard`),
`game/src/art/surprises.js` (`drawSurprise`, `wobblyBox`, `drawPet`), `game/src/art/treasures.js` (`TREASURE_PAINT`).
**Proven by** — `game/tests/surprises.test.mjs` (all six).

Choices I made where the designer did not say, to check with them: how often a box comes; that you are told what
each choice gets you; and that the boxes stop once every treasure is won.

### A job abroad (D136)

**Property** — a job in each country, the café in Paris, the churros stall in Spain and the
gelato cart in Italy (D137), each with a menu of five or six from €1 to €4; a customer's
hello is the country's own word or a tourist's "Hello", and exactly one of your three words is
right; the right word earns €1 and a wrong one nothing; a shift abroad pays €20, €30 or €40
where home pays £10, £20 or £30; the interview is one money question whose right answer is the
real change, and one language question, and both must be right; a job abroad is saved beside
your job at home, and a shift abroad is saved outside the café.
**Where** — `game/src/engine/workabroad.js` (`ABROAD_PAY`, `TIP`, `GREETINGS`, `makeGreeting`,
`greetBack`, `moneyQuestion`, `pickAbroadQuestions`, `abroadPassed`), `game/data/jobs.js`
(`ABROAD_JOBS`, `LANGUAGE_QUESTIONS`), `game/src/engine/scenes/work.js` (`startAbroadShift`),
`game/src/engine/scenes/places.js` (`installPlacesScene`), `game/src/engine/save.js` (`snapshot`, `restore`).
**Proven by** — `game/tests/workabroad.test.mjs` (all six), and `your euros are saved; in a mobile
home abroad a refresh puts you outside it in that country` in `game/tests/save.test.mjs`.

### Making the food abroad (D156)

**Rule** — every customer abroad has one special thing among their shopping, and pays for it with the rest. You
make it after the hello and before you scan. Things from one list go in in any order, and the same thing never
goes in twice. Then it fills while you hold Space, taking about 1.3 to 2 seconds to reach the dotted
line. Within 0.07 of the line is perfect, within 0.22 is nearly, and further off, spilled over, or made with the
wrong things is messy. The tips are €2, €1 and nothing, on top of the €1 for the hello. A very short tap is not a
try, and Esc part way through empties it, to start again if you stay. The shift's clock stops, so it never lowers
your pay.
**Where** — `game/data/specials.js` (`SPECIALS`), `game/src/engine/specials.js` (`makeSpecial`, `pick`, `fill`,
`letGo`, `CLOSE`, `SPECIAL_TIPS`), `game/src/engine/scenes/specials.js` (`installSpecials`),
`game/src/engine/office.js` (`makeCustomer`), `game/src/ui/making.js` (`drawMaking`, `makingPrompt`),
`game/src/art/cooking.js` (`drawCooking`), `game/src/art/food.js` (`drawFood`, `drawIngredient`).
**Proven by** — `game/tests/specials.test.mjs` (all nine).

### Your own recipe book (D157)

**Rule** — eight secret bakes, each made of two things from the pantry, and each with a riddle and two plainer clues.
One go after each finished baking shift, until all eight are found. A mix that answers a different riddle still counts.
A wrong mix is remembered against its riddle, brings the next clue and says how many of the two were right; the same
mix is refused for that riddle afterwards. Raw or burnt only means baking it again, and nothing here is a mistake at
work. Each night the bakery sells one to four of every bake you have found, at 50p each: about £10 a day with all
eight. The money is in your purse in the morning, at home or in a hotel. The book is saved.
**Where** — `game/data/bakes.js` (`PANTRY`, `SECRET_BAKES`, `FLOPS`), `game/src/engine/recipebook.js` (`newGo`, `putIn`,
`mixOf`, `bakeStep`, `openOven`, `cluesFor`, `sellBakes`), `game/src/engine/scenes/recipes.js` (`installRecipes`),
`game/src/ui/recipes.js` (`drawGo`, `drawRecipesApp`), `game/src/art/baking.js` (`drawPantry`, `drawBake`, `drawFlop`),
`game/src/art/bakestand.js` (`drawBakeStand`).
**Proven by** — `game/tests/recipebook.test.mjs` (all eleven), and the recipe book's own test in `game/tests/save.test.mjs`.

### A shift at the till

**Property** — staff prices are half; a customer always pays enough and only the exact change
is right; exactly one thing to say is polite; the bell rings for lunch after two and home after
five; pay as Staff is £30 for fast with no mistakes, £20 for a good pace, £10 otherwise, and £10 more
for each step up (D138); the tenth
mistake loses the job and not before; the job and its mistakes are saved, a shift is not.
A post office customer buys only counter things, at the counter's price; a shop job still
works in its own shop. The lunch clock shows 15 minutes and counts down to 0; lunch fills the
tummy by the food, never past full. Going home early pays half, and nothing before the first
customer. Sorting rings for lunch after five letters and home after ten, and is paid at its
own quicker pace. A van round is twelve numbered houses with six different deliveries; only
the right door counts, the road between counts as nowhere, the van never leaves the road, and
the round rings for lunch after three and home after six. Every bake needs two real
ingredients, no two the same pair, and looks like something the bakery sells; an order's four
bowls hold both of its ingredients; a wrong bowl is refused and a second press does nothing;
the oven is raw before the zone, golden in it, burnt after or when left in; a baking shift is
ten orders with lunch after five.
**Where** — `game/src/engine/bakery.js` (`BAKES`, `makeOrder`, `addBowl`, `heatAt`, `takeOut`),
`game/src/engine/van.js` (`makeRound`, `houseAt`, `deliver`, `drive`),
`game/src/engine/office.js` (`workPlace`, `staffShop`, `makeCustomer`, `rightChange`,
`SHIFTS`, `bellAfter`, `shiftPay`, `earlyPay`, `addMistake`, `lunchMinutesLeft`, `eatLunch`), `game/data/jobs.js`
(`LUNCH_MENU`), `game/src/engine/save.js` (`snapshot`).
**Proven by** — `game/tests/office.test.mjs` (`post office customers buy only counter things,
at the counter price`, `a shop job still works in its own shop`, `the lunch clock starts at 15
minutes and counts down to 0`, `lunch fills the tummy by the food, never past full`, `sorting: lunch after five letters and
home after ten, at a quicker pace per letter`, `going home early pays half, and
nothing before the first customer`, and the
remaining five), `game/tests/save.test.mjs`
(`your job, its mistakes, your step up the ladder and your training are saved, and a shift is never resumed half way`),
`game/tests/bakery.test.mjs` (all five), `game/tests/van.test.mjs` (all four, including `delivering counts only at the right door: the
wrong door is wrong, the road between is nowhere`).

## The post office

| | |
|---|---|
| **Getting a letter** | Up to two people stand on the street with an envelope sign, never in a doorway. Press Enter by one to take their letter. More are waiting each time you come out of the post office |
| **Posting it** | At the post office: choose the letter, buy a stamp (50p), press 1 to stick it on, type the address from the sticker, press Enter |
| **Copying** | Capitals, commas and extra spaces do not matter; the number and the words do |
| **Saved** | Letters you carry keep their address and their stamp through a refresh |
| **Keeping it (Rae only)** | On the letter list, K keeps the letter instead. It is opened: a birthday card with £5, a £4 voucher, a thank-you card and £2, or nothing worth having. -10 reputation, and its owner never gets it |
| **Free post (Rae only)** | During her second mission she posts five letters for people for nothing, with free stamps. Keep one and the count starts again (D159) |
| **Trust** | Below -75 reputation, people with letters will not give you one: "I need this posted... but not by you" |

### Posting a letter

**Property** — every letter already has an address, and far ones name a town or country; pay
is £2, £6 or £7, or £10 by distance; a stamp needs 50p unless one is on; the address match
ignores capitals, commas and spaces; a wrong address gets one more try and the second loses
the letter; sending pays and raises reputation by 5; at most two people wait with letters, and
a rebuild never doubles them; nobody waiting for you stands in a doorway; carried letters survive a save.
Keeping a letter removes it, adds what was inside, and lowers reputation by 10, never below
-100; every character's starting reputation is trusted, and below -75 is not; only Rae has
the habit. Every town is in exactly one sorting sack and every country goes abroad; a letter
to sort always says where it goes, all four sacks get letters, and letters from the street fit
a sack too.
**Where** — `game/src/engine/post.js` (`SORT_SACKS`, `sackFor`, `makeSortLetter`, `makeLetter`, `topUpLetters`, `sameAddress`, `attempt`,
`canBuyStamp`, `sent`, `keepLetter`, `trustsYou`, `LETTER_INSIDES`), `game/data/characters.js`
(`habit`), `game/src/engine/street.js` (`placeLetterPeople`),
`game/src/engine/save.js` (`snapshot`, `restore`).
**Proven by** — `game/tests/post.test.mjs` (all thirteen, including `every town is in exactly
one sack, and every country goes abroad`, `a letter to sort always says where it goes, and all
four sacks get letters`, `keeping a letter: the letter
goes, what is inside is yours, reputation drops`, `people trust you with letters at every
starting reputation, but not below -75`, `only Rae has the habit of keeping letters`), `game/tests/street.test.mjs` (`people
with letters stand at their spots, are not doubled on a rebuild, and are talked to first`, `nobody waiting with a letter or a request ever stands in a doorway`),
`game/tests/save.test.mjs` (`letters you carry are saved with their address and stamp, and bad
ones are dropped`).

## Bad things

Every character starts with a bad name (D11). Doing bad things makes it worse (D103).

| | |
|---|---|
| **Graffiti** | On the street, stand by one of the low brick walls between the shops and press G to spray your name on it. -5 reputation. One tag per wall. Tags are saved, and the walls are scrubbed clean each new day |
| **Stealing** | In a shop, stand at the door with a full trolley and press S to sneak out without paying. -15 reputation either way. One time in three the staff catch you and take it all back, and it goes back on the shelves; otherwise it is all yours, as stock that cost nothing |
| **Rae's habit** | Keeping letters: see the post office (K) |
| **Dom** | On the street, next to someone who wants something: B sells them a fake of it at its normal price |
| **Nella** | In the phone's taxi: B rides without paying the fare, and the £4 goes on her bills |
| **Baz** | At the corner shop till: B puts the trolley on his tab, up to £10, and he walks out with it unpaid. The notebook remembers: he starts owing £30, and each tab adds to it |
| **Oz paying back the difference** | Oz starts owing £30 from his story. Each swapped label adds the 10 reputation it cost, and buying the thing at the till adds the difference between its real price and what he paid. At any shop till with an empty trolley, B pays back what he can afford, reputation in proportion. All paid: "Every penny of the difference is paid back!" |
| **Yemi paying back the till money** | Yemi starts owing £30 from her story. Each £10 she slips out of the till unseen adds £10 to what she owes, and the 10 reputation it cost. At any shop till with an empty trolley, B pays back what she can afford, reputation in proportion. All paid: "Every penny of the till money is paid back!" |
| **Nella paying back her bills** | Nella starts owing £30 from her story. Each taxi fare she skips adds £4 to what she owes, and the 10 reputation it cost. At any shop till with an empty trolley, B pays back what she can afford, reputation in proportion. All paid: "Every bill is paid!" |
| **Marla paying back the vitamin money** | Marla starts owing £30 from her story. Each vitamin sale adds £4 to what she owes, and the 10 reputation it cost. At any shop till with an empty trolley, B pays back what she can afford, reputation in proportion. All paid: "Everyone has their vitamin money back!" |
| **Paying back the tab** | At the corner shop till with an empty trolley, B pays back as much of the tab as you can afford. Reputation comes back in proportion: a tab you ran up wins back the 10 it cost; the old £30 wins 30. Clearing it all: "The notebook is clear!" |
| **Yemi** | At home time after a till or counter shift: B slips £10 out of the till. Caught one time in three: no money, a mistake, -15 reputation |
| **Kit** | At a shop door on the street: B tags the whole shop front, big, by the roofline. One tag per front; B at one already tagged says so |
| **Marla** | On the street, next to anyone without a request or a letter: B sells them "magic vitamins" (really sugar) for £4, once each, and the £4 goes on the vitamin money she owes |
| **Tev** | At home time after a van round: B delivers a stranger's box, no questions, for £15 |
| **Prim** | In a shop, at an offer shelf with more than one left: B grabs every one |
| **Oz** | In a shop, at any shelf: B swaps its price label, so it costs a fifth. Caught one time in three: the label goes back, -15 reputation |

Every habit but Rae's costs 10 reputation. Where B does nothing, it says how to use the habit.

Choices I made where the designer did not say, to check with them: the tag is your
character's name; getting caught keeps you in the shop; walls are cleaned overnight.

### Graffiti and stealing

**Property** — reputation never falls below -100; you can only spray a wall between shops,
never a shopfront or its door; one tag per wall, and a tag stays on its wall when the street is
rebuilt (Kit's habit tags shop fronts; see below); stealing is caught about one time in three, and caught means it all goes back while
not caught means it is all yours for free; graffiti is saved with its wall.
**Where** — `game/src/engine/reputation.js` (`loseReputation`, `wallAt`, `canSpray`, `spray`,
`steal`), `game/src/art/street.js` (`wallGaps`), `game/src/engine/save.js` (`snapshot`,
`restore`).
**Proven by** — `game/tests/reputation.test.mjs` (all four), `game/tests/save.test.mjs`
(`graffiti is saved with its wall or shop front, and tags missing both are dropped`).

### Each character's habit

**Property** — every character has exactly one habit and no two share one; a habit always costs
reputation and being caught costs more; only the risky habits can be caught, about one time in
three; a swapped label costs a fifth, to the nearest 5p; the tab is only at the corner shop and
only up to its limit; grabbing them all needs an offer with more than one left; fakes and
vitamins are never sold to someone with a request or a letter, and only once each; a shop front
takes one tag, only at its door, never the park gate; tags on shop fronts are saved. Baz alone
starts owing £30 on his tab, Oz £30 in the difference, Yemi £30 in till money, Nella £30 in bills and Marla £30 in vitamin money, and every
debt has its own words; a tab grows by what it cost and the
reputation it lost; paying back wins reputation in proportion, so a new debt paid back wins
back exactly its cost; Baz pays back only at the corner shop, Oz, Yemi, Nella and Marla at any shop; Oz owes the
difference only on swapped-label things he paid for; the debt is saved, even with nothing yet
owed while it still carries reputation.
**Where** — `game/src/engine/habits.js` (`HABITS`, `doHabit`, `swappedPrice`, `canPutOnTab`,
`canGrabAll`, `fakeFor`, `canSellVitamins`, `canTagFront`, `tagFront`, `newTab`, `addToTab`,
`payTab`, `payBackHere`, `differenceOwed`, `DEBTS`), `game/data/characters.js` (`habit`, `owes`), `game/src/engine/save.js` (`snapshot`, `restore`).
**Proven by** — `game/tests/habits.test.mjs` (all fourteen, including `a new tab paid back wins
back exactly what it cost, so it cannot farm reputation`, `Oz owes the difference on
swapped-label things he paid for, and nothing on the rest`), `game/tests/save.test.mjs`
(`graffiti is saved with its wall or shop front, and tags missing both are dropped`, `the tab
is saved, and one with nothing owed and no reputation, or bad numbers, is dropped`).

## Getting about

| | |
|---|---|
| **The bus** | A bus stop at the end of your street, by the park gate. Press Enter there to sit on the bench; the clock runs until the next bus pulls in, and you pay £1 as you get on. About eight seconds across town, looking out for things to spot (D153; Enter gets off sooner), and you step off beside the High Street's stop. The same back. Esc stands up again. Buses run until nearly midnight, so you can always get home |
| **Bus times** | Every 5 to 15 game minutes, never one pattern, now and then two together. About a third are stuck in traffic, 3 to 12 minutes late. Each stop has its own times for the day |
| **Bustum** | An app on the phone (P): the next three buses from each stop, on time or "Late: stuck in traffic", in the order they will really come. ← → switches to trains, which can be "Late: signal problems" |
| **The train** | A station on the High Street, next to the bus stop. Trains every 20 to 40 game minutes, about a quarter held up by signal problems, 4 to 15 minutes late. Sit on the platform bench, pay £3 as you get on, and ride out for about eleven seconds, from the town through the fields to the sea. Trains back from the seaside station the same way, and you step off beside the High Street station |
| **The seaside** | A promenade along the sand and the sea, with beach huts, seagulls and things that change with the season. The ice cream van: £1.50, fills a quarter of your tummy, gone home at night. The pier, with an arch, a big wheel and a pavilion at the end: Enter to look out to sea. A little jetty by the pier, where the river boat goes up to the High Street (£2). People out for the day stroll along; nobody asks for things. Uber home works from here, and midnight sends you to sleep as anywhere |
| **The High Street** | Sainsbury's, with its clothes corner and a job (D158), the Big Home Shop, which sells things to decorate your home (D146), a toy shop (scenery, but open while Rae looks for the present), an empty shop that Rae can buy (D159), a shoe shop, a pet shop and a library (scenery for now), the river under its stone bridge with the boat to the seaside (£2), passers-by, and two people of its own asking for things. No park gate: home is by bus or the taxi. Letters to post are only brought to you on your own street |
| **Walking home** | A footpath sign at the far end of the seaside and of the High Street, for when you cannot pay the fare. Free, and slow: from the seaside a minute of walking while 2½ hours go by, past the coast, fields and town; from the High Street 20 seconds and half an hour. You get hungrier and sleepier as the clock runs, and arrive by your street's bus stop |
| **The airport** | By train from the High Street (the station asks: Enter the seaside, A the airport, both £3) or by Uber (£4). A glass terminal with a departures board, the control tower and planes on the runway, the station back, an Uber pick-up and a footpath home (45 seconds, an hour and a half) |
| **The plane** | To Italy from Gate 1, every one to two hours, about a fifth late from bad weather. £30 return: paid as you board going out, free coming home; the ticket is saved. With the golden ticket (all 12 postcards, D152) every flight is free. About twelve seconds: take-off, above the clouds, then landing (Enter lands sooner) |
| **Spotting things** | On some rides something special goes past. Press Space while it is there and it goes in the Spotting book on your phone; miss it, and it comes back another day (D153) |
| **The hotel pool** | Every hotel has one (D154). With your key, the lift asks: your room or the pool. Open until 9:00 pm, free for guests. Enter at the diving board climbs up. Space as the board dips, three times, bounces you high; hold Space to somersault, and let go to straighten out before the water. Three judges mark you out of 10. Three dives a day, ten minutes each, and each makes you a bit hungrier. A perfect 10 makes that night free, once a day |
| **Spain** | From Gate 3 at the airport, on the same £30 return. A long road, beach then town. The beach: the little aeropuerto (Gate 1 home), palm trees, a lifeguard tower, a churros stall (€2, a quarter of your tummy), three spots to build a sandcastle (one each a day; it stays all day), and the sea to swim in (20 minutes, your Awake bar up a little, your tummy down). Under the PLAZA arch, the town: white houses, five orange trees (a free orange each a day), a café (paella €4, three quarters of your tummy), a stand with a postcard for the season (€1, D151), flamenco dancers and a guitarist (Enter to dance with them), and Hotel Sol, a Stay Away hotel (D130). The stall and café close at night. The seasons change how it all looks |
| **France** | From Gate 2 at the airport, on the same £30 return. A long road into Paris, always at sunset whatever the clock says. The little airport (Gate 1 home); grassy plains with a bench to watch the sun from (30 minutes go by and your Awake bar fills a little; Esc stands you up) and a picnic stall (croissant €2, a quarter; baguette €3, half); a lavender field (pick up to five bunches, sell one to each person walking by for €1, once each a day); a river under a stone bridge, where a boat takes you home to the seaside in England for €7 (it drifts, or press ← and → in turn to paddle faster); then Paris: a merry-go-round (€1), the Café de Paris (hot chocolate €2, a quarter of your tummy and a little more awake), a boulangerie (pain au chocolat €2), and the Eiffel Tower (€2 for the lift to see all of Paris). Nothing here shuts. At midnight you still fall asleep and wake at home |
| **Italy** | A square of painted houses with shutters and balconies, in four seasons (D150): the little airport (Gate 2 home), a gelato cart (€2, a quarter of your tummy), the postcard stand (€1, this season's card, never closed), a pizzeria (€3 a slice, half), a fountain to make a wish at, a church bell, and people who say "Ciao!". Uber cannot drive over the sea. Food closes at night; at midnight you fall asleep and wake at home |
| **Your own car** | Five finished van rounds at the post office, and the post office gives you a car (D141), told on the home-time bell. The My car app on the phone counts your van rounds until then; after, it lists where you can drive: your street, the High Street, the seaside, the airport and home (not once your home is abroad, nor from abroad or inside a hotel). The road is seen from above, three lanes, about half a minute: ← → steer (the car wanders a little, so you keep correcting), ↑ goes and ↓ brakes, up to 70 mph. Two traffic lights and three speed zones (50, then 40 or 60, then 50) (D147). The top of the road tells you about the next light, and what it shows, well before you reach it. More than 3 mph over the limit brings up "Slow down!" with a bar that runs out in four and a half seconds; if it does, that is a £10 fine, once a trip. Going through a red light is a £10 fine too. Fines are paid from your purse, the rest on your Loyds card, and told as a message on your phone; the app lists your fines. Before the end blue signs say, twice, where each lane goes, and you arrive wherever your lane goes. On the grass you slow right down. Esc parks and gets out where you started |
| **Looking after the car** | The dashboard and the My car app show the petrol and the tyres (D142). A full tank lasts four drives; tyres last ten, then they are worn: the brakes have a third of their grip, so a late stop slides through a red light ("sliding through a red light on worn tyres", £10), and a tyre can go flat, the likelier the more worn. Out of petrol or with a flat you are stuck by the road: Enter phones the breakdown truck, £20 (the rest on your Loyds card) and an hour, and it tows you to the petrol station. The petrol station is in the car's list of places: fill up (£15), four new tyres (£25 on a busy day, £20 on a quiet one, the same all day), or drive on. A car from before this comes back full, on new tyres |
| **The electric engine** | On the petrol station's menu for a petrol car: £300 from your purse, fitted at once with a full battery, and your tyres stay as they are (D143). The car turns blue with a bolt on its door. A full battery lasts eight drives. At your own front door in England (the caravan, or a mobile home) your car is parked outside, and C plugs an electric one in for £3: empty to full takes two hours of the day, and it carries on while you sleep. While it is plugged in you can only drive it from home; driving off unplugs it, as full as it got. A flat battery leaves you stuck like an empty tank, and the breakdown truck takes you to the petrol station, where the fast charger is £10 and done at once |
| **Saved** | A refresh on the High Street or at the seaside keeps you there; on the bus or the train, you land where it was going; walking home, you are home |

Choices I made where the designer did not say, to check with them: no park gate on the High
Street; its requests are its own two; letters only on your own street.

### Getting about

**Property** — buses come at different times all day, sometimes two together, about a third
late, all before midnight, the same all day for each stop and different between stops; the next
buses are the ones still to come, soonest first, so a late one can come after the next; stepping
off beside a stop never lands on a door; the bus is £1 and comes, rides, then arrives; your street's stop goes to the
High Street and its stop goes home, where you step off; the High Street has Sainsbury's
and no park gate, and no front shares a name with your street's; each street has
its own two people asking and only its own stand on it; letters are only on your own street; a
refresh on the High Street keeps you there, and on the bus you land where it was going;
trains to the seaside are £3, every 20 to 40 minutes, some held up, all before midnight; the
High Street has the one station and your street none; an ice cream is £1.50 and fills a
quarter, never past full; a refresh at the seaside or on the train there keeps you there;
walking home is free, longer from the seaside than the High Street, and never runs the clock
past midnight; the High Street has a footpath home and your street none; walking home, a
refresh puts you home; flights come every one to two hours, some held up by bad weather, all
before midnight; the High Street trains to the airport run apart from the seaside ones; the
plane is a £30 return, free coming home on the ticket; gelato fills a quarter and pizza half;
in Italy, or on the plane there, a refresh keeps you there with your ticket; flights to France
run on their own times, and the ticket flies you home free from France too; a croissant fills a
quarter and a baguette half; resting on the bench passes half an hour, never past midnight;
flights to Spain run on their own times and the ticket flies you home free from Spain; churros
fill a quarter, paella three quarters, and an orange is free; a swim takes twenty minutes, wakes
you up a bit and makes you hungry; each orange tree and sandcastle spot is used once a day; the
dancing raises both arms; lavender is
picked up to a handful and sold for a euro a bunch; the boat home costs €7, drifts across in
about forty seconds and paddling makes it about twelve; the merry-go-round and the tower lift
are paid for if you can.
**Where** — `game/src/engine/travel.js` (`BUS_FARE`, `BUS`, `busAt`, `canPayFare`, `busTimes`,
`nextBuses`, `arrivesAt`, `OFF_THE_BUS`, `RIDES`, `timetable`, `trainTimes`, `TRAIN_FARE`, `buyIceCream`, `WALKS`, `walkClock`, `walkDone`, `PLACE_OF_STOP`, `buyFood`,
`ITALY_FOOD`, `flightFare`, `ABROAD`, `FRANCE_FOOD`, `restOnBench`, `SPAIN_FOOD`, `swimInSea`, `doneToday`, `markDone`, `LAVENDER`, `pickLavender`, `sellLavender`, `BOAT`, `boatStep`, `PARIS_PRICES`, `pay`), `game/src/art/character.js` (`poseAngles`), `game/src/engine/scenes/places.js` (`installPlacesScene`),
`game/src/art/seaside.js` (`SEASIDE`), `game/src/art/airport.js` (`AIRPORT`), `game/src/art/italy.js` (`ITALY`), `game/src/art/france.js` (`FRANCE`), `game/src/art/spain.js` (`SPAIN`),
`game/src/engine/scenes/home.js` (`bustum`),
`game/src/engine/street.js` (`STREETS`, `buildStreet`, `onStreet`, `placeLetterPeople`),
`game/src/engine/requests.js` (`topUpRequests`), `game/src/engine/scenes/street.js`
(`waitFor`, `chooseTrain`, `updateBus`, `walkHome`, `updateWalk`, `arriveOn`, `arriveStreet`), `game/src/ui/rides.js` and `game/src/ui/boats.js` (the rides), `game/src/engine/save.js` (`snapshot`,
`restore`).
**Proven by** — `game/tests/travel.test.mjs` (all twenty-nine), `game/tests/save.test.mjs` (`a refresh
on the High Street keeps you there with its own people asking; on the bus, you land where it
was going`, `a refresh at the seaside, or on the train there, keeps you at the seaside; walking home, you
are home`, `in Italy, or on the plane there, a refresh keeps you there with your return ticket`,
`in France, or on the plane there, a refresh keeps you there with your return ticket`,
`in Spain, on the plane there, or asleep in the hotel, a refresh keeps you in Spain with your ticket`,
`paddling home on the boat, a refresh lands you at the seaside`, `in a hotel, a refresh puts you
outside its door, still holding your room`, `a room in a hotel that is not there any more is dropped`).

**Hotels (D130)** — A hotel at the seaside, on the High Street and in every country. Rooms cost
£1, £2 and £4 at home and €2, €3 and €6 abroad (D135), one more when the hotel is busy; a hotel has
the same guests all afternoon and more in the evening, busy from four; a booking takes the price
and is a room for tonight only, one room a night.
Part 2 (D131): a stay of several nights costs nothing on the card until check-out, when the
whole stay is billed; with the card stopped the stay is paid from your purse when you book and
nothing more at check-out; one stay at a time; the card works up to £20 owed, and paying back
takes what you can from your purse; room service goes on the card if it works, else the purse;
every hotel fridge has its own food, and the suite fridge has more; what you owe survives a
refresh.
The pool (D154): only with your key, and until nine at night; at nine the lift takes you down, but a
dive you have begun is finished first. A dive counts as soon as you start up the ladder, so a refresh
does not give it back; the ten minutes, the tummy and any prize come as you land. Each judge marks one
part: how close the three presses were to the dip, how many somersaults (two or more is a 10), and
how straight you went in. The mark is their average, rounded down, so a 10 needs all three. Letting go
straightens you slowly to the nearest way in, head or feet first; too late and it is a belly flop, and
never letting go is a cannonball. A free night comes off the bill, or back into your money if you have
paid, and only one can be won a day. The dives and the free nights are kept through a refresh.
**Where** — `game/src/engine/hotels.js` (`HOTELS`, `ROOMS`, `guestsAt`, `isBusy`, `roomPrice`,
`bookRoom`, `bookedHere`, `stayOver`, `checkOut`, `bill`, `cardWorks`, `payBack`, `payCardOrPurse`, `FRIDGE`,
`fridgeFor`, `ROOM_SERVICE`, `TV_CALM_PER_SECOND`), `game/src/engine/scenes/hotel.js` (`installHotelScene`, `enterHotel`, `settleStay`),
`game/src/art/hotel.js` (`hotelFront`, `hotelWindows`, `LOBBY`, `ROOM_LAYOUT`), `game/src/engine/diving.js`
(`diveStep`, `judge`, `poolOpen`, `divesLeft`, `countDive`, `winNight`), `game/src/ui/diving.js` (`drawDiveCard`, `drawDiveMark`), `game/src/engine/scenes/home.js` (`stayAway`, `loyds`), `game/src/ui/home.js` (`PHONE_APPS`),
`game/src/ui/travel.js` (`drawListMenu`, `drawCardTap`), `game/src/engine/game.js` (`update`), `game/src/engine/save.js` (`snapshot`, `restore`).
**Proven by** — `game/tests/hotels.test.mjs` (all nine), `game/tests/diving.test.mjs` (all ten), the two hotel tests in
`game/tests/save.test.mjs` above, and `what you owe on your Loyds card survives a refresh`.

### Your own car (D141, D142, D143, D147)

**Rule** — five van rounds earn the car; a route has two traffic lights, three speed zones of
40, 50 or 60, and a junction whose three lanes go to three different places, one of them where
you want to go and never where you started; lights go green, amber, red and round again;
keeping to the limit costs nothing and takes about half a minute; speeding is a
warning first, with no fine if you slow down in time, and otherwise one £10 fine a trip; a light is
told about far enough ahead to stop from top speed; a driver who sees everything four tenths of a
second late can still hold a lane, change lanes and stay on the road (D147); going through a red light is a fine and waiting for green is not; the lane you end in is
where you arrive; left alone the car drifts; the car, the van rounds and the fines are saved,
and a drive is saved where it set off from. A full tank lasts four drives and running dry
leaves you stuck; tyres are worn after ten drives; worn tyres brake badly, so a late stop slides
through a red light; only worn tyres go flat, worse the more worn, and a flat leaves you stuck;
tyres are £25 on a busy day and £20 on a quiet one, the same all day (D142). The electric engine
comes fully charged, keeps your tyres and goes twice as far as a tank; plugged in at home the
battery fills over two hours, through the night too, and stops when unplugged; charging at home
is the cheapest, then the fast charger, then petrol (D143).
**Where** — `game/src/engine/driving.js` (`makeRoute`, `driveStep`, `lightAt`, `limitAt`, `lightAhead`, `slowDown`,
`gotCar`, `CAR_STOPS`, `tyresWorn`, `tyrePrice`, `busyDay`, `flatChance`,
`goElectric`, `plugIn`, `chargedBy`, `unplug`, `garageChoices`),
`game/src/engine/scenes/drive.js` (`installDriveScene`, `openGarage`, `updateGarage`,
`plugInCar`, `drawCarAtHome`),
`game/src/engine/scenes/home.js` (`carApp`), `game/src/ui/drive.js` (`drawDrive`, `drawGarage`),
`game/src/art/car.js` (`sideCar`, `parkedCar`),
`game/src/engine/save.js` (`snapshot`, `restore`).
**Proven by** — `game/tests/driving.test.mjs` (all nineteen), and `your car with its petrol and tyres,
your van rounds and your fines are saved; a drive is saved where it set off from` in `game/tests/save.test.mjs`.

### The river boat (D132)

**Rule** — the boat runs both ways for £2; drifting takes thirty seconds and paddling well ten;
ducks, rocks and logs lie in the river from a tenth of the way to near the end, and bumping one
stops your paddling and slows you to a quarter for a second; ↑ ↓ steer across the river and the
banks stop you; in a race the other boat takes fifteen seconds, and beating it gives the fare
back (a dead heat goes to you); a refresh mid-ride puts you back at the dock you left, with the
fare back.
**Where** — `game/src/engine/travel.js` (`RIVER`, `riverRide`, `riverStep`, `laneOf`, `boatStep`),
`game/src/engine/scenes/river.js` (`installRiverScene`, `openDock`), `game/src/art/river.js` (`riverFront`,
`seaJetty`, `boatSign`), `game/src/ui/boats.js` (`drawRiverRide`), `game/src/engine/street.js` (`HIGH_FRONTS`),
`game/src/engine/save.js` (`snapshot`).
**Proven by** — `game/tests/river.test.mjs` (all seven), and `on the river boat, a refresh puts you
back at the dock you left, with the fare back` in `game/tests/save.test.mjs`.

### Moving up and stamps (D133)

**Rule** — a mobile home costs £150 on the street or £200 by the sea, paid from your purse with
the van (D134), and you never move down; in it you tire 0.8 times as fast on the street and 0.65 times by the sea, and
the cupboard holds 40 things (the caravan 20); a plain stamp takes 20 minutes and pays £1, a
fancy one an hour and £2.50, and the day's favourite picture pays double, never the same picture
two days running; you carry up to 12 stamps, and each buyer takes three a day; in a mobile home a
refresh puts you outside its door.
**Where** — `game/src/engine/homes.js` (`HOMES`, `buyHome`, `tireMinutes`, `cupboardFull`),
`game/src/engine/stamps.js` (`favouriteOn`, `makeStamp`, `stampPrice`, `sellStamp`), `game/src/engine/scenes/homes.js`
(`installHomesScene`), `game/src/art/homes.js` (`mobileHome`), `game/src/art/interior.js` (`makingTable`), `game/src/ui/stamps.js` (`drawStamp`,
`drawTablePanel`), `game/src/engine/home.js` (`HOME_SPOTS`, `spotAt`), `game/src/engine/street.js` (`buildStreet`),
`game/src/engine/save.js` (`snapshot`, `restore`).
**Proven by** — `game/tests/homes.test.mjs` (all nine), and `your home and stamps are saved; in a
mobile home a refresh puts you outside its door, and bad stamps are dropped` in `game/tests/save.test.mjs`.

### Decorating your home (D146, D148)

**Rule** — the shop and the phone sell the same twelve things at the same prices, one of each, paid
from your purse; an order comes the next new day, wherever you slept, and goes in the box; a thing
stays on the wall or the floor it belongs to, clear of the card in the top left corner, and the quilt
only goes on the bed; the room is `HOMES[id].room` wide, longer in a home you save up for, and past the
door and the wardrobe it is empty, with space for every floor thing side by side (D148); only things you have put out count, and postcards (D150) and treasures from work (D155) count too, each on a page of its own in your collection; three cosy points (shown as moons) make a
star, up to `HOMES[id].stars`; each star takes 5% off how fast you tire, on top of what the home does.
On the phone Enter twice buys, and in the shop a question comes first, so nothing is bought by
accident. Whether the TV, the music or the train is on is not saved. In the shop, a refresh puts you
outside its door.
**Where** — `game/data/furniture.js` (`FURNITURE`), `game/src/engine/decor.js` (`buyFurniture`, `deliver`,
`keepInRoom`, `cosyStars`, `restFactor`, `decorFrom`), `game/src/engine/homes.js` (`roomWidth`), `game/src/engine/scenes/home.js` (`updateHome`),
`game/src/engine/scenes/homeshop.js`
(`installHomeShopScene`), `game/src/art/furniture.js` (`drawThing`), `game/src/art/homeshop.js`
(`drawHomeShop`), `game/src/ui/decor.js` (`drawDecorPanel`, `drawHomeShopApp`), `game/src/ui/home.js` (`drawHome`).
**Proven by** — `game/tests/decor.test.mjs`, and `the things in your home are saved where you put
them; in the Big Home Shop you are saved outside its door` in `game/tests/save.test.mjs`.

### Clothes for the weather, and dressing the customers (D158)

**Rule** — there are twelve pieces, a hat, a top and shoes for each season, and a scarf goes where a hat
goes. You buy a piece once, never with money your trolley needs, and walk out wearing it; staff pay
half. A piece from this season is right, from the season next door is OK, and from further away is too
hot or too cold. Each right piece slows how fast you tire by 8%, all three together by 30%, and each
wrong one speeds it up by 10%; your own clothes change nothing, and nothing counts during a shift, when
you wear the uniform. A new piece changes only what it covers. Clothes in a save that are not real, or
are worn without being yours, are dropped. In a dressing shift nobody comes twice, five plain trips come
before lunch and five that mix two seasons after it, and every trip can be dressed for from the rails. A
wrong outfit is one mistake however many pieces are wrong; the right pieces stay on. Passers-by never
wear the clothes from the corner by chance.
**Where** — `game/data/clothes.js` (`CLOTHES`, `SLOTS`), `game/data/trips.js` (`TRIPS`),
`game/src/engine/clothes.js` (`buyClothes`, `change`, `pieceSuits`, `weatherFor`, `dressed`, `clothesFrom`),
`game/src/engine/dressing.js` (`RAILS`, `planCustomers`, `pickPiece`, `unpick`, `fittingStep`, `sillyWords`),
`game/src/engine/scenes/clothes.js`, `game/src/engine/scenes/work.js` (`updateDress`),
`game/src/ui/clothes.js` (`drawClothes`), `game/src/ui/dressing.js` (`drawDressing`),
`game/src/art/clothes.js` (`drawClothesCorner`, `drawWardrobe`, `drawChangingRoom`),
`game/src/art/character.js` (`drawGarment`), `game/src/art/looks.js` (`lookFromSeed`).
**Proven by** — `game/tests/clothes.test.mjs` and `game/tests/dressing.test.mjs` (all sixteen). That
passers-by never wear them is not under test.

### Rae's story (D159)

| Mission | Reputation | What she does |
|---|---|---|
| The birthday present | -30 | A girl by the café gives three clues (what it is, its colour, stripes or spots). The toy shop on the High Street opens; any toy is £10, and a wrong one is swapped for nothing |
| Free post | 0 | Five letters posted for no money. Keeping one starts the count again |
| The lost scooter | 50 | £40 at the second-hand shop, then she rides it to her old boss by the station |
| The angry neighbour | 75 | Mr Grumble asks for three things in riddles. Only the exact kind will do; he pays what it cost, and hands a wrong one back |
| The sorry party | 90 | She asks everybody, and cooks each one's favourite at home; the front door starts the party |
| Rae's Parcels opens | 100 | She buys the empty shop on the High Street for £1,000, everybody comes to cheer, and she keeps the scooter |

**Rule** — one mission at a time, in order, and only for Rae; a game already being played as her has it too. A mission
is waiting once reputation reaches its number, and hides again if it falls below. Each gives 20 reputation, up to
100. Whoever is waiting stands clear of the door behind them and goes home at night. A finished mission is kept
before anybody acts it out, so a refresh in the middle never loses it; the photo remembers the season. The toy, Mr
Grumble's three things and the guests' favourites are drawn when the mission starts, and are saved. A dish cooked for
the party goes on the table and not in your tummy.
**Where** — `game/data/story.js` (`STORY`, `CAST`), `game/data/toys.js` (`TOYS`), `game/data/fussy.js` (`FUSSY`),
`game/src/engine/story.js` (`offered`, `begin`, `finish`, `isReady`, `giveFussy`, `cookFor`, `storyFrom`),
`game/src/engine/scenes/story.js`, `game/src/ui/story.js` (`drawActors`, `drawMemoryBook`, `drawToyShop`),
`game/src/art/story.js` (`drawPhoto`, `drawScooter`).
**Proven by** — `game/tests/story.test.mjs` (all fourteen). The scenes, the hugs and where people stand are not under test.

### Rae's own parcel shop (D159)

**Rule** — a round is six different things for six of the eight doors on Rose Street. Pack each in the smallest box it
fits: a smaller one will not close, so you choose again; a bigger one breaks it. Then one of three labels: one has
the wrong number and one a road that only sounds right. What is packed properly goes on the scooter. A right door
pays £5, and £3 more in the first 26 seconds of the ride or £1.50 more up to 45, at the door, so stopping early
keeps it. A wrong box, label or door is not paid and costs nothing else. There is no boss, no mistakes to count and no
lunch. The shop shuts at night like the others, and a refresh in a round puts you back on the High Street. For
everybody else the shop stays empty.
**Where** — `game/data/parcels.js` (`BOXES`, `PARCEL_THINGS`, `DOORS`, `OWN_SHOP`), `game/src/engine/parcels.js` (`newRound`,
`pickBox`, `pickLabel`, `deliverTo`, `QUICK`), `game/src/engine/story.js` (`buyShop`, `ownsShop`, `ownsScooter`),
`game/src/engine/scenes/parcels.js`, `game/src/ui/parcels.js` (`drawPacking`, `drawParcelRide`, `drawRoundDone`),
`game/src/art/parcels.js` (`drawThing`, `openBox`, `labelCard`).
**Proven by** — `game/tests/parcels.test.mjs` (all eight), and buying the shop in `game/tests/story.test.mjs`. The
night and the refresh are not under test.

### Season postcards and the golden ticket (D150 to D152)

**Rule** — Italy, Spain and France each have four postcards, one for each season, €1 each from the E-purse or E-Loyds; its stand
only has the card for the season it is now, one of each is all you need, and the stand never closes. A
card goes straight into the box at home, and from there it is a wall thing like any other: hung
anywhere, one cosy moon while it is up, moved with you and saved. Once you have all four of a
country's cards, on the wall or in the box, they all have gold frames. The Postcards app
shows a country at a time (← →). A refresh at the stand puts you
back in that country. All 12 cards, collected in any order, win the golden plane ticket: every flight is free
from then on, there and back. The ticket is worked out from the cards you have, so it is never saved
by itself and cannot be lost while you have them. The app counts the cards up to 12, then shows the ticket.
**Where** — `game/data/postcards.js` (`POSTCARDS`, `POSTCARD_PRICE`), `game/src/engine/postcards.js`
(`cardOnSale`, `collectCard`, `isGold`, `cardTotal`, `hasGoldenTicket`), `game/src/engine/travel.js` (`flightFare`), `game/src/engine/decor.js` (`thingOf`), `game/src/engine/scenes/places.js`
(`cardSpot`, `updateCardStand`), `game/src/art/postcards.js` (`drawPostcard`, `PLACES`), `game/src/art/abroad.js` (`cardStand`), `game/src/ui/postcards.js`
(`drawCardStand`, `drawPostcardApp`, `drawTicketWon`), `game/src/art/goldenticket.js` (`goldenTicket`).
**Proven by** — `game/tests/postcards.test.mjs`, and the stand and the hung card in `game/tests/save.test.mjs`.

### The spotting book and the fox cub (D153)

**Rule** — there are twelve things to spot: a cat on a roof and a marching band (summer) from the bus, a
runaway balloon and a house covered in lights (winter) from an Uber, lambs (spring) and a rare steam train
from the train, a heart-shaped cloud and a shooting star (after eight at night) from the plane, an otter from
the river boat, a rare whale from the boat home from France, and a hedgehog (autumn) and a fox cub (after five) on
the walk home. At most one goes past on a ride, and many rides have none. Things you have not seen come first;
one you have seen still turns up now and then. Whatever comes has gone by before the shortest ride is over.
Space while it is there puts it in the book, once; at any other time it costs nothing. The Spotting book app
shows what you have found, and a grey shape with a clue for the rest. All twelve, in any order, win the fox
cub: it trots about your home, comes over to see you, sleeps by the bed from seven in the evening until
eight, and S by it strokes it. It is worked out from the book, so it is never saved by itself, and it is in
whichever home you live in.
**Where** — `game/data/sightings.js` (`SIGHTINGS`, `PASS_SECS`), `game/src/engine/spotting.js` (`pickSighting`,
`newLookout`, `lookOut`, `bookFull`, `bookFrom`), `game/src/engine/fox.js` (`stepFox`, `strokeFox`),
`game/src/engine/scenes/spotting.js` (`installSpottingScene`), `game/src/engine/travel.js` (`RIDE_SECS`),
`game/src/art/sightings.js` (`drawSighting`, `sightingIcon`), `game/src/art/fox.js` (`drawFox`),
`game/src/ui/spotting.js` (`drawLookout`, `drawSpottingApp`, `drawFoxWon`).
**Proven by** — `game/tests/spotting.test.mjs`, and `the spotting book survives a refresh, and one made as the fox
cub follows you home is where you were (D153)` in `game/tests/save.test.mjs`.

### Homes abroad and euros (D134)

**Rule** — the van is £10 within England and £40 if the old or new home is abroad; a home of the
same kind costs only the difference in price (never less than nothing) plus the van; you never
move down; £1 swaps for €1.20 either way, in steps of £5, £10 and £20, with a 50p fee on the
phone and none at the airport; abroad every price is in euros, except plane tickets; with your
home abroad, Uber cannot take you home from England. E-Loyds (D135): abroad you pay from the
E-purse, and when it is short E-Loyds pays; hotels abroad go on E-Loyds, in euros; it stops
working once you owe more than €24, and is paid back from the E-purse.
**Where** — `game/src/engine/currency.js` (`EURO_RATE`, `SWAP_FEE`, `SWAPS`, `swapMoney`, `usesEuros`),
`game/src/engine/homes.js` (`VAN`, `moveCost`, `buyHome`, `isAbroad`), `game/src/engine/scenes/places.js`
(`installPlacesScene`), `game/src/engine/scenes/home.js` (`swapIn`), `game/src/art/airport.js` (`AIRPORT`),
`game/src/engine/currency.js` (`payEuros`, `E_CARD_LIMIT`), `game/src/engine/hotels.js` (`payKeys`, `walletFor`, `fromWallet`).
**Proven by** — `game/tests/homes.test.mjs` (the van, moving, swapping tests), and `your euros are
saved; in a mobile home abroad a refresh puts you outside it in that country` in `game/tests/save.test.mjs`;
`abroad you pay from the E-purse first, then on E-Loyds until you owe more than €24` and `a hotel abroad
is booked and checked out on E-Loyds in euros; at home on Loyds in pounds` in `game/tests/homes.test.mjs`.

## The look and the seasons (D144)

**Rule** — a season lasts four days: winter from day 1, then spring, summer, autumn and winter
again; showers fall only in spring, and only for part of a day. The season and the time of day
change how the street looks and nothing about how you play. Through the day the light goes from
clear to golden to a pink sunset, and then to a blue night with the moon, the lamps and the
windows lit. People stand in front of the lit windows, never see-through. The two
streets, the shops, the seaside, the airport, the park, the inside of your home, Italy, Spain, France, the
rides and the hotels follow the seasons; so do the shelves, the delivery yard, the training
till and the job office (D155), and the tills, the cafés abroad and the staff lunch room (D156), and the bakery
kitchen, letter sorting and the post van (D157).
**Where** — `game/src/engine/seasons.js` (`seasonOn`, `showerAt`), `game/src/art/paint.js`
(`sprite`, `strip`, `scatter`: the shared brushes), `game/src/art/scenery.js` (`LOOK`, `drawSky`,
`drawTree`, `drawWeather`, `lightStreet`, `drawLayer`, `lightLamps`), `game/src/art/street.js`
(`drawStreet`, `drawStreetThings`, `drawStreetFront`, `streetWindows`),
`game/src/art/shopfront.js` (`paintShopfront`, `officeTower`, `station`),
`game/src/engine/scenes/street.js` (`drawStreetScene`).
**The card and the words** — the top left card fades from pink to mint, with a little picture beside
each thing; at home and at lunch only the day half of it shows. Words at the bottom sit on
see-through slips of paper, the keys to press drawn as little keys, and long words get smaller so
they always fit. Mint slips are for the shop's till and door, peach ones for messages that come and go.
**Where** — `game/src/ui/card.js` (`drawStreetHud`, `tummy`, `paper`), `game/src/ui/hud.js`
(`drawTillPrompt`, `drawToast`, `drawHelp`).
**The signs** — away from the streets, painted signs share one look: rounded, softly lit, with a pale
rim, and words that get smaller rather than run over the edge. The airport's departures board is a
dark screen with a light glowing by each flight in turn, and the shops' Christmas banners are cloth
ribbons. The streets' own shop fronts, station and fingerposts keep the signs painted with them.
**Where** — `game/src/art/sign.js` (`signBoard`, `noticeBoard`, `departures`, `ribbon`).
**The shops** — each aisle keeps its own colour, on soft wallpaper with cream pillars between, under
warm lamps; products are shaded so they look round. All five shops dress for the season: Christmas,
Easter, a beach party or Halloween, with a friend waving by the door, a big thing beside them,
garlands, banners, and snow, petals, bubbles or leaves in the air (D145). The glass door shows the
season outside. The till close up and the receipt match, a long receipt is drawn smaller so it stays
on its paper, and every panel in the game has round corners.
**Where** — `game/src/art/shop.js` (`drawShopBackground`, `drawBays`, `drawTill`, `drawTillWall`),
`game/src/art/season.js` (`drawSeasonBackdrop`, `drawSeasonOverlay`), `game/src/art/decorations.js`
(`santa`, `bunny`, `sun`, `ghost`), `game/src/art/product.js` (`drawProduct`), `game/src/ui/hud.js` (`panel`).
**The seaside** — the sea, the sand and the promenade follow the seasons: parasols and sandcastles in
summer, kites and a picnic in spring, a bonfire and a kite in autumn, snowmen in winter. A striped
lighthouse stands on the cliffs and sweeps its light round in the evening, the sun goes down over
open sea, a big wheel turns on the pier, and beach huts stand on the sand. These are to look at.
Fewer people stroll by in winter and after dark.
**Where** — `game/src/art/seaside.js` (`drawSeaside`, `drawSeasidePeople`, `seasideGlow`),
`game/src/art/coast.js` (`drawSea`, `drawSand`, `drawPier`), `game/src/art/beach.js` (`beachThings`,
`beachHuts`), `game/src/art/homes.js` (`mobileHome`), `game/src/engine/scenes/places.js` (`drawPlace`:
the light and the lamps go over every place).
**The airport** — a long glass hall under a curved roof, with people waiting inside and a door in its
own colour for each gate; someone works in the money shop. Behind the fence planes stand parked and
take off one after another, a luggage train goes by, and the control tower and runway light up in the
evening. Hot air balloons float over in summer, geese fly past in autumn, a snow plough clears the
runway in winter, and a rainbow comes out with the spring rain. These are to look at.
**Where** — `game/src/art/airport.js` (`drawAirport`, `drawAirportPeople`, `airportGlow`),
`game/src/art/airfield.js` (`drawAirfield`, `plane`), `game/src/art/street.js` (`pavement`, `drawCars`).
**Italy** — its winter is mild: no snow falls or lies in the square, only on the far mountains (D150).
Winter has lights strung along the houses and a Christmas tree by the fountain; spring has blossom trees
and the fullest balconies; summer has sunflowers on the hills and washing flapping on the lines; autumn
has golden hills, grapes over the pizzeria's table, pumpkins and drifting leaves. In the evening the
windows, the lamps, the fountain and the tree glow. A window behind the tree, the fountain, the cart or
the stand stays dark, so no light shines through them. The houses and the church on the postcards are
painted by the same code as the square.
**Where** — `game/src/art/italy.js` (`drawItaly`, `drawItalyPeople`, `italyWindows`, `italyGlow`),
`game/src/art/italyhouses.js` (`paintHouse`, `paintChurch`, `pizzeria`), `game/src/art/italyhills.js`
(`drawItalianHills`), `game/src/engine/seasons.js` (`mildSeason`), `game/src/art/scenery.js` (`LOOK`, its `mild`).
**Spain** — a mild winter too: fairy lights round the palm trees and over the square, and a campfire on the
sand (D151). Spring has kites, a picnic and white blossom on the orange trees; summer has umbrellas, beach
balls and stars of light on the sea; autumn has big waves, golden light by day, surfboards in the sand and paper
lanterns over the square. The surfers go home at eight in the evening. In the evening the windows, the lamps,
the lights, the lanterns and the campfire glow, and as in Italy a window behind an orange tree or the
stand stays dark. Across the water are blue hills with a white village. These are to look at.
**Where** — `game/src/art/spain.js` (`drawSpain`, `drawSpainPeople`, `spainWindows`, `spainGlow`),
`game/src/art/spaincoast.js` (`drawSpanishHills`, `drawSurf`, `palm`, `nearSand`, `plaza`),
`game/src/art/spainhouses.js` (`paintCasa`, `cafe`, `arch`), `game/src/art/abroad.js` (`twinkles`, `speech`).
**France** — always the same moment of sunset, whatever the clock says, with its own colours each season
(D152). Winter has snow on Paris, a Christmas market with lights over it, and coloured lights on the Eiffel
Tower; spring has blossom trees by the river; summer has bright lavender with bees, and hot air balloons;
autumn has leaves drifting past the tower. The tower sparkles all year. From the top, all of Paris and the
river lie under the same sunset. The boat at the dock and in the ride is the same one.
**Where** — `game/src/art/france.js` (`drawFrance`, `drawFrancePeople`, `franceWindows`, `franceGlow`),
`game/src/art/sunset.js` (`SUNSET`, `SUNSET_TIME`, `drawSunset`), `game/src/art/franceland.js` (`lavender`,
`river`, `bridge`, `boat`), `game/src/art/parishouses.js` (`paintMaison`, `parisShop`, `paintEiffel`),
`game/src/art/carousel.js` (`carousel`), `game/src/art/parisview.js` (`drawParisView`).
**The rides** — each is painted for the season and the time of day, with lit windows and headlights at night
(D153). The bus and the Uber go through town. The train goes from the town to the fields, and the sea comes into
view on the way to the seaside; coming back, it is the other way round. The walk home goes by the places it
passes. The plane takes off over the land it leaves and lands over the land it comes to: the sky turns to that
season's sunset on the way to France, and out of it on the way back. The boat home leaves the French sunset and comes
into English weather, with the cliffs ahead. The river has snow on its banks in winter, and opens out into the
sea at the seaside end.
**Where** — `game/src/ui/rides.js` (`drawBusRide`, `drawTaxiRide`, `drawTrainRide`, `drawWalkHome`, `drawFlight`),
`game/src/ui/boats.js` (`drawBoatRide`, `drawRiverRide`), `game/src/art/ridescape.js` (`rideJourney`,
`walkJourney`, `drawLand`, `wayside`, `verge`), `game/src/art/vehicles.js` (`bus`, `train`, `taxi`),
`game/src/art/scenery.js` (`drawFaded`).
**The hotels** — each has its own walls, floor, colours and touches, in the lobby, the bedrooms and at the pool
(D154). What is outside is really there: the windows, the suite's garden and the pool look out on that place
in its season and light, so France is always at sunset. The lamps, the chandelier and the fire glow in the
evening. The corner of the lobby has a Christmas tree in winter and flowers in spring. The pools: under a glass roof by the sea at
Seaview, on the roof over the chimneys at the Town Hotel, between stone arches at Roma, by the Eiffel Tower at
Lumière, and under the palm trees at Sol.
**Where** — `game/src/art/hotelstyle.js` (`STYLE`, `airOf`, `eveningOf`, `walls`, `seasonCorner`), `game/src/art/lobby.js`
(`drawLobby`, `drawLiftRide`, `sitter`), `game/src/art/hotelroom.js` (`drawRoom`, `drawPlate`, `drawWaiter`),
`game/src/art/outlook.js` (`drawOutlook`, `outlookLight`), `game/src/art/pool.js` (`drawPool`, `swimLook`),
`game/src/art/interior.js` (`drawHotelWindow`).
**The park** — a lawn with two ponds, a bandstand and trees behind, and a playground beside the path.
The caravan has curtains, flower boxes and fairy lights; its windows and fairy lights glow in the
evening while you live there, and its chimney smokes in autumn and winter. By the playground there is
a snowman in winter, rabbits in spring, a picnic in summer and a pile of leaves in autumn. Ducks swim
on the ponds, with ducklings in spring, and children skate on the ice in winter. The children go home
when it gets dark. These are to look at.
**Where** — `game/src/art/park.js` (`drawPark`, `drawParkPeople`, `parkWindows`, `parkGlow`),
`game/src/art/parkland.js` (`drawParkland`, `parkPath`), `game/src/engine/scenes/home.js` (`drawParkScene`).
**Inside your home** — wallpaper, a patchwork quilt, a teddy bear, a painted cupboard, a round-cornered
cooker and a rug. The windows look out on where the home is (the park, the rooftops, the sea, or hills
or sea abroad), with the season, the weather and the time of day. Each of the six homes has its own
colour. The flags, the windowsill, the door wreath and the top of the cupboard change with the season;
in Italy and Spain they follow the mild seasons there, and in France it is always that season's sunset (D152). The lamp comes on in the evening
and goes out as you fall asleep, the empty part of the room has windows and lamps of its own, and the windows show the night and then the dawn. All to look at.
**Where** — `game/src/art/interior.js` (`drawInterior`, `drawNightRoom`), `game/src/ui/home.js` (`drawHome`).
**Proven by** — `game/tests/seasons.test.mjs` for the calendar and the showers; the look is
checked by eye.

**The rooms you work in** (D155) — each shop's walls, valance and lorry are its own sign colour, so you know where
you work. A window shows the town in its season and light, and the lamps come on in the evening. Deliveries are
outside: the sky, the weather and the paving are the season's own, and the people and boxes keep more of their own
colour at night so they can still be counted.
**Where** — `game/src/art/workroom.js` (`workWalls`, `workWindow`, `hangingLamps`, `person`, `bosses`, `shiftSlip`,
`options`), `game/src/ui/stacking.js` (`drawStacking`), `game/src/ui/deliveries.js` (`drawDeliveries`),
`game/src/ui/training.js` (`drawTraining`), `game/src/ui/joboffice.js` (`drawOffice`).
**The tills and cafés** (D156) — a shop's till has its own things on the shelves behind you, and the post office a
wall of letters and parcels. Abroad the counter stands in the place itself, drawn a little further off with a light
mist over it so the people stand out, under an awning in the stall's own stripes; it follows the season and the
light there, so Paris is always at sunset. The calculator goes away while there is food to make.
**Where** — `game/src/ui/till.js` (`drawTill`), `game/src/ui/calculator.js` (`drawCalculator`, `calcButtons`),
`game/src/ui/bell.js` (`drawBell`), `game/src/ui/lunchroom.js` (`drawLunchRoom`), `game/src/art/cafes.js`
(`drawCafe`, `cafeCounter`).
**The bakery kitchen, letter sorting and the post van** (D157) — the oven glows as it heats, and the shelves fill with
what you have baked. Each sack has its own colour, the same on the guide. The van's street has the season's trees,
gardens and weather; its windows and the van's headlamp light up in the evening, and the house numbers stay bright so
they can always be read.
**Where** — `game/src/ui/bakery.js` (`drawBaking`), `game/src/ui/sorting.js` (`drawSorting`), `game/src/ui/van.js`
(`drawVanRound`), `game/src/art/postround.js` (`drawHouse`, `roundGround`, `postVan`, `vanGlow`).

## Home

| | |
|---|---|
| **Getting there** | Walk through the park gate at the end of the street (free), or book an Uber on the phone (£4): its Home stop goes to wherever you live |
| **Moving up** | The Homes app shows what is for sale; the estate agent on the High Street sells it. A mobile home on your street by the park gate (£150), at the seaside (£200), or in Italy, France or Spain (£150 each), each with a FOR SALE board until you buy. The van brings your things: £10 in England, £40 to or from abroad, and you fly yourself. A mobile home can be moved for the van and any difference in price. In a mobile home the Awake bar runs down more slowly (more so by the sea), the cupboard holds 40 things (the caravan 20), and there is a making table for stamps. Once you move, the caravan is not yours |
| **Euros** | Abroad, things cost euros, paid from the E-purse. The Wallet app on the phone shows both purses and swaps £5, £10 or £20 either way at £1 = €1.20, for a 50p fee; the money shop at the airport swaps for free. Plane tickets are in pounds. When the E-purse runs short, E-Loyds pays, up to €24 owed; hotels abroad go on E-Loyds. The Loyds app shows both cards and pays each back |
| **Stamps** | At the making table: ↑ ↓ choose the picture, colour or border, ← → change it, Enter makes it. Plain: 20 minutes, £1. Fancy gold: an hour, £2.50. The day's favourite picture sells for double. Carry up to 12; Waitrose and the post office each buy three a day (M at their doors) |
| **Your room** | It goes on past the front door, more than twice as long as the screen in the caravan and three times in a mobile home. First comes your wardrobe (D158), and the rest is empty for you to fill (D148). The screen follows you |
| **Decorating** | D at home opens your things: twelve cards, yours in colour, with your cosy stars. Enter picks one, the arrow keys move it anywhere (wall things on the wall, floor things on the floor), Enter puts it down; X puts it in the box under your bed. Enter or E by the TV, the music player or the train set turns it on. Everything comes with you when you move |
| **Clothes** | Enter at the wardrobe opens your clothes (D158): the arrows choose, Enter puts one on or takes it off, Esc goes back. What you wear is saved |
| **Postcards** | The second page of your things (keep going down past the last row, D150). Hang them like any wall thing. The Postcards app on the phone has a page for each country (← →), and shows which you have, which are missing, which is on sale now, and how close you are to the golden ticket (D152) |
| **The fox cub** | Spot all twelve things on your rides and a fox cub lives with you (D153). It trots about by day, comes to see you, and curls up by the bed from 7:00 pm. S beside it strokes it. It is there in every home, abroad too |
| **Cosy stars** | Each thing you put out gives one, two or three moons, and three moons make a star: up to three stars in the caravan and five in a mobile home. Each star makes you tire 5% more slowly all day |
| **The caravan** | Walk to the bed (sleep, new day: only from 7:00 pm, or when you are tired), the cupboard (put things away or take them out) the kitchen (eat a snack or make a meal), or the desk (write a shopping list) |
| **Hunger** | The tummy bar shows on the street and in the park. Below 30% you walk at two thirds of your speed; at empty, under half |
| **The kitchen** | Type to search by name, by meal ("breakfast") or by what goes in it ("cheese"). What you can eat now comes first. A meal uses one of each thing in it (cupboard first) and fills half your tummy; a snack fills a quarter; a birthday cake is six slices. Anything missing is named. Any meal at any time |
| **Bedtime** | At the bed in the evening (or when tired): lie down, covers up, eyes close, the room goes dark, then a sunrise and "Good morning!". About seven seconds, and Enter skips. The clock and tummy stand still while you sleep. Falling asleep outside at midnight is still instant |
| **Mornings** | You wake up a quarter full, whatever you went to bed on, so breakfast matters |
| **The clock** | Each day starts at 8:00 am and reaches 10:00 pm in about ten minutes of play. The time shows beside the day |
| **Night** | Everywhere outside goes golden, then pink at sunset, and the lamps and windows light up, except in France, where it is always sunset. From 9:00 pm it is night. Every shop, the office and the post office are closed, and nobody is on the street. A warning at 9:00 pm and again at 11:00 pm |
| **Tiredness** | A second bar under the tummy, full when you wake. It drains through the day and you get sleepy at about 8:15 pm. Tired, you walk at two thirds of your speed; empty, under half, and you are too sleepy to shop or work |
| **Midnight** | Still up at midnight, on the street, in the park, in a shop or not yet in bed: you fall asleep where you are and wake at home the next morning with the tiredness bar only part full. In a shift or a taxi, it waits until you are out |
| **Saved** | The day, the time, the tummy, how tired you are and the cupboard. Over the phone you are saved where you are; in a taxi, where it was going |

Choices I made where the designer did not say, to check with them: the taxi costs £4; walking home is
free, so nobody is stuck with no money; cooking takes
from the cupboard before what you carry.

### Hunger, home and the day

**Property** — a full tummy empties in about ten minutes; hungry walks slower and starving
slower still, with one warning; every recipe can be made from Waitrose food, cooking uses one
of each ingredient (cupboard first) and fills half the tummy, never past full; there are ten
breakfasts, ten lunches and ten dinners, all made from food the shops sell; a snack you have
fills a quarter and a birthday cake gives six slices; searching the kitchen finds a snack you
have by name and meals by name, meal or ingredient, what you can eat first; the fifteen new
foods are in Waitrose at the agreed prices; moving a thing to the cupboard takes it out of your
hands; a new day raises the day, wakes you a quarter full and keeps only carried letters; going to bed
lies you down under the covers, closes your eyes, goes dark, then light again by morning; a taxi needs the fare; Waitrose is three times Superdrug, sells food, and lists food;
the day, tummy and cupboard are saved. A day runs from 8 am to 10 pm in about ten minutes and
the clock stops at midnight; the clock reads like a real one; each warning is said once; you are rested all day and tired by the
evening, slower when tired; no bed in the daytime unless tired, any bed from 7 pm; the time and
tiredness are saved, and an old save starts the morning rested.
**Where** — `game/src/engine/home.js` (`getHungrier`, `walkFactor`, `cook`, `eatSnack`,
`kitchenChoices`, `moveItem`, `newDay`, `canTakeTaxi`, `spotAt`, `bedtimeAt`, `BEDTIME`),
`game/src/ui/home.js` (`sleeper`, `nightFalls`), `game/src/art/interior.js` (`drawBedtime`, `drawNightRoom`, `drawWallClock`), `game/src/art/character.js`
(`drawCharacter`, `eyesClosed`), `game/data/products.js`
(`FAMILIES`), `game/src/engine/scenes/home.js` (`updateKitchen`), `game/src/engine/daytime.js` (`advanceTime`, `isNight`,
`crossed`, `clockText`, `getTireder`, `isTired`, `tooSleepy`, `tiredFactor`,
`canSleep`), `game/data/recipes.js` (`RECIPES`, `SNACKS`), `game/data/shops.js`
(`waitrose`), `game/src/engine/list.js` (`generateList`), `game/src/engine/save.js`.
**Proven by** — `game/tests/home.test.mjs` (all fourteen), `game/tests/daytime.test.mjs` (all five),
`game/tests/save.test.mjs` (`the day, the tummy and the cupboard are saved, and home resumes in
the park`, `the time and how tired you are are saved; an old save starts the morning rested`).

## The goal (agreed, not built yet)

Step 2 is built (D133): two mobile homes, £150 on your street or £200 by the sea. The rest of the
ladder is still to come. Rae's six story missions and her shop are built (D159). They start when people
trust her enough, not when she moves home, and her shop needs only the £1,000 and that trust. Whether the
others' stories start the same way is to be asked when they are planned.

The game is a climb. Every character starts in a caravan with a bad name and £20. You work,
trade, post letters and help people to save up and move up a ladder of nine homes. In six story
missions your character puts right something from their past. The sixth and final one opens your
own shop for £1,000, and your shop then pays your way to the mansion dream house at the top. The last
column is as first agreed (D99); Rae's go by trust instead (D159).

| Step | Home | Price | Then |
|---|---|---|---|
| 1 | Caravan | (start) | |
| 2 | Mobile home | £150 | Story mission 1 |
| 3 | Small flat | £300 | Story mission 2 |
| 4 | Bigger flat | £400 | Story mission 3 |
| 5 | Posh flat | £550 | Story mission 4 |
| 6 | Your very own home | £800 | Story mission 5; the shop can open |
| — | **Your own shop** | £1,000 | Grand finale mission |
| 7 | Dream house | £1,500 | |
| 8 | Mansion | £2,500 | |
| 9 | Mansion dream house | £4,000 | The top |

### Story missions

**Rae** (kept the parcels she was meant to deliver), built (D159, § Rae's story):

1. **The birthday present**: a girl never got the present Rae kept; buy her a new one and say sorry.
2. **Free post**: post five letters for nothing, to show she is honest now.
3. **The lost scooter**: buy her old delivery scooter back from the second-hand shop and return it to her old boss.
4. **The angry neighbour**: win round the grumpiest man on the street by bringing the exact three things on his list.
5. **The sorry party**: invite everyone she let down to her home and cook what each of them likes best.
6. **Grand finale: Rae's Parcels opens**, and everyone she said sorry to comes to cheer.

**Dom** (sold fake trainers on the market), agreed with the designer:

1. **The boy with falling-apart trainers**: give a boy whose fake trainers fell apart his £20 back.
2. **The honest stall**: sell five things on the street for a fair price.
3. **A proper job**: get a job and work three good days.
4. **The stall next door**: fetch three things for the stallholder he took customers from.
5. **The letter to Italy**: post a letter to a real trainer maker asking to sell their trainers.
6. **Grand finale: Dom's Real Trainers opens**, with the boy from mission 1 as his first customer.

**Nella** (the salon that never paid its bills), agreed with the designer:

1. **Pay back the polish lady**: give the nail polish seller her £20 back.
2. **The practice kit**: buy three exact nail polish colours from Superdrug.
3. **Back to work**: get a job at Superdrug and work three good days.
4. **The cross landlady**: post the salon's landlady a sorry letter and bring her a bubble bath.
5. **Pamper night**: cook dinner for her old customers at her new home.
6. **Grand finale: Nella's Nails reopens** with nothing owing; the polish lady gets the first manicure.

**Baz** (the tab he never paid), missions 1 to 3 agreed; 4 to 6 still to choose:

1. **The first page**: pay £20 off his notebook at the corner shop.
2. **Paying for every single thing**: do a whole corner shop list and pay for all of it.
3. **Behind the till**: get the corner shop job and work three good days.

Proposed and not chosen yet: the shopkeeper's birthday (her three things), the last page (pay
off the rest, £100), and a grand finale where Baz's Café opens.

Still to decide with the designer: Baz's missions 4 to 6, and the other six characters' missions; what running the
other characters' shops is like (Rae's is built, D159); what the ending at the top looks like; whether the money adds up in play.

## Controls

Keyboard first; the whole game is playable without a mouse. The ? in the corner lists these
in the game, for wherever the player is (`game/src/ui/hud.js` (`HELP`)).

| Input | Action |
|---|---|
| ← → | Walk. Into a shopper, this pushes them |
| ↑ ↓ | Reach up and down the shelves |
| Space | Take what your hand is on |
| Shift | Turn round to the other side of the aisle |
| X | Shove the nearest shopper aside |
| I | Read the label |
| C | Go straight to the till, or out of the door with an empty trolley |
| Enter | Pay at the till; leave by the door; offer something on the street |
| N | Start a new game, after asking |
| H | Keep the key help open. At work it shows only the keys for the job you are doing |
| 1 2 3 | Choose an answer in the interview, or what to say at the till |
| 1 2 3 4 | At work abroad: pick what goes in the food you are making |
| Space (hold) | At work abroad: pour, dip or scoop, and let go at the dotted line |
| 0–9 . | Type on the till calculator |
| Q W E | Times, add, take away on the calculator |
| Enter | Equals on the calculator |
| Backspace | Clear the calculator |
| Space | At work: scan the next thing, then give the change |
| S | At your workplace door: go shopping instead of working |
| a–z 0–9 | At the post office: type the address from the sticker |
| T K C | At your work door: the till; bake at the bakery; dress the customers at Sainsbury's |
| 1 2 3 4, Backspace | Dressing a customer: pick a hat, a top, then shoes; put the last one back |
| Arrows, Enter | In the clothes corner or at your wardrobe: choose a piece; buy it, put it on or take it off |
| Arrows, Enter | After a baking shift: choose a riddle, then the two things for your secret bake |
| P | Your phone: taxi, wallet, your things, your spotting book, your recipe book, your memory book and more (on the street, in the park, at home) |
| D | At home: decorate, and see your cosy stars |
| E | At home: turn on the TV, the music player or the train set |
| S | At home: stroke your fox cub, once it lives with you |
| Enter | By somebody with a gold star: talk to them; then again for each thing they say |
| S | On the street: hop on or off your own scooter, once you have it |
| 1 2 3, Arrows, Enter | In your own parcel shop: choose the box, then the label; ride, swap the parcel in your hand, give it to a house |
| Space | On a ride: put the special thing going past in your spotting book |
| Click a product | Take it if in reach, otherwise read about it |
| Click a shopper | Nudge them aside |

## Stage two: the street

You pay at the till, walk out, and the people who missed out in the shop are standing there
wanting what you are carrying.

| | |
|---|---|
| **Who is outside** | Everyone from the shop who gave up on something or did not finish their list, plus a few passers-by |
| **What they pay** | Up to 55% over the shop's normal price if they missed out; up to 20% if still looking; nothing if they never wanted it. Scaled by an eagerness the player never sees |
| **Haggling** | Three refusals and they walk off |
| **Money** | Carries between trips. Go back in the shop and your money is your budget |

Swapping one item for another, rather than selling for money, is still to come.

## Still to come

Raised in playtesting and not yet built:

- **More jobs**: stacking shelves, then selling and telling people about products (D71).
- The car and the car park.
- A phone that pre-orders medicines from a pharmacy by the till, with a storeroom holding five of every medicine.
- The **bakery**.
- The **boss** sometimes giving you a holiday.
- A **car shop** with fancy cars and very expensive flying cars. Each player buys their own car.
- **Clothes shops** selling ties, socks and sunglasses (Sainsbury's has a clothes corner, D158).
- A **church**.
- **Reputation doing things**: a cashier who watches you, staff who tell you about specials.
- **People selling to you** on the street.
- **An end-of-day summary** at night.
- **Swapping** on the street.
- **Writing your own shopping list** at home, for a household with children, a partner and
  a pet; or an online delivery you wait in for.
- **Pet food**, and going into the pet shop (it is scenery for now).
- Seeing the **checkout straight ahead** with both sides of the aisle visible at once. This
  needs a different projection and is the largest open item.
- A **named makeup brand section**, once the brand is confirmed.

## Related

- [Game readme](../README.md)

## Changelog

| Date | Version | Change |
| :--- | :--- | :--- |
| 2026-11-14 | 1.0 | Initial creation from the design interview |
| 2026-11-14 | 1.1 | Street, exit flow, saving, HUD; one controls table; stale opening-ask rule replaced |
| 2026-11-15 | 1.2 | The office: interview, uniform, staff discount, the till job (D68–D79) |
| 2026-11-15 | 1.3 | The post office: letters, stamps, copying addresses; faster reputation (D80–D87) |
| 2026-11-15 | 1.4 | Home: Waitrose with food, the caravan in the park, phone, taxi, hunger, days, dinners (D88–D92) |
| 2026-11-15 | 1.5 | The goal: home ladder, prices, own shop, promotions, story missions (D93–D99); not built yet |
| 2026-12-13 | 1.6 | The post office job, part 1: the counter (D100) |
| 2026-12-13 | 1.7 | A ringing bell and the staff cafeteria at lunch (D101) |
| 2026-12-13 | 1.8 | Going home early pays half (D102) |
| 2026-12-13 | 1.9 | Bad things: Rae keeps letters; trust in letters (D103) |
| 2026-12-13 | 1.10 | Bad things: graffiti and stealing (D103) |
| 2026-12-13 | 1.11 | The post office job, part 2: sorting letters (D104) |
| 2026-12-13 | 1.12 | The post office job, part 3: the red post van (D105) |
| 2026-12-13 | 1.13 | Every character's own bad habit (D106) |
| 2026-12-13 | 1.14 | Baz pays back his tab (D107) |
| 2026-12-13 | 1.15 | Oz pays back the difference (D108) |
| 2026-12-13 | 1.16 | Yemi pays back the till money (D109) |
| 2026-12-13 | 1.17 | Day and night, tiredness and bedtime (D110) |
| 2026-12-14 | 1.18 | Nella pays back her bills (D111) |
| 2026-12-14 | 1.19 | Marla pays back the vitamin money (D112); Kit told when a front is already tagged |
| 2026-12-14 | 1.20 | The bakery shop opens (D113) |
| 2026-12-14 | 1.21 | Write your own shopping list (D114) |
| 2026-12-14 | 1.22 | Breakfasts, lunches, dinners and snacks; a kitchen you search; fifteen new foods (D115) |
| 2026-12-14 | 1.23 | The bedtime animation (D116) |
| 2026-12-14 | 1.24 | The bakery job: the till or baking (D117) |
| 2026-12-16 | 1.25 | Your own list's shopping comes home with you (D118) |
| 2026-12-16 | 1.26 | The bus and the High Street (D119) |
| 2026-12-16 | 1.27 | Bus times, sitting at the stop, and the Bustum app (D120) |
| 2026-12-16 | 1.28 | The taxi app is called Uber (D121) |
| 2026-12-16 | 1.29 | A three-minute night with a wall clock (D122); shopping bags outside (D123) |
| 2026-12-16 | 1.30 | The train to the seaside (D124) |
| 2026-12-17 | 1.31 | Walking home from the seaside and the High Street (D125) |
| 2026-12-17 | 1.32 | The airport and the plane to Italy (D126) |
| 2026-12-18 | 1.33 | The plane to France: sunset plains at the edge of Paris (D127) |
| 2026-12-18 | 1.34 | The plane to Spain: a long beach-to-town road and a £1 hotel (D128) |
| 2026-12-20 | 1.35 | A bigger France: lavender, the boat home, Paris and the Eiffel Tower (D129) |
| 2026-12-20 | 1.36 | Stay Away part 1: a hotel in five places, the phone app, lobby, lift and rooms (D130) |
| 2026-12-20 | 1.37 | Stay Away part 2: longer stays, the Loyds card, the kitchen, the TV and the suite (D131) |
| 2026-12-21 | 1.38 | The river boat under the High Street, with a calm ride, a race, and ducks to steer round (D132) |
| 2026-12-21 | 1.39 | Moving up: two mobile homes, the Homes app, the estate agent, and making and selling stamps (D133) |
| 2026-12-21 | 1.40 | Moving abroad, part 1: homes in Italy, France and Spain, the moving van, the E-purse and swapping money (D134) |
| 2026-12-21 | 1.41 | E-Loyds: a euro card for everything abroad, and hotels abroad in euros (D135) |
| 2026-12-21 | 1.42 | Jobs abroad, part 1: the Café de Paris, greeting customers in their language, paid in euros (D136) |
| 2026-12-21 | 1.43 | Jobs abroad, part 2: the churros stall in Spain and the gelato cart in Italy (D137) |
| 2026-12-21 | 1.44 | Promotions, part 1: Staff to Boss, £10 more a step, badges, going down, stacking shelves (D138) |
| 2026-12-21 | 1.45 | Promotions, part 2: checking deliveries for Managers (D139) |
| 2026-12-21 | 1.46 | Promotions, part 3: training new staff, helpers and the bonus (D140) |
| 2026-12-21 | 1.47 | Your own car, part 1: from the post office, driving with lanes, lights and fines (D141) |
| 2026-12-21 | 1.48 | Your own car, part 2: petrol, worn tyres, the petrol station and the breakdown truck (D142) |
| 2026-12-22 | 1.49 | Your own car, part 3: the electric engine, charged at home or fast at the petrol station (D143) |
| 2026-12-22 | 1.50 | The soft look and the four seasons, on both streets (D144) |
| 2026-12-22 | 1.51 | The top left card and the words at the bottom join the soft look (D144) |
| 2026-12-22 | 1.52 | The signs join the soft look, from the airport to the hotels abroad (D144) |
| 2026-12-22 | 1.53 | The shops go soft and dress for Christmas, Easter, a beach party and Halloween (D145) |
| 2026-12-22 | 1.54 | The seaside goes soft and follows the seasons, with a lighthouse, a big wheel and beach huts (D144) |
| 2026-12-22 | 1.55 | The airport goes soft and follows the seasons, with planes taking off, balloons, geese and a rainbow (D144) |
| 2026-12-22 | 1.56 | The park and the caravan go soft and follow the seasons, with ponds, ducks, skaters and fairy lights (D144) |
| 2026-12-22 | 1.57 | The inside of your home goes soft and cosy, with the season and the night sky through the windows (D144) |
| 2026-12-22 | 1.58 | Decorate your home: the Big Home Shop, its phone app, twelve things to put anywhere, and cosy stars (D146) |
| 2026-12-22 | 1.59 | The car goes faster on a longer road, steers gently, and warns you before a fine (D147) |
| 2026-12-22 | 1.60 | The rooms at home are really big, with empty space to fill (D148) |
| 2026-12-22 | 1.61 | New people: tall, slim and soft, with faces and walks that show how they feel (D149) |
| 2026-12-22 | 1.62 | Italy is soft, in four seasons of its own, with a postcard to collect in each (D150) |
| 2026-12-23 | 1.63 | Spain is soft, in four seasons of its own, with four more postcards to collect (D151) |
| 2026-12-23 | 1.64 | France is soft, with a different sunset each season and four postcards; all 12 postcards win a golden ticket to fly free (D152) |
| 2026-12-24 | 1.65 | The rides are soft, in every season and at night, with 12 special things to spot; all 12 win a fox cub that lives in your home (D153) |
| 2026-12-24 | 1.66 | The hotels are soft, each in its own style, with a pool and a diving board; a perfect 10 wins a free night (D154) |
| 2026-12-24 | 1.67 | The boss's jobs and the job office are soft; surprise boxes at work, with six treasures to win for home (D155) |
| 2026-12-24 | 1.68 | The tills, the cafés abroad, the lunch room and the bell are soft; you make the food abroad, for a bigger tip (D156) |
| 2026-12-24 | 1.69 | The bakery kitchen, letter sorting and the post van are soft; a recipe book of eight secret bakes that the bakery sells for you (D157) |
| 2026-12-25 | 1.70 | Sainsbury's opens on the High Street, with a clothes corner, clothes that suit the weather, a wardrobe at home, and a job dressing the customers (D158) |
| 2026-12-26 | 1.71 | Rae's six story missions, acted out like a cartoon, with a memory book, and her own parcel shop to run (D159) |
