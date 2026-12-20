// Places you travel to (D124, D126, D127, D128): the seaside, the airport, Italy, France and Spain. Each is a strip you
// walk along with spots to press Enter at: a station or gate, things to eat, things to see,
// and a footpath home where there is one. Installed by game.js, which owns the shared state
// and the frame loop.

import { buyFood, ICE_CREAM, ICE_CREAM_FILL, ITALY_FOOD, RIDES, STREET_NAMES, OFF_THE_BUS, flightFare, PLACE_OF_STOP, ABROAD, FRANCE_FOOD, restOnBench,
  SPAIN_FOOD, swimInSea, doneToday, markDone, hotelCheck, HOTEL_PRICE,
  PARIS_PRICES, pay, LAVENDER, pickLavender, sellLavender, BOAT, boatStep, HOT_CHOCOLATE_ENERGY } from '../travel.js';
import { money } from '../catalogue.js';
import { isNight, darkness, FULL_ENERGY } from '../daytime.js';
import { beep } from '../audio.js';
import { drawSeaside, SEASIDE } from '../../art/seaside.js';
import { drawAirport, AIRPORT } from '../../art/airport.js';
import { drawItaly, ITALY } from '../../art/italy.js';
import { drawFrance, FRANCE, walkersAt, drawCarouselRide, drawParisView } from '../../art/france.js';
import { drawSpain, SPAIN } from '../../art/spain.js';
import { drawNight } from '../../art/night.js';
import { drawStreetHud } from '../../ui/screens.js';
import { tummy } from '../../ui/home.js';
import { drawWalker, drawSeated, drawSwimmer, drawHotelNight, HOTEL_NIGHT, drawBoatRide } from '../../ui/travel.js';

const NEAR = 80;

