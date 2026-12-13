import test from 'node:test';
import assert from 'node:assert/strict';
import { getShop } from '../data/shops.js';
import { catalogueFor } from '../src/engine/catalogue.js';
import { rng, generateList } from '../src/engine/list.js';
import { buildWorld } from '../src/engine/world.js';
import { buildStreet } from '../src/engine/street.js';
import { wallGaps } from '../src/art/street.js';
import {
  wallAt, canSpray, spray, steal, loseReputation, REPUTATION_FOR_STEALING,
} from '../src/engine/reputation.js';

const shop = getShop('superdrug-easy');
const catalogue = catalogueFor(shop);
const world = (() => {
  const random = rng(2);
  return buildWorld(shop, catalogue, generateList(shop, catalogue, 20, random), random);
})();
const street = buildStreet(world, rng(4));
const middleOf = (w) => (w.left + w.right) / 2;

test('reputation never falls below -100', () => {
  assert.equal(loseReputation(-40, 5), -45);
  assert.equal(loseReputation(-98, 15), -100);
});

test('you can only spray a wall between shops, never a shopfront or its door', () => {
  const walls = wallGaps(street);
  assert.ok(walls.length > 0);
  for (const w of walls) assert.equal(wallAt(street, middleOf(w)).after, w.after);
  for (const f of street.fronts) assert.equal(wallAt(street, f.doorX), null, f.name);
});

test('one tag per wall, and a tag stays on its wall when the street is rebuilt', () => {
  const wall = wallGaps(street)[2];
  const tags = spray(street, [], middleOf(wall), 'Rae', rng(1));
  assert.equal(tags.length, 1);
  assert.equal(tags[0].word, 'Rae');
  assert.equal(canSpray(street, tags, middleOf(wall)), false);
  assert.equal(canSpray(street, tags, middleOf(wallGaps(street)[3])), true);
  // A rebuilt street spaces the shops differently; the tag is found by its wall, not its x.
  const again = wallGaps(buildStreet(world, rng(99))).find((w) => w.after === tags[0].after);
  assert.ok(again);
  assert.ok(tags[0].at > 0 && tags[0].at < 1);
});

test('stealing: caught means it all goes back, not caught means it is all yours for free', () => {
  const bag = [{ ...catalogue[0], paid: 2 }, { ...catalogue[1], paid: 3 }];
  const stock = [{ ...catalogue[2], paid: 1 }];
  let caught = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const out = steal({ stock, reputation: -40, bag }, rng(seed));
    assert.equal(out.reputation, -40 - REPUTATION_FOR_STEALING);
    if (out.caught) {
      caught += 1;
      assert.deepEqual(out.stock, stock);
    } else {
      assert.equal(out.stock.length, 3);
      assert.deepEqual(out.stock.slice(1).map((p) => p.paid), [0, 0]);
    }
  }
  // About one in three are caught.
  assert.ok(caught > 70 && caught < 130, `caught ${caught} of 300`);
});
