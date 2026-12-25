import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../data/characters.js';
import { getShop, SHOPS } from '../data/shops.js';
import { catalogueFor } from '../src/engine/catalogue.js';
import { rng, generateList } from '../src/engine/list.js';
import { buildWorld } from '../src/engine/world.js';
import { buildStreet, updateStreet, placeRequesters } from '../src/engine/street.js';
import { topUpRequests } from '../src/engine/requests.js';
import { snapshot, restore, writeSave, readSave } from '../src/engine/save.js';

const shop = getShop('superdrug-easy');
const catalogue = catalogueFor(shop);
const allProducts = [...new Map(SHOPS.flatMap(catalogueFor).map((p) => [p.id, p])).values()];
const deps = {
  characters: CHARACTERS, getShop, catalogueFor, allProducts,
  generateList, buildWorld, buildStreet, placeRequesters, rng,
};

// A run part-way through, built the same way the game builds one.
function midRun(place = 'shop') {
  const seed = 4242;
  const character = CHARACTERS[2];
  const random = rng(seed);
  const list = generateList(shop, catalogue, character.startMoney, random);
  const world = buildWorld(shop, catalogue, list, random);
  world.slots[3].count = 0;
  world.slots[9].count = 1;
  world.shoppers[0].gaveUpOn.add(list[0].id);
  const bag = [{ ...list[0], paid: 2.5 }, { ...list[1], paid: 3.1 }];
  const g = {
    character, list, world, bag,
    stock: [{ ...catalogue[5], paid: 1.2 }],
    purse: 14.2, budget: character.startMoney, budgetAtStart: character.startMoney,
    shopSeed: seed, shopId: shop.id, state: place,
    reputation: -25,
    requests: topUpRequests([], allProducts, rng(11), (() => { let n = 0; return () => `r${++n}`; })()),
    player: { x: 812, side: 1, level: 2, facing: -1 },
  };
  if (place === 'street') {
    g.streetSeed = 77;
    g.street = buildStreet(world, rng(77), shop.id);
    placeRequesters(g.street, g.requests, (id) => allProducts.find((p) => p.id === id));
    g.street.people[0].patience = 1;
    g.street.people[0].money = 4;
  }
  return g;
}

const roundTrip = (g) => restore(JSON.parse(JSON.stringify(snapshot(g))), deps);

test('a refresh in the shop brings back the same character, list, money and trolley', () => {
  const g = midRun('shop');
  const r = roundTrip(g);
  assert.equal(r.place, 'shop');
  assert.equal(r.character.id, g.character.id);
  assert.deepEqual(r.list.map((p) => p.id), g.list.map((p) => p.id));
  assert.equal(r.purse, 14.2);
  assert.deepEqual(r.bag.map((p) => [p.id, p.paid]), g.bag.map((p) => [p.id, p.paid]));
  assert.deepEqual(r.stock.map((p) => [p.id, p.paid]), g.stock.map((p) => [p.id, p.paid]));
  assert.deepEqual(r.player, g.player);
});

test('a refresh on the High Street keeps you there with its own people asking; on the bus, you land where it was going', () => {
  const g = midRun('street');
  g.requests = topUpRequests(g.requests, allProducts, rng(12), (() => { let n = 10; return () => `r${++n}`; })(), 'high');
  g.street = buildStreet(g.world, rng(77), shop.id, 'high');
  placeRequesters(g.street, g.requests, (id) => allProducts.find((p) => p.id === id));
  const r = roundTrip(g);
  assert.equal(r.street.id, 'high');
  const asking = r.street.people.filter((p) => p.request);
  assert.equal(asking.length, 2);
  assert.ok(asking.every((p) => p.request.street === 'high'));

  const onBus = { ...midRun('street'), state: 'bus', bus: { to: 'high', t: 1 } };
  const there = roundTrip(onBus);
  assert.equal(there.place, 'street');
  assert.equal(there.street.id, 'high');
});

test('a refresh at the seaside, or on the train there, keeps you at the seaside; walking home, you are home', () => {
  for (const g of [{ ...midRun('street'), state: 'seaside' }, { ...midRun('street'), state: 'bus', bus: { kind: 'train', to: 'sea', t: 1 } }]) {
    const r = roundTrip(g);
    assert.equal(r.place, 'seaside');
    assert.equal(r.street, null);
  }
  const walking = roundTrip({ ...midRun('street'), state: 'walk', walkHome: { from: 'sea', t: 10, start: 600 } });
  assert.equal(walking.place, 'street');
  assert.equal(walking.street.id, 'home', 'walking home, a refresh puts you home');
  const back = roundTrip({ ...midRun('street'), state: 'bus', bus: { kind: 'train', from: 'sea', to: 'high', t: 1 } });
  assert.equal(back.place, 'street');
  assert.equal(back.street.id, 'high');
});

