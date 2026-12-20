import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUS_FARE, BUS, busAt, canPayFare, busTimes, nextBuses, arrivesAt, GAP, DELAY, OFF_THE_BUS, trainTimes, RIDES, TRAIN_FARE, buyIceCream, ICE_CREAM, WALKS, walkClock, walkDone, timetable, buyFood, ITALY_FOOD, flightFare, FRANCE_FOOD, restOnBench, REST, SPAIN_FOOD, SWIM, swimInSea, doneToday, markDone, hotelCheck, HOTEL_PRICE, ABROAD,
  PARIS_PRICES, pay, LAVENDER, pickLavender, sellLavender, BOAT, boatStep, HOT_CHOCOLATE_ENERGY } from '../src/engine/travel.js';
import { WAKE, MIDNIGHT } from '../src/engine/daytime.js';
import { poseAngles } from '../src/art/character.js';
import { buildStreet, placeRequesters, placeLetterPeople, frontAt } from '../src/engine/street.js';
import { topUpRequests, REQUEST_SPOTS, MAX_REQUESTS } from '../src/engine/requests.js';
import { getShop } from '../data/shops.js';
import { catalogueFor } from '../src/engine/catalogue.js';
import { generateList, rng } from '../src/engine/list.js';
import { buildWorld } from '../src/engine/world.js';

const world = (() => {
  const shop = getShop('superdrug-easy');
  const random = rng(3);
  const list = generateList(shop, catalogueFor(shop), 20, random);
  return buildWorld(shop, catalogueFor(shop), list, random);
})();
const products = catalogueFor(getShop('superdrug-easy'));
const makeId = (() => { let n = 0; return () => `r${++n}`; })();

test('the bus is £1, comes to the stop, rides, and gets there', () => {
  assert.equal(BUS_FARE, 1);
  assert.equal(canPayFare(1), true);
  assert.equal(canPayFare(0.99), false);
  assert.equal(busAt(0).phase, 'coming');
  assert.equal(busAt(BUS.arrives / 2).come, 0.5);
  assert.equal(busAt(BUS.arrives).phase, 'riding');
  assert.equal(busAt(BUS.there).phase, 'there');
});

test('your street has a bus stop to the High Street, and the High Street one goes home', () => {
  const home = buildStreet(world, rng(4));
  assert.equal(home.fronts.find((f) => f.kind === 'bus').to, 'high');
  const high = buildStreet(world, rng(4), 'superdrug-easy', 'high');
  const stop = high.fronts.find((f) => f.kind === 'bus');
  assert.equal(stop.to, 'home');
  assert.equal(high.doorX, stop.doorX, 'you get off at the bus stop');
});

test("the High Street has Sainsbury's opening soon and no park gate", () => {
  const high = buildStreet(world, rng(4), 'superdrug-easy', 'high');
  assert.equal(high.fronts.find((f) => f.name === "Sainsbury's").kind, 'soon');
  assert.equal(high.fronts.some((f) => f.kind === 'park'), false);
  const homeNames = new Set(buildStreet(world, rng(4)).fronts.map((f) => f.name));
  assert.equal(high.fronts.some((f) => homeNames.has(f.name)), false, 'a tag on one street never shows on the other');
});

test('each street has its own people asking, and only its own stand on it', () => {
  let requests = topUpRequests([], products, rng(5), makeId);
  requests = topUpRequests(requests, products, rng(6), makeId, 'high');
  assert.equal(requests.length, 2 * MAX_REQUESTS);
  assert.equal(requests.filter((r) => r.street === 'high').length, MAX_REQUESTS);
  assert.equal(topUpRequests(requests, products, rng(7), makeId, 'high').length, requests.length, 'never more than two a street');
  const byId = (id) => products.find((p) => p.id === id);
  const high = buildStreet(world, rng(4), 'superdrug-easy', 'high');
  placeRequesters(high, requests, byId);
  const asking = high.people.filter((p) => p.request);
  assert.equal(asking.length, MAX_REQUESTS);
  assert.ok(asking.every((p) => p.request.street === 'high'));
  for (const p of asking) assert.ok(REQUEST_SPOTS.some((x) => Math.abs(x - p.x) < 200));
});

