// Moving up from the caravan (D133), the first step of the home ladder in the design doc's
// § The goal. Pure, so each rule the designer set is pinned by a test.
//
// A better home is worth having for what it changes, not how it looks: you tire more slowly
// through the day (you slept better), the cupboard holds more, and there is a table to make
// stamps on.

export const HOMES = {
  caravan: { name: 'Caravan', price: 0, cupboard: 20, tire: 1, table: false, step: 1 },
  'mobile-street': { name: 'Mobile home on the street', short: 'Mobile home', where: 'On your street', price: 150,
    cupboard: 40, tire: 0.8, table: true, step: 2, place: 'street', note: 'On your street · walk to work' },
  'mobile-sea': { name: 'Mobile home by the sea', short: 'Mobile home', where: 'By the sea', price: 200, x: 640,
    cupboard: 40, tire: 0.65, table: true, step: 2, place: 'seaside', note: 'By the sea · sleep even better' },
};
export const HOME_IDS = Object.keys(HOMES);
export const FOR_SALE = HOME_IDS.filter((id) => HOMES[id].price > 0);
// Further up the ladder: shown in the app so the next goal is always in sight, not for sale yet.
export const COMING_SOON = [
  { name: 'Small flat', price: 300 }, { name: 'Bigger flat', price: 400 }, { name: 'Posh flat', price: 550 },
];

export const homeOf = (id) => HOMES[id] ?? HOMES.caravan;

// Buying a home: the purse pays it all, and you can only move up, never sideways or back.
export function buyHome(purse, current, id) {
  const want = HOMES[id];
  if (!want || !want.price) return { ok: false, why: 'none' };
  if (id === current) return { ok: false, why: 'yours' };
  if (homeOf(current).step >= want.step) return { ok: false, why: 'have-one' };
  if (purse < want.price) return { ok: false, why: 'short', short: Math.round((want.price - purse) * 100) / 100 };
  return { ok: true, purse: Math.round((purse - want.price) * 100) / 100, home: id };
}

// How tired a stretch of the day makes you, after the night in this home.
export const tireMinutes = (home, minutes) => minutes * homeOf(home).tire;
export const cupboardFull = (home, store) => store.length >= homeOf(home).cupboard;