test('the shelves come back as they were left, not as they opened', () => {
  const g = midRun('shop');
  const r = roundTrip(g);
  assert.deepEqual(r.world.slots.map((s) => s.count), g.world.slots.map((s) => s.count));
  assert.deepEqual([...r.world.shoppers[0].gaveUpOn], [...g.world.shoppers[0].gaveUpOn]);
});

test('a refresh on the street brings you back on the street, with the same people', () => {
  const g = midRun('street');
  const r = roundTrip(g);
  assert.equal(r.place, 'street');
  assert.equal(r.street.people.length, g.street.people.length);
  assert.equal(r.street.people.filter((p) => p.request).length, g.requests.length);
  assert.equal(r.street.people[0].patience, 1);
  assert.equal(r.street.people[0].money, 4);
});

test('a half-finished conversation is saved as the street, not lost', () => {
  const g = midRun('street');
  g.state = 'trade';
  assert.equal(roundTrip(g).place, 'street');
});

test('a run at the character screen is not saved over the last one', () => {
  const g = midRun('shop');
  g.state = 'select';
  assert.equal(snapshot(g), null);
});

test('saving fails quietly when the browser will not store anything', () => {
  const broken = { setItem() { throw new Error('quota'); }, getItem() { throw new Error('blocked'); } };
  assert.doesNotThrow(() => writeSave({ v: 1 }, broken));
  assert.equal(readSave(broken), null);
});

test('a save from an older version is ignored rather than half-loaded', () => {
  assert.equal(restore({ v: 0 }, deps), null);
});

test('people on a reloaded street keep moving and never lose their place', () => {
  const g = midRun('street');
  const r = roundTrip(g);
  for (let i = 0; i < 120; i++) updateStreet(r.street, 1 / 60);
  for (const p of r.street.people) {
    assert.ok(Number.isFinite(p.x), `a person ended up at ${p.x}`);
    assert.ok(p.facing === 1 || p.facing === -1);
  }
});

test('a save written while someone was already lost is repaired on load', () => {
  const g = midRun('street');
  const saved = JSON.parse(JSON.stringify(snapshot(g)));
  saved.people[0].x = null;
  delete saved.people[0].speed;
  const r = restore(saved, deps);
  assert.equal(r.street.people[0].x, saved.people[0].home);
  for (let i = 0; i < 60; i++) updateStreet(r.street, 1 / 60);
  assert.ok(Number.isFinite(r.street.people[0].x));
});

test('reputation and requests survive a refresh', () => {
  const g = midRun('shop');
  const r = roundTrip(g);
  assert.equal(r.reputation, -25);
  assert.deepEqual(r.requests.map((q) => q.productId), g.requests.map((q) => q.productId));
});

test('a refresh in the corner shop puts you back in the corner shop', () => {
  const corner = getShop('corner-shop');
  const random = rng(31);
  const character = CHARACTERS[0];
  const list = generateList(corner, catalogueFor(corner), 20, random);
  const world = buildWorld(corner, catalogueFor(corner), list, random);
  const g = {
    character, list, world, bag: [], stock: [], purse: 20, budget: 20, budgetAtStart: 20,
    shopSeed: 31, shopId: corner.id, state: 'shop', reputation: -40, requests: [],
    player: { x: 600, side: 0, level: 1, facing: 1 },
  };
  const r = roundTrip(g);
  assert.equal(r.shop.id, 'corner-shop');
  assert.deepEqual(r.list.map((p) => p.id), list.map((p) => p.id));
});

test('a save with a missing item in it still saves, skipping the missing one', () => {
  const g = midRun('street');
  g.street.people[0].missing = [undefined, g.list[0]];
  g.stock = [undefined, ...g.stock];
  const saved = snapshot(g);
  assert.deepEqual(saved.people[0].missing, [g.list[0].id]);
  assert.equal(saved.stock.length, g.stock.length - 1);
});