test('letters to post are only brought to you on your own street', () => {
  const letters = [{ id: 'l1', x: 1060, address: '1 Oak Road', pay: 2, look: 1, carried: false }];
  const high = buildStreet(world, rng(4), 'superdrug-easy', 'high');
  placeLetterPeople(high, letters);
  assert.equal(high.people.some((p) => p.letter), false);
  const home = buildStreet(world, rng(4));
  placeLetterPeople(home, letters);
  assert.equal(home.people.some((p) => p.letter), true);
});

test('buses come at different times, sometimes two together, some stuck in traffic, all before midnight', () => {
  for (let day = 1; day <= 30; day++) {
    for (const stop of ['home', 'high']) {
      const times = busTimes(day, stop);
      assert.ok(times.length > 40, 'buses all day');
      assert.ok(times[0].due >= WAKE);
      for (const b of times) assert.ok(arrivesAt(b) < MIDNIGHT);
      for (const b of times) assert.ok(b.delay === 0 || (b.delay >= DELAY.min && b.delay <= DELAY.max));
      const gaps = times.slice(1).map((b, i) => b.due - times[i].due);
      assert.ok(gaps.every((g) => g <= GAP.max));
    }
  }
  const all = Array.from({ length: 30 }, (_, d) => busTimes(d + 1, 'home'));
  const gaps = all.flatMap((t) => t.slice(1).map((b, i) => b.due - t[i].due));
  assert.ok(new Set(gaps).size >= 8, 'not one fixed gap');
  assert.ok(gaps.some((g) => g <= 2), 'two together now and then');
  const delayed = all.flat().filter((b) => b.delay > 0).length / all.flat().length;
  assert.ok(delayed > 0.2 && delayed < 0.45, `about a third late, got ${delayed}`);
  assert.deepEqual(busTimes(3, 'home'), busTimes(3, 'home'), 'the same all day');
  assert.notDeepEqual(busTimes(3, 'home'), busTimes(3, 'high'), 'each stop has its own');
});

test('the next buses are the ones still to come, soonest first, so a late one can come after the next', () => {
  const times = [{ due: 600, delay: 0 }, { due: 610, delay: 10 }, { due: 615, delay: 0 }, { due: 630, delay: 0 }];
  assert.deepEqual(nextBuses(times, 605).map(arrivesAt), [615, 620, 630]);
  assert.deepEqual(nextBuses(times, 600, 1).map(arrivesAt), [600]);
  assert.deepEqual(nextBuses(times, 700), []);
});

test('the stop and the station are clear of every other door, so stepping off never lands on one', () => {
  for (let seed = 1; seed <= 40; seed++) {
    for (const id of ['home', 'high']) {
      const street = buildStreet(world, rng(seed), 'superdrug-easy', id);
      for (const stop of street.fronts.filter((f) => f.kind === 'bus' || f.kind === 'train')) {
        assert.equal(frontAt(street, stop.doorX + OFF_THE_BUS), null, `${id} ${stop.kind} seed ${seed}`);
      }
    }
  }
});

test('trains to the seaside are £3, come less often than buses, and some are held up', () => {
  assert.equal(TRAIN_FARE, 3);
  for (let day = 1; day <= 30; day++) {
    for (const stop of ['high', 'sea']) {
      const times = trainTimes(day, stop);
      assert.ok(times.length >= 15 && times.length <= 50, `${times.length} trains`);
      const gaps = times.slice(1).map((b, i) => b.due - times[i].due);
      assert.ok(gaps.every((g) => g >= RIDES.train.gap.min && g <= RIDES.train.gap.max));
      for (const t of times) assert.ok(arrivesAt(t) < MIDNIGHT);
    }
  }
  const all = Array.from({ length: 30 }, (_, d) => trainTimes(d + 1, 'sea')).flat();
  assert.ok(all.some((t) => t.delay > 0) && all.some((t) => t.delay === 0));
  assert.notDeepEqual(trainTimes(3, 'high'), trainTimes(3, 'sea'));
});

