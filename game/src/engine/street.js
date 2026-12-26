// Who is standing outside, and what they are after. The street is populated from the shop
// you just left: the people who did not get what they came for are your customers.

import { EMPTY_SHOP } from '../../data/parcels.js';
import { STREET } from '../art/street.js';
import { HAGGLE_TRIES } from './trade.js';
import { pick } from './list.js';

// `kind` says what a door does: a shop you can go into, the second-hand shop that buys your
// stock, the office where you get a job, the post office, the park gate, or nothing yet (a front that is only scenery for now).
const FRONTS = [
  { name: 'Superdrug', colour: '#C4785E', signColour: '#1F7A5A', width: 220, height: 210,
    kind: 'shop', shopId: 'superdrug-easy' },
  // The office tower: a tall glass building with a lift, where you go to get a job (D68).
  { name: 'Office', colour: '#8FB4CF', signColour: '#2C3E63', width: 210, height: 410,
    kind: 'office' },
  { name: 'Waitrose', colour: '#D8D2C2', signColour: '#5A8F29', width: 300, height: 220,
    kind: 'shop', shopId: 'waitrose' },
  { name: 'Bakery', colour: '#B49A6A', signColour: '#8C4A2A', width: 170, height: 190,
    kind: 'shop', shopId: 'bakery' },
  { name: 'Corner shop', colour: '#7E93A4', signColour: '#1F5FA8', width: 170, height: 186,
    kind: 'shop', shopId: 'corner-shop' },
  { name: 'Cafe', colour: '#9C8A72', signColour: '#6E2435', width: 160, height: 186 },
  { name: 'Second-hand', colour: '#8A9A7E', signColour: '#4A6B2A', width: 190, height: 192,
    kind: 'secondhand' },
  { name: 'Post office', colour: '#A4707E', signColour: '#A8232A', width: 180, height: 196,
    kind: 'post' },
  // The bus to the High Street (D119).
  { name: 'Bus stop', width: 150, height: 150, signColour: '#C0392B', kind: 'bus', to: 'high' },
];

// The High Street, across town by bus (D119). You get off at its bus stop, and
// Sainsbury's is the shop to come for (D158). The names differ from your own street's,
// because a tag on a wall is kept by the name of the shop to its left.
const HIGH_FRONTS = [
  { name: 'High St bus stop', width: 150, height: 150, signColour: '#C0392B', kind: 'bus', to: 'home' },
  { name: 'Station', colour: '#CBB89A', signColour: '#2C5A8C', width: 240, height: 230, kind: 'train', to: 'sea' },
  { name: "Sainsbury's", colour: '#E2DCCC', signColour: '#E07A2A', width: 300, height: 220, kind: 'shop', shopId: 'sainsburys' },
  { name: 'Toy shop', colour: '#C98A9A', signColour: '#7F3FA8', width: 180, height: 190, kind: 'toyshop' },
  // The Big Home Shop (D146): the biggest shop in town, for things to make your home cosy.
  { name: 'Big Home Shop', colour: '#C9BDEE', signColour: '#7A5FB8', width: 460, height: 260, kind: 'homeshop' },
  { name: 'Shoe shop', colour: '#8E9AB0', signColour: '#2C3E63', width: 170, height: 186 },
  { name: 'Estate agent', colour: '#D9CDB4', signColour: '#2F5D50', width: 190, height: 200, kind: 'estate' },
  { name: 'Pet shop', colour: '#A7B98A', signColour: '#3F7A2A', width: 170, height: 186 },
  // Nobody's, until somebody trusted enough buys it (D159).
  { name: EMPTY_SHOP, colour: '#CFC6D2', signColour: '#8E84A0', width: 220, height: 206 },
  { name: 'Library', colour: '#B8A58A', signColour: '#6E4A2A', width: 220, height: 230 },
  // The river under the High Street, with the boat to the seaside (D132).
  { name: 'River boat', width: 440, height: 170, signColour: '#2C7AB8', kind: 'river', to: 'sea', sign: '⛵ BOAT TO THE SEASIDE £2' },
  { name: 'Town Hotel', width: 240, height: 320, signColour: '#7A3A4A', kind: 'hotel', hotel: 'high' },
  { name: 'Footpath', width: 90, height: 150, signColour: '#2F6B2F', kind: 'walk', to: 'home' },
];
export const STREETS = { home: FRONTS, high: HIGH_FRONTS };
// Which street a shop is on, so you come out of its door onto the right one.
export const streetOf = (shopId) => Object.keys(STREETS).find((id) => STREETS[id].some((f) => f.shopId === shopId)) ?? 'home';