test('your job, its mistakes, your step up the ladder and your training are saved, and a shift is never resumed half way', () => {
  const random = rng(9);
  const list = generateList(shop, catalogueFor(shop), 20, random);
  const g = {
    state: 'work', character: CHARACTERS[0], world: buildWorld(shop, catalogueFor(shop), list, random),
    street: { people: [] }, shopId: shop.id, purse: 5, budget: 5, budgetAtStart: 20, shopSeed: 9,
    stock: [], bag: [], player: { x: 1, side: 0, level: 1, facing: 1 },
    job: { id: 'superdrug', shopId: 'superdrug-easy', mistakes: 4, shifts: 2, rank: 2, good: 3, lazyRun: 1,
      trainShifts: 2, trainee: 1, helpers: 1, helperDay: 3 },
  };
  const saved = snapshot(g);
  assert.equal(saved.place, 'street');
  assert.deepEqual(saved.job, g.job);
  g.state = 'confirm'; g.confirm = { back: 'work' };
  assert.equal(snapshot(g).place, 'street');
});

test('letters you carry are saved with their address and stamp, and bad ones are dropped', () => {
  const random = rng(11);
  const list = generateList(shop, catalogueFor(shop), 20, random);
  const g = {
    state: 'post', character: CHARACTERS[0], world: buildWorld(shop, catalogueFor(shop), list, random),
    street: { people: [] }, shopId: shop.id, purse: 5, budget: 5, budgetAtStart: 20, shopSeed: 11,
    stock: [], bag: [], player: { x: 1, side: 0, level: 1, facing: 1 }, streetSeed: 3,
    letters: [{ id: 'a', x: 1060, distance: 'van', address: '7 Mill Lane, Leeds', pay: 6, look: 4, carried: true, stamped: true }],
  };
  const saved = snapshot(g);
  assert.equal(saved.place, 'street');
  saved.letters.push({ id: 'broken' });
  const r = restore(saved, {
    characters: CHARACTERS, getShop, catalogueFor, allProducts: catalogueFor(shop),
    generateList, buildWorld, buildStreet, placeRequesters, rng,
  });
  assert.deepEqual(r.letters, g.letters);
});

test('the day, the tummy and the cupboard are saved, and home resumes in the park', () => {
  const random = rng(12);
  const list = generateList(shop, catalogueFor(shop), 20, random);
  const product = catalogueFor(shop)[0];
  const g = {
    state: 'phone', phone: { back: 'home' }, character: CHARACTERS[0],
    world: buildWorld(shop, catalogueFor(shop), list, random),
    shopId: shop.id, purse: 5, budget: 5, budgetAtStart: 20, shopSeed: 12,
    stock: [], bag: [], player: { x: 1, side: 0, level: 1, facing: 1 },
    day: 4, hunger: 37, store: [{ ...product, paid: 1.5 }],
  };
  const saved = snapshot(g);
  assert.equal(saved.place, 'park');
  const r = restore(saved, {
    characters: CHARACTERS, getShop, catalogueFor, allProducts: catalogueFor(shop),
    generateList, buildWorld, buildStreet, placeRequesters, rng,
  });
  assert.equal(r.day, 4);
  assert.equal(r.hunger, 37);
  assert.deepEqual(r.store.map((p) => [p.id, p.paid]), [[product.id, 1.5]]);
  assert.equal(snapshot({ ...g, state: 'taxi', taxi: { to: 'street' } }).place, 'street');
});

test('graffiti is saved with its wall or shop front, and tags missing both are dropped', () => {
  const g = midRun('street');
  g.graffiti = [
    { after: 'Superdrug', at: 0.4, word: 'Nella', colour: '#E0457B' },
    { front: 'Waitrose', word: 'Kit', colour: '#3FA7D6' },
    { at: 0.5, word: 'lost', colour: '#000' },
  ];
  const r = roundTrip(g);
  assert.deepEqual(r.graffiti, [
    { after: 'Superdrug', at: 0.4, word: 'Nella', colour: '#E0457B' },
    { front: 'Waitrose', word: 'Kit', colour: '#3FA7D6' },
  ]);
});

test('the tab is saved, and one with nothing owed and no reputation, or bad numbers, is dropped', () => {
  const g = midRun('street');
  assert.deepEqual(roundTrip({ ...g, tab: { owed: 34.25, reputation: 40 } }).tab, { owed: 34.25, reputation: 40 });
  assert.equal(roundTrip({ ...g, tab: null }).tab, null);
  assert.deepEqual(roundTrip({ ...g, tab: { owed: 0, reputation: 10 } }).tab, { owed: 0, reputation: 10 });
  assert.equal(roundTrip({ ...g, tab: { owed: 0, reputation: 0 } }).tab, null);
  assert.equal(roundTrip({ ...g, tab: { owed: 'lots', reputation: 10 } }).tab, null);
});