test('an ice cream is £1.50 and fills a quarter of your tummy, never past full', () => {
  assert.deepEqual(buyIceCream({ purse: 5, hunger: 40 }), { purse: 3.5, hunger: 65 });
  assert.deepEqual(buyIceCream({ purse: ICE_CREAM, hunger: 90 }), { purse: 0, hunger: 100 });
  assert.equal(buyIceCream({ purse: 1.49, hunger: 40 }), null);
});

test('the High Street has a station with trains to the seaside, and your street has none', () => {
  const high = buildStreet(world, rng(2), 'superdrug-easy', 'high');
  const station = high.fronts.filter((f) => f.kind === 'train');
  assert.equal(station.length, 1);
  assert.equal(station[0].to, 'sea');
  assert.equal(buildStreet(world, rng(2)).fronts.some((f) => f.kind === 'train'), false);
});

test('walking home is free but takes ages: longer from the seaside, and never past midnight', () => {
  assert.ok(WALKS.sea.minutes >= 120 && WALKS.sea.seconds >= 45, 'hours on the clock from the seaside');
  assert.ok(WALKS.high.minutes < WALKS.sea.minutes && WALKS.high.seconds < WALKS.sea.seconds);
  const start = 14 * 60;
  assert.equal(walkClock(start, WALKS.sea, 0), start);
  assert.equal(walkClock(start, WALKS.sea, WALKS.sea.seconds / 2), start + WALKS.sea.minutes / 2);
  assert.equal(walkClock(start, WALKS.sea, WALKS.sea.seconds * 3), start + WALKS.sea.minutes);
  assert.equal(walkClock(23 * 60, WALKS.sea, WALKS.sea.seconds), MIDNIGHT);
  assert.equal(walkDone(WALKS.high, WALKS.high.seconds - 0.1), false);
  assert.equal(walkDone(WALKS.high, WALKS.high.seconds), true);
});

test('the High Street has a footpath home and your street does not', () => {
  const walk = (id) => buildStreet(world, rng(3), 'superdrug-easy', id).fronts.filter((f) => f.kind === 'walk');
  assert.equal(walk('high').length, 1);
  assert.equal(walk('high')[0].to, 'home');
  assert.equal(walk('home').length, 0);
});

test('flights to Italy come every one to two hours, some held up by bad weather, and differ from trains', () => {
  for (let day = 1; day <= 20; day++) {
    for (const stop of ['airport', 'italy']) {
      const flights = timetable(day, stop, 'plane');
      assert.ok(flights.length >= 6 && flights.length <= 18, `${flights.length} flights`);
      const gaps = flights.slice(1).map((f, i) => f.due - flights[i].due);
      assert.ok(gaps.every((g) => g >= RIDES.plane.gap.min && g <= RIDES.plane.gap.max));
      for (const f of flights) assert.ok(arrivesAt(f) < MIDNIGHT);
    }
  }
  assert.ok(Array.from({ length: 20 }, (_, d) => timetable(d + 1, 'airport', 'plane')).flat().some((f) => f.delay > 0));
  assert.equal(RIDES.plane.why, 'bad weather');
});

test('the High Street trains to the airport run on their own times; the seaside trains are unchanged', () => {
  assert.deepEqual(timetable(4, 'high', 'train'), trainTimes(4, 'high'));
  assert.deepEqual(timetable(4, 'high', 'train', 'sea'), trainTimes(4, 'high'));
  assert.notDeepEqual(timetable(4, 'high', 'train', 'airport'), trainTimes(4, 'high'));
});

test('the plane is a £30 return: paid going out, free coming home on the ticket', () => {
  assert.equal(flightFare('airport', false), 30);
  assert.equal(flightFare('airport', true), 30, 'a new trip is a new ticket');
  assert.equal(flightFare('italy', true), 0);
  assert.equal(flightFare('italy', false), 30);
});

