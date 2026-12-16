import test from 'node:test';
import assert from 'node:assert/strict';
import { getShop } from '../data/shops.js';
import { RECIPES, SNACKS } from '../data/recipes.js';
import { FAMILIES } from '../data/products.js';
import { catalogueFor, productName } from '../src/engine/catalogue.js';
import { rng, generateList } from '../src/engine/list.js';
import { buildWorld } from '../src/engine/world.js';
import {
  getHungrier, walkFactor, justGotHungry, moveItem, canCook, cook, eatSnack, kitchenChoices,
  newDay, canTakeTaxi, spotAt, bedtimeAt, BEDTIME, nightClock, FULL, HUNGRY_BELOW, TAXI_FARE, MEAL_FILL, SNACK_FILL, WAKE_HUNGER,
} from '../src/engine/home.js';

const food = catalogueFor(getShop('waitrose'));
const one = (familyId) => food.find((p) => p.familyId === familyId);

test('a full tummy empties in about ten minutes, and never goes below empty', () => {
  assert.ok(getHungrier(FULL, 9 * 60) > 0);
  assert.equal(getHungrier(FULL, 11 * 60), 0);
});

test('hungry walks slower, starving slower still; the warning comes once', () => {
  assert.equal(walkFactor(FULL), 1);
  assert.ok(walkFactor(HUNGRY_BELOW - 1) < 1);
  assert.ok(walkFactor(0) < walkFactor(HUNGRY_BELOW - 1));
  assert.equal(justGotHungry(HUNGRY_BELOW, HUNGRY_BELOW - 0.1), true);
  assert.equal(justGotHungry(HUNGRY_BELOW - 1, HUNGRY_BELOW - 2), false);
});

const sold = (familyId) => one(familyId) ?? catalogueFor(getShop('bakery')).find((p) => p.familyId === familyId);

test('ten breakfasts, ten lunches and ten dinners, each made from food the shops sell', () => {
  for (const meal of ['breakfast', 'lunch', 'dinner']) {
    assert.equal(RECIPES.filter((r) => r.meal === meal).length, 10, meal);
  }
  assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
  for (const r of RECIPES) assert.ok(r.needs.every((f) => sold(f)), r.id);
  for (const s of SNACKS) assert.ok(sold(s.familyId), s.familyId);
});

test('the fifteen new foods are in Waitrose at the agreed prices', async () => {
  const { shelfPrice } = await import('../src/engine/catalogue.js');
  const agreed = {
    cereal: 1.8, oats: 1.2, eggs: 1.8, yoghurt: 0.96, jam: 1.5, flour: 0.9, ham: 1.8, tuna: 1.2,
    potatoes: 1.5, peas: 1.2, fishfingers: 2.4, sausages: 2.4, pizza: 3.0, chicken: 4.2, rice: 1.2,
  };
  const waitrose = getShop('waitrose');
  for (const [id, price] of Object.entries(agreed)) {
    const prices = new Set(food.filter((p) => p.familyId === id).map((p) => shelfPrice(p, waitrose)));
    assert.deepEqual([...prices], [price], id);
  }
});

test('a meal uses one of each ingredient, cupboard first, and fills half your tummy', () => {
  const spaghetti = RECIPES.find((r) => r.id === 'spaghetti');
  const stock = [one('pasta'), one('cheese')];
  const store = [one('pastasauce'), one('pasta')];
  const out = cook(spaghetti, { stock, store, hunger: 20 });
  assert.equal(out.hunger, 20 + MEAL_FILL);
  assert.equal(cook(spaghetti, { stock, store, hunger: 80 }).hunger, FULL);
  assert.deepEqual(out.store, []);
  assert.deepEqual(out.stock.map((p) => p.familyId), ['pasta', 'cheese']);
  assert.equal(cook(spaghetti, { stock: [one('pasta')], store: [], hunger: 0 }), null);
  assert.equal(canCook(spaghetti, [one('pasta')], [one('pastasauce')]), true);
});

test('moving a thing to the cupboard takes it out of your hands, and back again', () => {
  const a = one('bread'); const b = one('milk');
  const put = moveItem([a, b], [], 0);
  assert.deepEqual(put.from, [b]);
  assert.deepEqual(put.to, [a]);
  assert.deepEqual(moveItem([a], [], 5), { from: [a], to: [] });
});

const bakery = catalogueFor(getShop('bakery'));
const baked = (id) => bakery.find((p) => p.id === id);

test('a snack you have fills a quarter, and a birthday cake gives six slices', () => {
  const jam = baked('doughnut|Jam||1');
  const snack = SNACKS.find((s) => s.familyId === 'doughnut');
  const out = eatSnack({ ...snack, productId: jam.id }, { stock: [jam], store: [], hunger: 10 });
  assert.equal(out.hunger, 10 + SNACK_FILL);
  assert.deepEqual(out.stock, []);
  assert.equal(eatSnack(snack, { stock: [], store: [], hunger: 10 }), null);

  const cake = SNACKS.find((s) => s.familyId === 'birthdaycake');
  let have = { stock: [bakery.find((p) => p.familyId === 'birthdaycake')], store: [], hunger: 0 };
  for (let slice = 1; slice <= 6; slice++) {
    assert.equal(have.stock.length, 1, `the cake is gone before slice ${slice}`);
    have = { ...eatSnack(cake, have), hunger: 0 };
  }
  assert.deepEqual(have.stock, []);
});

