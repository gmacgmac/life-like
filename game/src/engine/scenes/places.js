// Places you travel to (D124, D126, D127): the seaside, the airport, Italy and France. Each is a strip you
// walk along with spots to press Enter at: a station or gate, things to eat, things to see,
// and a footpath home where there is one. Installed by game.js, which owns the shared state
// and the frame loop.

import { buyFood, ICE_CREAM, ICE_CREAM_FILL, ITALY_FOOD, RIDES, STREET_NAMES, OFF_THE_BUS, flightFare, PLACE_OF_STOP, ABROAD, FRANCE_FOOD, restOnBench } from '../travel.js';
import { money } from '../catalogue.js';
import { isNight, darkness } from '../daytime.js';
import { beep } from '../audio.js';
import { drawSeaside, SEASIDE } from '../../art/seaside.js';
import { drawAirport, AIRPORT } from '../../art/airport.js';
import { drawItaly, ITALY } from '../../art/italy.js';
import { drawFrance, FRANCE } from '../../art/france.js';
import { drawNight } from '../../art/night.js';
import { drawStreetHud } from '../../ui/screens.js';
import { tummy } from '../../ui/home.js';
import { drawWalker, drawSeated } from '../../ui/travel.js';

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

  const PLACES = {
    seaside: {
      stop: 'sea', layout: SEASIDE, draw: drawSeaside, welcome: 'Welcome to the seaside! \u{1F3D6}️',
      arrive: { train: SEASIDE.stationX },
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
      gates: { france: AIRPORT.gate2X },
      spots: [
        { x: AIRPORT.stationX, act: () => waitFor('train', 'high', 'airport'),
          prompt: () => `Station: press Enter to wait for the train to ${STREET_NAMES.high} (${money(RIDES.train.fare)})` },
        { x: AIRPORT.rankX, act: () => say('Book an Uber on your phone (P) to go home.', 3),
          prompt: () => 'Uber pick-up: press P for your phone' },
        { x: AIRPORT.gateX, act: fly('italy', 'airport'),
          prompt: () => `Gate 1: press Enter to wait for the plane to Italy (${money(RIDES.plane.fare)} return)` },
        { x: AIRPORT.gate2X, act: fly('france', 'airport'),
          prompt: () => `Gate 2: press Enter to wait for the plane to France (${money(RIDES.plane.fare)} return)` },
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
        { x: FRANCE.benchX, act: () => { g.player.rest = REST_SECONDS; },
          prompt: () => 'The bench: press Enter to sit and watch the sunset' },
        { x: FRANCE.stallX - 50, range: 50, act: eat(FRANCE_FOOD.croissant, '\u{1F950} Délicieux! A quarter of your tummy filled.', true),
          prompt: () => `Picnic stall: press Enter for ${FRANCE_FOOD.croissant.name} (${money(FRANCE_FOOD.croissant.price)})` },
        { x: FRANCE.stallX + 50, range: 50, act: eat(FRANCE_FOOD.baguette, '\u{1F956} Magnifique! Half your tummy filled.', true),
          prompt: () => `Picnic stall: press Enter for ${FRANCE_FOOD.baguette.name} (${money(FRANCE_FOOD.baguette.price)})` },
      ],
    },
  };
  // Seconds sat on the bench watching the sun, while half an hour goes by.
  const REST_SECONDS = 3;

  // Where you are: walking about, sat waiting for a ride, or with your phone out.
  const here = () => PLACES[g.state] ?? PLACES[g.phone?.back] ?? PLACES[PLACE_OF_STOP[g.bus?.from]];
  const spotAt = (place, x) => place.spots.find((s) => Math.abs(x - s.x) < (s.range ?? NEAR)) ?? null;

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
    if (g.player.rest > 0) {
      g.player.breath += dt * 2.1;
      if (input.tapped('Escape')) { g.player.rest = 0; return; }
      g.player.rest -= dt;
      if (g.player.rest > 0) return;
      Object.assign(g, restOnBench(g));
      say('What a lovely sunset. You feel rested.', 2.5);
      return;
    }
    core.walk(dt, 40, place.layout.width - 40);
    if (input.tapped('Enter')) spotAt(place, g.player.x)?.act();
    g.camera = clamp(g.player.x - VIEW.width / 2, 0, place.layout.width - VIEW.width);
    g.view.camera = g.camera;
  }

  function drawPlace() {
    const place = here(), view = g.view, ground = place.layout.groundY;
    place.draw(ctx, view, g.clock, { vanOpen: open() });
    const px = g.player.x - view.camera;
    if (g.state === 'bus' && g.bus?.waiting) drawSeated(ctx, g.character.look, px, ground, g.player.breath);
    else if (g.player.rest > 0) drawSeated(ctx, g.character.look, place.layout.benchX - view.camera, ground, g.player.breath);
    else drawWalker(ctx, g.character.look, g.player, g.stock, px, ground);
    // The sunset lights you warm; anywhere else night falls as it does at home.
    if (place.sunset) { ctx.fillStyle = 'rgba(255,130,70,0.12)'; ctx.fillRect(0, 0, view.width, view.height); }
    else drawNight(ctx, view, darkness(g.time));
    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, view,
      prompt: !PLACES[g.state] ? null : g.player.rest > 0 ? 'Watching the sunset... (Esc to stand up)' : spotAt(place, g.player.x)?.prompt() ?? null, letters: carriedLetters().length,
    });
    tummy(ctx, 16, carriedLetters().length ? 162 : 128, g.hunger, g.day, g.energy, g.time);
  }

  Object.assign(core, {
    arrivePlace, drawPlace,
    placeStopX: (stop, kind, to) => { const p = PLACES[PLACE_OF_STOP[stop]]; return p.gates?.[to] ?? p.arrive[kind]; },
  });

  const ids = Object.keys(PLACES);
  return {
    update: Object.fromEntries(ids.map((id) => [id, updatePlace])),
    draw: Object.fromEntries(ids.map((id) => [id, drawPlace])),
    click: {},
  };
}
