// Places you travel to (D124, D126, D127, D128): the seaside, the airport, Italy, France and Spain. Each is a strip you
// walk along with spots to press Enter at: a station or gate, things to eat, things to see,
// and a footpath home where there is one. Installed by game.js, which owns the shared state
// and the frame loop.

import { buyFood, ICE_CREAM, ICE_CREAM_FILL, ITALY_FOOD, RIDES, STREET_NAMES, OFF_THE_BUS, flightFare, PLACE_OF_STOP, ABROAD, FRANCE_FOOD, restOnBench,
  SPAIN_FOOD, swimInSea, doneToday, markDone,
  PARIS_PRICES, pay, LAVENDER, pickLavender, sellLavender, BOAT, boatStep, RIVER, HOT_CHOCOLATE_ENERGY } from '../travel.js';
import { money } from '../catalogue.js';
import { euro, usesEuros, payEuros } from '../currency.js';
import { abroadJobAt } from '../workabroad.js';
import { HOMES } from '../homes.js';
import { mobileHome, homeWindows } from '../../art/homes.js';
import { SWAPS } from '../currency.js';
import { isNight, FULL_ENERGY } from '../daytime.js';
import { beep } from '../audio.js';
import { drawSeaside, drawSeasidePeople, seasideWindows, seasideLamps, seasideGlow, SEASIDE } from '../../art/seaside.js';
import { drawLayer, lightStreet, lightLamps, lampsLit } from '../../art/scenery.js';
import { drawStreetFront, LAMP_HEAD } from '../../art/street.js';
import { seasonOn, showerAt, mildSeason } from '../seasons.js';
import { drawAirport, drawAirportPeople, airportWindows, airportLamps, airportGlow, AIRPORT } from '../../art/airport.js';
import { drawItaly, drawItalyPeople, italyWindows, italyLamps, italyGlow, ITALY } from '../../art/italy.js';
import { POSTCARD_PRICE } from '../../../data/postcards.js';
import { cardOnSale, collectCard, collection, countCards, isGold, hasGoldenTicket } from '../postcards.js';
import { statusOf } from '../decor.js';
import { drawCardStand, drawTicketWon } from '../../ui/postcards.js';
import { drawFrance, drawFrancePeople, franceWindows, franceLamps, franceGlow, FRANCE, walkersAt } from '../../art/france.js';
import { drawCarouselRide } from '../../art/carousel.js';
import { drawParisView } from '../../art/parisview.js';
import { SUNSET_TIME, sunsetLight } from '../../art/sunset.js';
import { drawSpain, drawSpainPeople, spainWindows, spainLamps, spainGlow, SPAIN } from '../../art/spain.js';
import { drawStreetHud } from '../../ui/card.js';
import { HOTELS } from '../hotels.js';
import { drawWalker, drawSeated, drawSwimmer, drawListMenu } from '../../ui/travel.js';
import { drawBoatRide } from '../../ui/boats.js';

const NEAR = 80;