test('the time and how tired you are are saved; an old save starts the morning rested', () => {
  const g = midRun('street');
  const r = roundTrip({ ...g, time: 20 * 60 + 15, energy: 27.5 });
  assert.equal(r.time, 20 * 60 + 15);
  assert.equal(r.energy, 27.5);
  const old = roundTrip({ ...g, time: undefined, energy: undefined });
  assert.equal(old.time, 8 * 60);
  assert.equal(old.energy, 100);
});

test('the lists in your hands are saved, a trip on your own list comes back on it, and bad lists are dropped', () => {
  const g = midRun('shop');
  const own = { shopId: shop.id, ids: [catalogue[0].id, catalogue[7].id] };
  const held = { shopId: 'bakery', ids: ['bread|White|400g|1'] };
  const r = roundTrip({ ...g, lists: [null, held], ownList: own });
  assert.deepEqual(r.lists, [null, held]);
  assert.deepEqual(r.list.map((p) => p.id), own.ids);
  const bad = roundTrip({ ...g, lists: [{ shopId: 5 }, 'nope'], ownList: { ids: 'x' } });
  assert.deepEqual(bad.lists, [null, null]);
  assert.deepEqual(bad.list.map((p) => p.id), g.list.map((p) => p.id));
});

test('in Italy, or on the plane there, a refresh keeps you there with your return ticket', () => {
  for (const g of [{ ...midRun('street'), state: 'italy', planeTicket: true },
    { ...midRun('street'), state: 'bus', bus: { kind: 'plane', from: 'airport', to: 'italy', t: 1 } }]) {
    const r = roundTrip(g);
    assert.equal(r.place, 'italy');
    assert.equal(r.planeTicket, true);
  }
  const airport = roundTrip({ ...midRun('street'), state: 'airport' });
  assert.equal(airport.place, 'airport');
  assert.equal(airport.planeTicket, false);
});

test('in France, or on the plane there, a refresh keeps you there with your return ticket', () => {
  for (const g of [{ ...midRun('street'), state: 'france', planeTicket: true },
    { ...midRun('street'), state: 'bus', bus: { kind: 'plane', from: 'airport', to: 'france', t: 1 } }]) {
    const r = roundTrip(g);
    assert.equal(r.place, 'france');
    assert.equal(r.planeTicket, true);
  }
});

test('in Spain, on the plane there, or asleep in the hotel, a refresh keeps you in Spain with your ticket', () => {
  for (const g of [{ ...midRun('street'), state: 'spain', planeTicket: true },
    { ...midRun('street'), state: 'room', hotel: { at: 'spain', outside: { state: 'spain', x: 3800 }, night: 1, roomType: 'tv' }, planeTicket: true },
    { ...midRun('street'), state: 'bus', bus: { kind: 'plane', from: 'airport', to: 'spain', t: 1 } }]) {
    const r = roundTrip(g);
    assert.equal(r.place, 'spain');
    assert.equal(r.planeTicket, true);
  }
});

test('paddling home on the boat, a refresh lands you at the seaside', () => {
  const r = roundTrip({ ...midRun('street'), state: 'boat', boat: { progress: 0.4, push: 0, last: null }, planeTicket: false });
  assert.equal(r.place, 'seaside');
  assert.equal(r.planeTicket, false);
});

test('in a hotel, a refresh puts you outside its door, still holding your room', () => {
  const booking = { hotel: 'italy', room: 'suite', day: 1, nights: 3, price: 6, paid: false, key: true, flowers: 2, flowerDay: 1,
    ate: { day: 1, ids: ['pasta'] }, dives: { day: 1, count: 2 }, free: 1, freeDay: 1 };
  for (const state of ['lobby', 'pool']) {
    const r = roundTrip({ ...midRun('street'), state, booking, hotel: { at: 'italy', outside: { state: 'italy', x: 480 }, night: null } });
    assert.equal(r.place, 'italy');
    assert.equal(r.player.x, 480);
    assert.deepEqual(r.booking, booking);
  }
});