export function installPlacesScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer, clamp, carriedLetters } = core;
  const waitFor = (...a) => core.waitFor(...a);
  const walkHome = (...a) => core.walkHome(...a);

  // Something to eat from a van or a cart; they go home for the night, like the shops.
  const open = () => !isNight(g.time);
  const eat = (food, yum, always = false) => () => {
    if (!always && !open()) { say('Closed for the night. Come back tomorrow!', 3); return; }
    const out = buyFood(g, food);
    if (!out) { say(`That's ${money(food.price)}. You have ${money(g.purse)}.`, 3); return; }
    Object.assign(g, out);
    beep({ freq: 880, length: 0.12, type: 'sine', gain: 0.04 });
    say(yum, 2.5);
  };
  const ICE = { price: ICE_CREAM, fill: ICE_CREAM_FILL };

  const fly = (to, from) => () => waitFor('plane', to, from, flightFare(from, g.planeTicket));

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
  // A ride or a ticket you pay for before it starts.
  const paid = (price, what, words) => () => {
    const left = pay(g.purse, price);
    if (left === null) { say(`That's ${money(price)}. You have ${money(g.purse)}.`, 3); return; }
    g.purse = left;
    say(words, 2);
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
        Object.assign(g, (({ purse, bunches }) => ({ purse, lavender: bunches }))(sellLavender({ purse: g.purse, bunches: g.lavender })));
        g.lavenderSold = markDone(g.lavenderSold, g.day, buyer.id);
        beep({ freq: 990, length: 0.1, type: 'sine', gain: 0.04 });
        say(`"Merci!" They bought a bunch of lavender: +${money(LAVENDER.price)}`, 2.5);
      },
      prompt: () => `Press Enter to sell them a bunch of lavender (${money(LAVENDER.price)}). You have ${g.lavender}`,
    };
  };

  // The boat home to England (D129): pay, push off, and drift or paddle across the sea.
  function boardBoat() {
    const left = pay(g.purse, BOAT.fare);
    if (left === null) { say(`The boat is ${money(BOAT.fare)}. You have ${money(g.purse)}. Pick lavender and sell it!`, 3.5); return; }
    g.purse = left;
    // Going home by sea: the plane ticket back is no longer needed.
    g.planeTicket = false;
    g.boat = { progress: 0, push: 0, last: null };
    g.state = 'boat';
  }
  function updateBoat(dt) {
    const b = g.boat;
    const side = input.tapped('ArrowLeft') ? 'left' : input.tapped('ArrowRight') ? 'right' : null;
    const stroke = side && side !== b.last;
    if (stroke) b.last = side;
    Object.assign(b, boatStep(b, dt, stroke));
    if (b.progress < 1) return;
    g.boat = null;
    core.arrivePlace('seaside', 'boat');
    say('You made it all the way to England by boat! \u{1F1EC}\u{1F1E7}', 3.5);
  }
  const drawBoat = () => drawBoatRide(ctx, { view: VIEW, t: g.clock, look: g.character.look, ...g.boat });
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

  // The hotel: pay a pound, sleep, and wake in Spain in the morning.
  function checkIn() {
    const can = hotelCheck(g);
    if (can === 'early') { say("It's too early for bed! The hotel is for the night, from 7:00 pm.", 3); return; }
    if (can === 'money') { say(`A night is ${money(HOTEL_PRICE)}. You have ${money(g.purse)}.`, 3); return; }
    g.purse = Math.round((g.purse - HOTEL_PRICE) * 100) / 100;
    g.hotel = { at: 'spain', t: 0 };
    g.state = 'hotel';
  }
  function updateHotel(dt) {
    g.hotel.t += dt;
    if (g.hotel.t < HOTEL_NIGHT.morning && !(g.hotel.t > 1 && input.tapped('Enter'))) return;
    core.startDay(FULL_ENERGY);
    g.hotel = null;
    g.player = { ...newPlayer(), x: SPAIN.hotelX + OFF_THE_BUS, facing: 1 };
    g.state = 'spain';
    say('¡Buenos días! Good morning in Spain! ☀️', 3);
  }

  const PLACES = {
    seaside: {
      stop: 'sea', layout: SEASIDE, draw: drawSeaside, welcome: 'Welcome to the seaside! \u{1F3D6}️',
      arrive: { train: SEASIDE.stationX, boat: SEASIDE.pierX },
      spots: [
        { x: SEASIDE.stationX, act: () => waitFor('train', 'high', 'sea'),
          prompt: () => `Station: press Enter to wait for the train to ${STREET_NAMES.high} (${money(RIDES.train.fare)})` },
        { x: SEASIDE.vanX, act: eat(ICE, '\u{1F366} Yum! A quarter of your tummy filled.'),
          prompt: () => (open() ? `Ice cream van: press Enter for an ice cream (${money(ICE_CREAM)})` : 'The ice cream van is closed for the night') },
        { x: SEASIDE.pierX + 40, range: 60, act: () => say('You look out along the pier at the sea. Lovely!', 2.5),
          prompt: () => 'The pier! Press Enter to look out to sea' },
        { x: SEASIDE.footpathX, act: () => walkHome('sea'),
          prompt: () => 'Footpath: press Enter to walk home (free, but it takes ages)' },
      ],
    },
    airport: {
      stop: 'airport', layout: AIRPORT, draw: drawAirport, welcome: 'Welcome to the airport! ✈️',
      arrive: { train: AIRPORT.stationX, plane: AIRPORT.gateX, uber: AIRPORT.rankX },
      gates: { france: AIRPORT.gate2X, spain: AIRPORT.gate3X },
      spots: [
        { x: AIRPORT.stationX, act: () => waitFor('train', 'high', 'airport'),
          prompt: () => `Station: press Enter to wait for the train to ${STREET_NAMES.high} (${money(RIDES.train.fare)})` },
        { x: AIRPORT.rankX, act: () => say('Book an Uber on your phone (P) to go home.', 3),
          prompt: () => 'Uber pick-up: press P for your phone' },
        { x: AIRPORT.gateX, act: fly('italy', 'airport'),
          prompt: () => `Gate 1: press Enter to wait for the plane to Italy (${money(RIDES.plane.fare)} return)` },
        { x: AIRPORT.gate2X, act: fly('france', 'airport'),
          prompt: () => `Gate 2: press Enter to wait for the plane to France (${money(RIDES.plane.fare)} return)` },
        { x: AIRPORT.gate3X, act: fly('spain', 'airport'),
          prompt: () => `Gate 3: press Enter to wait for the plane to Spain (${money(RIDES.plane.fare)} return)` },
        { x: AIRPORT.footpathX, act: () => walkHome('airport'),
          prompt: () => 'Footpath: press Enter to walk home (free, but it takes ages)' },
      ],
    },
    italy: {
      stop: 'italy', layout: ITALY, draw: drawItaly, welcome: 'Benvenuti in Italia! Welcome to Italy! \u{1F1EE}\u{1F1F9}',
      arrive: { plane: ITALY.gateX },
      spots: [
        { x: ITALY.gateX, act: fly('airport', 'italy'),
          prompt: () => `Gate 2: press Enter to wait for the plane home (${g.planeTicket ? 'on your return ticket' : money(RIDES.plane.fare)})` },
        { x: ITALY.gelatoX, act: eat(ITALY_FOOD.gelato, '\u{1F368} Delizioso! A quarter of your tummy filled.'),
          prompt: () => (open() ? `Gelato: press Enter for ${ITALY_FOOD.gelato.name} (${money(ITALY_FOOD.gelato.price)})` : 'The gelato cart is closed for the night') },
        { x: ITALY.pizzaX, act: eat(ITALY_FOOD.pizza, '\u{1F355} Buonissimo! Half your tummy filled.'),
          prompt: () => (open() ? `Pizzeria: press Enter for ${ITALY_FOOD.pizza.name} (${money(ITALY_FOOD.pizza.price)})` : 'The pizzeria is closed for the night') },
        { x: ITALY.fountainX, act: () => say('You make a wish at the fountain. ✨', 2.5),
          prompt: () => 'The fountain: press Enter to make a wish' },
        { x: ITALY.churchX, act: () => say('The church bell rings: dong, dong!', 2.5),
          prompt: () => 'The church: press Enter to listen to the bell' },
      ],
    },
    // Always sunset, like magic (D127): no night falls here and the stall never shuts.
    france: {
      stop: 'france', layout: FRANCE, draw: drawFrance, sunset: true,
      welcome: 'Bienvenue en France! Welcome to France! \u{1F1EB}\u{1F1F7}',
      arrive: { plane: FRANCE.gateX },
      spots: [
        { x: FRANCE.gateX, act: fly('airport', 'france'),
          prompt: () => `Gate 1: press Enter to wait for the plane home (${g.planeTicket ? 'on your return ticket' : money(RIDES.plane.fare)})` },
        { x: FRANCE.benchX, act: start('rest'),
          prompt: () => 'The bench: press Enter to sit and watch the sunset' },
        { x: FRANCE.stallX - 50, range: 50, act: eat(FRANCE_FOOD.croissant, '\u{1F950} Délicieux! A quarter of your tummy filled.', true),
          prompt: () => `Picnic stall: press Enter for ${FRANCE_FOOD.croissant.name} (${money(FRANCE_FOOD.croissant.price)})` },
        { x: FRANCE.stallX + 50, range: 50, act: eat(FRANCE_FOOD.baguette, '\u{1F956} Magnifique! Half your tummy filled.', true),
          prompt: () => `Picnic stall: press Enter for ${FRANCE_FOOD.baguette.name} (${money(FRANCE_FOOD.baguette.price)})` },
        { x: FRANCE.fieldX, range: (FRANCE.field[1] - FRANCE.field[0]) / 2, act: pickHere,
          prompt: () => `Lavender: press Enter to pick a bunch (you have ${g.lavender ?? 0} of ${LAVENDER.carry})` },
        { x: FRANCE.dockX, act: boardBoat,
          prompt: () => `The boat: press Enter to paddle home to the seaside in England (${money(BOAT.fare)})` },
        { x: FRANCE.carouselX, act: paid(PARIS_PRICES.carousel, 'carousel', 'Hop on!'),
          prompt: () => `Merry-go-round: press Enter for a ride (${money(PARIS_PRICES.carousel)})` },
        { x: FRANCE.cafeX, act: () => {
          const before = g.purse;
          eat(FRANCE_FOOD.hotChocolate, '☕ Mmm, a warm hot chocolate! A quarter of your tummy filled, and you feel more awake.', true)();
          if (g.purse < before) g.energy = Math.min(FULL_ENERGY, g.energy + HOT_CHOCOLATE_ENERGY);
        }, prompt: () => `Café: press Enter for ${FRANCE_FOOD.hotChocolate.name} (${money(FRANCE_FOOD.hotChocolate.price)})` },
        { x: FRANCE.bakeryX, act: eat(FRANCE_FOOD.painAuChocolat, '\u{1F950} Délicieux! A quarter of your tummy filled.', true),
          prompt: () => `Boulangerie: press Enter for ${FRANCE_FOOD.painAuChocolat.name} (${money(FRANCE_FOOD.painAuChocolat.price)})` },
        { x: FRANCE.towerX, act: paid(PARIS_PRICES.tower, 'view', 'Up you go in the lift!'),
          prompt: () => `The Eiffel Tower: press Enter to take the lift to the top (${money(PARIS_PRICES.tower)})` },
      ],
      extraSpot: sellSpot,
    },
    // A long road (D128): the beach at one end, the town square at the other.
    spain: {
      stop: 'spain', layout: SPAIN, draw: drawSpain,
      welcome: '¡Bienvenidos a España! Welcome to Spain! \u{1F1EA}\u{1F1F8}',
      arrive: { plane: SPAIN.gateX },
      spots: [
        { x: SPAIN.gateX, act: fly('airport', 'spain'),
          prompt: () => `Gate 1: press Enter to wait for the plane home (${g.planeTicket ? 'on your return ticket' : money(RIDES.plane.fare)})` },
        { x: SPAIN.churrosX, act: eat(SPAIN_FOOD.churros, '\u{1F369} ¡Qué rico! A quarter of your tummy filled.'),
          prompt: () => (open() ? `Churros: press Enter for ${SPAIN_FOOD.churros.name} (${money(SPAIN_FOOD.churros.price)})` : 'The churros stall is closed for the night') },
        { x: SPAIN.swimX, act: start('swim'), prompt: () => 'The sea: press Enter to go for a swim' },
        ...SPAIN.castles.map(castleSpot),
        { x: SPAIN.cafeX, act: eat(SPAIN_FOOD.paella, '\u{1F958} ¡Delicioso! Three quarters of your tummy filled.'),
          prompt: () => (open() ? `Café: press Enter for ${SPAIN_FOOD.paella.name} (${money(SPAIN_FOOD.paella.price)})` : 'The café is closed for the night') },
        { x: SPAIN.flamencoX, act: start('dance'), prompt: () => 'Flamenco! Press Enter to dance with them' },
        { x: SPAIN.hotelX, act: checkIn, prompt: () => `Hotel Sol: press Enter to stay the night (${money(HOTEL_PRICE)})` },
        ...SPAIN.oranges.map(orangeSpot),
      ],
    },
  };

  // Where you are: walking about, sat waiting for a ride, or with your phone out.
  const here = () => PLACES[g.state] ?? PLACES[g.phone?.back] ?? PLACES[g.hotel?.at] ?? PLACES[PLACE_OF_STOP[g.bus?.from]];
  // Someone to sell to comes first; otherwise the nearest thing to do where you stand.
  const spotAt = (place, x) => place.extraSpot?.() ?? place.spots.find((s) => Math.abs(x - s.x) < (s.range ?? NEAR)) ?? null;

  // Off the train, the plane or out of the Uber, beside where it stops.
  function arrivePlace(id, by) {
    const place = PLACES[id];
    g.player = { ...newPlayer(), x: place.arrive[by] + OFF_THE_BUS };
    g.state = id;
    if (ABROAD.includes(id) && by === 'plane') g.planeTicket = true;
    if (id === 'airport' && by === 'plane') g.planeTicket = false;
    say(place.welcome, 2.5);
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
    g.camera = clamp(g.player.x - VIEW.width / 2, 0, place.layout.width - VIEW.width);
    g.view.camera = g.camera;
  }

  function drawPlace() {
    const place = here(), view = g.view, ground = place.layout.groundY;
    place.draw(ctx, view, g.clock, {
      vanOpen: open(), open: open(), built: doneToday(g.castles, g.day), picked: doneToday(g.oranges, g.day),
    });
    const px = g.player.x - view.camera, what = g.player.doing?.what, look = g.character.look;
    if (g.state === 'bus' && g.bus?.waiting) drawSeated(ctx, look, px, ground, g.player.breath);
    else if (what === 'rest') drawSeated(ctx, look, place.layout.benchX - view.camera, ground, g.player.breath);
    else if (what === 'swim') drawSwimmer(ctx, look, px, ground, g.clock);
    else if (what === 'carousel') drawCarouselRide(ctx, look, place.layout.carouselX - view.camera, ground, g.clock);
    else if (what === 'view') drawParisView(ctx, view, g.clock);
    else if (g.state !== 'hotel') {
      drawWalker(ctx, look, { ...g.player, walk: what ? 0.6 : g.player.walk, dance: what === 'dance' ? 1 : 0 }, g.stock, px, ground);
    }
    // The sunset lights you warm; anywhere else night falls as it does at home.
    if (place.sunset) { ctx.fillStyle = 'rgba(255,130,70,0.12)'; ctx.fillRect(0, 0, view.width, view.height); }
    else drawNight(ctx, view, darkness(g.time));
    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, view,
      prompt: !PLACES[g.state] ? null : what ? ACTIVITIES[what].words : spotAt(place, g.player.x)?.prompt() ?? null, letters: carriedLetters().length,
    });
    tummy(ctx, 16, carriedLetters().length ? 162 : 128, g.hunger, g.day, g.energy, g.time);
    if (g.state === 'hotel') drawHotelNight(ctx, view, g.hotel.t, 'Hotel Sol');
  }

  Object.assign(core, {
    arrivePlace, drawPlace,
    placeStopX: (stop, kind, to) => { const p = PLACES[PLACE_OF_STOP[stop]]; return p.gates?.[to] ?? p.arrive[kind]; },
  });

  const ids = Object.keys(PLACES);
  return {
    update: { ...Object.fromEntries(ids.map((id) => [id, updatePlace])), hotel: updateHotel, boat: updateBoat },
    draw: { ...Object.fromEntries(ids.map((id) => [id, drawPlace])), hotel: drawPlace, boat: drawBoat },
    click: {},
  };
}