test('in Italy a gelato fills a quarter and a slice of pizza half, if you can pay', () => {
  assert.deepEqual(buyFood({ purse: 10, hunger: 20 }, ITALY_FOOD.gelato), { purse: 8, hunger: 45 });
  assert.deepEqual(buyFood({ purse: 10, hunger: 20 }, ITALY_FOOD.pizza), { purse: 7, hunger: 70 });
  assert.deepEqual(buyFood({ purse: 3, hunger: 80 }, ITALY_FOOD.pizza), { purse: 0, hunger: 100 });
  assert.equal(buyFood({ purse: 2.99, hunger: 20 }, ITALY_FOOD.pizza), null);
});

test('flights to France run on their own times, apart from the flights to Italy', () => {
  for (let day = 1; day <= 10; day++) {
    assert.deepEqual(timetable(day, 'airport', 'plane', 'italy'), timetable(day, 'airport', 'plane'));
    assert.notDeepEqual(timetable(day, 'airport', 'plane', 'france'), timetable(day, 'airport', 'plane', 'italy'));
    const home = timetable(day, 'france', 'plane', 'airport');
    assert.ok(home.length >= 6);
    const gaps = home.slice(1).map((f, i) => f.due - home[i].due);
    assert.ok(gaps.every((g) => g >= RIDES.plane.gap.min && g <= RIDES.plane.gap.max));
  }
});

test('the return ticket flies you home free from France too', () => {
  assert.equal(flightFare('france', true), 0);
  assert.equal(flightFare('france', false), 30);
});

test('in France a croissant fills a quarter and a baguette half, if you can pay', () => {
  assert.deepEqual(buyFood({ purse: 10, hunger: 20 }, FRANCE_FOOD.croissant), { purse: 8, hunger: 45 });
  assert.deepEqual(buyFood({ purse: 10, hunger: 20 }, FRANCE_FOOD.baguette), { purse: 7, hunger: 70 });
  assert.equal(buyFood({ purse: 1.5, hunger: 20 }, FRANCE_FOOD.croissant), null);
});

test('resting on the bench passes half an hour: less sleepy, a little hungrier, never past midnight', () => {
  const r = restOnBench({ time: 600, energy: 50, hunger: 80 });
  assert.equal(r.time, 600 + REST.minutes);
  assert.equal(r.energy, 50 + REST.energy);
  assert.ok(r.hunger < 80 && r.hunger > 70);
  assert.equal(restOnBench({ time: 600, energy: 95, hunger: 80 }).energy, 100);
  const late = restOnBench({ time: MIDNIGHT - 15, energy: 10, hunger: 50 });
  assert.equal(late.time, MIDNIGHT);
  assert.equal(late.energy, 10 + REST.energy / 2);
  assert.deepEqual(restOnBench({ time: MIDNIGHT, energy: 10, hunger: 50 }), { time: MIDNIGHT, energy: 10, hunger: 50 });
});

test('flights to Spain run on their own times, and the ticket flies you home free from Spain', () => {
  for (let day = 1; day <= 10; day++) {
    const there = timetable(day, 'airport', 'plane', 'spain');
    assert.notDeepEqual(there, timetable(day, 'airport', 'plane', 'italy'));
    assert.notDeepEqual(there, timetable(day, 'airport', 'plane', 'france'));
    assert.ok(timetable(day, 'spain', 'plane', 'airport').length >= 6);
  }
  assert.ok(ABROAD.includes('spain'));
  assert.equal(flightFare('spain', true), 0);
  assert.equal(flightFare('spain', false), 30);
});

test('in Spain churros fill a quarter, paella three quarters, and an orange is free', () => {
  assert.deepEqual(buyFood({ purse: 10, hunger: 20 }, SPAIN_FOOD.churros), { purse: 8, hunger: 45 });
  assert.deepEqual(buyFood({ purse: 10, hunger: 20 }, SPAIN_FOOD.paella), { purse: 6, hunger: 95 });
  assert.deepEqual(buyFood({ purse: 0, hunger: 20 }, SPAIN_FOOD.orange), { purse: 0, hunger: 30 });
  assert.equal(buyFood({ purse: 3.99, hunger: 20 }, SPAIN_FOOD.paella), null);
});

