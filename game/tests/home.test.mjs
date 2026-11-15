import test from 'node:test';
import assert from 'node:assert/strict';
import { getShop } from '../data/shops.js';
import { RECIPES } from '../data/recipes.js';
import { catalogueFor } from '../src/engine/catalogue.js';
import { rng, generateList } from '../src/engine/list.js';
import { buildWorld } from '../src/engine/world.js';
import {
  getHungrier, walkFactor, justGotHungry, moveItem, canCook, cook, newDay, canTakeTaxi,
  spotAt, FULL, HUNGRY_BELOW, TAXI_FARE, OVERNIGHT_HUNGER,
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

test('every recipe can be cooked from food Waitrose sells', () => {
  for (const r of RECIPES) assert.ok(r.needs.every((f) => one(f)), r.id);
});

test('cooking uses one of each ingredient, cupboard first, and fills you up', () => {
  const spaghetti = RECIPES.find((r) => r.id === 'spaghetti');
  const stock = [one('pasta'), one('cheese')];
  const store = [one('pastasauce'), one('pasta')];
  const out = cook(spaghetti, { stock, store });
  assert.equal(out.hunger, FULL);
  assert.deepEqual(out.store, []);
  assert.deepEqual(out.stock.map((p) => p.familyId), ['pasta', 'cheese']);
  assert.equal(cook(spaghetti, { stock: [one('pasta')], store: [] }), null);
  assert.equal(canCook(spaghetti, [one('pasta')], [one('pastasauce')]), true);
});

test('moving a thing to the cupboard takes it out of your hands, and back again', () => {
  const a = one('bread'); const b = one('milk');
  const put = moveItem([a, b], [], 0);
  assert.deepEqual(put.from, [b]);
  assert.deepEqual(put.to, [a]);
  assert.deepEqual(moveItem([a], [], 5), { from: [a], to: [] });
});

test('a new day: the day goes up, you wake a little hungrier, and only carried letters stay', () => {
  const out = newDay({ day: 1, hunger: 50, letters: [{ id: 'x', carried: true }, { id: 'y', carried: false }] });
  assert.equal(out.day, 2);
  assert.equal(out.hunger, 50 - OVERNIGHT_HUNGER);
  assert.deepEqual(out.letters.map((l) => l.id), ['x']);
  assert.deepEqual(out.requests, []);
  assert.equal(newDay({ day: 3, hunger: 5, letters: [] }).hunger, 0);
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
