import test from 'node:test';
import assert from 'node:assert/strict';
import { FAMILIES } from '../data/products.js';
import { getShop } from '../data/shops.js';
import {
  expandFamily, priceOf, productName, shelfPrice, catalogueFor, siblingsOf, MULTIPACK_DISCOUNT,
} from '../src/engine/catalogue.js';

const bathbomb = FAMILIES.find((f) => f.id === 'bathbomb');

test('a family expands to every variant x size x pack combination', () => {
  const skus = expandFamily(bathbomb);
  assert.equal(skus.length, bathbomb.variants.length * bathbomb.sizes.length * bathbomb.packs.length);
});

test('every product in the catalogue has a unique identity', () => {
  const ids = catalogueFor(getShop()).map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('a multipack is discounted by the multipack rate, not priced linearly', () => {
  const single = priceOf(10, 1, 1);
  const triple = priceOf(10, 1, 3);
  assert.equal(triple, Math.round(10 * 3 * MULTIPACK_DISCOUNT * 100) / 100);
  assert.ok(triple < single * 3, 'a 3-pack should cost less than three singles');
});

test('a product name states the variant, then the size, then the pack', () => {
  // Tested on a product built here rather than one from the data, so the naming rule is
  // pinned even though the shop no longer stocks multipacks.
  const made = { variant: 'Vanilla', noun: 'bath bomb', size: '100g', pack: 3 };
  assert.equal(productName(made), 'Vanilla bath bomb, 100g, 3-pack');
  assert.equal(productName({ ...made, pack: 1 }), 'Vanilla bath bomb, 100g');
});

test('the shop stocks one of each product: no size choice and no multipacks', () => {
  // A size or pack decision on top of the name confused the designer, so the exactness
  // that matters is the name alone.
  const catalogue = catalogueFor(getShop());
  assert.ok(catalogue.every((p) => p.pack === 1), 'a multipack is on the shelves');
  for (const family of FAMILIES) {
    assert.equal(family.sizes.length, 1, `${family.id} offers more than one size`);
    assert.equal(family.packs.length, 1, `${family.id} offers more than one pack`);
  }
});

test('a product with no variant and no size is named by its noun alone', () => {
  const footspa = expandFamily(FAMILIES.find((f) => f.id === 'footspa'))[0];
  assert.equal(productName(footspa), 'Foot spa');
});

test('a shop multiplier changes the shelf price', () => {
  const p = expandFamily(bathbomb)[0];
  const posh = { priceMultiplier: 1.5 };
  assert.equal(shelfPrice(p, posh), Math.round(p.price * 1.5 * 100) / 100);
});

test('siblings are the same family but never the same product', () => {
  const catalogue = catalogueFor(getShop());
  const target = catalogue.find((p) => p.familyId === 'bathbomb');
  const sibs = siblingsOf(target, catalogue);
  assert.ok(sibs.length > 0, 'bath bombs should have lookalikes or the shelf is trivial');
  assert.ok(sibs.every((s) => s.familyId === target.familyId && s.id !== target.id));
});

test('the bakery sells the agreed things at the agreed prices, each in flavours', () => {
  const bakery = getShop('bakery');
  assert.equal(bakery.id, 'bakery');
  const stock = catalogueFor(bakery);
  const price = (familyId) => [...new Set(stock.filter((p) => p.familyId === familyId).map((p) => shelfPrice(p, bakery)))];
  const agreed = {
    bread: 1.2, rolls: 1.0, croissant: 0.8, doughnut: 0.9,
    sausageroll: 1.1, cupcake: 1.5, pie: 2.5, birthdaycake: 12.0,
  };
  for (const [id, p] of Object.entries(agreed)) {
    assert.deepEqual(price(id), [p], id);
    assert.ok(stock.filter((q) => q.familyId === id).length > 1, `${id} has no lookalikes`);
  }
  assert.equal(productName(stock.find((p) => p.familyId === 'rolls')), 'White rolls, x4');
  assert.equal(productName(stock.find((p) => p.familyId === 'doughnut')), 'Jam doughnut');
});
