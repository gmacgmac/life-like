import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../data/characters.js';
import { rng } from '../src/engine/list.js';
import { buildStreet } from '../src/engine/street.js';
import {
  HABITS, doHabit, swappedPrice, canPutOnTab, canGrabAll, fakeFor, canSellVitamins, canTagFront, tagFront,
  REPUTATION_FOR_HABIT, REPUTATION_FOR_CAUGHT, TAB_LIMIT, newTab, addToTab, payTab, payBackHere, differenceOwed, DEBTS,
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

test('Baz, Oz, Yemi, Nella and Marla each start owing £30 from their stories, and nobody else owes anything', () => {
  for (const c of CHARACTERS) assert.equal(c.owes ?? 0, ['baz', 'oz', 'yemi', 'nella', 'marla'].includes(c.id) ? 30 : 0, c.name);
  for (const c of CHARACTERS) if (c.owes) assert.ok(DEBTS[c.habit], `${c.name}'s debt has no words`);
  assert.deepEqual(newTab(30), { owed: 30, reputation: 30 });
});

test('putting it on the tab adds what it cost and the reputation it lost', () => {
  const tab = addToTab(newTab(30), 4.25);
  assert.deepEqual(tab, { owed: 34.25, reputation: 30 + REPUTATION_FOR_HABIT });
  assert.deepEqual(addToTab(null, 2), { owed: 2, reputation: REPUTATION_FOR_HABIT });
});

test('a new tab paid back wins back exactly what it cost, so it cannot farm reputation', () => {
  const tab = addToTab(null, 8);
  const out = payTab(tab, 50);
  assert.deepEqual(out, { paid: 8, gained: REPUTATION_FOR_HABIT, tab: null });
});

test('paying back what you can afford: the rest stays owed, reputation in proportion', () => {
  const half = payTab(newTab(30), 15);
  assert.deepEqual(half, { paid: 15, gained: 15, tab: { owed: 15, reputation: 15 } });
  const rest = payTab(half.tab, 100);
  assert.deepEqual(rest, { paid: 15, gained: 15, tab: null });
  assert.deepEqual(payTab(newTab(30), 0), { paid: 0, gained: 0, tab: newTab(30) });
});

test('Baz pays back only at the corner shop; Oz, Yemi, Nella and Marla at any shop', () => {
  assert.equal(payBackHere('tab', 'corner-shop'), true);
  assert.equal(payBackHere('tab', 'waitrose'), false);
  assert.equal(payBackHere('swapLabels', 'waitrose'), true);
  assert.equal(payBackHere('swapLabels', 'corner-shop'), true);
  assert.equal(payBackHere('tillFloat', 'waitrose'), true);
  assert.equal(payBackHere('skipFares', 'superdrug-easy'), true);
  assert.equal(payBackHere('sugarPills', 'waitrose'), true);
});

test('Oz owes the difference on swapped-label things he paid for, and nothing on the rest', () => {
  const scanned = [
    { product: { id: 'a', full: 7 }, price: 1.4 },
    { product: { id: 'b' }, price: 3 },
    { product: { id: 'c', full: 2.99 }, price: 0.6 },
  ];
  assert.equal(differenceOwed(scanned), 7.99);
  assert.equal(differenceOwed([]), 0);
});

test('a swapped label costs 10 reputation, and paying back what it saved wins it back', () => {
  let tab = addToTab(null, 0);                  // the swap
  tab = addToTab(tab, 5.6, 0);                  // the difference, at the till
  assert.deepEqual(tab, { owed: 5.6, reputation: REPUTATION_FOR_HABIT });
  assert.deepEqual(payTab(tab, 20), { paid: 5.6, gained: REPUTATION_FOR_HABIT, tab: null });
});
