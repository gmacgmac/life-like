import test from 'node:test';
import assert from 'node:assert/strict';
import { getShop } from '../data/shops.js';
import { catalogueFor, productName } from '../src/engine/catalogue.js';
import {
  MAX_ITEMS, emptyHands, aislesOf, pickable, startWriting, toggleItem, listForShop,
} from '../src/engine/lists.js';

const waitrose = catalogueFor(getShop('waitrose'));
const superdrug = catalogueFor(getShop('superdrug-easy'));

test('the desk shows each thing once, by aisle, narrowed by every word typed', () => {
  const all = pickable(waitrose);
  assert.equal(new Set(all.map((p) => p.id)).size, all.length);
  const aisles = aislesOf(waitrose);
  assert.equal(aisles[0], 'all');
  assert.equal(new Set(aisles).size, aisles.length);
  const hair = pickable(superdrug, 'hair');
  assert.ok(hair.length > 0 && hair.every((p) => p.aisle === 'hair'));
  const narrowed = pickable(superdrug, 'hair', 'black band');
  assert.ok(narrowed.length > 0, 'black hair bands are found');
  for (const p of narrowed) {
    const name = productName(p).toLowerCase();
    assert.ok(name.includes('black') && name.includes('band'), name);
  }
  assert.deepEqual(pickable(superdrug, 'hair', 'zzz'), []);
});

test('a list holds up to eight things, each once, and ticking again takes it off', () => {
  let list = startWriting(null, 'waitrose');
  const ids = pickable(waitrose).map((p) => p.id);
  for (const id of ids.slice(0, MAX_ITEMS + 2)) list = toggleItem(list, id);
  assert.equal(list.ids.length, MAX_ITEMS);
  list = toggleItem(list, ids[0]);
  assert.equal(list.ids.length, MAX_ITEMS - 1);
  assert.ok(!list.ids.includes(ids[0]));
});

test('you carry two lists; writing for the same shop carries on, another shop starts afresh', () => {
  assert.deepEqual(emptyHands(), [null, null]);
  const list = { shopId: 'waitrose', ids: ['a'] };
  assert.equal(startWriting(list, 'waitrose'), list);
  assert.deepEqual(startWriting(list, 'bakery'), { shopId: 'bakery', ids: [] });
});

test('in a shop, a list keeps only what that shop sells and says how many it does not', () => {
  const shea = pickable(superdrug, 'all', 'shea')[0] ?? pickable(superdrug, 'pamper')[0];
  const bread = pickable(waitrose, 'bakery')[0];
  const own = { shopId: 'waitrose', ids: [bread.id, shea.id, 'nothing|at|all|1'] };
  const out = listForShop(own, catalogueFor(getShop('bakery')));
  assert.deepEqual(out.list.map((p) => p.id), [bread.id]);
  assert.equal(out.notSold, 2);
});