test('what you owe on your Loyds card survives a refresh', () => {
  assert.deepEqual(roundTrip({ ...midRun('street'), card: { owed: 12.5 } }).card, { owed: 12.5 });
  assert.deepEqual(roundTrip({ ...midRun('street') }).card, { owed: 0 });
});

test('a room in a hotel that is not there any more is dropped', () => {
  const r = roundTrip({ ...midRun('street'), booking: { hotel: 'mars', room: 'suite', day: 1 } });
  assert.equal(r.booking, null);
});

test('on the river boat, a refresh puts you back at the dock you left, with the fare back', () => {
  const g = midRun('street');
  g.street = buildStreet(g.world, rng(77), shop.id, 'high');
  const purse = g.purse;
  const fromHigh = roundTrip({ ...g, state: 'river', purse: purse - 2, river: { back: 'street', to: 'sea' } });
  assert.equal(fromHigh.place, 'street');
  assert.equal(fromHigh.street.id, 'high');
  assert.equal(fromHigh.purse, purse);
  const fromSea = roundTrip({ ...midRun('street'), state: 'river', purse: 3, river: { back: 'seaside', to: 'high' } });
  assert.equal(fromSea.place, 'seaside');
  assert.equal(fromSea.purse, 5);
  const choosing = roundTrip({ ...midRun('street'), state: 'dock', purse: 3, dock: { back: 'seaside', from: 'sea', index: 0 } });
  assert.equal(choosing.place, 'seaside');
  assert.equal(choosing.purse, 3);
});

test('your home and stamps are saved; in a mobile home a refresh puts you outside its door, and bad stamps are dropped', () => {
  const stamps = [{ picture: 'cat', colour: 'red', border: 'gold' }, { picture: 'unicorn', colour: 'red', border: 'plain' }];
  const g = { ...midRun('street'), state: 'home', home: 'mobile-street', stamps, stampSales: { day: 2, waitrose: 1 } };
  g.street = buildStreet(g.world, rng(77), shop.id, 'home');
  g.streetSeed = 77;
  const r = roundTrip(g);
  assert.equal(r.home, 'mobile-street');
  assert.deepEqual(r.stamps, [stamps[0]]);
  assert.deepEqual(r.stampSales, { day: 2, waitrose: 1 });
  assert.equal(r.place, 'street');
  assert.equal(r.street.id, 'home');
  assert.equal(r.player.x, r.street.fronts.find((f) => f.kind === 'mobile').doorX + 60);
  const sea = roundTrip({ ...midRun('street'), state: 'home', home: 'mobile-sea' });
  assert.equal(sea.place, 'seaside');
  assert.equal(roundTrip({ ...midRun('street'), state: 'home' }).place, 'park', 'the caravan is in the park');
  assert.equal(roundTrip({ ...midRun('street'), home: 'castle' }).home, 'caravan', 'a home that is not for sale is the caravan');
});

test('your euros are saved; in a mobile home abroad a refresh puts you outside it in that country', () => {
  const r = roundTrip({ ...midRun('street'), state: 'home', home: 'mobile-spain', euros: 12.5 });
  assert.equal(r.place, 'spain');
  assert.equal(r.euros, 12.5);
  assert.equal(r.player.x, 2200);
  assert.equal(roundTrip({ ...midRun('street'), euros: -3 }).euros, 0, 'a bad amount is none');
  assert.deepEqual(roundTrip({ ...midRun('street'), ecard: { owed: 7.5 } }).ecard, { owed: 7.5 }, 'what you owe on E-Loyds is kept');
  const job = { id: 'cafe-paris', mistakes: 2, shifts: 3 };
  const atWork = roundTrip({ ...midRun('street'), state: 'work', work: { back: 'france' }, abroadJobs: { 'cafe-paris': job, fake: { id: 'fake', mistakes: 0, shifts: 0 } } });
  assert.equal(atWork.place, 'france', 'a shift abroad is saved outside the café');
  assert.deepEqual(atWork.abroadJobs, { 'cafe-paris': job }, 'your job abroad is kept; a made-up one is dropped');
  assert.equal(roundTrip({ ...midRun('street'), state: 'moneyshop', moneyShop: { back: 'airport' } }).place, 'airport');
  assert.equal(roundTrip({ ...midRun('street'), state: 'cardstand', cardStand: { back: 'italy' } }).place, 'italy');
});

