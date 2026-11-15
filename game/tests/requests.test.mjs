import test from 'node:test';
import assert from 'node:assert/strict';
import { getShop } from '../data/shops.js';
import { catalogueFor, shelfPrice } from '../src/engine/catalogue.js';
import { rng } from '../src/engine/list.js';
import {
  requestReward, topUpRequests, deliverableIndex, deliver,
  MAX_REQUESTS, REPUTATION_FOR_REQUEST,
} from '../src/engine/requests.js';

const products = catalogueFor(getShop('superdrug-easy'));
let n = 0;
const makeId = () => `r${++n}`;

test('a request always pays more than the thing costs in the shop', () => {
  for (const p of products) {
    assert.ok(requestReward(p) > shelfPrice(p, getShop('superdrug-easy')), `${p.id} pays too little`);
    assert.ok(requestReward(p) >= 2);
  }
});

test('there are never more requests than the limit, and never two for the same thing', () => {
  let requests = [];
  for (let seed = 1; seed <= 10; seed++) {
    requests = topUpRequests(requests, products, rng(seed), makeId);
    assert.ok(requests.length <= MAX_REQUESTS);
    const ids = requests.map((r) => r.productId);
    assert.equal(new Set(ids).size, ids.length);
  }
  assert.equal(requests.length, MAX_REQUESTS);
});

test('two requesters never stand in the same spot', () => {
  const requests = topUpRequests([], products, rng(3), makeId);
  assert.equal(new Set(requests.map((r) => r.x)).size, requests.length);
});

test('only the exact thing counts: a different flavour is not delivered', () => {
  const [request] = topUpRequests([], products, rng(5), makeId);
  const wanted = products.find((p) => p.id === request.productId);
  const lookalike = products.find((p) => p.familyId === wanted.familyId && p.id !== wanted.id)
    ?? products.find((p) => p.id !== wanted.id);
  assert.equal(deliverableIndex(request, [lookalike]), -1);
  assert.equal(deliverableIndex(request, [lookalike, wanted]), 1);
});

test('delivering pays the reward, takes the item, raises reputation and ends the request', () => {
  const [request] = topUpRequests([], products, rng(7), makeId);
  const wanted = { ...products.find((p) => p.id === request.productId), paid: 1 };
  const other = { ...products[0], paid: 1 };
  const out = deliver({ purse: 3, stock: [other, wanted], reputation: -40, requests: [request] }, request.id);
  assert.equal(out.purse, Math.round((3 + request.reward) * 100) / 100);
  assert.deepEqual(out.stock.map((p) => p.id), [other.id]);
  assert.equal(out.reputation, -40 + REPUTATION_FOR_REQUEST);
  assert.equal(out.requests.length, 0);
});

test('you cannot deliver what you have not got', () => {
  const [request] = topUpRequests([], products, rng(9), makeId);
  assert.equal(deliver({ purse: 3, stock: [], reputation: 0, requests: [request] }, request.id), null);
});
