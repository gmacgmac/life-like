import test from 'node:test';
import assert from 'node:assert/strict';
import { shoppingBags, BAG_HOLDS } from '../src/engine/street.js';
import { getShop } from '../data/shops.js';
import { catalogueFor } from '../src/engine/catalogue.js';
import { rng, generateList } from '../src/engine/list.js';
import { buildWorld } from '../src/engine/world.js';
import { LETTER_SPOTS } from '../src/engine/post.js';
import { REQUEST_SPOTS } from '../src/engine/requests.js';
import { buildStreet, frontAt, placeRequesters, placeLetterPeople, nearestPerson } from '../src/engine/street.js';

const world = (() => {
  const shop = getShop('superdrug-easy');
  const random = rng(2);
  const list = generateList(shop, catalogueFor(shop), 20, random);
  return buildWorld(shop, catalogueFor(shop), list, random);
})();

test('the street has a door into each shop, the second-hand shop, the office, the post office, the bus stop, the mobile home and the park', () => {
  const street = buildStreet(world, rng(4));
  const kinds = street.fronts.filter((f) => f.kind).map((f) => f.shopId ?? f.kind);
  assert.deepEqual(kinds.sort(), ['bakery', 'bus', 'corner-shop', 'mobile', 'office', 'park', 'post', 'secondhand', 'superdrug-easy', 'waitrose']);
  for (const f of street.fronts.filter((g) => g.kind)) {
    assert.equal(frontAt(street, f.doorX), f, `standing at the ${f.name} door does not find it`);
  }
});

test('you come out of the door of the shop you went into', () => {
  for (const id of ['superdrug-easy', 'corner-shop', 'waitrose', 'bakery']) {
    const street = buildStreet(world, rng(4), id);
    const front = street.fronts.find((f) => f.shopId === id);
    assert.equal(street.doorX, front.doorX);
  }
});

test('requesters stand where their request says, and are not duplicated on a rebuild', () => {
  const street = buildStreet(world, rng(4));
  const product = catalogueFor(getShop('superdrug-easy'))[0];
  const requests = [{ id: 'a', productId: product.id, reward: 3, look: 1, x: 760 }];
  placeRequesters(street, requests, () => product);
  placeRequesters(street, requests, () => product);
  const askers = street.people.filter((p) => p.request);
  assert.equal(askers.length, 1);
  assert.equal(askers[0].x, 760);
});

test('someone with a request is the one you talk to when they are in reach', () => {
  const street = buildStreet(world, rng(4));
  const product = catalogueFor(getShop('superdrug-easy'))[0];
  street.people = [{ x: 500, patience: 3, missing: [], wants: [] }];
  placeRequesters(street, [{ id: 'a', productId: product.id, reward: 3, look: 1, x: 560 }], () => product);
  assert.ok(nearestPerson(street, 505).request, 'a passer-by closer to you should not win');
  assert.equal(nearestPerson(street, 380)?.request, undefined, 'out of reach, they do not win');
});

test('people with letters stand at their spots, are not doubled on a rebuild, and are talked to first', () => {
  const street = buildStreet(world, rng(4));
  const letters = [
    { id: 'a', x: 1060, look: 1, carried: false },
    { id: 'b', x: 1960, look: 2, carried: true },
  ];
  placeLetterPeople(street, letters);
  placeLetterPeople(street, letters);
  const withLetters = street.people.filter((p) => p.letter);
  assert.deepEqual(withLetters.map((p) => p.letter.id), ['a']);
  street.people.push({ x: 1062, patience: 3 });
  assert.equal(nearestPerson(street, 1061).letter?.id, 'a');
});

test('nobody waiting with a letter or a request ever stands in a doorway', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const street = buildStreet(world, rng(seed));
    placeLetterPeople(street, LETTER_SPOTS.map((x, i) => ({ id: `l${i}`, x, look: i, carried: false })));
    const product = catalogueFor(getShop('superdrug-easy'))[0];
    placeRequesters(street, REQUEST_SPOTS.map((x, i) => ({ id: `r${i}`, x, look: i, productId: product.id, reward: 2 })), () => product);
    for (const p of street.people.filter((q) => q.letter || q.request)) {
      assert.equal(frontAt(street, p.x), null, `seed ${seed}: someone waits in a doorway at ${p.x}`);
    }
  }
});

test('outside you carry one bag until it is full, then a bag in each hand, shared out', () => {
  assert.deepEqual(shoppingBags(0), []);
  assert.equal(shoppingBags(1).length, 1);
  assert.equal(shoppingBags(BAG_HOLDS).length, 1);
  assert.equal(shoppingBags(BAG_HOLDS)[0].full, 1);
  assert.ok(shoppingBags(2)[0].full < shoppingBags(4)[0].full, 'fuller as you carry more');
  for (const n of [BAG_HOLDS + 1, 9, 30]) {
    const bags = shoppingBags(n);
    assert.equal(bags.length, 2);
    assert.equal(bags[0].items + bags[1].items, n, 'nothing lost');
    assert.ok(bags[0].items - bags[1].items <= 1, 'shared evenly');
    assert.ok(bags.every((b) => b.full > 0 && b.full <= 1));
  }
});