test('a swim takes twenty minutes, wakes you up a bit and makes you hungry', () => {
  const r = swimInSea({ time: 600, energy: 50, hunger: 80 });
  assert.equal(r.time, 600 + SWIM.minutes);
  assert.equal(r.energy, 50 + SWIM.energy);
  assert.ok(r.hunger < 80 - SWIM.hunger);
  assert.equal(swimInSea({ time: 600, energy: 50, hunger: 5 }).hunger, 0);
});

test('each orange tree and sandcastle spot is used once a day, and fresh the next day', () => {
  const one = markDone(null, 3, 'tree1');
  assert.deepEqual(doneToday(one, 3), ['tree1']);
  assert.deepEqual(doneToday(markDone(one, 3, 'tree2'), 3), ['tree1', 'tree2']);
  assert.deepEqual(doneToday(one, 4), []);
  assert.deepEqual(doneToday(markDone(one, 4, 'tree1'), 4), ['tree1']);
});

test('the hotel is a pound a night, from bedtime or when worn out', () => {
  assert.equal(HOTEL_PRICE, 1);
  assert.equal(hotelCheck({ purse: 5, time: 14 * 60, energy: 80 }), 'early');
  assert.equal(hotelCheck({ purse: 5, time: 14 * 60, energy: 10 }), 'ok');
  assert.equal(hotelCheck({ purse: 5, time: 20 * 60, energy: 80 }), 'ok');
  assert.equal(hotelCheck({ purse: 0.5, time: 20 * 60, energy: 80 }), 'money');
});

test('dancing raises both arms up and out; walking leaves them down', () => {
  const walking = poseAngles({ phase: 1, walk: 1, breath: 0 });
  const dancing = poseAngles({ phase: 1, walk: 1, breath: 0, dance: 1 });
  assert.ok(Math.abs(walking.armFront) < 0.5 && Math.abs(walking.armBack) < 0.5);
  assert.ok(Math.abs(dancing.armFront) > 1.5 && Math.abs(dancing.armBack) > 1.5);
  assert.ok(dancing.bob < walking.bob, 'a bigger bounce');
});

test('lavender: pick up to a handful, sell a bunch for a pound', () => {
  assert.equal(pickLavender(0), 1);
  assert.equal(pickLavender(LAVENDER.carry), LAVENDER.carry, 'your hands are full');
  assert.deepEqual(sellLavender({ purse: 2.5, bunches: 3 }), { purse: 3.5, bunches: 2 });
  assert.equal(sellLavender({ purse: 2.5, bunches: 0 }), null);
});

test('the boat home costs £7, drifts across in about forty seconds, and paddling makes it about twelve', () => {
  assert.equal(BOAT.fare, 7);
  const cross = (paddle) => {
    let b = { progress: 0, push: 0 }, t = 0, dt = 0.05;
    for (let i = 0; b.progress < 1; i++) { b = boatStep(b, dt, paddle && i % 4 === 0); t += dt; }
    return t;
  };
  const drift = cross(false), paddled = cross(true);
  assert.ok(Math.abs(drift - BOAT.drift) < 0.5, `${drift}s drifting`);
  assert.ok(paddled < 15 && paddled >= BOAT.paddled - 0.5, `${paddled}s paddling`);
});

test('in Paris you pay for the merry-go-round and the tower lift, if you can', () => {
  assert.equal(pay(5, PARIS_PRICES.carousel), 4);
  assert.equal(pay(5, PARIS_PRICES.tower), 3);
  assert.equal(pay(1.5, PARIS_PRICES.tower), null);
  assert.deepEqual(buyFood({ purse: 5, hunger: 20 }, FRANCE_FOOD.hotChocolate), { purse: 3, hunger: 45 });
  assert.deepEqual(buyFood({ purse: 5, hunger: 20 }, FRANCE_FOOD.painAuChocolat), { purse: 3, hunger: 45 });
  assert.ok(HOT_CHOCOLATE_ENERGY > 0);
});