export function buildStreet(world, random, fromShopId = 'superdrug-easy', id = 'home') {
  const list = STREETS[id] ?? FRONTS;
  const fronts = [];
  let x = STREET.doorX - list[0].width / 2;
  for (let i = 0; i < list.length; i++) {
    const front = { ...list[i], x };
    front.doorX = x + front.width / 2;
    fronts.push(front);
    x += front.width + 110 + Math.floor(random() * 50);
  }
  if (id === 'home') {
    // The mobile home for sale by the park gate (D133): a goal you pass every day.
    fronts.push({ name: 'Mobile home', kind: 'mobile', home: 'mobile-street', width: 380, height: 160, x, doorX: x + 200 });
    x += 380 + 110;
    // The park gate closes the street: you can always walk home, even with no taxi fare (D89).
    fronts.push({ name: 'Park', kind: 'park', colour: '#4A8C4A', signColour: '#2F6B2F',
      width: 200, height: 150, x, doorX: x + 100 });
    x += 200;
  }
  // You come out of the door you went in by, or off the bus.
  const from = fronts.find((f) => f.shopId === fromShopId) ?? (id === 'home' ? fronts[0] : fronts.find((f) => f.kind === 'bus'));

  return {
    id,
    fronts,
    width: Math.max(STREET.width, x + 200),
    doorX: from.doorX,
    people: peopleOutside(world, random, id === 'home'),
  };
}

// Requests belong to a street; one from before there was a second street is on your own.
export const onStreet = (street, r) => (r.street ?? 'home') === (street.id ?? 'home');

// The front whose door you are standing at, if any.
export const frontAt = (street, x, range = 70) =>
  street.fronts.find((f) => f.kind && Math.abs(f.doorX - x) < range) ?? null;

// Someone waiting for you must not stand in a doorway: there Enter goes through the door,
// so you could never take their letter or hear their request. They step to the side.
export function clearOfDoors(street, x, gap = 100) {
  const door = street.fronts.find((f) => f.kind && Math.abs(f.doorX - x) < gap);
  if (!door) return x;
  return x >= door.doorX ? door.doorX + gap : door.doorX - gap;
}

// People with a request stand still at their spot and wait for you. They are kept apart from
// the ordinary crowd so a request survives going back into a shop.
export function placeRequesters(street, requests, productById) {
  street.people = street.people.filter((p) => !p.request);
  for (const request of requests.filter((r) => onStreet(street, r))) {
    const product = productById(request.productId);
    if (!product) continue;
    const x = clearOfDoors(street, request.x);
    street.people.push({
      look: request.look,
      request: { ...request, product },
      missing: [], wants: [],
      x, home: x, target: x,
      facing: -1, speed: 0,
      phase: 0, walk: 0, breath: 0,
      eagerness: 1, money: 0, patience: 3,
      mood: null, moodT: 0, bought: [],
    });
  }
}

// People waiting with a letter for you to post, like requesters: they stand still at their
// spot, and a rebuild never doubles them up. Letters you already carry have no one waiting.
export function placeLetterPeople(street, letters) {
  street.people = street.people.filter((p) => !p.letter);
  // People bring letters to you on your own street, near the post office.
  if ((street.id ?? 'home') !== 'home') return;
  for (const letter of letters.filter((l) => !l.carried)) {
    const x = clearOfDoors(street, letter.x);
    street.people.push({
      look: letter.look, letter,
      missing: [], wants: [],
      x, home: x, target: x,
      facing: -1, speed: 0,
      phase: 0, walk: 0, breath: 0,
      eagerness: 1, money: 0, patience: 3,
      mood: null, moodT: 0, bought: [],
    });
  }
}