export function installPlacesScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer, clamp, carriedLetters } = core;
  const waitFor = (...a) => core.waitFor(...a);
  const walkHome = (...a) => core.walkHome(...a);

  // Abroad, prices are in euros and paid from the E-purse (D134). Plane tickets stay in pounds.
  const inEuros = () => usesEuros(g.state) || usesEuros(g.phone?.back) || usesEuros(g.cardStand?.back);
  const cash = (n) => (inEuros() ? euro(n) : money(n));
  const wallet = () => (inEuros() ? 'euros' : 'purse');
  const short = (price) => (inEuros()
    ? `That's ${euro(price)}. Your E-purse has ${euro(g.euros ?? 0)} and E-Loyds has stopped. Pay it back, or swap some pounds (P)!`
    : `That's ${money(price)}. You have ${money(g.purse)}.`);
  // Paying for something here: abroad from the E-purse, or on E-Loyds when it runs short (D135).
  function spend(price) {
    if (inEuros()) {
      const out = payEuros(g, price);
      if (!out) return false;
      Object.assign(g, { euros: out.euros, ecard: out.ecard });
      if (out.onCard) g.onCardNote = ` (${euro(price)} on E-Loyds 💳)`;
      return true;
    }
    const left = pay(g.purse, price);
    if (left === null) return false;
    g.purse = left;
    return true;
  }
  // What you just paid by card, said once after the thanks.
  const cardNote = () => { const n = g.onCardNote ?? ''; g.onCardNote = null; return n; };

  // Something to eat from a van or a cart; they go home for the night, like the shops.
  const open = () => !isNight(g.time);
  // True when you ate it.
  const eat = (food, yum, always = false) => () => {
    if (!always && !open()) { say('Closed for the night. Come back tomorrow!', 3); return false; }
    if (!spend(food.price)) { say(short(food.price), 4); return false; }
    g.hunger = buyFood({ purse: food.price, hunger: g.hunger }, food).hunger;
    beep({ freq: 880, length: 0.12, type: 'sine', gain: 0.04 });
    say(yum + cardNote(), 3);
    return true;
  };
  const ICE = { price: ICE_CREAM, fill: ICE_CREAM_FILL };

  const fly = (to, from) => () => waitFor('plane', to, from, flightFare(from, g.planeTicket, golden()));
  // The golden ticket (D152): every postcard wins it, and then all the gates say so.
  const golden = () => hasGoldenTicket(g.decor), FREE = 'Golden ticket: fly free! ✨';
  const outFare = () => (golden() ? FREE : `${money(RIDES.plane.fare)} return`);
  const homeFare = () => (golden() ? FREE : g.planeTicket ? 'on your return ticket' : money(RIDES.plane.fare));

  // Things that take a few seconds while you stay put: Esc stops early, with nothing gained.
  const ACTIVITIES = {
    rest: { secs: 3, words: 'Watching the sunset... (Esc to stand up)',
      done: () => { Object.assign(g, restOnBench(g)); say('What a lovely sunset. You feel rested.', 2.5); } },
    swim: { secs: 4, words: 'Splashing about in the waves... (Esc to get out)',
      done: () => { Object.assign(g, swimInSea(g)); say('\u{1F30A} What a lovely swim! You feel wide awake, and hungry.', 3); } },
    build: { secs: 3, words: 'Building a sandcastle... (Esc to stop)',
      done: (id) => { g.castles = markDone(g.castles, g.day, id); say('\u{1F3F0} A sandcastle! It will be here all day.', 2.5); } },
    dance: { secs: 5, words: 'Dancing the flamenco! ¡Olé! (Esc to stop)',
      done: () => say('\u{1F483} ¡Olé! Everyone claps for you!', 2.5) },
    pick: { secs: 1.2, words: 'Picking lavender...',
      done: () => { g.lavender = pickLavender(g.lavender ?? 0); say(`\u{1F49C} A bunch of lavender! You have ${g.lavender}. Sell them to people walking by.`, 3); } },
    carousel: { secs: 6, words: 'Round and round on the merry-go-round! (Esc to get off)',
      done: () => say('\u{1F3A0} Wheee! What a ride!', 2.5) },
    view: { secs: 8, words: 'The whole of Paris! ✨ (Esc to go back down)',
      done: () => say('\u{1F5FC} What a view! The lift takes you back down.', 3) },
  };
  // A place abroad you can work at (D136): buy something there, ask for a job, or work a shift.
  function workHere(buy, what) {
    const job = abroadJobAt(g.state), back = g.state;
    if (!job) { buy(); return; }
    const hired = g.abroadJobs?.[job.id];
    g.confirm = {
      title: hired ? `${job.name}: you work here` : job.name,
      body: hired ? `Work a shift (paid in euros, with tips), or buy ${what}?` : `Buy ${what}, or ask for a job?`,
      keys: hired ? 'Enter  buy     W  work a shift     Esc  back' : 'Enter  buy     J  ask for a job     Esc  back',
      back,
      yes: () => { g.state = back; buy(); },
      alt: hired ? { code: 'KeyW', run: () => core.startAbroadShift(job.id, back) }
        : { code: 'KeyJ', run: () => core.startInterview(job, back) },
    };
    g.state = 'confirm';
  }

  // A stall that shuts at night offers its job only while it is open; closed, it says so.
  const openToWork = (buy, what) => () => (open() ? workHere(buy, what()) : buy());

  // A ride or a ticket you pay for before it starts.
  const paid = (price, what, words) => () => {
    if (!spend(price)) { say(short(price), 4); return; }
    say(words + cardNote(), 2.5);
    start(what)();
  };

  // Lavender (D129): pick it in the field, sell a bunch to anyone walking by who has none yet.
  function pickHere() {
    if ((g.lavender ?? 0) >= LAVENDER.carry) { say('Your hands are full! Sell some to people walking by.', 3); return; }
    start('pick')();
  }
  function buyerNear() {
    if (!(g.lavender > 0)) return null;
    const sold = doneToday(g.lavenderSold, g.day);
    return walkersAt(g.clock).find((w) => Math.abs(w.x - g.player.x) < 70 && !sold.includes(w.id)) ?? null;
  }
  const sellSpot = () => {
    const buyer = buyerNear();
    return buyer && {
      act: () => {
        Object.assign(g, (({ purse, bunches }) => ({ [wallet()]: purse, lavender: bunches }))(sellLavender({ purse: g[wallet()] ?? 0, bunches: g.lavender })));
        g.lavenderSold = markDone(g.lavenderSold, g.day, buyer.id);
        beep({ freq: 990, length: 0.1, type: 'sine', gain: 0.04 });
        say(`"Merci!" They bought a bunch of lavender: +${cash(LAVENDER.price)}`, 2.5);
      },
      prompt: () => `Press Enter to sell them a bunch of lavender (${cash(LAVENDER.price)}). You have ${g.lavender}`,
    };
  };

  // The boat home to England (D129): pay, push off, and drift or paddle across the sea.
  function boardBoat() {
    if (!spend(BOAT.fare)) { say(`The boat is ${euro(BOAT.fare)}. Your E-purse has ${euro(g.euros ?? 0)} and E-Loyds has stopped. Sell lavender, or swap some pounds!`, 4); return; }
    if (g.onCardNote) say(`Off you go!${cardNote()}`, 2.5);
    // Going home by sea: the plane ticket back is no longer needed.
    g.planeTicket = false;
    g.boat = { progress: 0, push: 0, last: null };
    core.startLookout('boat');
    g.state = 'boat';
  }
  function updateBoat(dt) {
    const b = g.boat;
    const side = input.tapped('ArrowLeft') ? 'left' : input.tapped('ArrowRight') ? 'right' : null;
    const stroke = side && side !== b.last;
    if (stroke) b.last = side;
    Object.assign(b, boatStep(b, dt, stroke));
    core.lookOutside(dt);
    if (b.progress < 1) return;
    g.boat = null;
    core.arrivePlace('seaside', 'boat');
    say('You made it all the way to England by boat! \u{1F1EC}\u{1F1E7}', 3.5);
    core.endLookout();
  }
  const drawBoat = () => {
    drawBoatRide(ctx, { view: VIEW, t: g.clock, look: core.myLook(), spot: core.spot(), air: { season: seasonOn(g.day), time: g.time, shower: showerAt(g.day, g.time) }, ...g.boat });
    core.drawLooking();
  };
  const start = (what, id = null) => () => { g.player.doing = { what, t: ACTIVITIES[what].secs, id }; g.player.walk = 0; };
  const castleSpot = (c) => ({ x: c.x, act: () => (doneToday(g.castles, g.day).includes(c.id)
    ? say('You built that one already. Try another spot!', 2.5) : start('build', c.id)()),
    prompt: () => (doneToday(g.castles, g.day).includes(c.id) ? 'Your sandcastle!' : 'Sand: press Enter to build a sandcastle') });
  const orangeSpot = (o) => ({ x: o.x, act: () => {
    if (doneToday(g.oranges, g.day).includes(o.id)) { say('No ripe oranges left on this tree. Try another!', 2.5); return; }
    g.oranges = markDone(g.oranges, g.day, o.id);
    Object.assign(g, buyFood(g, SPAIN_FOOD.orange));
    say('\u{1F34A} A juicy orange, free from the tree!', 2.5);
  }, prompt: () => (doneToday(g.oranges, g.day).includes(o.id) ? 'This tree is picked for today' : 'Orange tree: press Enter to pick an orange (free)') });

  // A Stay Away hotel (D130): in through the door to its lobby.
  const hotelSpot = (id, x) => ({ x, act: () => core.enterHotel(id, { state: id, x }),
    prompt: () => `${HOTELS[id].name}: press Enter to go in` });

  // The postcard stand (D150): only ever this season's card, €1, and it is an honesty box, so it
  // never shuts.
  const cardNow = (country) => cardOnSale(country, seasonOn(g.day));
  const cardSpot = (country, x) => ({ x, act: () => { g.cardStand = { back: g.state, message: null }; g.state = 'cardstand'; },
    prompt: () => (statusOf(g.decor, cardNow(country).id) === 'none' ? `Postcards: press Enter to look at ${cardNow(country).name} (${euro(POSTCARD_PRICE)})`
      : isGold(g.decor, cardNow(country).id) ? 'Postcards: you have them all! ✨' : `Postcards: you have ${cardNow(country).name}. Come back next season for a new one!`) });
  function updateCardStand() {
    const s = g.cardStand, card = cardNow(s.back);
    // The big moment waits for you: a key pressed too soon would skip it.
    if (s.won !== undefined && g.clock - s.won < 1.2) return;
    if (input.tapped('Escape') || input.tapped('Backspace')) { g.state = s.back; g.cardStand = null; return; }
    if (!(input.tapped('Enter') || input.tapped('Space'))) return;
    const out = collectCard(g.decor, card.id);
    if (!out.ok) { g.state = s.back; g.cardStand = null; return; }
    if (!spend(POSTCARD_PRICE)) { s.message = short(POSTCARD_PRICE); return; }
    g.decor = out.decor;
    const have = countCards(g.decor, s.back), all = collection(g.decor, s.back).length;
    beep({ freq: have === all ? 1040 : 880, length: 0.2, type: 'sine', gain: 0.045 });
    s.message = `${have === all ? `All ${all} postcards! They have shiny gold frames now ✨` : "It's in the box under your bed. Press D at home to hang it up!"}${cardNote()}`;
    if (!golden()) return;
    s.won = g.clock;
    [660, 880, 1100, 1320].forEach((freq, i) => setTimeout(() => beep({ freq, length: 0.3, type: 'sine', gain: 0.045 }), i * 130));
  }
  function drawCardStandScene() {
    drawPlace();
    if (g.cardStand.won !== undefined) { drawTicketWon(ctx, VIEW, { t: g.clock - g.cardStand.won }); return; }
    const card = cardNow(g.cardStand.back);
    drawCardStand(ctx, VIEW, { card, cards: collection(g.decor, g.cardStand.back), country: g.cardStand.back, price: euro(POSTCARD_PRICE), yours: statusOf(g.decor, card.id) !== 'none', message: g.cardStand.message, t: g.clock });
  }

  const PLACES = {
    seaside: {
      stop: 'sea', layout: SEASIDE, draw: drawSeaside, welcome: 'Welcome to the seaside! \u{1F3D6}️',
      // Painted soft: it follows the season, and the evening is light and lamps, not a dark sheet.
      soft: { people: drawSeasidePeople, windows: seasideWindows, lamps: seasideLamps, glow: seasideGlow },
      arrive: { train: SEASIDE.stationX, boat: SEASIDE.pierX, river: SEASIDE.riverX },
      spots: [
        hotelSpot('seaside', SEASIDE.hotelX),
        { x: SEASIDE.stationX, act: () => waitFor('train', 'high', 'sea'),
          prompt: () => `Station: press Enter to wait for the train to ${STREET_NAMES.high} (${money(RIDES.train.fare)})` },
        { x: SEASIDE.vanX, act: eat(ICE, '\u{1F366} Yum! A quarter of your tummy filled.'),
          prompt: () => (open() ? `Ice cream van: press Enter for an ice cream (${cash(ICE_CREAM)})` : 'The ice cream van is closed for the night') },
        { x: SEASIDE.riverX - 30, range: 50, act: () => core.openDock('sea'),
          prompt: () => `River boat: press Enter to row to ${STREET_NAMES.high} (${cash(RIVER.fare)})` },
        { x: SEASIDE.pierX + 40, range: 60, act: () => say('You look out along the pier at the sea. Lovely!', 2.5),
          prompt: () => 'The pier! Press Enter to look out to sea' },
        { x: SEASIDE.footpathX, act: () => walkHome('sea'),
          prompt: () => 'Footpath: press Enter to walk home (free, but it takes ages)' },
      ],
    },
    airport: {
      stop: 'airport', layout: AIRPORT, draw: drawAirport, welcome: 'Welcome to the airport! ✈️',
      soft: { people: drawAirportPeople, windows: airportWindows, lamps: airportLamps, glow: airportGlow },
      arrive: { train: AIRPORT.stationX, plane: AIRPORT.gateX, uber: AIRPORT.rankX },
      gates: { france: AIRPORT.gate2X, spain: AIRPORT.gate3X },
      spots: [
        { x: AIRPORT.stationX, act: () => waitFor('train', 'high', 'airport'),
          prompt: () => `Station: press Enter to wait for the train to ${STREET_NAMES.high} (${money(RIDES.train.fare)})` },
        { x: AIRPORT.rankX, act: () => say('Book an Uber on your phone (P) to go home.', 3),
          prompt: () => 'Uber pick-up: press P for your phone' },
        { x: AIRPORT.moneyX, act: () => { g.moneyShop = { back: 'airport', index: 0, message: null }; g.state = 'moneyshop'; },
          prompt: () => 'Money shop: press Enter to swap pounds and euros (no fee)' },
        { x: AIRPORT.gateX, act: fly('italy', 'airport'),
          prompt: () => `Gate 1: press Enter to wait for the plane to Italy (${outFare()})` },
        { x: AIRPORT.gate2X, act: fly('france', 'airport'),
          prompt: () => `Gate 2: press Enter to wait for the plane to France (${outFare()})` },
        { x: AIRPORT.gate3X, act: fly('spain', 'airport'),
          prompt: () => `Gate 3: press Enter to wait for the plane to Spain (${outFare()})` },
        { x: AIRPORT.footpathX, act: () => walkHome('airport'),
          prompt: () => 'Footpath: press Enter to walk home (free, but it takes ages)' },
      ],
    },
    italy: {
      stop: 'italy', layout: ITALY, draw: drawItaly, welcome: 'Benvenuti in Italia! Welcome to Italy! \u{1F1EE}\u{1F1F9}',
      // Its winter has no snow in the square, so it goes by the warm countries' seasons (D150).
      soft: { people: drawItalyPeople, windows: italyWindows, lamps: italyLamps, glow: italyGlow, mild: true },
      arrive: { plane: ITALY.gateX },
      spots: [
        hotelSpot('italy', ITALY.hotelX),
        { x: ITALY.gateX, act: fly('airport', 'italy'),
          prompt: () => `Gate 2: press Enter to wait for the plane home (${homeFare()})` },
        { x: ITALY.gelatoX, act: openToWork(eat(ITALY_FOOD.gelato, '\u{1F368} Delizioso! A quarter of your tummy filled.'), () => `${ITALY_FOOD.gelato.name} (${cash(ITALY_FOOD.gelato.price)})`),
          prompt: () => (open() ? `Gelato: press Enter for ${ITALY_FOOD.gelato.name} (${cash(ITALY_FOOD.gelato.price)}), or a job` : 'The gelato cart is closed for the night') },
        { x: ITALY.pizzaX, act: eat(ITALY_FOOD.pizza, '\u{1F355} Buonissimo! Half your tummy filled.'),
          prompt: () => (open() ? `Pizzeria: press Enter for ${ITALY_FOOD.pizza.name} (${cash(ITALY_FOOD.pizza.price)})` : 'The pizzeria is closed for the night') },
        cardSpot('italy', ITALY.cardsX),
        { x: ITALY.fountainX, act: () => say('You make a wish at the fountain. ✨', 2.5),
          prompt: () => 'The fountain: press Enter to make a wish' },
        { x: ITALY.churchX, act: () => say('The church bell rings: dong, dong!', 2.5),
          prompt: () => 'The church: press Enter to listen to the bell' },
      ],
    },
    // Always sunset, like magic (D127): no night falls here and the stall never shuts.
    france: {
      stop: 'france', layout: FRANCE, draw: drawFrance, sunset: true,
      soft: { people: drawFrancePeople, windows: franceWindows, lamps: franceLamps, glow: franceGlow },
      welcome: 'Bienvenue en France! Welcome to France! \u{1F1EB}\u{1F1F7}',
      arrive: { plane: FRANCE.gateX },
      spots: [
        hotelSpot('france', FRANCE.hotelX),
        cardSpot('france', FRANCE.cardsX),
        { x: FRANCE.gateX, act: fly('airport', 'france'),
          prompt: () => `Gate 1: press Enter to wait for the plane home (${homeFare()})` },
        { x: FRANCE.benchX, act: start('rest'),
          prompt: () => 'The bench: press Enter to sit and watch the sunset' },
        { x: FRANCE.stallX - 50, range: 50, act: eat(FRANCE_FOOD.croissant, '\u{1F950} Délicieux! A quarter of your tummy filled.', true),
          prompt: () => `Picnic stall: press Enter for ${FRANCE_FOOD.croissant.name} (${cash(FRANCE_FOOD.croissant.price)})` },
        { x: FRANCE.stallX + 50, range: 50, act: eat(FRANCE_FOOD.baguette, '\u{1F956} Magnifique! Half your tummy filled.', true),
          prompt: () => `Picnic stall: press Enter for ${FRANCE_FOOD.baguette.name} (${cash(FRANCE_FOOD.baguette.price)})` },
        { x: FRANCE.fieldX, range: (FRANCE.field[1] - FRANCE.field[0]) / 2, act: pickHere,
          prompt: () => `Lavender: press Enter to pick a bunch (you have ${g.lavender ?? 0} of ${LAVENDER.carry})` },
        { x: FRANCE.dockX, act: boardBoat,
          prompt: () => `The boat: press Enter to paddle home to the seaside in England (${cash(BOAT.fare)})` },
        { x: FRANCE.carouselX, act: paid(PARIS_PRICES.carousel, 'carousel', 'Hop on!'),
          prompt: () => `Merry-go-round: press Enter for a ride (${cash(PARIS_PRICES.carousel)})` },
        { x: FRANCE.cafeX, act: () => workHere(() => {
          if (eat(FRANCE_FOOD.hotChocolate, '☕ Mmm, a warm hot chocolate! A quarter of your tummy filled, and you feel more awake.', true)()) g.energy = Math.min(FULL_ENERGY, g.energy + HOT_CHOCOLATE_ENERGY);
        }, `${FRANCE_FOOD.hotChocolate.name} (${cash(FRANCE_FOOD.hotChocolate.price)})`),
        prompt: () => `Café: press Enter for ${FRANCE_FOOD.hotChocolate.name} (${cash(FRANCE_FOOD.hotChocolate.price)}), or a job` },
        { x: FRANCE.bakeryX, act: eat(FRANCE_FOOD.painAuChocolat, '\u{1F950} Délicieux! A quarter of your tummy filled.', true),
          prompt: () => `Boulangerie: press Enter for ${FRANCE_FOOD.painAuChocolat.name} (${cash(FRANCE_FOOD.painAuChocolat.price)})` },
        { x: FRANCE.towerX, act: paid(PARIS_PRICES.tower, 'view', 'Up you go in the lift!'),
          prompt: () => `The Eiffel Tower: press Enter to take the lift to the top (${cash(PARIS_PRICES.tower)})` },
      ],
      extraSpot: sellSpot,
    },
    // A long road (D128): the beach at one end, the town square at the other.
    spain: {
      stop: 'spain', layout: SPAIN, draw: drawSpain,
      soft: { people: drawSpainPeople, windows: spainWindows, lamps: spainLamps, glow: spainGlow, mild: true },
      welcome: '¡Bienvenidos a España! Welcome to Spain! \u{1F1EA}\u{1F1F8}',
      arrive: { plane: SPAIN.gateX },
      spots: [
        { x: SPAIN.gateX, act: fly('airport', 'spain'),
          prompt: () => `Gate 1: press Enter to wait for the plane home (${homeFare()})` },
        { x: SPAIN.churrosX, act: openToWork(eat(SPAIN_FOOD.churros, '\u{1F369} ¡Qué rico! A quarter of your tummy filled.'), () => `${SPAIN_FOOD.churros.name} (${cash(SPAIN_FOOD.churros.price)})`),
          prompt: () => (open() ? `Churros: press Enter for ${SPAIN_FOOD.churros.name} (${cash(SPAIN_FOOD.churros.price)}), or a job` : 'The churros stall is closed for the night') },
        { x: SPAIN.swimX, act: start('swim'), prompt: () => 'The sea: press Enter to go for a swim' },
        ...SPAIN.castles.map(castleSpot),
        { x: SPAIN.cafeX, act: eat(SPAIN_FOOD.paella, '\u{1F958} ¡Delicioso! Three quarters of your tummy filled.'),
          prompt: () => (open() ? `Café: press Enter for ${SPAIN_FOOD.paella.name} (${cash(SPAIN_FOOD.paella.price)})` : 'The café is closed for the night') },
        { x: SPAIN.flamencoX, act: start('dance'), prompt: () => 'Flamenco! Press Enter to dance with them' },
        hotelSpot('spain', SPAIN.hotelX),
        cardSpot('spain', SPAIN.cardsX),
        ...SPAIN.oranges.map(orangeSpot),
      ],
    },
  };

  // Where you are: walking about, sat waiting for a ride, or with your phone out.
  // A mobile home stands in each place that has one (D133, D134), with its door to go in by.
  for (const [id, home] of Object.entries(HOMES)) {
    const place = PLACES[home.place];
    if (!place) continue;
    place.home = id;
    place.arrive.home = home.x - 60 - OFF_THE_BUS;
    place.spots.push({ x: home.x, act: () => core.atMobileHome(id), prompt: () => core.mobilePrompt(id) });
  }

  const here = () => PLACES[g.state] ?? PLACES[g.phone?.back] ?? PLACES[g.dock?.back] ?? PLACES[g.moneyShop?.back] ?? PLACES[g.cardStand?.back] ?? PLACES[g.confirm?.back] ?? PLACES[PLACE_OF_STOP[g.bus?.from]];
  // Someone to sell to comes first; otherwise the nearest thing to do where you stand.
  const spotAt = (place, x) => place.extraSpot?.() ?? place.spots.find((s) => Math.abs(x - s.x) < (s.range ?? NEAR)) ?? null;

  // Off the train, the plane or out of the Uber, beside where it stops.
  function arrivePlace(id, by) {
    const place = PLACES[id];
    g.player = { ...newPlayer(), x: place.arrive[by] + OFF_THE_BUS };
    g.state = id;
    if (ABROAD.includes(id) && by === 'plane') g.planeTicket = true;
    if (id === 'airport' && by === 'plane') g.planeTicket = false;
    // Stepping out of your own front door is no welcome.
    if (by !== 'home') say(usesEuros(id) && !(g.euros > 0) ? `${place.welcome} Things here cost euros: swap some pounds on your phone (P).` : place.welcome, 3.5);
  }

  function updatePlace(dt) {
    const place = PLACES[g.state];
    const doing = g.player.doing;
    if (doing) {
      g.player.breath += dt * 2.1;
      g.player.phase += dt * 7;
      if (input.tapped('Escape')) { g.player.doing = null; return; }
      doing.t -= dt;
      if (doing.t > 0) return;
      g.player.doing = null;
      ACTIVITIES[doing.what].done(doing.id);
      return;
    }
    core.walk(dt, 40, place.layout.width - 40);
    if (input.tapped('Enter')) spotAt(place, g.player.x)?.act();
    if (input.tapped('KeyC') && place.home === g.home && Math.abs(g.player.x - HOMES[g.home].x) < NEAR) core.plugInCar();
    g.camera = clamp(g.player.x - VIEW.width / 2, 0, place.layout.width - VIEW.width);
    g.view.camera = g.camera;
  }

  function drawYou(pen, place, what) {
    const view = g.view, ground = place.layout.groundY, px = g.player.x - view.camera, look = core.myLook();
    if (g.state === 'bus' && g.bus?.waiting) drawSeated(pen, look, px, ground, g.player.breath);
    else if (what === 'rest') drawSeated(pen, look, place.layout.benchX - view.camera, ground, g.player.breath);
    else if (what === 'swim') drawSwimmer(pen, look, px, ground, g.clock);
    else if (what === 'carousel') drawCarouselRide(pen, look, place.layout.carouselX - view.camera, ground, g.clock);
    else drawWalker(pen, look, { ...g.player, walk: what ? 0.6 : g.player.walk, dance: what === 'dance' ? 1 : 0 }, g.stock, px, ground);
  }

  function drawPlace() {
    const place = here(), view = g.view, ground = place.layout.groundY, soft = place.soft;
    // Where it is always sunset the clock never moves the light, and each season has its own.
    const season = seasonOn(g.day), time = place.sunset ? SUNSET_TIME : g.time, light = place.sunset ? sunsetLight(season) : undefined;
    const air = { season: soft.mild ? mildSeason(season) : season, time, shower: showerAt(g.day, g.time) };
    place.draw(ctx, view, g.clock, {
      vanOpen: open(), open: open(), ...air,
      built: doneToday(g.castles, g.day), picked: doneToday(g.oranges, g.day), card: cardOnSale(place.stop, season),
    });
    const windows = soft.windows(view, { vanOpen: open(), season: air.season });
    if (place.home) {
      const mine = g.home === place.home, door = HOMES[place.home].x - view.camera, lit = mine && (place.sunset || lampsLit(time) > 0.6);
      mobileHome(ctx, door, ground, { trim: place.home === 'mobile-sea' ? '#2C7AB8' : '#4A8FD9',
        forSale: (g.home ?? 'caravan') === 'caravan', lit, season: air.season });
      if (lit) windows.push(...homeWindows(door, ground));
      // Between the station and your home: the ice cream van is on the other side.
      if (mine) core.drawCarAtHome(door - 254, ground, 1);
    }
    const what = g.player.doing?.what;
    // The view from the tower fills the whole screen, in its own light.
    if (what === 'view') drawParisView(ctx, view, g.clock, season);
    else {
      lightStreet(ctx, view, time, windows, light);
      soft.glow(ctx, view, g.clock, air);
      // Everyone stands on their own layer, in front of the lit windows.
      drawLayer(ctx, view, time, (pen) => { soft.people(pen, view, g.clock, air); drawYou(pen, place, what); drawStreetFront(pen, view, g.clock, air); }, light);
      lightLamps(ctx, time, soft.lamps(view), LAMP_HEAD);
    }
    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, hunger: g.hunger, day: g.day, energy: g.energy, time: g.time, view, euros: inEuros() || g.euros > 0 ? g.euros ?? 0 : null,
      prompt: !PLACES[g.state] ? null : what ? ACTIVITIES[what].words : spotAt(place, g.player.x)?.prompt() ?? null, letters: carriedLetters().length,
    });
  }

  // The airport money shop (D134): the same swaps as the phone, with no fee.
  function updateMoneyShop() {
    if (input.tapped('Escape') || input.tapped('Backspace')) { g.state = g.moneyShop.back; g.moneyShop = null; return; }
    core.swapIn(g.moneyShop, input.tapped('Enter') || input.tapped('Space'), 0);
  }
  function drawMoneyShop() {
    drawPlace();
    const m = g.moneyShop;
    drawListMenu(ctx, VIEW, {
      title: '💱 Money shop: no fee!',
      subtitle: m.message ?? `Purse ${money(g.purse)}  ·  E-purse ${euro(g.euros ?? 0)}  ·  £1 = €1.20`, warn: !!m.message,
      index: m.index,
      rows: SWAPS.map((s) => ({ icon: s.toEuros ? '💶' : '💷',
        name: s.toEuros ? `${money(s.pounds)} → ${euro(s.euros)}` : `${euro(s.euros)} → ${money(s.pounds)}`,
        note: s.toEuros ? 'Pounds into euros' : 'Euros back into pounds' })),
      keys: '↑ ↓ choose  ·  Enter to swap  ·  Esc back',
    });
  }

  Object.assign(core, {
    arrivePlace, drawPlace,
    placeStopX: (stop, kind, to) => { const p = PLACES[PLACE_OF_STOP[stop]]; return p.gates?.[to] ?? p.arrive[kind]; },
  });

  const ids = Object.keys(PLACES);
  return {
    update: { ...Object.fromEntries(ids.map((id) => [id, updatePlace])), boat: updateBoat, moneyshop: updateMoneyShop, cardstand: updateCardStand },
    draw: { ...Object.fromEntries(ids.map((id) => [id, drawPlace])), boat: drawBoat, moneyshop: drawMoneyShop, cardstand: drawCardStandScene },
    click: {},
  };
}