const kitchen = (search, have) => kitchenChoices(search, have, {
  recipes: RECIPES, snacks: SNACKS, nameOf: productName,
  nounOf: (id) => FAMILIES.find((f) => f.id === id)?.noun ?? id,
});

test('searching the kitchen finds a snack you have by name, and meals by name, meal or ingredient', () => {
  const have = { stock: [baked('doughnut|Jam||1'), one('bread')], store: [one('cheese')] };
  const jam = kitchen('jam doughnut', have);
  assert.equal(jam[0].name, 'Jam doughnut');
  assert.equal(jam[0].can, true);
  const sandwich = kitchen('cheese sandwich', have).find((c) => c.name === 'Cheese sandwich');
  assert.equal(sandwich.can, true);
  const cheesy = kitchen('cheese', have).map((c) => c.name);
  assert.ok(cheesy.includes('Macaroni cheese') && cheesy.includes('Ham and cheese roll'));
  assert.equal(kitchen('breakfast', have).filter((c) => c.kind === 'meal').length, 10);
  const all = kitchen('', have);
  assert.ok(all.findIndex((c) => !c.can) > all.findLastIndex((c) => c.can), 'what you can eat comes first');
});

test('a new day: the day goes up, you wake a quarter full, and only carried letters stay', () => {
  const out = newDay({ day: 1, hunger: 90, letters: [{ id: 'x', carried: true }, { id: 'y', carried: false }] });
  assert.equal(out.day, 2);
  assert.equal(out.hunger, WAKE_HUNGER);
  assert.deepEqual(out.letters.map((l) => l.id), ['x']);
  assert.deepEqual(out.requests, []);
  assert.equal(newDay({ day: 3, hunger: 5, letters: [] }).hunger, WAKE_HUNGER);
});

test('a taxi needs the fare; walking is always free', () => {
  assert.equal(canTakeTaxi(TAXI_FARE - 0.01), false);
  assert.equal(canTakeTaxi(TAXI_FARE), true);
});

test('each thing in the caravan is found by standing at it', () => {
  assert.equal(spotAt(170).id, 'bed');
  assert.equal(spotAt(650).id, 'cooker');
  assert.equal(spotAt(300), null);
});

test('waitrose is three times the size of superdrug, and sells food', () => {
  const build = (id) => {
    const shop = getShop(id);
    const random = rng(3);
    const list = generateList(shop, catalogueFor(shop), 20, random);
    return buildWorld(shop, catalogueFor(shop), list, random);
  };
  assert.equal(build('waitrose').bays.length, 3 * build('superdrug-easy').bays.length);
  assert.ok(build('waitrose').slots.some((s) => s.product.familyId === 'bread'));
  assert.ok(!catalogueFor(getShop('superdrug-easy')).some((p) => p.familyId === 'bread'));
});

test('a waitrose shopping list is a food list', () => {
  const shop = getShop('waitrose');
  for (let seed = 1; seed <= 20; seed++) {
    const list = generateList(shop, catalogueFor(shop), 20, rng(seed));
    assert.ok(list.length > 0);
    for (const p of list) assert.ok(shop.listFrom.includes(p.aisle), `${p.id} on a waitrose list`);
  }
});

test('going to bed: lie down under the covers, eyes close, dark, then light again by morning', () => {
  const start = bedtimeAt(0);
  assert.deepEqual([start.lying, start.cover, start.eyesClosed, start.dark, start.done], [false, 0, false, 0, false]);
  const tucked = bedtimeAt(BEDTIME.covered);
  assert.equal(tucked.lying, true);
  assert.equal(tucked.cover, 1);
  assert.equal(tucked.eyesClosed, false);
  const night = bedtimeAt((BEDTIME.dark + BEDTIME.night) / 2);
  assert.equal(night.eyesClosed, true);
  assert.equal(night.dark, 1);
  const dawn = bedtimeAt((BEDTIME.night + BEDTIME.morning) / 2);
  assert.ok(dawn.dark > 0 && dawn.dark < 1, 'lighter as morning comes');
  const end = bedtimeAt(BEDTIME.morning);
  assert.equal(end.dark, 0);
  assert.equal(end.done, true);
});

test('the night lasts about three minutes, and the wall clock goes round from bedtime to 8:00 am', () => {
  assert.ok(BEDTIME.morning >= 170 && BEDTIME.morning <= 190);
  const wake = 8 * 60, bed = 21 * 60 + 30;
  assert.equal(nightClock(0, bed, wake), bed);
  assert.equal(nightClock(BEDTIME.eyes, bed, wake), bed);
  assert.equal(nightClock(BEDTIME.morning, bed, wake), wake);
  const half = nightClock((BEDTIME.eyes + BEDTIME.morning) / 2, bed, wake);
  assert.ok(half < 6 * 60, `past midnight by halfway, got ${half}`);
  let last = bed, laps = 0;
  for (let t = BEDTIME.eyes; t <= BEDTIME.morning; t += 1) {
    const now = nightClock(t, bed, wake);
    if (now < last) laps += 1;
    last = now;
  }
  assert.equal(laps, 1, 'it only goes past midnight once');
});