// Everyone who gave up on something in the shop comes out wanting it. A few others are just
// passing, and want whatever they want.
// Across town on the High Street nobody has just come out of your shop: only passers-by.
function peopleOutside(world, random, fromTheShop = true) {
  const out = [];
  const stocked = [...new Set(world.slots.map((s) => s.product).filter(Boolean))];
  const byId = new Map(stocked.map((p) => [p.id, p]));

  if (fromTheShop) world.shoppers.forEach((shopper, i) => {
    const missing = [...(shopper.gaveUpOn ?? [])].map((id) => byId.get(id)).filter(Boolean);
    const stillWants = shopper.wants ?? [];
    if (!missing.length && !stillWants.length) return;
    out.push(makePerson({
      look: shopper.look,
      missing,
      wants: stillWants,
      x: STREET.doorX + 180 + i * 150 + random() * 90,
      random,
    }));
  });

  const passers = 3 + Math.floor(random() * 3);
  for (let i = 0; i < passers; i++) {
    out.push(makePerson({
      look: Math.floor(random() * 1e6),
      missing: [],
      wants: [pick(stocked, random)].filter(Boolean),
      x: STREET.doorX + 420 + i * 230 + random() * 140,
      random,
    }));
  }
  return out;
}

function makePerson({ look, missing, wants, x, random }) {
  return {
    look,
    missing,
    wants,
    x,
    home: x,
    facing: random() < 0.5 ? -1 : 1,
    speed: 14 + random() * 20,
    phase: 0, walk: 0, breath: random() * 6,
    // How hard they will push. Somebody who missed out is keener than somebody browsing.
    eagerness: 0.7 + random() * 0.6,
    money: 6 + Math.floor(random() * 26),
    patience: HAGGLE_TRIES,
    mood: null,
    moodT: 0,
    bought: [],
  };
}

// People mill about near where they started rather than wandering off down the street.
export function updateStreet(street, dt) {
  for (const p of street.people) {
    p.breath += dt * 2;
    p.moodT = Math.max(0, p.moodT - dt);
    if (p.moodT === 0) p.mood = null;
    // Somebody waiting for you has no speed, so they stand still instead of marching on the spot.
    if (!p.speed) { p.walk = 0; continue; }

    const delta = p.target === undefined ? 0 : p.target - p.x;
    if (p.target === undefined || Math.abs(delta) < 4) {
      p.target = p.home + (Math.random() - 0.5) * 120;
      p.walk = Math.max(0, p.walk - dt * 3);
    } else {
      p.facing = Math.sign(delta);
      p.x += Math.sign(delta) * p.speed * dt;
      p.walk = Math.min(1, p.walk + dt * 4);
      p.phase += dt * 5;
    }
  }
}

// The person you would talk to. Somebody in your story comes first, then someone with a request or a letter wins if they are in reach
// at all: they stand still and wait for you, and in a crowd they were being lost behind
// passers-by.
const waiting = (p) => (p.story ? 2 : p.request || p.letter ? 1 : 0);
export const nearestPerson = (street, x, range = 90) => {
  const near = street.people
    .filter((p) => Math.abs(p.x - x) < range && p.patience > 0)
    .sort((a, b) => waiting(b) - waiting(a) || Math.abs(a.x - x) - Math.abs(b.x - x));
  return near[0] ?? null;
};

// Traffic. Cars come every few seconds from either end and drive off the other. They are only
// scenery, so they are not saved.
const CAR_COLOURS = ['#C0392B', '#3A72B8', '#F2EFE8', '#2B2B2E', '#E8A33A', '#4A8C5E', '#8A8D93'];

export function updateCars(street, dt, random = Math.random) {
  street.cars ??= [];
  street.carIn = (street.carIn ?? 1.5) - dt;
  if (street.carIn <= 0) {
    street.carIn = 4 + random() * 6;
    const dir = random() < 0.5 ? 1 : -1;
    street.cars.push({
      dir,
      x: dir > 0 ? -150 : street.width + 150,
      speed: 150 + random() * 90,
      colour: CAR_COLOURS[Math.floor(random() * CAR_COLOURS.length)],
    });
  }
  for (const car of street.cars) car.x += car.dir * car.speed * dt;
  street.cars = street.cars.filter((c) => c.x > -200 && c.x < street.width + 200);
}

// Outside you carry your shopping in bags, not a trolley (D123): one bag until it is full, then
// a bag in each hand, shared out evenly. `full` runs 0 to 1 for how stuffed each one looks.
export const BAG_HOLDS = 6;
export function shoppingBags(count) {
  if (count <= 0) return [];
  if (count <= BAG_HOLDS) return [{ items: count, full: count / BAG_HOLDS }];
  const front = Math.ceil(count / 2), back = count - front;
  return [front, back].map((items) => ({ items, full: Math.min(1, items / BAG_HOLDS) }));
}