test('your car with its petrol and tyres, your van rounds and your fines are saved; a drive is saved where it set off from', () => {
  const g = { ...midRun('street'), state: 'drive', drive: { back: 'street' }, vanRounds: 6, car: { fuel: 0.4, tyres: 0.25, electric: true, pluggedAt: 3000 },
    fines: [{ day: 2, reason: 'speeding: 35 in a 30' }, { day: 3, reason: 'going through a red light' }] };
  const r = roundTrip(g);
  assert.equal(r.place, 'street');
  assert.deepEqual([r.vanRounds, r.car, r.fines], [6, g.car, g.fines]);
  const bad = restore({ ...JSON.parse(JSON.stringify(snapshot(g))), vanRounds: -2, car: 'yes', fines: [{ day: 'x' }, null] }, deps);
  assert.deepEqual([bad.vanRounds, bad.car, bad.fines], [0, null, []]);
  // A car saved before petrol and tyres comes back full, on new tyres.
  const old = restore({ ...JSON.parse(JSON.stringify(snapshot(g))), car: true }, deps);
  assert.deepEqual(old.car, { fuel: 1, tyres: 1, electric: false, pluggedAt: null });
  // One saved before the electric engine is still a petrol car, as full as it was.
  const petrol = restore({ ...JSON.parse(JSON.stringify(snapshot(g))), car: { fuel: 0.4, tyres: 0.25 } }, deps);
  assert.deepEqual(petrol.car, { fuel: 0.4, tyres: 0.25, electric: false, pluggedAt: null });
});

test('the things in your home are saved where you put them; in the Big Home Shop you are saved outside its door', () => {
  const decor = { owned: [{ id: 'tv', out: true, x: 500, y: 450 }, { id: 'poster', out: false, x: 0, y: 0 }, { id: 'card-italy-winter', out: true, x: 700, y: 180 }], coming: ['lamp'] };
  const g = { ...midRun('street'), state: 'homeshop', homeShop: { doorX: 1500 }, decor };
  g.player.x = 90;
  const r = roundTrip(g);
  assert.deepEqual([r.place, r.player.x, r.decor], ['street', 1500, decor]);
  const buying = roundTrip({ ...g, state: 'confirm', confirm: { back: 'homeshop' } });
  assert.deepEqual([buying.place, buying.player.x], ['street', 1500]);
  assert.deepEqual(roundTrip({ ...midRun('street'), decor: undefined }).decor, { owned: [], coming: [] }, 'an older save has none');
});

test('your recipe book survives a refresh, and one half way through a go at a secret bake is outside the bakery (D157)', () => {
  const recipes = { found: ['hedgehogs'], tries: { applepuffs: [['dough', 'honey']] } };
  assert.deepEqual(roundTrip({ ...midRun('street'), recipes }).recipes, recipes);
  assert.deepEqual(roundTrip({ ...midRun('street'), recipes: undefined }).recipes, { found: [], tries: {} }, 'an older save has none');
  const going = roundTrip({ ...midRun('street'), state: 'work', work: { kind: 'bake', go: { stage: 'mix' } }, recipes });
  assert.deepEqual([going.place, going.recipes], ['street', recipes]);
});

test('the spotting book survives a refresh, and one made as the fox cub follows you home is where you were (D153)', () => {
  assert.deepEqual(roundTrip({ ...midRun('street'), sightings: ['whale', 'cat'] }).sightings, ['whale', 'cat']);
  assert.deepEqual(roundTrip({ ...midRun('street'), sightings: undefined }).sightings, [], 'an older save has none');
  assert.equal(roundTrip({ ...midRun('street'), state: 'foxwon', foxWon: { at: 3, back: 'italy' }, sightings: ['cat'] }).place, 'italy');
});

test('a refresh keeps the clothes you own and wear, and trying things on is saved where you stand', () => {
  const clothes = { owned: ['scarf', 'wellies'], worn: { hat: 'scarf', top: null, shoes: null } };
  assert.deepEqual(roundTrip({ ...midRun('street'), clothes }).clothes, clothes);
  assert.deepEqual(roundTrip({ ...midRun('street'), clothes: undefined }).clothes.owned, [], 'an older save has none');
  const trying = roundTrip({ ...midRun('shop'), state: 'clothes', fitting: { back: 'shop', trial: { hat: 'sun-hat' } }, clothes });
  assert.deepEqual([trying.place, trying.clothes], ['shop', clothes]);
  assert.equal(roundTrip({ ...midRun('street'), state: 'clothes', fitting: { back: 'home' }, clothes }).place, 'park', 'outside your caravan');
});
