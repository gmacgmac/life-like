import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../data/characters.js';
import { rng } from '../src/engine/list.js';
import { buildStreet } from '../src/engine/street.js';
import {
  HABITS, doHabit, swappedPrice, canPutOnTab, canGrabAll, fakeFor, canSellVitamins, canTagFront, tagFront,
  REPUTATION_FOR_HABIT, REPUTATION_FOR_CAUGHT, TAB_LIMIT,
} from '../src/engine/habits.js';

test('every character has one bad habit of their own, and no two share one', () => {
  const habits = CHARACTERS.map((c) => c.habit);
  assert.ok(habits.every(Boolean), 'someone has no habit');
  assert.equal(new Set(habits).size, CHARACTERS.length);
  for (const c of CHARACTERS) assert.ok(HABITS[c.habit], c.name);
});

test('a habit always costs reputation, and being caught at a risky one costs more', () => {
  const safe = doHabit('fakes', -40, () => 0);
  assert.deepEqual(safe, { caught: false, reputation: -40 - REPUTATION_FOR_HABIT });
  const caught = doHabit('swapLabels', -40, () => 0);
  assert.deepEqual(caught, { caught: true, reputation: -40 - REPUTATION_FOR_HABIT - REPUTATION_FOR_CAUGHT });
  assert.equal(doHabit('tillFloat', -40, () => 0.9).caught, false);
  assert.equal(doHabit('tillFloat', -98, () => 0).reputation, -100);
  const random = rng(4);
  const times = Array.from({ length: 300 }, () => doHabit('swapLabels', 0, random).caught).filter(Boolean).length;
  assert.ok(times > 60 && times < 140, `caught ${times} of 300`);
});

test('a swapped label costs a fifth, to the nearest 5p, and never nothing', () => {
  assert.equal(swappedPrice(5), 1);
  assert.equal(swappedPrice(2.99), 0.6);
  assert.equal(swappedPrice(0.1), 0.05);
});

test('the tab is only at the corner shop, and only up to the limit', () => {
  assert.equal(canPutOnTab('corner-shop', TAB_LIMIT), true);
  assert.equal(canPutOnTab('corner-shop', TAB_LIMIT + 0.01), false);
  assert.equal(canPutOnTab('waitrose', 2), false);
  assert.equal(canPutOnTab('corner-shop', 0), false);
});

test('grabbing them all needs an offer with more than one left', () => {
  assert.equal(canGrabAll({ count: 3 }, true), true);
  assert.equal(canGrabAll({ count: 1 }, true), false);
  assert.equal(canGrabAll({ count: 3 }, false), false);
  assert.equal(canGrabAll(null, true), false);
});

test('fakes and vitamins: never to someone with a request or a letter, and only once each', () => {
  const lipBalm = { id: 'x', price: 2.5 };
  assert.equal(fakeFor({}, lipBalm), 2.5);
  assert.equal(fakeFor({}, null), 0);
  assert.equal(fakeFor({ request: {} }, lipBalm), 0);
  assert.equal(fakeFor({ fooled: true }, lipBalm), 0);
  assert.equal(canSellVitamins({}), true);
  assert.equal(canSellVitamins({ letter: {} }), false);
  assert.equal(canSellVitamins({ fooled: true }), false);
});

test('a shop front takes one tag, only at its door, and not the park gate', () => {
  const street = buildStreet({ shoppers: [], slots: [] }, rng(2));
  const shop = street.fronts.find((f) => f.kind === 'shop');
  const park = street.fronts.find((f) => f.kind === 'park');
  assert.equal(canTagFront(street, [], shop.doorX), true);
  assert.equal(canTagFront(street, [], park.doorX), false);
  assert.equal(canTagFront(street, [], shop.x + shop.width + 50), false, "the wall after it is not a front");
  const tags = tagFront(street, [], shop.doorX, 'Kit', '#E0457B');
  assert.deepEqual(tags, [{ front: shop.name, word: 'Kit', colour: '#E0457B' }]);
  assert.equal(canTagFront(street, tags, shop.doorX), false);
});
