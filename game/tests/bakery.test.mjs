import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BAKES, INGREDIENTS, BOWLS, makeOrder, bakeOf, addBowl, heatAt, takeOut, OVEN_SECONDS, ZONE } from '../src/engine/bakery.js';
import { FAMILIES } from '../data/products.js';
import { getJob } from '../data/jobs.js';
import { SHIFTS, bellAfter, shiftPay } from '../src/engine/office.js';
import { rng } from '../src/engine/list.js';

test('every bake needs two real ingredients and looks like something the bakery sells', () => {
  for (const b of BAKES) {
    assert.equal(b.needs.length, 2, b.id);
    for (const i of b.needs) assert.ok(INGREDIENTS[i], `${b.id} needs ${i}`);
    assert.ok(FAMILIES.some((f) => f.id === b.familyId && f.aisle !== undefined), b.id);
  }
  const pairs = BAKES.map((b) => [...b.needs].sort().join('+'));
  assert.equal(new Set(pairs).size, BAKES.length, 'no two bakes need the same pair');
});

test('an order shows four different bowls, with both of its ingredients among them', () => {
  const random = rng(7);
  for (let n = 0; n < 200; n++) {
    const order = makeOrder(random);
    assert.equal(order.bowls.length, BOWLS);
    assert.equal(new Set(order.bowls).size, BOWLS);
    for (const i of bakeOf(order).needs) assert.ok(order.bowls.includes(i));
    assert.ok(order.zoneFrom + ZONE < 1, 'golden always comes before burnt');
  }
});

test('bowls: the right ones go in in any order, a wrong one is refused, a second press does nothing', () => {
  const order = { bakeId: 'jamdoughnut', bowls: ['jam', 'pastry', 'dough', 'seeds'], added: [], zoneFrom: 0.6 };
  assert.equal(addBowl(order, 1).result, 'wrong');
  const one = addBowl(order, 0);
  assert.equal(one.result, 'added');
  assert.equal(addBowl(one.order, 0).result, 'already');
  const two = addBowl(one.order, 2);
  assert.equal(two.result, 'ready');
  assert.deepEqual(two.order.added, ['jam', 'dough']);
});

test('the oven: too early is raw, in the zone is golden, too late or left in is burnt', () => {
  const order = { zoneFrom: 0.6 };
  assert.equal(heatAt(0), 0);
  assert.equal(heatAt(OVEN_SECONDS * 2), 1);
  assert.equal(takeOut(0.4, order), 'raw');
  assert.equal(takeOut(0.6 + ZONE / 2, order), 'golden');
  assert.equal(takeOut(0.6 + ZONE + 0.01, order), 'burnt');
  assert.equal(takeOut(heatAt(OVEN_SECONDS), order), 'burnt');
});

test('the bakery job is open, bakes, and a baking shift is ten orders with lunch after five', () => {
  const job = getJob('bakery');
  assert.equal(job.open, true);
  assert.equal(job.shopId, 'bakery');
  assert.equal(job.bakes, true);
  assert.equal(SHIFTS.bake.size, 10);
  assert.equal(bellAfter(5, SHIFTS.bake), 'lunch');
  assert.equal(bellAfter(10, SHIFTS.bake), 'home');
  assert.equal(shiftPay({ mistakes: 0, seconds: 10 * SHIFTS.bake.fast, customers: 10, pace: SHIFTS.bake }).pay, 30);
  assert.equal(shiftPay({ mistakes: 0, seconds: 10 * (SHIFTS.bake.slow + 1), customers: 10, pace: SHIFTS.bake }).pay, 10);
});
