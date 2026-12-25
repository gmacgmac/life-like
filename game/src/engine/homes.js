// Moving up from the caravan (D133), the first step of the home ladder in the design doc's
// § The goal, in England or abroad (D134). Pure, so each rule the designer set is pinned by a test.
//
// A better home is worth having for what it changes, not how it looks: you tire more slowly
// through the day (you slept better), the cupboard holds more, and there is a table to make
// stamps on. `stars` is how many cosy stars its decorations can earn (D146).

import { ABROAD } from './travel.js';

export const HOMES = {
  caravan: { name: 'Caravan', price: 0, cupboard: 20, tire: 1, table: false, step: 1, stars: 3, room: 2080 },
  'mobile-street': { name: 'Mobile home on the street', short: 'Mobile home', where: 'On your street', price: 150,
    cupboard: 40, tire: 0.8, table: true, step: 2, stars: 5, room: 3040, place: 'street', note: 'On your street · walk to work' },
  'mobile-sea': { name: 'Mobile home by the sea', short: 'Mobile home', where: 'By the sea', price: 200, x: 640,
    cupboard: 40, tire: 0.65, table: true, step: 2, stars: 5, room: 3040, place: 'seaside', note: 'By the sea · sleep even better' },
  // Abroad (D134): a mobile home in each country, where the money is euros.
  'mobile-italy': { name: 'Mobile home in Italy', short: 'Mobile home', where: 'In Italy 🇮🇹', price: 150, x: 1400,
    cupboard: 40, tire: 0.8, table: true, step: 2, stars: 5, room: 3040, place: 'italy', note: 'In Italy · pizza and gelato' },
  'mobile-france': { name: 'Mobile home in France', short: 'Mobile home', where: 'In France 🇫🇷', price: 150, x: 560,
    cupboard: 40, tire: 0.8, table: true, step: 2, stars: 5, room: 3040, place: 'france', note: 'In France · by the sunset plains' },
  'mobile-spain': { name: 'Mobile home in Spain', short: 'Mobile home', where: 'In Spain 🇪🇸', price: 150, x: 2200,
    cupboard: 40, tire: 0.8, table: true, step: 2, stars: 5, room: 3040, place: 'spain', note: 'In Spain · on the beach' },
};
export const HOME_IDS = Object.keys(HOMES);
export const FOR_SALE = HOME_IDS.filter((id) => HOMES[id].price > 0);
// Further up the ladder: shown in the app so the next goal is always in sight, not for sale yet.
export const COMING_SOON = [
  { name: 'Small flat', price: 300 }, { name: 'Bigger flat', price: 400 }, { name: 'Posh flat', price: 550 },
];

export const homeOf = (id) => HOMES[id] ?? HOMES.caravan;
// How far the room goes on, in the same pixels as the screen, which shows 960 of them (D148). The
// bed, kitchen and door fill the first screen and the wardrobe is just past it; the rest is empty,
// for you to fill.
export const roomWidth = (id) => homeOf(id).room;

// The moving van brings your things (D134): cheap within England, more to or from abroad.
export const VAN = { england: 10, abroad: 40 };
export const isAbroad = (id) => ABROAD.includes(homeOf(id).place);
export const vanFor = (from, to) => (isAbroad(from) || isAbroad(to) ? VAN.abroad : VAN.england);

// What moving costs: the new home, less what yours is worth if it is the same kind of home
// (a mobile home is driven to its new spot), and the van. You never move down the ladder.
export function moveCost(current, id) {
  const from = homeOf(current), to = HOMES[id];
  const home = to.step === from.step ? Math.max(0, to.price - from.price) : to.price;
  return { home, van: vanFor(current, id), total: home + vanFor(current, id) };
}

export function buyHome(purse, current, id) {
  const want = HOMES[id];
  if (!want || !want.price) return { ok: false, why: 'none' };
  if (id === current) return { ok: false, why: 'yours' };
  if (homeOf(current).step > want.step) return { ok: false, why: 'down' };
  const { total } = moveCost(current, id);
  if (purse < total) return { ok: false, why: 'short', short: Math.round((total - purse) * 100) / 100 };
  return { ok: true, purse: Math.round((purse - total) * 100) / 100, home: id };
}

// How tired a stretch of the day makes you, after the night in this home. `rest` is what its
// cosy stars do to that (D146, decor.js).
export const tireMinutes = (home, minutes, rest = 1) => minutes * homeOf(home).tire * rest;
export const cupboardFull = (home, store) => store.length >= homeOf(home).cupboard;
